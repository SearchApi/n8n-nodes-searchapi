import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');

const ENGINE = 'google_shopping';
const { properties } = new SearchApi().description;
const sortByFields = properties
	.filter(({ displayOptions }) => displayOptions?.show?.resource?.includes(ENGINE) || displayOptions?.show?.operation?.includes(ENGINE))
	.flatMap(({ options }) => (options ?? []).filter(({ name }) => name === 'sort_by'));

test('Sort By offers the documented Google Shopping values, in both node versions', () => {
	assert.equal(sortByFields.length, 2);
	for (const { options } of sortByFields) {
		assert.deepEqual(options.map(({ value }) => value), ['', 'price_high_to_low', 'price_low_to_high', 'rating_high_to_low']);
	}
});
