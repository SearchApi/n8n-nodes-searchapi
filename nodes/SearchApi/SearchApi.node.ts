import { INodeType, INodeTypeDescription, INodeProperties, INodePropertyOptions, IHttpRequestOptions, IExecuteSingleFunctions, NodeConnectionTypes, UnexpectedError } from 'n8n-workflow';
import * as engineModules from './engines';
import { ENGINE_ACTIONS } from './shared/actions';
import { ENGINE_GROUPS, EngineGroup, SEARCH_ALIASES } from './shared/groups';
import { legacyCollections } from './shared/legacy';

interface Engine {
	resource: INodePropertyOptions;
	properties: INodeProperties[];
	docsUrl: string;
}

type Show = Record<string, Array<string | number>>;

const engineByValue = new Map<string, Engine>(
	Object.values(engineModules as Record<string, Engine>).map((engine) => [engine.resource.value as string, engine]),
);

// Every engine must be in exactly one group and have an action, and no group
// value may match an engine value: n8n finds the action name by resource, so a
// clash would make it read the v1 operation. Fail at load, not in the editor.
function assertEngineCatalog() {
	const grouped = ENGINE_GROUPS.flatMap((group) => group.engines);
	const problems = [
		...[...engineByValue.keys()].filter((value) => grouped.filter((g) => g === value).length !== 1).map((v) => `${v}: not in exactly one group`),
		...grouped.filter((value) => !engineByValue.has(value)).map((v) => `${v}: grouped but not an engine`),
		...grouped.filter((value) => !ENGINE_ACTIONS[value]).map((v) => `${v}: no action`),
		...ENGINE_GROUPS.filter((group) => engineByValue.has(group.value)).map((g) => `${g.value}: group value matches an engine`),
	];
	if (problems.length) throw new UnexpectedError(`SearchApi engine catalog: ${problems.join(', ')}`);
}
assertEngineCatalog();

// Engines in group order, so v1's resource list follows the same families.
const engines: Engine[] = ENGINE_GROUPS.flatMap((group) => group.engines.map((value) => engineByValue.get(value)!));

const AI_AGENT_PLACEHOLDER_STRINGS = ['undefined', 'null'];

async function stripEmptyQueryParams(this: IExecuteSingleFunctions, requestOptions: IHttpRequestOptions): Promise<IHttpRequestOptions> {
	if (requestOptions.qs) {
		for (const key of Object.keys(requestOptions.qs)) {
			const rawValue = requestOptions.qs[key];
			const value = Array.isArray(rawValue)
				? rawValue.filter((v) => v !== '' && v != null && !AI_AGENT_PLACEHOLDER_STRINGS.includes(v as string)).join(',')
				: rawValue;
			if (value === '' || value == null || AI_AGENT_PLACEHOLDER_STRINGS.includes(value as string)) {
				delete requestOptions.qs[key];
			} else if (Array.isArray(rawValue)) {
				requestOptions.qs[key] = value;
			}
		}
	}
	return requestOptions;
}

const SEND = { preSend: [stripEmptyQueryParams] };

// An operation option that calls the search endpoint with the given engine.
function searchOption(name: string, value: string, engine: string, engineValue: string): INodePropertyOptions {
	return {
		name,
		value,
		action: ENGINE_ACTIONS[engine].action,
		description: ENGINE_ACTIONS[engine].description,
		routing: { request: { qs: { engine: engineValue } }, send: SEND },
	};
}

function withShow(property: INodeProperties, show: Show, drop?: string): INodeProperties {
	const kept = { ...property.displayOptions?.show };
	if (drop) delete kept[drop];
	return { ...property, displayOptions: { ...property.displayOptions, show: { ...kept, ...show } } };
}

function docsNotice(engine: Engine, show: Show): INodeProperties {
	return {
		displayName: `For all available parameters and detailed usage, see the <a href="${engine.docsUrl}" target="_blank">${engine.resource.name} API documentation</a>.`,
		name: `${engine.resource.value}_docs_notice`,
		type: 'notice',
		default: '',
		displayOptions: { show },
	};
}

// Version 1: the resource is the engine and every engine has one 'search'
// operation. Kept as is so saved workflows keep working.
function versionOneProperties(): INodeProperties[] {
	const v1 = { '@version': [1] };
	return [
		{
			displayName: 'Resource',
			name: 'resource',
			type: 'options',
			description: 'The search engine to use',
			noDataExpression: true,
			displayOptions: { show: v1 },
			options: engines.map((engine) => engine.resource),
			default: 'google',
		},
		...engines.map((engine): INodeProperties => {
			const value = engine.resource.value as string;
			return {
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { ...v1, resource: [value] } },
				options: [searchOption('Search', 'search', value, '={{ $parameter["resource"] }}')],
				default: 'search',
			};
		}),
		...engines.map((engine) => docsNotice(engine, { ...v1, resource: [engine.resource.value as string] })),
		...engines.flatMap((engine) => engine.properties.map((property) => withShow(property, v1))),
		// Last, so a value saved by 2.0.4 wins over today's field default for the same query key.
		...engines.flatMap((engine) =>
			legacyCollections(engine.resource.value as string, engine.properties).map((property) =>
				withShow(property, { ...v1, resource: [engine.resource.value as string] }),
			),
		),
	];
}

const firstEngine = (group: EngineGroup): string => group.engines[0];

// Version 2: the resource is an engine family (Google, Google Maps, YouTube...)
// and the operation is the engine, so n8n lists the actions under a few headings.
function versionTwoProperties(): INodeProperties[] {
	const v2 = { '@version': [2] };
	return [
		{
			displayName: 'Resource',
			name: 'resource',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: v2 },
			options: ENGINE_GROUPS.map((group) => ({ name: group.name, value: group.value })),
			default: 'googleSearch',
		},
		...ENGINE_GROUPS.map((group): INodeProperties => ({
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: { ...v2, resource: [group.value] } },
			options: group.engines.map((value) => searchOption(engineByValue.get(value)!.resource.name, value, value, value)),
			default: firstEngine(group),
		})),
		...engines.map((engine) => docsNotice(engine, { ...v2, operation: [engine.resource.value as string] })),
		// Engine fields show for their engine: v1 keys them on resource, v2 on operation.
		...engines.flatMap((engine) =>
			engine.properties.map((property) => withShow(property, { ...v2, operation: [engine.resource.value as string] }, 'resource')),
		),
	];
}

// Built once: n8n can instantiate the node class more than once.
const PROPERTIES: INodeProperties[] = [...versionOneProperties(), ...versionTwoProperties()];

export class SearchApi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'SearchApi',
		name: 'searchApi',
		icon: { light: 'file:searchApi.light.svg', dark: 'file:searchApi.dark.svg' },
		group: ['output'],
		version: [1, 2],
		defaultVersion: 2,
		description:
			'Access real-time search results from Google, Google Images, Google Maps, Google Shopping and more, plus AI answers with cited sources from Google AI Mode, ChatGPT, Gemini and Bing Copilot, and real estate listings from Zillow, Redfin and Realtor.com. Use this when you need current, up-to-date information, product searches, location data, property listings, or visual content that may not be available in your training data.',
		subtitle: '={{ $parameter["operation"] === "search" ? $parameter["resource"] : $parameter["operation"] }}',
		defaults: { name: 'SearchApi' },
		codex: {
			categories: ['Development', 'Communication', 'Utility'],
			alias: SEARCH_ALIASES,
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'searchApi', required: true }],
		usableAsTool: true,
		requestDefaults: {
			baseURL: 'https://www.searchapi.io/api/v1',
			method: 'GET',
			url: '/search',
			headers: { Accept: 'application/json' },
		},
		hints: [
			{
				message: "Hit SearchAPI's free 100-request quota? Check the Pricing page 📈",
				type: 'info',
				whenToDisplay: 'beforeExecution',
				location: 'inputPane',
			},
		],
		properties: PROPERTIES,
	};
}
