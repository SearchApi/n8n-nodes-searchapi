import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['redfin_search'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Redfin Search',
  value: 'redfin_search'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description: 'A city, ZIP code, neighborhood, county or state, such as "Seattle, WA" or "98101", or a Redfin city, neighborhood, county or ZIP code URL. URL filters, status paths, query parameters and fragments are not accepted. Required unless Bounding Box is provided.',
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
      { name: 'Coming Soon', value: 'coming_soon' },
      { name: 'For Sale', value: 'for_sale' },
      { name: 'Pending', value: 'pending' },
      { name: 'Sold', value: 'sold' },
    ],
    default: 'for_sale',
    description: 'Listing status to search. For Sale includes homes coming soon, and Pending includes contingent homes. Defaults to for_sale.',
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
        description: 'Map area to search, as [[north,east],[south,west]]: the top-right corner first, then the bottom-left corner. Required unless Search Query is provided.',
        routing: {
          request: {
            qs: {
              bounding_box: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Redfin Domain',
        name: 'redfin_domain',
        type: 'options',
        options: [
          { name: 'Redfin.ca', value: 'redfin.ca' },
          { name: 'Redfin.com', value: 'redfin.com' },
        ],
        default: 'redfin.com',
        description: 'Redfin site to search. Redfin.ca lists Canadian homes and is searched with Bounding Box. Defaults to redfin.com.',
        routing: {
          request: {
            qs: {
              redfin_domain: '={{$value}}',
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
        displayName: 'Baths Min',
        name: 'baths_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Minimum number of bathrooms, such as 1.5',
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
        description: 'Minimum number of bedrooms. 0 includes studios.',
        routing: {
          request: {
            qs: {
              beds_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Days On Redfin',
        name: 'days_on_redfin',
        type: 'options',
        options: [
          { name: '1 Day', value: 1 },
          { name: '14 Days', value: 14 },
          { name: '3 Days', value: 3 },
          { name: '30 Days', value: 30 },
          { name: '7 Days', value: 7 },
          { name: 'Any', value: '' },
        ],
        default: '',
        description: 'Keeps homes listed on Redfin for at most this many days',
        routing: {
          request: {
            qs: {
              days_on_redfin: '={{$value}}',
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
        description: 'Maximum monthly HOA fee. 0 keeps homes without an HOA fee.',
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
          { name: 'Co-Op', value: 'co_op' },
          { name: 'Condo', value: 'condo' },
          { name: 'House', value: 'house' },
          { name: 'Land', value: 'land' },
          { name: 'Manufactured', value: 'manufactured' },
          { name: 'Multi-Family', value: 'multi_family' },
          { name: 'Other', value: 'other' },
          { name: 'Townhouse', value: 'townhouse' },
        ],
        default: [],
        description: 'Home types to include. All types are included by default.',
        routing: {
          request: {
            qs: {
              home_type: '={{$value}}',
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
        description: 'Minimum lot size in square feet. An acre is 43560.',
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
        description: 'Minimum number of parking spots',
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
          numberPrecision: 0,
        },
        default: 0,
        description: 'Maximum price, in US dollars on redfin.com and Canadian dollars on redfin.ca. Default is unlimited.',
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
          numberPrecision: 0,
        },
        default: 0,
        description: 'Minimum price, in US dollars on redfin.com and Canadian dollars on redfin.ca',
        routing: {
          request: {
            qs: {
              price_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Sold Within Days',
        name: 'sold_within_days',
        type: 'options',
        options: [
          { name: '1095 Days', value: 1095 },
          { name: '180 Days', value: 180 },
          { name: '1825 Days', value: 1825 },
          { name: '30 Days', value: 30 },
          { name: '365 Days', value: 365 },
          { name: '7 Days', value: 7 },
          { name: '730 Days', value: 730 },
          { name: '90 Days', value: 90 },
        ],
        default: 90,
        description: 'Number of days back a sold search reaches. Applies to the Sold listing status only. Defaults to 90.',
        displayOptions: {
          show: {
            '/listing_status': ['sold'],
          },
        },
        routing: {
          request: {
            qs: {
              sold_within_days: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Sort By',
        name: 'sort_by',
        type: 'options',
        options: [
          { name: 'Lot Size', value: 'lot_size' },
          { name: 'Newest', value: 'newest' },
          { name: 'Price (High to Low)', value: 'price_desc' },
          { name: 'Price (Low to High)', value: 'price_asc' },
          { name: 'Price Per Square Foot', value: 'price_per_sqft' },
          { name: 'Recently Sold', value: 'recently_sold' },
          { name: 'Relevance', value: 'relevance' },
          { name: 'Square Feet', value: 'sqft' },
        ],
        default: 'relevance',
        description: 'Sort order. Newest puts the most recently listed homes first, Square Feet and Lot Size the largest first, Price Per Square Foot the lowest first, and Recently Sold the latest sales first in a sold search. Defaults to relevance.',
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
          numberPrecision: 0,
        },
        default: 0,
        description: 'Maximum interior size in square feet. Default is unlimited.',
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
          numberPrecision: 0,
        },
        default: 0,
        description: 'Minimum interior size in square feet',
        routing: {
          request: {
            qs: {
              sqft_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Stories Min',
        name: 'stories_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Minimum number of stories',
        routing: {
          request: {
            qs: {
              stories_min: '={{$value || ""}}',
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
        displayName: 'Has Garage',
        name: 'has_garage',
        type: 'boolean',
        default: false,
        description: 'Whether to keep only homes with a garage',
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
        description: 'Whether to keep only homes with a pool',
        routing: {
          request: {
            qs: {
              has_pool: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is New Construction',
        name: 'is_new_construction',
        type: 'boolean',
        default: false,
        description: 'Whether to keep only new construction homes',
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
        description: 'Whether to keep only homes with an upcoming open house',
        routing: {
          request: {
            qs: {
              is_open_house: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Waterfront',
        name: 'is_waterfront',
        type: 'boolean',
        default: false,
        description: 'Whether to keep only waterfront homes',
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
        description: 'Indicates which page of results to return. Each page holds Results Per Page homes. Defaults to 1.',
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
          maxValue: 350,
          numberPrecision: 0,
        },
        default: 40,
        description: 'Number of homes per page, up to 350. Defaults to 40.',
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

export const redfin_search = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/redfin-search-api',
};
