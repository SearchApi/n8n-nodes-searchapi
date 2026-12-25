// Meta Ad Library location search needs location_id, location_name and location_type together. Run `npm run build` first.
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');

const ENGINE = 'meta_ad_library';
const nodeType = new SearchApi();
const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };

// The location example from the Meta Ad Library API docs.
const LOCATION = { location_id: '106078429431815', location_name: 'London, United Kingdom', location_type: 'CITY' };

for (const [typeVersion, selected, shownBy] of [
	[1, { resource: ENGINE, operation: 'search' }, 'resource'],
	[2, { resource: 'metaAdLibrary', operation: ENGINE }, 'operation'],
]) {
	test(`v${typeVersion} sends the location ID with its name and type`, () => {
		const node = { id: '1', name: 'SearchApi', type: 'searchApi', typeVersion, position: [0, 0], parameters: { ...selected, search_params: LOCATION } };
		const workflow = new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
		// n8n drops saved values the node does not declare.
		const saved = workflow.getNode('SearchApi').parameters.search_params;
		const { options } = nodeType.description.properties.find(
			(p) => p.name === 'search_params' && p.displayOptions.show['@version'].includes(typeVersion) && p.displayOptions.show[shownBy]?.includes(ENGINE),
		);
		const qs = {};
		for (const [name, value] of Object.entries(saved)) {
			const [[key, expression]] = Object.entries(options.find((o) => o.name === name).routing.request.qs);
			qs[key] = workflow.expression.getParameterValue(expression, null, 0, 0, 'SearchApi', [{ json: {} }], 'manual', { $value: value });
		}
		assert.deepEqual(qs, LOCATION);
	});
}
