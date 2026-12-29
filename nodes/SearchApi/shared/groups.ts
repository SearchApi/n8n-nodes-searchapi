// Node version 2 groups the engines by family, like the docs sidebar on
// searchapi.io. n8n shows one heading per group in its actions panel.
// Group values are camelCase so they never match a version 1 engine value:
// n8n looks up the action name by resource and would pick the v1 operation.
export interface EngineGroup {
	name: string;
	value: string;
	engines: string[];
}

export const ENGINE_GROUPS: EngineGroup[] = [
	{
		name: 'Google',
		value: 'googleSearch',
		engines: ['google', 'google_rank_tracking', 'google_ai_mode', 'google_ai_overview', 'google_images', 'google_news', 'google_scholar', 'google_jobs'],
	},
	{
		name: 'Google Maps',
		value: 'googleMaps',
		engines: ['google_maps', 'google_maps_place', 'google_maps_reviews', 'google_maps_photos', 'google_maps_directions'],
	},
	{
		name: 'Google Shopping',
		value: 'googleShopping',
		engines: ['google_shopping', 'google_shopping_autocomplete', 'google_shopping_filters'],
	},
	{
		name: 'Google Flights & Hotels',
		value: 'googleTravel',
		engines: ['google_flights', 'google_flights_calendar', 'google_flights_location_search', 'google_hotels', 'google_hotels_property', 'google_hotels_autocomplete'],
	},
	{
		name: 'Google Ads Transparency',
		value: 'googleAds',
		engines: ['google_ads_transparency_center', 'google_ads_transparency_center_advertiser_search', 'google_ads_transparency_center_ad_details', 'google_ads_advertiser_info'],
	},
	{
		name: 'Google Trends',
		value: 'googleTrends',
		engines: ['google_trends', 'google_trends_trending_now', 'google_trends_trending_now_news', 'google_trends_autocomplete'],
	},
	{ name: 'Bing', value: 'bingSearch', engines: ['bing', 'bing_news', 'bing_copilot'] },
	{ name: 'ChatGPT & Gemini', value: 'aiAssistants', engines: ['chatgpt', 'gemini'] },
	{ name: 'DuckDuckGo', value: 'duckDuckGo', engines: ['duckduckgo', 'duckduckgo_light', 'duckduckgo_images', 'duckduckgo_videos'] },
	{ name: 'Yandex', value: 'yandexSearch', engines: ['yandex', 'yandex_reverse_image'] },
	{ name: 'Baidu', value: 'baiduSearch', engines: ['baidu'] },
	{
		name: 'YouTube',
		value: 'youTube',
		engines: ['youtube', 'youtube_video', 'youtube_channel', 'youtube_channel_videos', 'youtube_comments', 'youtube_transcripts', 'youtube_trends'],
	},
	{
		name: 'TikTok',
		value: 'tikTok',
		engines: ['tiktok_profile', 'tiktok_ads_library', 'tiktok_ads_library_advertiser_search', 'tiktok_ads_library_ad_details'],
	},
	{
		name: 'Meta Ad Library',
		value: 'metaAdLibrary',
		engines: ['meta_ad_library', 'meta_ad_library_ad_details', 'meta_ad_library_page_info', 'meta_ad_library_page_search'],
	},
	{ name: 'Instagram', value: 'instagram', engines: ['instagram_profile'] },
	{ name: 'LinkedIn', value: 'linkedIn', engines: ['linkedin_ad_library'] },
	{ name: 'Real Estate', value: 'realEstate', engines: ['zillow', 'redfin_search', 'realtor_search'] },
	{ name: 'Amazon', value: 'amazon', engines: ['amazon_search', 'amazon_product', 'amazon_offers'] },
	{ name: 'Jobs', value: 'jobs', engines: ['linkedin_jobs', 'linkedin_job_details', 'indeed_jobs', 'glassdoor_jobs'] },
];

// Search words for the n8n node search. n8n only matches the node name and these
// aliases, and its public catalog reads them from the node description, not from
// the .node.json codex file.
export const SEARCH_ALIASES = [
	'SERP',
	'Web Search',
	'Search Engine',
	'Google Search',
	'Google AI Mode',
	'Google AI Overview',
	'Rank Tracking',
	'Google Images',
	'Google News',
	'Google Jobs',
	'Google Scholar',
	'Google Maps',
	'Google Maps Reviews',
	'Google Shopping',
	'Google Flights',
	'Google Hotels',
	'Google Ads Transparency',
	'Google Trends',
	'Trending Searches',
	'Bing',
	'Bing Copilot',
	'ChatGPT',
	'Gemini',
	'DuckDuckGo',
	'Yandex',
	'Reverse Image Search',
	'Baidu',
	'YouTube',
	'YouTube Transcript',
	'YouTube Comments',
	'TikTok',
	'Instagram',
	'Meta Ad Library',
	'Facebook Ads',
	'LinkedIn Ads',
	'Ad Library',
	'Zillow',
	'Redfin',
	'Realtor',
	'Real Estate',
	'Homes',
	'Property',
	'Amazon',
	'Amazon Search',
	'Amazon Product',
	'Amazon Offers',
	'ASIN',
	'LinkedIn Jobs',
	'Indeed',
	'Glassdoor',
	'Job Search',
	'SERP API',
	'SEO',
	'Scraper',
	'AI Search',
	'Local Business Search',
	'Reviews',
	'Price Tracking',
	'Flights',
	'Hotels',
	'Transcript',
	'Academic',
	'Citations',
	'Research Papers',
];
