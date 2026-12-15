// Google Trends engines. Run `npm run build` first.
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { NodeHelpers, Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');

const nodeType = new SearchApi();
const { description } = nodeType;
const { properties } = description;
const TRENDS = ['google_trends', 'google_trends_trending_now', 'google_trends_trending_now_news', 'google_trends_autocomplete'];

// Loads saved node parameters the way n8n does before execution, dropping anything the node does not declare.
function load(parameters, typeVersion = 2) {
	const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
	const node = { id: '1', name: 'SearchApi', type: 'searchApi', typeVersion, position: [0, 0], parameters };
	const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
	return workflow.getNode('SearchApi');
}

test('version 2 lists the Trends engines as actions of a Google Trends group', () => {
	const group = properties.find((p) => p.name === 'resource' && p.displayOptions.show['@version'][0] === 2)
		.options.find((o) => o.value === 'googleTrends');
	assert.equal(group?.name, 'Google Trends');
	const operation = properties.find((p) => p.name === 'operation' && p.displayOptions?.show?.resource?.includes('googleTrends'));
	assert.deepEqual(operation.options.map((o) => o.value), TRENDS);
	assert.ok(operation.options.every((o) => o.action && o.routing.request.qs.engine === o.value));
});

test('version 1 offers every Trends engine as a resource', () => {
	const resources = properties.find((p) => p.name === 'resource' && p.displayOptions.show['@version'][0] === 1);
	const values = resources.options.map((o) => o.value);
	for (const engine of TRENDS) assert.ok(values.includes(engine), `${engine} is not a version 1 resource`);
});

test('the news token and the autocomplete query are required, the Trends query is not', () => {
	const issues = (operation, parameters = {}) =>
		NodeHelpers.getNodeParametersIssues(properties, load({ resource: 'googleTrends', operation, ...parameters }), description);
	assert.deepEqual(Object.keys(issues('google_trends_trending_now_news').parameters), ['news_token']);
	assert.deepEqual(Object.keys(issues('google_trends_autocomplete').parameters), ['q']);
	assert.equal(issues('google_trends_trending_now_news', { news_token: 'W1szNTgyNjQ1NTAzLCJlbiIsIlVTIl1d' }), null);
	// Related Queries and Related Topics run without a query.
	assert.equal(issues('google_trends', { data_type: 'RELATED_QUERIES' }), null);
});

test('resolution and low search volume show only for Interest by Region', () => {
	const location = properties.find((p) => p.name === 'geographic_location' && p.displayOptions.show.operation?.includes('google_trends'));
	for (const name of ['region', 'include_low_search_volume']) {
		const option = location.options.find((o) => o.name === name);
		const shown = (dataType) => {
			const node = load({ resource: 'googleTrends', operation: 'google_trends', data_type: dataType });
			return NodeHelpers.displayParameterPath(node.parameters, option, 'geographic_location', node);
		};
		assert.equal(shown('GEO_MAP'), true, `${name} is hidden for Interest by Region`);
		for (const dataType of ['TIMESERIES', 'RELATED_QUERIES', 'RELATED_TOPICS']) {
			assert.equal(shown(dataType), false, `${name} shows for ${dataType}`);
		}
	}
});
