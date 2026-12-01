import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['realtor_search'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Realtor.com Search',
  value: 'realtor_search'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description: 'Location to search in the United States: a city and state, ZIP code, neighborhood, county, state or school district (e.g., "Seattle, WA", "98101", "King County, WA"). A two-letter state code searches the whole state. Required unless Bounding Box, or Latitude, Longitude and Radius are provided. Cannot exceed 100 characters.',
    displayOptions,
    routing: {
      request: {
        qs: {
          q: '={{$value}}',
        },
      },
    },
  },
  {
    displayName: 'Listing Status',
    name: 'listing_status',
    type: 'options',
    options: [
      { name: 'For Rent', value: 'for_rent' },
      { name: 'For Sale', value: 'for_sale' },
      { name: 'Pending', value: 'pending' },
      { name: 'Sold', value: 'sold' },
    ],
    default: 'for_sale',
    description: 'Type of listing to search for. For Sale includes pending and contingent sales, and Pending returns only those. Defaults to for_sale.',
    displayOptions,
    routing: {
      request: {
        qs: {
          listing_status: '={{$value}}',
        },
      },
    },
  },
  {
    displayName: 'Map Area',
    name: 'map_area',
    type: 'collection',
    placeholder: 'Add Map Area',
    default: {},
    options: [
      {
        displayName: 'Bounding Box',
        name: 'bounding_box',
        type: 'string',
        default: '',
        placeholder: '[[47.63,-122.32],[47.60,-122.36]]',
        description: 'Map area to search in. Format: [[ne_lat,ne_lng],[sw_lat,sw_lng]]. Cannot be used together with Search Query or with Latitude, Longitude and Radius.',
        routing: {
          request: {
            qs: {
              bounding_box: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Latitude',
        name: 'lat',
        type: 'number',
        typeOptions: {
          minValue: -90,
          maxValue: 90,
          numberPrecision: 6,
        },
        default: 0,
        description: 'Latitude of the center of a circle to search in. Use it with Longitude and Radius.',
        routing: {
          request: {
            qs: {
              lat: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Longitude',
        name: 'lon',
        type: 'number',
        typeOptions: {
          minValue: -180,
          maxValue: 180,
          numberPrecision: 6,
        },
        default: 0,
        description: 'Longitude of the center of the circle. Use it with Latitude and Radius.',
        routing: {
          request: {
            qs: {
              lon: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Radius',
        name: 'radius',
        type: 'number',
        typeOptions: {
          minValue: 0,
          maxValue: 50,
        },
        default: 0,
        description: 'Radius in miles, up to 50. With Latitude and Longitude it is the radius of the circle, and with Search Query it widens the location by this many miles.',
        routing: {
          request: {
            qs: {
              radius: '={{$value || ""}}',
            },
          },
        },
      }
    ],
    displayOptions,
  },
  {
    displayName: 'Filters',
    name: 'filters',
    type: 'collection',
    placeholder: 'Add Filters',
    default: {},
    options: [
      {
        displayName: 'Baths Max',
        name: 'baths_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Maximum number of bathrooms',
        routing: {
          request: {
            qs: {
              baths_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Baths Min',
        name: 'baths_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Minimum number of bathrooms',
        routing: {
          request: {
            qs: {
              baths_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Beds Max',
        name: 'beds_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Maximum number of bedrooms',
        routing: {
          request: {
            qs: {
              beds_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Beds Min',
        name: 'beds_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Minimum number of bedrooms',
        routing: {
          request: {
            qs: {
              beds_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Days On Realtor',
        name: 'days_on_realtor',
        type: 'options',
        options: [
          { name: '1 Day', value: '1' },
          { name: '12 Months', value: '12m' },
          { name: '14 Days', value: '14' },
          { name: '24 Months', value: '24m' },
          { name: '30 Days', value: '30' },
          { name: '36 Months', value: '36m' },
          { name: '6 Months', value: '6m' },
          { name: '7 Days', value: '7' },
          { name: '90 Days', value: '90' },
          { name: 'Any', value: '' },
        ],
        default: '',
        description: 'Only listings added within this time. On sold listings, only homes sold within that time.',
        routing: {
          request: {
            qs: {
              days_on_realtor: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'HOA Max',
        name: 'hoa_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Maximum monthly HOA fee in US dollars. 0 keeps homes without an HOA fee.',
        routing: {
          request: {
            qs: {
              hoa_max: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Home Type',
        name: 'home_type',
        type: 'multiOptions',
        options: [
          { name: 'Apartment', value: 'apartment' },
          { name: 'Condo', value: 'condo' },
          { name: 'Farm', value: 'farm' },
          { name: 'House', value: 'house' },
          { name: 'Land', value: 'land' },
          { name: 'Manufactured', value: 'manufactured' },
          { name: 'Multi-Family', value: 'multi_family' },
          { name: 'Townhouse', value: 'townhouse' },
        ],
        default: [],
        description: 'Property types to include. All types are included by default.',
        routing: {
          request: {
            qs: {
              home_type: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Keywords',
        name: 'keywords',
        type: 'string',
        default: '',
        description: 'Comma-separated keywords the listing must mention',
        routing: {
          request: {
            qs: {
              keywords: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Lot Size Max',
        name: 'lot_size_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Maximum lot size in square feet. Default is unlimited.',
        routing: {
          request: {
            qs: {
              lot_size_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Lot Size Min',
        name: 'lot_size_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Minimum lot size in square feet',
        routing: {
          request: {
            qs: {
              lot_size_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Parking Spots',
        name: 'parking_spots',
        type: 'number',
        typeOptions: {
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Minimum number of garage spaces',
        routing: {
          request: {
            qs: {
              parking_spots: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Price Max',
        name: 'price_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Maximum price in US dollars, the monthly rent for rentals. Default is unlimited.',
        routing: {
          request: {
            qs: {
              price_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Price Min',
        name: 'price_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Minimum price in US dollars, the monthly rent for rentals',
        routing: {
          request: {
            qs: {
              price_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Sort By',
        name: 'sort_by',
        type: 'options',
        options: [
          { name: 'Baths', value: 'baths' },
          { name: 'Beds', value: 'beds' },
          { name: 'Last Updated', value: 'last_updated' },
          { name: 'Lot Size', value: 'lot_size' },
          { name: 'Newest', value: 'newest' },
          { name: 'Photo Count', value: 'photo_count' },
          { name: 'Price (High to Low)', value: 'price_desc' },
          { name: 'Price (Low to High)', value: 'price_asc' },
          { name: 'Relevance', value: 'relevance' },
          { name: 'Square Feet', value: 'sqft' },
        ],
        default: 'relevance',
        description: 'Sort order. When not set, Realtor.com\'s relevance order is used, or the newest sale first on sold listings. On sold listings, Newest and the price sorts use the sale.',
        routing: {
          request: {
            qs: {
              sort_by: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Sqft Max',
        name: 'sqft_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Maximum living area in square feet. Default is unlimited.',
        routing: {
          request: {
            qs: {
              sqft_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Sqft Min',
        name: 'sqft_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Minimum living area in square feet',
        routing: {
          request: {
            qs: {
              sqft_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Year Built Max',
        name: 'year_built_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Latest year built. Default is unlimited.',
        routing: {
          request: {
            qs: {
              year_built_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Year Built Min',
        name: 'year_built_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Earliest year built',
        routing: {
          request: {
            qs: {
              year_built_min: '={{$value || ""}}',
            },
          },
        },
      }
    ],
    displayOptions,
  },
  {
    displayName: 'Home Features',
    name: 'home_features',
    type: 'collection',
    placeholder: 'Add Home Features',
    default: {},
    options: [
      {
        displayName: 'Has AC',
        name: 'has_ac',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes with central air conditioning',
        routing: {
          request: {
            qs: {
              has_ac: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Has Basement',
        name: 'has_basement',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes with a basement',
        routing: {
          request: {
            qs: {
              has_basement: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Has Garage',
        name: 'has_garage',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes with a garage',
        routing: {
          request: {
            qs: {
              has_garage: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Has Pool',
        name: 'has_pool',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes with a swimming pool',
        routing: {
          request: {
            qs: {
              has_pool: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Cat Friendly',
        name: 'is_cat_friendly',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes that allow cats. Works only when Listing Status is For Rent.',
        routing: {
          request: {
            qs: {
              is_cat_friendly: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Dog Friendly',
        name: 'is_dog_friendly',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes that allow dogs. Works only when Listing Status is For Rent.',
        routing: {
          request: {
            qs: {
              is_dog_friendly: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Foreclosure',
        name: 'is_foreclosure',
        type: 'boolean',
        default: false,
        description: 'Whether to show only foreclosures',
        routing: {
          request: {
            qs: {
              is_foreclosure: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is New Construction',
        name: 'is_new_construction',
        type: 'boolean',
        default: false,
        description: 'Whether to show only new construction',
        routing: {
          request: {
            qs: {
              is_new_construction: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Open House',
        name: 'is_open_house',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes with an open house in the next 7 days',
        routing: {
          request: {
            qs: {
              is_open_house: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Single Story',
        name: 'is_single_story',
        type: 'boolean',
        default: false,
        description: 'Whether to show only single-story homes',
        routing: {
          request: {
            qs: {
              is_single_story: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Waterfront',
        name: 'is_waterfront',
        type: 'boolean',
        default: false,
        description: 'Whether to show only waterfront homes',
        routing: {
          request: {
            qs: {
              is_waterfront: '={{$value}}',
            },
          },
        },
      }
    ],
    displayOptions,
  },
  {
    displayName: 'Pagination',
    name: 'pagination',
    type: 'collection',
    placeholder: 'Add Pagination',
    default: {},
    options: [
      {
        displayName: 'Page Number',
        name: 'page',
        type: 'number',
        typeOptions: {
          minValue: 1,
          numberPrecision: 0,
        },
        default: 1,
        description: 'Indicates which page of results to return. Realtor.com returns at most the first 10,000 results of a search, so the last page is 10,000 divided by Results Per Page, rounded up. Defaults to 1.',
        routing: {
          request: {
            qs: {
              page: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Results Per Page',
        name: 'num',
        type: 'number',
        typeOptions: {
          minValue: 1,
          maxValue: 200,
          numberPrecision: 0,
        },
        default: 42,
        description: 'Number of properties per page, up to 200. Defaults to 42.',
        routing: {
          request: {
            qs: {
              num: '={{$value}}',
            },
          },
        },
      }
    ],
    displayOptions,
  },
  {
    displayName: 'Zero Data Retention',
    name: 'zero_data_retention',
    type: 'collection',
    placeholder: 'Add Zero Data Retention',
    default: {},
    options: [
      {
        displayName: 'Zero Retention',
        name: 'zero_retention',
        type: 'boolean',
        default: false,
        description: 'Whether to disable all logging and persistent storage. No request parameters, HTML, or JSON responses are stored or logged. Suitable for high-compliance use cases. Debugging and support may be limited while enabled.',
        routing: {
          request: {
            qs: {
              zero_retention: '={{$value}}',
            },
          },
        },
      }
    ],
    displayOptions,
  }
];

export const realtor_search = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/realtor-search-api',
};
