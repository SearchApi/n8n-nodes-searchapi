import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');

const ENGINE = 'google_ai_mode';
const NODE_NAME = 'SearchApi';
const SEARCH_QUERY = 'best coffee in Lisbon';
const CONVERSATION_TOKEN = 'Q29udmVyc2F0aW9uLTE/abc+/==';

const nodeType = new SearchApi();
const { properties } = nodeType.description;
const queryProperty = properties.find((property) => property.name === 'q' && property.displayOptions?.show?.resource?.includes(ENGINE));
const pagination = properties.find((property) => property.name === 'pagination' && property.displayOptions?.show?.resource?.includes(ENGINE));
const conversationTokenOption = pagination.options.find((option) => option.name === 'conversation_token');

function load(parameters) {
	const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
	const node = { id: '1', name: NODE_NAME, type: 'searchApi', typeVersion: 1, position: [0, 0], parameters };
	const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
	return { workflow, parameters: workflow.getNode(NODE_NAME).parameters };
}

function resolve(workflow, expression, value) {
	return workflow.expression.getParameterValue(
		expression, null, 0, 0, NODE_NAME, [{ json: {} }], 'manual', { $value: value },
	);
}

test('a saved conversation_token survives n8n parameter loading', () => {
	const { parameters } = load({ resource: ENGINE, q: SEARCH_QUERY, pagination: { conversation_token: CONVERSATION_TOKEN } });
	assert.deepEqual(parameters.pagination, { conversation_token: CONVERSATION_TOKEN });
});

test('conversation_token is routed to the conversation_token query parameter unchanged', () => {
	assert.ok(conversationTokenOption, 'Google AI Mode pagination has no conversation_token option');
	const { workflow } = load({ resource: ENGINE, q: SEARCH_QUERY, pagination: { conversation_token: CONVERSATION_TOKEN } });
	const [[key, expression]] = Object.entries(conversationTokenOption.routing.request.qs);
	assert.equal(key, 'conversation_token');
	assert.equal(resolve(workflow, expression, CONVERSATION_TOKEN), CONVERSATION_TOKEN);
});

test('search query is routed to the q query parameter unchanged', () => {
	const { workflow } = load({ resource: ENGINE, q: SEARCH_QUERY });
	const [[key, expression]] = Object.entries(queryProperty.routing.request.qs);
	assert.equal(key, 'q');
	assert.equal(resolve(workflow, expression, SEARCH_QUERY), SEARCH_QUERY);
});
