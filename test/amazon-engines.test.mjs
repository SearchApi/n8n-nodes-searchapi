// Amazon engines: v1/v2 catalog wiring, default-safe filters, and shared option labels. Run `npm run build` first.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');
const { currencyOptions, languageOptions } = require('../dist/nodes/SearchApi/shared/options.js');

const __dirname = dirname(fileURLToPath(import.meta.url));
const nodeType = new SearchApi();
const { properties } = nodeType.description;

function load(parameters, typeVersion = 2) {
	const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
	const node = { id: '1', name: 'SearchApi', type: 'searchApi', typeVersion, position: [0, 0], parameters };
	const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
	return { workflow, parameters: workflow.getNode('SearchApi').parameters };
}

function v2Property(engine, name) {
	return properties.find(
		(p) =>
			p.name === name &&
			p.displayOptions?.show?.['@version']?.includes(2) &&
			p.displayOptions?.show?.operation?.includes(engine),
	);
}

function evalExpr(workflow, expression, value) {
	return workflow.expression.getParameterValue(
		expression,
		null,
		0,
		0,
		'SearchApi',
		[{ json: {} }],
		'manual',
		{ $value: value },
	);
}

test('Amazon engines are registered under the Amazon v2 group with actions and docs links', () => {
	const v2Resource = properties.find((p) => p.name === 'resource' && p.displayOptions?.show?.['@version']?.includes(2));
	assert.ok(v2Resource.options.some((o) => o.name === 'Amazon' && o.value === 'amazon'));

	const amazonOp = properties.find(
		(p) =>
			p.name === 'operation' &&
			p.displayOptions?.show?.['@version']?.includes(2) &&
			p.displayOptions?.show?.resource?.includes('amazon'),
	);
	assert.deepEqual(
		amazonOp.options.map((o) => o.value),
		['amazon_search', 'amazon_product', 'amazon_offers'],
	);
	for (const option of amazonOp.options) {
		assert.ok(option.action && option.description);
	}

	const docsByEngine = {
		amazon_search: 'https://www.searchapi.io/docs/amazon-search',
		amazon_product: 'https://www.searchapi.io/docs/amazon-product',
		amazon_offers: 'https://www.searchapi.io/docs/amazon-offers-api',
	};
	for (const [engine, url] of Object.entries(docsByEngine)) {
		const notice = v2Property(engine, `${engine}_docs_notice`);
		assert.ok(notice?.displayName.includes(url), `${engine} docs notice should link to ${url}`);
	}
});

test('amazon_search price filters left at default 0 evaluate to empty string while non-zero values pass through', () => {
	const filters = v2Property('amazon_search', 'filters');
	const priceMin = filters.options.find((o) => o.name === 'price_min');
	const priceMax = filters.options.find((o) => o.name === 'price_max');
	const { workflow } = load({ resource: 'amazon', operation: 'amazon_search', q: 'headphones' });

	assert.equal(evalExpr(workflow, priceMin.routing.request.qs.price_min, 0), '');
	assert.equal(evalExpr(workflow, priceMax.routing.request.qs.price_max, 0), '');
	assert.equal(evalExpr(workflow, priceMin.routing.request.qs.price_min, 25), 25);
	assert.equal(evalExpr(workflow, priceMax.routing.request.qs.price_max, 199.99), 199.99);
});

test('amazon_search allows seller_id queries without q and preserves delivery location parameters', () => {
	const { parameters } = load({
		resource: 'amazon',
		operation: 'amazon_search',
		seller_id: 'A294P4X9EWVXLJ',
		localization: { amazon_domain: 'amazon.ae', currency: 'AED', language: 'en_AE' },
		delivery_location: { delivery_country: 'ae', delivery_city: 'abu_dhabi', delivery_area: 'business_bay' },
	});
	assert.equal(parameters.seller_id, 'A294P4X9EWVXLJ');
	assert.deepEqual(parameters.localization, { amazon_domain: 'amazon.ae', currency: 'AED', language: 'en_AE' });
	assert.deepEqual(parameters.delivery_location, {
		delivery_country: 'ae',
		delivery_city: 'abu_dhabi',
		delivery_area: 'business_bay',
	});
});

test('amazon_product exposes required ASIN and product option flags', () => {
	const asin = v2Property('amazon_product', 'asin');
	assert.equal(asin.required, true);

	const productOptions = v2Property('amazon_product', 'product_options');
	const names = productOptions.options.map((o) => o.name);
	assert.deepEqual(names, ['all_similar_products', 'variant_prices']);

	const { parameters } = load({
		resource: 'amazon',
		operation: 'amazon_product',
		asin: 'B0CGCMS31N',
		product_options: { variant_prices: true, all_similar_products: true },
	});
	assert.equal(parameters.asin, 'B0CGCMS31N');
	assert.deepEqual(parameters.product_options, { variant_prices: true, all_similar_products: true });
});

test('amazon_offers supports multiOptions filters and omits unsupported language/currency', () => {
	const localization = v2Property('amazon_offers', 'localization');
	assert.deepEqual(
		localization.options.map((o) => o.name),
		['amazon_domain'],
	);

	const filtersCollection = v2Property('amazon_offers', 'filters');
	const offerFilters = filtersCollection.options.find((o) => o.name === 'filters');
	assert.equal(offerFilters.type, 'multiOptions');
	assert.deepEqual(offerFilters.default, []);
	assert.deepEqual(
		offerFilters.options.map((o) => o.value).sort(),
		['collectible', 'free_shipping', 'new', 'prime', 'used_acceptable', 'used_good', 'used_like_new', 'used_very_good'],
	);

	const { parameters } = load({
		resource: 'amazon',
		operation: 'amazon_offers',
		asin: 'B0D3J98W75',
		filters: { filters: ['prime', 'new'] },
	});
	assert.deepEqual(parameters.filters, { filters: ['prime', 'new'] });
});

test('currencyOptions supports empty Any sentinel without clobbering ALL (Albanian Lek)', () => {
	const opts = currencyOptions(['', 'ALL', 'USD']);
	assert.deepEqual(opts, [
		{ name: 'Albanian Lek', value: 'ALL' },
		{ name: 'Any', value: '' },
		{ name: 'US Dollar', value: 'USD' },
	]);
});

test('languageOptions resolves Amazon underscore locale codes cleanly', () => {
	const opts = languageOptions(['', 'ar_SA', 'sv_SE', 'se_SE', 'zh_CN']);
	const byValue = Object.fromEntries(opts.map((o) => [o.value, o.name]));
	assert.equal(byValue[''], 'Any');
	assert.equal(byValue.ar_SA, 'Arabic (Saudi Arabia)');
	assert.equal(byValue.sv_SE, 'Swedish (Sweden)');
	assert.equal(byValue.se_SE, 'Swedish (Sweden, se_SE)');
	assert.equal(byValue.zh_CN, 'Chinese (China)');
});

test('codex aliases in SearchApi.node.ts and SearchApi.node.json stay identical', () => {
	const nodeJson = JSON.parse(readFileSync(join(__dirname, '../nodes/SearchApi/SearchApi.node.json'), 'utf8'));
	assert.deepEqual(nodeType.description.codex.alias, nodeJson.alias);
});
