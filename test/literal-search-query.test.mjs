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
	const send = async (savedQuery, qs) => {
		const context = { getNode: () => ({ parameters: { q: savedQuery } }) };
		const result = await hook.call(context, { qs: { engine: 'bing', ...qs } });
		return result.qs;
	};

	for (const query of ['undefined', 'null']) {
		test(`v${version} sends the literal query "${query}"`, async () => {
			assert.deepEqual(await send(query, { q: query }), { engine: 'bing', q: query });
		});
	}
	test(`v${version} strips generated placeholders and empty values`, async () => {
		for (const q of ['', null, undefined, 'null', 'undefined']) {
			assert.deepEqual(
				await send('={{ $fromAI("Query") }}', { q, location: 'undefined' }),
				{ engine: 'bing' },
			);
		}
	});
	test(`v${version} still normalizes arrays and preserves a numeric zero`, async () => {
		assert.deepEqual(
			await send('={{ $fromAI("Query") }}', { q: ['', null, 'undefined', 'coffee'], num: 0 }),
			{ engine: 'bing', q: 'coffee', num: 0 },
		);
	});
}
