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

function isLiteralQuery(parameters: Record<string, unknown> | undefined, value: string): boolean {
	const params = parameters ?? {};
	const saved = [
		params.q,
		...Object.values(params)
			.filter((field): field is Record<string, unknown> => typeof field === 'object' && field !== null && !Array.isArray(field))
			.map((collection) => collection.q),
	].filter((q) => q !== undefined);
	return saved.includes(value) && !saved.some((q) => typeof q === 'string' && q.startsWith('='));
}

async function stripEmptyQueryParams(this: IExecuteSingleFunctions, requestOptions: IHttpRequestOptions): Promise<IHttpRequestOptions> {
	if (requestOptions.qs) {
		for (const key of Object.keys(requestOptions.qs)) {
			const rawValue = requestOptions.qs[key];
			// A literal search query can have the same text as an agent placeholder.
			if (
				key === 'q' &&
				typeof rawValue === 'string' &&
				AI_AGENT_PLACEHOLDER_STRINGS.includes(rawValue) &&
				isLiteralQuery(this.getNode().parameters, rawValue)
			) {
				continue;
			}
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

// These engines document POST for continuation tokens and polygons that can outgrow URL limits.
// Send the cleaned search parameters together, without retrying a billable request.
async function postLongParams(this: IExecuteSingleFunctions, requestOptions: IHttpRequestOptions): Promise<IHttpRequestOptions> {
	const { qs } = requestOptions;
	const isTokenPage = qs?.next_page_token && (qs.engine === 'youtube_channel_videos' || qs.engine === 'meta_ad_library');
	const isPolygonSearch = qs?.polygon && qs.engine === 'zillow';
	if (isTokenPage || isPolygonSearch) {
		requestOptions.method = 'POST';
		requestOptions.headers = { ...requestOptions.headers, 'Content-Type': 'application/json' };
		requestOptions.body = qs;
		delete requestOptions.qs;
	}
	return requestOptions;
}

const SEND = { preSend: [stripEmptyQueryParams, postLongParams] };

// A v2 operation option: calls the search endpoint with this engine.
function engineOption(engine: string): INodePropertyOptions {
	return {
		name: engineByValue.get(engine)!.resource.name,
		value: engine,
		action: ENGINE_ACTIONS[engine].action,
		description: ENGINE_ACTIONS[engine].description,
		routing: { request: { qs: { engine } }, send: SEND },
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

// Version 1: the resource is the engine and a single 'search' operation sends
// it. Kept as is so saved workflows keep working.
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
		// One operation for every engine, with no resource filter. n8n before the
		// version-aware actions panel (the 1.x line) ignores '@version' and would list
		// a per-engine v1 operation next to v2's, creating empty v1-style nodes.
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: v1 },
			options: [
				{
					name: 'Search',
					value: 'search',
					action: 'Search',
					description: 'Run a search with the selected engine',
					routing: { request: { qs: { engine: '={{ $parameter["resource"] }}' } }, send: SEND },
				},
			],
			default: 'search',
		},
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
			options: group.engines.map(engineOption),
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
			"Search Google, Maps, Shopping, YouTube, jobs, flights, homes and more in real time. Get AI answers with cited sources from ChatGPT, Gemini and Google AI Mode. Use it for current info beyond your model's knowledge.",
		subtitle: '={{ $parameter["operation"] === "search" ? $parameter["resource"] : $parameter["operation"] }}',
		defaults: { name: 'SearchApi' },
		codex: {
			categories: ['Development', 'Marketing & Content', 'Communication', 'Utility'],
			alias: SEARCH_ALIASES,
			// Setting codex here makes n8n skip SearchApi.node.json, so the links live here too.
			resources: {
				primaryDocumentation: [{ url: 'https://www.searchapi.io/docs/google' }],
				credentialDocumentation: [{ url: 'https://www.searchapi.io/users/sign_up' }],
			},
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
		properties: PROPERTIES,
	};
}
