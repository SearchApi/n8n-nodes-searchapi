// Google Maps Directions: the API takes avoid and prefer as JSON lists. Run `npm run build` first.
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');

const ENGINE = 'google_maps_directions';
const nodeType = new SearchApi();
const { properties } = nodeType.description;
const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
const [stripEmptyQueryParams] = properties.find((p) => p.name === 'operation').options[0].routing.send.preSend;

for (const version of [1, 2]) {
	const selector = version === 1 ? 'resource' : 'operation';
	const searchQuery = properties.find(
		(p) => p.name === 'search_query' && p.displayOptions.show['@version'].includes(version) && p.displayOptions.show[selector]?.includes(ENGINE),
	);
	const node = { id: '1', name: 'SearchApi', type: 'searchApi', typeVersion: version, position: [0, 0], parameters: {} };
	const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });

	for (const name of ['avoid', 'prefer']) {
		const field = searchQuery.options.find((o) => o.name === name);
		const values = field.options.map((o) => o.value).filter(Boolean);
		// The query parameters the node sends for a value: the routing expression, then the preSend hook.
		const sent = async (value) => {
			const resolved = workflow.expression.getParameterValue(
				field.routing.request.qs[name], null, 0, 0, node.name, [{ json: {} }], 'manual', { $value: value },
			);
			return (await stripEmptyQueryParams.call({}, { qs: { [name]: resolved } })).qs;
		};

		test(`v${version} sends ${name} as a JSON list`, async () => {
			for (const value of values) assert.deepEqual(await sent(value), { [name]: `["${value}"]` });
			const list = JSON.stringify(values);
			for (const value of [values, [...values, 'null', ''], list]) assert.deepEqual(await sent(value), { [name]: list });
			for (const value of ['', 'null', 'undefined', null, undefined, [], ['null', 'undefined']]) assert.deepEqual(await sent(value), {});
		});
	}
}
