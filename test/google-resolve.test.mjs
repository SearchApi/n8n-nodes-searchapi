// Run npm run build first. These tests exercise the compiled node's field hooks offline.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const { Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');
const nodeType = new SearchApi();
const { properties, requestDefaults, codex } = nodeType.description;
const engine = 'google_resolve';
const token = '  a+/=,東京  ';
const rows = [
	{ id: 'first', link_token: token, tag: { values: [false, 0, null, ''] } },
	{ id: 'second', link_token: token },
];

function field(version) {
	const key = version === 1 ? 'resource' : 'operation';
	const results = properties.find((p) => p.name === 'results' && p.displayOptions.show[key]?.includes(engine));
	assert.ok(results, 'Missing Google Resolve Results field');
	return results;
}

async function prepare(version, results, retention = {}) {
	const context = {
		getNode: () => ({ name: 'SearchApi', typeVersion: version }),
		getNodeParameter: (key) => ({ results, zero_data_retention: retention })[key],
	};
	let request = { ...requestDefaults, qs: { engine }, headers: { ...requestDefaults.headers, 'X-Test': 'keep' } };
	for (const hook of field(version).routing.send.preSend) request = await hook.call(context, request);
	return request;
}

test('Google Resolve is discoverable and leaves Google as the default', () => {
	const v1 = properties.find((p) => p.name === 'resource' && p.displayOptions.show['@version'].includes(1));
	const v2 = properties.find((p) => p.name === 'operation' && p.displayOptions.show.resource?.includes('googleSearch'));
	assert.equal(v1.options.filter((o) => o.value === engine).length, 1);
	assert.equal(v2.options.find((o) => o.value === engine).action, 'Resolve Google links');
	assert.equal(v1.default, 'google');
	assert.equal(v2.default, 'google');
	assert.ok(codex.alias.includes('Google Resolve'));
	assert.ok(codex.alias.includes('Resolve Google links'));
	assert.deepEqual(codex.alias, require('../nodes/SearchApi/SearchApi.node.json').alias);
});

for (const version of [1, 2]) {
	test('v' + version + ' reloads saved JSON and posts ordered objects without query parameters', async () => {
		const selection = version === 1 ? { resource: engine, operation: 'search' } : { resource: 'googleSearch', operation: engine };
		const parameters = { ...selection, results: JSON.stringify(rows), zero_data_retention: { zero_retention: false } };
		const node = { id: '1', name: 'SearchApi', type: 'searchApi', typeVersion: version, position: [0, 0], parameters };
		const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
		const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
		const saved = workflow.getNode(node.name).parameters;
		assert.equal(saved.results, JSON.stringify(rows));
		assert.equal(field(version).type, 'json');
		assert.equal(field(version).required, true);
		const request = await prepare(version, saved.results, saved.zero_data_retention);
		assert.equal(request.method, 'POST');
		assert.equal(request.qs, undefined);
		assert.equal(request.headers['Content-Type'], 'application/json');
		assert.equal(request.headers.Accept, 'application/json');
		assert.equal(request.headers['X-Test'], 'keep');
		assert.deepEqual(request.body, { engine, results: rows, zero_retention: false });
	});
}

test('native arrays keep their contents and only boolean retention values are sent', async () => {
	const batch = Array.from({ length: 25 }, (_, id) => ({ id, link_token: token }));
	const first = await prepare(2, batch, { zero_retention: true });
	const second = await prepare(2, [rows[0]]);
	assert.deepEqual(first.body, { engine, results: batch, zero_retention: true });
	assert.deepEqual(second.body, { engine, results: [rows[0]] });
	assert.deepEqual((await prepare(2, rows, { zero_retention: 'false' })).body, { engine, results: rows });
});

test('handles 401 after transport to avoid n8n replaying the POST, and passes mixed results through', async () => {
	const request = await prepare(2, rows);
	assert.equal(request.ignoreHttpStatusErrors, true);
	const [checkStatus] = field(2).routing.output.postReceive;
	const context = { getNode: () => ({ name: 'SearchApi' }) };
	const body = { error: 'Invalid key' };
	await assert.rejects(checkStatus.call(context, [{ json: body }], { statusCode: 401, body }), { httpCode: '401' });
	const items = [{ json: { results: [{ id: 1, link: 'https://example.org' }, rows[1]], retry_after: 0 } }];
	const expected = structuredClone(items);
	assert.deepEqual(await checkStatus.call(context, items, { statusCode: 200, body: items[0].json }), expected);
});

test('rejects invalid JSON, non-arrays and out-of-bounds batches without exposing input', async () => {
	for (const input of ['[sensitive', null, {}, true, 42, '"sensitive"', 'null', [], Array(26).fill(rows[0])]) {
		await assert.rejects(prepare(2, input), {
			message: /^Results must be (a valid JSON array|an array of 1 to 25 objects)$/,
		});
	}
});

test('reports the zero-based index of an invalid row without revealing token data', async () => {
	for (const row of [null, [], 1, {}, { nested: rows[0] }, Object.create(rows[0]), { link_token: 1 }, { link_token: ' \t' }]) {
		await assert.rejects(prepare(1, [rows[0], row]), {
			message: 'Results[1] must be an object with a nonblank link_token string',
		});
	}
});
