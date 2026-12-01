import { INodeType, INodeTypeDescription, INodeProperties, INodePropertyOptions, IHttpRequestOptions, IExecuteSingleFunctions, NodeConnectionTypes } from 'n8n-workflow';
import { google, google_images, google_maps, google_shopping, baidu, bing_news, google_rank_tracking, bing, google_maps_place, google_maps_reviews, google_maps_photos, google_maps_directions, google_ads_transparency_center, google_ads_transparency_center_advertiser_search, google_ads_transparency_center_ad_details, google_ads_advertiser_info, meta_ad_library, meta_ad_library_ad_details, meta_ad_library_page_info, meta_ad_library_page_search, youtube, youtube_video, youtube_channel, youtube_channel_videos, youtube_comments, youtube_transcripts, youtube_trends, google_shopping_autocomplete, google_shopping_filters, google_flights, google_flights_calendar, google_flights_location_search, google_hotels, google_hotels_property, google_hotels_autocomplete, google_news, google_jobs, tiktok_profile, instagram_profile, linkedin_ad_library, reddit_ad_library, tiktok_ads_library, tiktok_ads_library_advertiser_search, tiktok_ads_library_ad_details, yandex, yandex_reverse_image, duckduckgo, duckduckgo_light, duckduckgo_images, duckduckgo_videos, google_ai_mode, google_ai_overview, chatgpt, gemini, bing_copilot } from './engines';
import { ENGINE_ACTIONS } from './shared/actions';
import { ENGINE_GROUPS, SEARCH_ALIASES } from './shared/groups';

interface Engine {
	resource: INodePropertyOptions;
	properties: INodeProperties[];
	docsUrl: string;
}

const engines: Engine[] = [google, google_rank_tracking, bing, baidu, yandex, duckduckgo, duckduckgo_light, google_ai_mode, google_ai_overview, chatgpt, gemini, bing_copilot, google_images, duckduckgo_images, yandex_reverse_image, duckduckgo_videos, google_news, bing_news, google_jobs, google_maps, google_maps_place, google_maps_reviews, google_maps_photos, google_maps_directions, google_shopping, google_shopping_autocomplete, google_shopping_filters, google_flights, google_flights_calendar, google_flights_location_search, google_hotels, google_hotels_property, google_hotels_autocomplete, youtube, youtube_video, youtube_channel, youtube_channel_videos, youtube_comments, youtube_transcripts, youtube_trends, instagram_profile, tiktok_profile, google_ads_transparency_center, google_ads_transparency_center_advertiser_search, google_ads_transparency_center_ad_details, google_ads_advertiser_info, meta_ad_library, meta_ad_library_ad_details, meta_ad_library_page_info, meta_ad_library_page_search, linkedin_ad_library, reddit_ad_library, tiktok_ads_library, tiktok_ads_library_advertiser_search, tiktok_ads_library_ad_details];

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

const engineByValue = new Map(engines.map((engine) => [engine.resource.value as string, engine]));

function withShow(property: INodeProperties, show: Record<string, Array<string | number>>): INodeProperties {
	return {
		...property,
		displayOptions: { ...property.displayOptions, show: { ...property.displayOptions?.show, ...show } },
	};
}

function docsNotice(engine: Engine, show: Record<string, Array<string | number>>): INodeProperties {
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
			const engineAction = ENGINE_ACTIONS[engine.resource.value as string];
			return {
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { ...v1, resource: [engine.resource.value as string] } },
				options: [
					{
						name: 'Search',
						value: 'search',
						action: engineAction.action,
						description: engineAction.description,
						routing: {
							request: { qs: { engine: '={{ $parameter["resource"] }}' } },
							send: { preSend: [stripEmptyQueryParams] },
						},
					},
				],
				default: 'search',
			};
		}),
		...engines.map((engine) => docsNotice(engine, { ...v1, resource: [engine.resource.value as string] })),
		...engines.flatMap((engine) => engine.properties.map((property) => withShow(property, v1))),
	];
}

const firstEngine = (group: (typeof ENGINE_GROUPS)[number]): string => group.engines[0];

// Version 2: the resource is an engine family (Google, Google Maps, YouTube...)
// and the operation is the engine, so n8n lists the actions under a few headings.
function versionTwoProperties(): INodeProperties[] {
	const v2 = { '@version': [2] };
	const toOperation = (property: INodeProperties): INodeProperties => {
		const { resource, ...rest } = property.displayOptions?.show ?? {};
		return {
			...property,
			displayOptions: { ...property.displayOptions, show: { ...rest, ...v2, operation: resource ?? [] } },
		};
	};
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
			options: group.engines.map((value) => ({
				name: engineByValue.get(value)!.resource.name,
				value,
				action: ENGINE_ACTIONS[value].action,
				description: ENGINE_ACTIONS[value].description,
				routing: {
					request: { qs: { engine: value } },
					send: { preSend: [stripEmptyQueryParams] },
				},
			})),
			default: firstEngine(group),
		})),
		...engines.map((engine) => docsNotice(engine, { ...v2, operation: [engine.resource.value as string] })),
		...engines.flatMap((engine) => engine.properties.map(toOperation)),
	];
}

export class SearchApi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'SearchApi',
		name: 'searchApi',
		icon: { light: 'file:searchApi.light.svg', dark: 'file:searchApi.dark.svg' },
		group: ['output'],
		version: [1, 2],
		defaultVersion: 2,
		description:
			'Access real-time search results from Google, Google Images, Google Maps, Google Shopping and more, plus AI answers with cited sources from Google AI Mode, ChatGPT, Gemini and Bing Copilot. Use this when you need current, up-to-date information, product searches, location data, or visual content that may not be available in your training data.',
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
		properties: [...versionOneProperties(), ...versionTwoProperties()],
	};
}
