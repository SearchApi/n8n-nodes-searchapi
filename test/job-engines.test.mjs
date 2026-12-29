// LinkedIn, Indeed and Glassdoor job engines. Run `npm run build` first.
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { NodeHelpers, Workflow } = require('n8n-workflow');
const { SearchApi } = require('../dist/nodes/SearchApi/SearchApi.node.js');

const nodeType = new SearchApi();
const { description } = nodeType;
const { properties } = description;
const JOBS = ['linkedin_jobs', 'linkedin_job_details', 'indeed_jobs', 'glassdoor_jobs'];

function load(parameters) {
	const nodeTypes = { getByName: () => nodeType, getByNameAndVersion: () => nodeType, getKnownTypes: () => ({}) };
	const node = { id: '1', name: 'SearchApi', type: 'searchApi', typeVersion: 2, position: [0, 0], parameters };
	return new Workflow({ nodes: [node], connections: {}, active: false, nodeTypes });
}

const field = (engine, name) =>
	properties.find((p) => p.name === name && p.displayOptions?.show?.operation?.includes(engine));

// The query a version 2 search sends: each routing expression resolved, then the node's own cleanup.
async function query(engine, values) {
	const workflow = load({ resource: 'jobs', operation: engine, ...values });
	const { parameters } = workflow.getNode('SearchApi'); // without the fields n8n hides for this action
	const { routing } = properties.flatMap((p) => p.options ?? []).find((o) => o.value === engine && o.routing?.send);
	const qs = { ...routing.request.qs };
	for (const name of Object.keys(values)) {
		const property = field(engine, name);
		const value = parameters[name];
		const given = property.type === 'collection'
			? Object.entries(value).map(([key, $value]) => [property.options.find((o) => o.name === key), $value])
			: [[property, value]];
		for (const [{ routing: { request } }, $value] of given) {
			for (const [key, expression] of Object.entries(request.qs)) {
				qs[key] = workflow.expression.getParameterValue(expression, null, 0, 0, 'SearchApi', [{ json: {} }], 'manual', { $value });
			}
		}
	}
	let request = { url: '/search', method: 'GET', qs };
	for (const hook of routing.send.preSend) request = await hook.call({}, request);
	return request.qs;
}

test('version 2 lists the job engines as actions of a Jobs group', () => {
	const group = properties.find((p) => p.name === 'resource' && p.displayOptions.show['@version'][0] === 2)
		.options.find((o) => o.value === 'jobs');
	assert.equal(group?.name, 'Jobs');
	const operation = properties.find((p) => p.name === 'operation' && p.displayOptions?.show?.resource?.includes('jobs'));
	assert.deepEqual(operation.options.map((o) => o.value), JOBS);
	assert.ok(operation.options.every((o) => o.action && o.routing.request.qs.engine === o.value));
});

test('version 1 offers every job engine as a resource', () => {
	const resources = properties.find((p) => p.name === 'resource' && p.displayOptions.show['@version'][0] === 1);
	const values = resources.options.map((o) => o.value);
	for (const engine of JOBS) assert.ok(values.includes(engine), `${engine} is not a version 1 resource`);
});

test('the Indeed query and the LinkedIn job ID are required, the LinkedIn and Glassdoor queries are not', () => {
	const missing = (operation, values) => {
		const node = load({ resource: 'jobs', operation, ...values }).getNode('SearchApi');
		return Object.keys(NodeHelpers.getNodeParametersIssues(properties, node, description)?.parameters ?? {});
	};
	assert.deepEqual(missing('indeed_jobs'), ['q']);
	assert.deepEqual(missing('linkedin_job_details'), ['job_id']);
	assert.deepEqual(missing('linkedin_jobs', { geographic_location: { location: 'Berlin, Germany' } }), []);
	assert.deepEqual(missing('glassdoor_jobs', { filters: { company_id: '9079' } }), []);
});

test('LinkedIn searches a place and Glassdoor a company without a search query', async () => {
	assert.deepEqual(await query('linkedin_jobs', { q: '', geographic_location: { location: 'Berlin, Germany' } }), { engine: 'linkedin_jobs', location: 'Berlin, Germany' });
	assert.deepEqual(await query('glassdoor_jobs', { q: '', filters: { company_id: '9079' } }), { engine: 'glassdoor_jobs', company_id: '9079' });
});

test('Glassdoor sends no salary filter left at 0, and sends a 0 mile radius', async () => {
	const distance = field('glassdoor_jobs', 'geographic_location').options.find((o) => o.name === 'distance');
	assert.ok(distance.options.some((o) => o.value === 0));
	assert.deepEqual(
		await query('glassdoor_jobs', { q: 'nurse', geographic_location: { location: 'Austin, TX', distance: 0 }, filters: { salary_min: 0, salary_max: 150000 } }),
		{ engine: 'glassdoor_jobs', q: 'nurse', location: 'Austin, TX', distance: 0, salary_max: 150000 },
	);
	// A mapped value can be text.
	assert.deepEqual(
		await query('glassdoor_jobs', { q: 'nurse', filters: { salary_min: '80000', salary_max: '0' } }),
		{ engine: 'glassdoor_jobs', q: 'nurse', salary_min: '80000' },
	);
});
