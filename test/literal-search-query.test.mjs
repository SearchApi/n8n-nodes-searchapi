import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');
const { properties } = new SearchApi().description;

for (const version of [1, 2]) {
	const operation = version === 1 ? 'search' : 'bing';
	const hook = properties
		.filter((p) => p.name === 'operation' && p.displayOptions?.show?.['@version']?.includes(version))
		.flatMap((p) => p.options)
		.find((option) => option.value === operation).routing.send.preSend[0];
	const send = async (parameters, qs) => {
		const context = { getNode: () => ({ parameters }) };
		const result = await hook.call(context, { qs: { engine: 'bing', ...qs } });
		return result.qs;
	};

	for (const query of ['undefined', 'null']) {
		test(`v${version} sends the literal query "${query}"`, async () => {
			assert.deepEqual(await send({ q: query }, { q: query }), { engine: 'bing', q: query });
		});
		test(`v${version} sends the literal query "${query}" saved inside a collection`, async () => {
			assert.deepEqual(await send({ search_params: { q: query } }, { q: query }), { engine: 'bing', q: query });
		});
		test(`v${version} strips "${query}" from an expression even if a collection saved it as text`, async () => {
			assert.deepEqual(await send({ q: '={{ $fromAI("q") }}', search_params: { q: query } }, { q: query }), { engine: 'bing' });
		});
	}
}
