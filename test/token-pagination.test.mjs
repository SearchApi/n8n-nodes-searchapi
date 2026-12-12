import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');
const { properties, requestDefaults } = new SearchApi().description;

// v1 sets engine from the resource expression. v2 routes it from the selected operation.
async function prepare(version, engine, params) {
	const operation = properties
		.filter((p) => p.name === 'operation' && p.displayOptions.show['@version'].includes(version))
		.flatMap((p) => p.options)
		.find((o) => o.value === (version === 1 ? 'search' : engine));
	const qs = { engine: version === 1 ? engine : operation.routing.request.qs.engine, ...params };
	let request = { ...requestDefaults, qs };
	for (const hook of operation.routing.send.preSend) request = await hook(request);
	return request;
}

const token = 'a+/='.repeat(2500);

for (const [engine, search] of [
	['youtube_channel_videos', { channel_id: '@example' }],
	['meta_ad_library', { q: 'coffee' }],
]) {
	for (const version of [1, 2]) {
		test(`v${version} ${engine} sends pagination tokens in a JSON body after cleanup`, async () => {
			const params = { ...search, next_page_token: token, zero_retention: true };
			const request = await prepare(version, engine, { ...params, unused: '' });
			assert.equal(request.method, 'POST');
			assert.equal(request.headers['Content-Type'], 'application/json');
			assert.equal(request.headers.Accept, 'application/json');
			assert.deepEqual(request.body, { engine, ...params });
			assert.equal(request.qs, undefined);
			assert.equal(request.url, '/search');
		});
	}

	test(`${engine} keeps first-page requests on GET`, async () => {
		for (const next_page_token of ['', 'undefined', 'null', null, undefined]) {
			const request = await prepare(2, engine, { ...search, next_page_token });
			assert.equal(request.method, 'GET');
			assert.deepEqual(request.qs, { engine, ...search });
		}
	});
}

test('other engines keep their token in the query string', async () => {
	const request = await prepare(2, 'bing', { next_page_token: token });
	assert.equal(request.method, 'GET');
	assert.equal(request.qs.next_page_token, token);
});
