// Google Scholar Author, Cite and Case Law: catalog wiring, which lookup keys may
// stand alone, and the query keys each parameter routes to. Run `npm run build` first.
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Workflow, NodeHelpers } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');
const { ENGINE_GROUPS } = require('../dist/nodes/SearchApi/shared/groups.js');
const { ENGINE_ACTIONS } = require('../dist/nodes/SearchApi/shared/actions.js');

const ENGINES = ['google_scholar_author', 'google_scholar_cite', 'google_scholar_case_law'];

const nodeType = new SearchApi();
const { properties } = nodeType.description;

// The preSend hook that drops empty query parameters, as the node declares it.
const operationOptions = properties.filter((p) => p.name === 'operation').flatMap((p) => p.options ?? []);
const stripEmptyQueryParams = operationOptions.find((o) => o.routing?.send?.preSend)?.routing.send.preSend[0];

// Version 1 selects the engine as the resource; version 2 as the operation.
const SHAPES = {
	1: (engine, params) => ({ '@version': 1, resource: engine, operation: 'search', ...params }),
	2: (engine, params) => ({ '@version': 2, resource: 'googleSearch', operation: engine, ...params }),
};

function load(parameters) {
	const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
	const node = {
		id: '1', name: 'SearchApi', type: 'searchApi',
		typeVersion: parameters['@version'], position: [0, 0], parameters,
	};
	const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
	return { workflow, node };
}

function shownProperties(parameters) {
	return properties.filter((p) => {
		const show = p.displayOptions?.show;
		if (!show) return true;
		return Object.entries(show).every(([key, allowed]) => allowed.includes(parameters[key]));
	});
}

// Builds the query string the node would send, the way the declarative router does:
// resolve each routing expression with $value, then run the preSend hook.
async function requestQs(engine, parameters) {
	const { workflow, node } = load(parameters);
	const resolve = (expression, value) =>
		workflow.expression.getParameterValue(
			expression, null, 0, 0, node.name, [{ json: {} }], 'manual', { $value: value },
		);

	const qs = {};
	const engineQs = parameters['@version'] === 1
		? { engine: '={{ $parameter["resource"] }}' }
		: operationOptions.find((o) => o.value === engine).routing.request.qs;
	for (const [key, expression] of Object.entries(engineQs)) qs[key] = resolve(expression, undefined);

	for (const property of shownProperties(parameters)) {
		if (!(property.name in parameters)) continue;
		const value = parameters[property.name];
		for (const [key, expression] of Object.entries(property.routing?.request?.qs ?? {})) {
			qs[key] = resolve(expression, value);
		}
		if (property.type !== 'collection' || value === null || typeof value !== 'object') continue;
		for (const [name, subValue] of Object.entries(value)) {
			const option = property.options.find((o) => o.name === name);
			assert.ok(option, `${property.name}.${name} is not an option of ${property.name}`);
			for (const [key, expression] of Object.entries(option.routing?.request?.qs ?? {})) {
				qs[key] = resolve(expression, subValue);
			}
		}
	}

	const { qs: sent } = await stripEmptyQueryParams.call({}, { qs, url: '/search', method: 'GET' });
	return sent;
}

test('the new Scholar engines are registered in the engine catalog', () => {
	for (const engine of ENGINES) {
		const groups = ENGINE_GROUPS.filter((g) => g.engines.includes(engine));
		assert.equal(groups.length, 1, `${engine} must be in exactly one group`);
		assert.ok(ENGINE_ACTIONS[engine], `${engine} has no action`);

		const v1Resources = properties.find((p) => p.name === 'resource' && p.options?.some((o) => o.value === engine));
		assert.ok(v1Resources, `${engine} is missing from the version 1 resource list`);
		const v2Operation = operationOptions.find((o) => o.value === engine);
		assert.deepEqual(v2Operation.routing.request.qs, { engine });
	}
});

// The API documents author_id as required but adds that citation_id "can also be
// used independently, without the author_id". n8n enforces `required` by blocking
// execution on an empty string, which would make a citation-only lookup unreachable.
test('the author ID is not marked required, so a citation ID can stand alone', () => {
	for (const version of [1, 2]) {
		const parameters = SHAPES[version]('google_scholar_author', { author_id: '', citation_id: 'JicYPdAAAAAJ:VN7nJs4JPk0C' });
		const authorId = shownProperties(parameters).find((p) => p.name === 'author_id');
		assert.ok(authorId, `version ${version} does not show the author ID field`);
		assert.notEqual(authorId.required, true, `version ${version} marks author_id as required`);
		assert.match(authorId.description, /citation_id/);

		const { node } = load(parameters);
		const issues = NodeHelpers.getNodeParametersIssues(properties, node, nodeType.description);
		assert.equal(issues?.parameters, undefined, `version ${version} reports a required-parameter issue`);
	}
});

test('a blank author ID is dropped, so a citation-only lookup is sent without it', async () => {
	for (const version of [1, 2]) {
		const qs = await requestQs('google_scholar_author', SHAPES[version]('google_scholar_author', {
			author_id: '', citation_id: 'JicYPdAAAAAJ:VN7nJs4JPk0C', filters: { view_op: 'view_citation' },
		}));
		assert.deepEqual(qs, {
			engine: 'google_scholar_author',
			citation_id: 'JicYPdAAAAAJ:VN7nJs4JPk0C',
			view_op: 'view_citation',
		});
	}
});

// Cite and Case Law have one lookup key each and no alternative to it, so an
// empty value is a mistake n8n should catch in the editor.
test('the only lookup key of Cite and Case Law is required', () => {
	const lookups = { google_scholar_cite: 'data_cid', google_scholar_case_law: 'caselaw_id' };
	for (const version of [1, 2]) {
		for (const [engine, name] of Object.entries(lookups)) {
			const parameters = SHAPES[version](engine, { [name]: '' });
			const field = shownProperties(parameters).find((p) => p.name === name);
			assert.ok(field, `version ${version} does not show ${name}`);
			assert.equal(field.required, true, `version ${version} does not mark ${name} as required`);
		}
	}
});

// A filter added but left at its default must send nothing, as review #21 asked.
test('Search Type and Sort By left at their defaults are dropped', async () => {
	for (const version of [1, 2]) {
		const qs = await requestQs('google_scholar_author', SHAPES[version]('google_scholar_author', {
			author_id: 'JicYPdAAAAAJ', filters: { view_op: '', sortby: '' },
		}));
		assert.deepEqual(qs, { engine: 'google_scholar_author', author_id: 'JicYPdAAAAAJ' });
	}
});

const EVERY_PARAMETER = {
	google_scholar_author: [
		{
			author_id: 'JicYPdAAAAAJ',
			citation_id: 'JicYPdAAAAAJ:VN7nJs4JPk0C',
			localization: { hl: 'de' },
			filters: { agencyid: 'nsf.gov', view_op: 'list_mandates', sortby: 'pubdate' },
			pagination: { page: 2, num: 100 },
			zero_data_retention: { zero_retention: true },
		},
		{
			engine: 'google_scholar_author',
			author_id: 'JicYPdAAAAAJ',
			citation_id: 'JicYPdAAAAAJ:VN7nJs4JPk0C',
			hl: 'de',
			agencyid: 'nsf.gov',
			view_op: 'list_mandates',
			sortby: 'pubdate',
			page: 2,
			num: 100,
			zero_retention: true,
		},
	],
	google_scholar_cite: [
		{
			data_cid: 'QXV-Nxym8hQJ',
			localization: { hl: 'de' },
			zero_data_retention: { zero_retention: true },
		},
		{
			engine: 'google_scholar_cite',
			data_cid: 'QXV-Nxym8hQJ',
			hl: 'de',
			zero_retention: true,
		},
	],
	google_scholar_case_law: [
		{
			caselaw_id: '4002093252431162881',
			zero_data_retention: { zero_retention: true },
		},
		{
			engine: 'google_scholar_case_law',
			caselaw_id: '4002093252431162881',
			zero_retention: true,
		},
	],
};

test('every parameter routes to the query key the API documents', async () => {
	for (const version of [1, 2]) {
		for (const [engine, [parameters, expected]] of Object.entries(EVERY_PARAMETER)) {
			assert.deepEqual(
				await requestQs(engine, SHAPES[version](engine, parameters)),
				expected,
				`version ${version} builds a different request for ${engine}`,
			);
		}
	}
});

test('both node versions build the same request', async () => {
	for (const [engine, [parameters]] of Object.entries(EVERY_PARAMETER)) {
		assert.deepEqual(
			await requestQs(engine, SHAPES[1](engine, parameters)),
			await requestQs(engine, SHAPES[2](engine, parameters)),
			`${engine} differs between node versions`,
		);
	}
});
