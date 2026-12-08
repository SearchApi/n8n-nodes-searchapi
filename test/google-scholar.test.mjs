// Google Scholar: q is optional, because cites or cluster can stand in for it. Run `npm run build` first.
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Workflow, NodeHelpers } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');
const { ENGINE_GROUPS } = require('../dist/nodes/SearchApi/shared/groups.js');
const { ENGINE_ACTIONS } = require('../dist/nodes/SearchApi/shared/actions.js');

const nodeType = new SearchApi();
const { properties } = nodeType.description;

// The preSend hook that drops empty query parameters, as the node declares it.
const operationOptions = properties.filter((p) => p.name === 'operation').flatMap((p) => p.options ?? []);
const stripEmptyQueryParams = operationOptions.find((o) => o.routing?.send?.preSend)?.routing.send.preSend[0];

// Version 1 selects the engine as the resource; version 2 as the operation.
const SHAPES = {
	1: (params) => ({ '@version': 1, resource: 'google_scholar', operation: 'search', ...params }),
	2: (params) => ({ '@version': 2, resource: 'googleSearch', operation: 'google_scholar', ...params }),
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
async function requestQs(parameters) {
	const { workflow, node } = load(parameters);
	const resolve = (expression, value) =>
		workflow.expression.getParameterValue(
			expression, null, 0, 0, node.name, [{ json: {} }], 'manual', { $value: value },
		);

	const qs = {};
	const engineQs = parameters['@version'] === 1
		? { engine: '={{ $parameter["resource"] }}' }
		: operationOptions.find((o) => o.value === 'google_scholar').routing.request.qs;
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

test('google_scholar is registered in the engine catalog', () => {
	const groups = ENGINE_GROUPS.filter((g) => g.engines.includes('google_scholar'));
	assert.equal(groups.length, 1, 'google_scholar must be in exactly one group');
	assert.ok(ENGINE_ACTIONS.google_scholar, 'google_scholar has no action');

	const v1Resources = properties.find((p) => p.name === 'resource' && p.options?.some((o) => o.value === 'google_scholar'));
	assert.ok(v1Resources, 'google_scholar is missing from the version 1 resource list');
	const v2Operation = operationOptions.find((o) => o.value === 'google_scholar');
	assert.deepEqual(v2Operation.routing.request.qs, { engine: 'google_scholar' });
});

// The API documents q as required but adds: "Parameter is not required if cites
// or cluster parameter is present." n8n enforces `required` by blocking
// execution on an empty string, which would make those two lookups unreachable.
test('the search query is not marked required, so cites and cluster can stand alone', () => {
	for (const version of [1, 2]) {
		const parameters = SHAPES[version]({ q: '', cites: '3387547533016043281' });
		const q = shownProperties(parameters).find((p) => p.name === 'q');
		assert.ok(q, `version ${version} does not show the query field`);
		assert.notEqual(q.required, true, `version ${version} marks q as required`);
		assert.match(q.description, /cites or cluster/);

		const { node } = load(parameters);
		const issues = NodeHelpers.getNodeParametersIssues(properties, node, nodeType.description);
		assert.equal(issues?.parameters, undefined, `version ${version} reports a required-parameter issue`);
	}
});

test('a blank query is dropped, so cites-only and cluster-only searches are sent without q', async () => {
	for (const version of [1, 2]) {
		const cites = await requestQs(SHAPES[version]({ q: '', cites: '3387547533016043281' }));
		assert.deepEqual(cites, { engine: 'google_scholar', cites: '3387547533016043281' });

		const cluster = await requestQs(SHAPES[version]({ q: '', cluster: '3387547533016043281' }));
		assert.deepEqual(cluster, { engine: 'google_scholar', cluster: '3387547533016043281' });
	}
});

// Mirrors the #21 review: a filter added but left at its default sends nothing.
test('year filters left at 0 are dropped instead of narrowing the search', async () => {
	for (const version of [1, 2]) {
		const qs = await requestQs(SHAPES[version]({ q: 'graphene', date_and_sorting: { as_ylo: 0, as_yhi: 0 } }));
		assert.deepEqual(qs, { engine: 'google_scholar', q: 'graphene' });

		const years = await requestQs(SHAPES[version]({ q: 'graphene', date_and_sorting: { as_ylo: 2020, as_yhi: 2024 } }));
		assert.equal(years.as_ylo, 2020);
		assert.equal(years.as_yhi, 2024);
	}
});

// All 16 parameters at once, so a renamed or missing query key fails here.
const EVERY_PARAMETER = {
	q: 'crispr',
	cites: '1',
	cluster: '2',
	localization: { hl: 'de', lr: 'lang_de' },
	filters: { as_vis: '1', filter: '0', as_sdt: '7', as_rr: '1', source: 'nature' },
	date_and_sorting: { as_ylo: 2020, as_yhi: 2024, scisbd: '2' },
	pagination: { page: 2, num: 20 },
	zero_data_retention: { zero_retention: true },
};

test('every parameter routes to the query key the API documents', async () => {
	for (const version of [1, 2]) {
		assert.deepEqual(await requestQs(SHAPES[version](EVERY_PARAMETER)), {
			engine: 'google_scholar',
			q: 'crispr',
			cites: '1',
			cluster: '2',
			hl: 'de',
			lr: 'lang_de',
			as_vis: '1',
			filter: '0',
			as_sdt: '7',
			as_rr: '1',
			source: 'nature',
			as_ylo: 2020,
			as_yhi: 2024,
			scisbd: '2',
			page: 2,
			num: 20,
			zero_retention: true,
		}, `version ${version} builds a different request`);
	}
});

test('both node versions build the same request', async () => {
	const params = { q: 'machine learning', filters: { as_sdt: '4' }, pagination: { num: 20 } };
	assert.deepEqual(await requestQs(SHAPES[1](params)), await requestQs(SHAPES[2](params)));
});
