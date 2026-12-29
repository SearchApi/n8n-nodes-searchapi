// What each engine shows in the n8n actions panel: n8n lists one action per
// operation option, so each engine gets a readable action name and a short
// description (v1: its 'search' option, v2: its engine option).
export interface EngineAction {
	action: string;
	description: string;
}

export const ENGINE_ACTIONS: Record<string, EngineAction> = {
	// Web search
	google: { action: 'Search Google', description: 'Get Google web results for a query, such as organic results, ads and answer boxes' },
	google_rank_tracking: { action: 'Track Google rankings', description: 'Get organic Google positions for a query to track where a site ranks' },
	bing: { action: 'Search Bing', description: 'Get Bing web results for a query' },
	baidu: { action: 'Search Baidu', description: 'Get Baidu web results for a query' },
	yandex: { action: 'Search Yandex', description: 'Get Yandex web results for a query' },
	duckduckgo: { action: 'Search DuckDuckGo', description: 'Get DuckDuckGo web results for a query' },
	duckduckgo_light: { action: 'Search DuckDuckGo Lite', description: 'Get results from the lightweight DuckDuckGo page' },

	// AI answers
	google_ai_mode: { action: 'Ask Google AI Mode', description: 'Get an AI answer from Google AI Mode with its cited sources' },
	google_ai_overview: { action: 'Get a Google AI Overview', description: 'Get the AI Overview Google shows for a query' },
	chatgpt: { action: 'Ask ChatGPT', description: 'Get a ChatGPT answer with its cited sources' },
	gemini: { action: 'Ask Gemini', description: 'Get a Gemini answer with its cited sources' },
	bing_copilot: { action: 'Ask Bing Copilot', description: 'Get a Bing Copilot answer with its cited sources' },

	// Images and video
	google_images: { action: 'Search Google Images', description: 'Get image results for a query' },
	duckduckgo_images: { action: 'Search DuckDuckGo Images', description: 'Get image results from DuckDuckGo' },
	yandex_reverse_image: { action: 'Search by image on Yandex', description: 'Find pages and similar images for an image URL' },
	duckduckgo_videos: { action: 'Search DuckDuckGo Videos', description: 'Get video results from DuckDuckGo' },

	// News and jobs
	google_news: { action: 'Search Google News', description: 'Get news articles for a query' },
	bing_news: { action: 'Search Bing News', description: 'Get news articles from Bing News' },
	google_jobs: { action: 'Search Google Jobs', description: 'Get job listings for a query and location' },
	linkedin_jobs: { action: 'Search LinkedIn Jobs', description: 'Get LinkedIn job listings for keywords, a location or a company' },
	linkedin_job_details: { action: 'Get a LinkedIn job', description: 'Get one LinkedIn job with its full description, pay range and applicant count' },
	indeed_jobs: { action: 'Search Indeed Jobs', description: 'Get Indeed job listings with salary and description for a query and location' },
	glassdoor_jobs: { action: 'Search Glassdoor Jobs', description: 'Get Glassdoor job listings with company rating and pay range' },

	// Academic
	google_scholar: { action: 'Search Google Scholar', description: 'Get academic papers with their citations, versions and US case law for a query' },

	// Maps and places
	google_maps: { action: 'Search Google Maps', description: 'Find businesses and places for a query and location' },
	google_maps_place: { action: 'Get a Google Maps place', description: 'Get details for one place, such as address, hours and rating' },
	google_maps_reviews: { action: 'Get Google Maps reviews', description: 'Get the reviews of a place' },
	google_maps_photos: { action: 'Get Google Maps photos', description: 'Get the photos of a place' },
	google_maps_directions: { action: 'Get Google Maps directions', description: 'Get routes between places' },

	// Shopping
	google_shopping: { action: 'Search Google Shopping', description: 'Get product listings with prices and sellers' },
	google_shopping_autocomplete: { action: 'Get Google Shopping suggestions', description: 'Get autocomplete suggestions for a shopping query' },
	google_shopping_filters: { action: 'Get Google Shopping filters', description: 'Get the filters available for a shopping search' },

	// Travel
	google_flights: { action: 'Search Google Flights', description: 'Get flights with prices for a route and dates' },
	google_flights_calendar: { action: 'Get Google Flights price calendar', description: 'Get flight prices across a range of dates' },
	google_flights_location_search: { action: 'Get Google Flights location suggestions', description: 'Get airport and city suggestions for a flight search' },
	google_hotels: { action: 'Search Google Hotels', description: 'Get hotels with prices for a location and dates' },
	google_hotels_property: { action: 'Get a Google Hotels property', description: 'Get details and prices for one hotel' },
	google_hotels_autocomplete: { action: 'Get Google Hotels suggestions', description: 'Get location and hotel suggestions for a hotel search' },

	// YouTube
	youtube: { action: 'Search YouTube', description: 'Get YouTube videos, channels and playlists for a query' },
	youtube_video: { action: 'Get a YouTube video', description: 'Get details for one video' },
	youtube_channel: { action: 'Get a YouTube channel', description: 'Get details for one channel' },
	youtube_channel_videos: { action: 'Get YouTube channel videos', description: 'Get the videos of a channel' },
	youtube_comments: { action: 'Get YouTube comments', description: 'Get the comments of a video' },
	youtube_transcripts: { action: 'Get a YouTube transcript', description: 'Get the transcript of a video' },
	youtube_trends: { action: 'Get YouTube trends', description: 'Get trending videos' },

	// Trends
	google_trends: { action: 'Get Google Trends data', description: 'Get interest over time or by region, or related queries and topics, for search terms' },
	google_trends_trending_now: { action: 'Get trending searches', description: 'Get the searches trending now on Google in a country' },
	google_trends_trending_now_news: { action: 'Get news for a trending search', description: 'Get the news articles of a trending search from its news token' },
	google_trends_autocomplete: { action: 'Get Google Trends suggestions', description: 'Get the topics and search terms Google Trends suggests for a query' },

	// Social profiles
	instagram_profile: { action: 'Get an Instagram profile', description: 'Get details for one Instagram profile' },
	tiktok_profile: { action: 'Get a TikTok profile', description: 'Get details for one TikTok profile' },

	// Ad libraries
	google_ads_transparency_center: { action: 'Search Google ads', description: 'Find ads in the Google Ads Transparency Center by advertiser or domain' },
	google_ads_transparency_center_advertiser_search: { action: 'Search Google advertisers', description: 'Find advertisers in the Google Ads Transparency Center' },
	google_ads_transparency_center_ad_details: { action: 'Get a Google ad', description: 'Get details for one ad in the Google Ads Transparency Center' },
	google_ads_advertiser_info: { action: 'Get Google advertiser info', description: 'Get details for the advertiser behind a Google ad' },
	meta_ad_library: { action: 'Search Meta ads', description: 'Find ads in the Meta Ad Library' },
	meta_ad_library_ad_details: { action: 'Get a Meta ad', description: 'Get details for one ad in the Meta Ad Library' },
	meta_ad_library_page_info: { action: 'Get a Meta advertiser page', description: 'Get details for a Facebook page that runs ads' },
	meta_ad_library_page_search: { action: 'Search Meta advertiser pages', description: 'Find Facebook pages that run ads' },
	linkedin_ad_library: { action: 'Search LinkedIn ads', description: 'Find ads in the LinkedIn Ad Library' },
	tiktok_ads_library: { action: 'Search TikTok ads', description: 'Find ads in the TikTok Ads Library' },
	tiktok_ads_library_advertiser_search: { action: 'Search TikTok advertisers', description: 'Find advertisers in the TikTok Ads Library' },
	tiktok_ads_library_ad_details: { action: 'Get a TikTok ad', description: 'Get details for one ad in the TikTok Ads Library' },

	// Real estate
	zillow: { action: 'Search Zillow', description: 'Get Zillow home listings for a location, with prices and details' },
	redfin_search: { action: 'Search Redfin', description: 'Get Redfin home listings for a location, with prices and details' },
	realtor_search: { action: 'Search Realtor.com', description: 'Get Realtor.com home listings for a location, with prices and details' },

	// Amazon
	amazon_search: { action: 'Search Amazon', description: 'Search Amazon products by keyword, category or seller, with prices and ratings' },
	amazon_product: { action: 'Get an Amazon product', description: 'Get full product details, pricing, variants and reviews for an Amazon ASIN' },
	amazon_offers: { action: 'Get Amazon offers', description: 'Get seller offers, conditions and shipping options for an Amazon ASIN' },
};
