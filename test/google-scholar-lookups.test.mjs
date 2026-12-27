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

// Finds a field, or an option inside a collection, as the node declares it for an
// engine. Declaration-level checks read `default` and `typeOptions` from here, so a
// wrong default or cap fails even though a request built with an explicit value
// would not notice.
function declared(engine, name, option) {
	const field = shownProperties(SHAPES[2](engine, {})).find((p) => p.name === name);
	if (!option) return field;
	return field?.options?.find((o) => o.name === option);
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
// The defaults come from the declaration, so moving one off its no-op value fails
// here rather than silently narrowing every search that opens the collection.
test('every Filters option left at its declared default is dropped', async () => {
	const filters = declared('google_scholar_author', 'filters');
	assert.ok(filters?.options?.length, 'the author engine declares no Filters options');

	const atDefaults = Object.fromEntries(filters.options.map((o) => [o.name, o.default]));
	assert.deepEqual(
		Object.keys(atDefaults).sort(),
		['agencyid', 'sortby', 'view_op'],
		'the Filters options changed; check whether each new default is a no-op',
	);

	for (const version of [1, 2]) {
		const qs = await requestQs('google_scholar_author', SHAPES[version]('google_scholar_author', {
			author_id: 'JicYPdAAAAAJ', filters: atDefaults,
		}));
		assert.deepEqual(
			qs,
			{ engine: 'google_scholar_author', author_id: 'JicYPdAAAAAJ' },
			`version ${version} sends a filter that was left at its default`,
		);
	}
});

// The spec fixes these numbers: num is 1-100 default 20, page starts at 1, hl is en.
// A request built with explicit values cannot catch a wrong cap or default.
test('pagination and language defaults match the spec', () => {
	const num = declared('google_scholar_author', 'pagination', 'num');
	assert.equal(num.default, 20, 'num must default to 20');
	assert.equal(num.typeOptions.minValue, 1);
	assert.equal(num.typeOptions.maxValue, 100, 'the API allows up to 100 articles per page');

	const page = declared('google_scholar_author', 'pagination', 'page');
	assert.equal(page.default, 1);
	assert.equal(page.typeOptions.minValue, 1);

	for (const engine of ['google_scholar_author', 'google_scholar_cite']) {
		assert.equal(declared(engine, 'localization', 'hl').default, 'en', `${engine} must default hl to en`);
	}
});

// `npm run check:enums` only validates against the OpenAPI specs, which are not
// checked out in CI, so it passes vacuously there. The Author and Cite specs carry
// the same hl enum as the base engine, so hold the three lists to each other: that
// is the one part of the enum this suite can police on its own.
test('the hl list matches the base Google Scholar engine', () => {
	const base = declared('google_scholar', 'localization', 'hl').options;
	assert.equal(base.length, 149, 'the base Scholar hl list changed; re-check it against the spec');

	for (const engine of ['google_scholar_author', 'google_scholar_cite']) {
		assert.deepEqual(
			declared(engine, 'localization', 'hl').options,
			base,
			`${engine} declares a different hl list from google_scholar`,
		);
	}
});

// Two invariants that a request built from explicit values cannot see: a dropdown
// whose default is not one of its own options renders empty in the editor, and a
// docsUrl copied from a sibling engine points reviewers at the wrong page.
test('every dropdown default is one of its own options', () => {
	for (const engine of ENGINES) {
		const fields = shownProperties(SHAPES[2](engine, {}));
		const dropdowns = fields.flatMap((field) =>
			field.type === 'options'
				? [[field.name, field]]
				: (field.options ?? []).filter((o) => o.type === 'options').map((o) => [`${field.name}.${o.name}`, o]),
		);
		for (const [path, dropdown] of dropdowns) {
			const values = dropdown.options.map((o) => o.value);
			assert.ok(
				values.includes(dropdown.default),
				`${engine} ${path} defaults to ${JSON.stringify(dropdown.default)}, which is not one of its options`,
			);
		}
	}
});

test('each engine links to its own documentation page', () => {
	const engines = require('../dist/nodes/SearchApi/engines/index.js');
	for (const engine of ENGINES) {
		const { docsUrl } = engines[engine];
		assert.ok(
			docsUrl.includes(engine.replace(/_/g, '-')),
			`${engine} links to ${docsUrl}, which is not its own docs page`,
		);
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
