// Bing pagination: next_page_token support and the deprecated num parameter. Run `npm run build` first.
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');

const nodeType = new SearchApi();
const { properties } = nodeType.description;
const pagination = properties.find((p) => p.name === 'pagination' && p.displayOptions?.show?.resource?.includes('bing'));
const option = (name) => pagination.options.find((o) => o.name === name);

// Tokens are opaque and may contain characters that need URL encoding.
const TOKEN = 'eyJxIjoiY29mZmVlIiwib2Zmc2V0Ijo5fQ+/a==';

// Loads saved node parameters the way n8n does before execution, dropping anything the node does not declare.
function load(parameters) {
	const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
	const node = { id: '1', name: 'SearchApi', type: 'searchApi', typeVersion: 1, position: [0, 0], parameters };
	const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
	return { workflow, parameters: workflow.getNode('SearchApi').parameters };
}

// Runs the node's preSend hooks over a query string.
async function preSend(qs) {
	const search = properties.find((p) => p.name === 'operation').options.find((o) => o.value === 'search');
	let options = { qs: { ...qs } };
	for (const hook of search.routing.send.preSend) options = await hook.call({}, options);
	return options.qs;
}

test('a saved next_page_token survives n8n parameter loading', () => {
	const { parameters } = load({ resource: 'bing', operation: 'search', q: 'coffee', pagination: { next_page_token: TOKEN } });
	assert.deepEqual(parameters.pagination, { next_page_token: TOKEN });
});

test('next_page_token is routed to the next_page_token query parameter unchanged', () => {
	assert.ok(option('next_page_token'), 'Bing pagination has no next_page_token option');
	const { workflow } = load({ resource: 'bing', operation: 'search', q: 'coffee', pagination: { next_page_token: TOKEN } });
	const [[key, expression]] = Object.entries(option('next_page_token').routing.request.qs);
	const value = workflow.expression.getParameterValue(
		expression, null, 0, 0, 'SearchApi', [{ json: {} }], 'manual', { $value: TOKEN },
	);
	assert.equal(key, 'next_page_token');
	assert.equal(value, TOKEN);
});

test('next_page_token is sent alongside page, which the API ranks below the token', async () => {
	assert.deepEqual(
		await preSend({ engine: 'bing', q: 'coffee', page: '2', next_page_token: TOKEN }),
		{ engine: 'bing', q: 'coffee', page: '2', next_page_token: TOKEN },
	);
});

test('an empty next_page_token is not sent', async () => {
	assert.deepEqual(await preSend({ engine: 'bing', q: 'coffee', next_page_token: '' }), { engine: 'bing', q: 'coffee' });
});

test('page-based pagination and saved num values keep working', () => {
	const { parameters } = load({ resource: 'bing', operation: 'search', q: 'coffee', pagination: { page: '3', num: '50' } });
	assert.deepEqual(parameters.pagination, { page: '3', num: '50' });
	assert.deepEqual(option('page').routing.request.qs, { page: '={{$value}}' });
	assert.deepEqual(option('num').routing.request.qs, { num: '={{$value}}' });
	assert.match(option('num').description, /^Deprecated/);
});
