import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['zillow'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Zillow',
  value: 'zillow'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description: 'Location search query (e.g., "New York, NY", "Miami, FL", "10001"). Required unless Bounding Box, Polygon, or Latitude, Longitude and Radius are provided. Bounding Box, Polygon and the circle take precedence over the search query.',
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
    description: 'Type of listing to search for. Defaults to for_sale.',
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
        placeholder: '[[29.5326,-98.3887],[29.4456,-98.4757]]',
        description: 'Map area to search in. Format: [[ne_lat,ne_lng],[sw_lat,sw_lng]]. Cannot be used together with Polygon or Latitude, Longitude and Radius.',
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
        displayName: 'Polygon',
        name: 'polygon',
        type: 'string',
        default: '',
        placeholder: '[[29.4520,-98.4790],[29.4170,-98.4500],[29.3990,-98.5080]]',
        description: 'Shape to search in. Format: [[lat,lng],[lat,lng],[lat,lng],...] with 3 to 1000 points. The last point connects back to the first. Cannot be used together with Bounding Box or Latitude, Longitude and Radius. The node sends requests with a polygon as JSON via POST to avoid URL length limits.',
        routing: {
          request: {
            qs: {
              polygon: '={{$value}}',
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
          maxValue: 100,
        },
        default: 0,
        description: 'Radius of the circle in miles, up to 100. The circle cannot cross longitude 180 or reach a pole.',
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
        displayName: 'Baths Min',
        name: 'baths_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
          maxValue: 4,
        },
        default: 0,
        description: 'Minimum number of bathrooms, from 1 to 4',
        routing: {
          request: {
            qs: {
              baths_min: '={{$value || ""}}',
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
          maxValue: 5,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Minimum number of bedrooms, from 1 to 5',
        routing: {
          request: {
            qs: {
              beds_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Days On Zillow',
        name: 'days_on_zillow',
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
        description: 'Filter by time on Zillow',
        routing: {
          request: {
            qs: {
              days_on_zillow: '={{$value}}',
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
        description: 'Keyword search within listings (e.g., "pool", "MLS")',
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
        },
        default: 0,
        description: 'Maximum listing price, for sale and sold listings. Default is unlimited.',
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
        description: 'Minimum listing price, for sale and sold listings',
        routing: {
          request: {
            qs: {
              price_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Rent Max',
        name: 'rent_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Maximum monthly rent, for rental listings. Default is unlimited.',
        routing: {
          request: {
            qs: {
              rent_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Rent Min',
        name: 'rent_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description: 'Minimum monthly rent, for rental listings',
        routing: {
          request: {
            qs: {
              rent_min: '={{$value || ""}}',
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
          { name: 'Lot Size', value: 'lot_size' },
          { name: 'Newest', value: 'newest' },
          { name: 'Payment (High to Low)', value: 'payment_desc' },
          { name: 'Payment (Low to High)', value: 'payment_asc' },
          { name: 'Price (High to Low)', value: 'price_desc' },
          { name: 'Price (Low to High)', value: 'price_asc' },
          { name: 'Relevance', value: 'relevance' },
          { name: 'Square Feet', value: 'sqft' },
          { name: 'Zestimate (High to Low)', value: 'zestimate_desc' },
          { name: 'Zestimate (Low to High)', value: 'zestimate_asc' },
        ],
        default: 'relevance',
        description: 'Sort order for search results. Price and payment sorts return the same order, by list price on sale and sold listings and by monthly rent on rentals.',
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
        description: 'Maximum square footage. Default is unlimited.',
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
        description: 'Minimum square footage',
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
        description: 'Maximum year built. Default is unlimited.',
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
        description: 'Minimum year built',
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
        description: 'Whether to show only properties with air conditioning',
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
        description: 'Whether to show only properties with a basement',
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
        description: 'Whether to show only properties with a garage',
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
        description: 'Whether to show only properties with a pool',
        routing: {
          request: {
            qs: {
              has_pool: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is 3D Home',
        name: 'is_3d_home',
        type: 'boolean',
        default: false,
        description: 'Whether to show only properties with a 3D tour',
        routing: {
          request: {
            qs: {
              is_3d_home: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Coming Soon',
        name: 'is_coming_soon',
        type: 'boolean',
        default: false,
        description: 'Whether to include coming soon listings. Zillow includes them by default, so add this and leave it off to leave them out. Ignored when Listing Status is Pending.',
        routing: {
          request: {
            qs: {
              is_coming_soon: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is New Construction',
        name: 'is_new_construction',
        type: 'boolean',
        default: false,
        description: 'Whether to show only new construction properties',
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
        description: 'Whether to show only properties with upcoming open houses',
        routing: {
          request: {
            qs: {
              is_open_house: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Pending',
        name: 'is_pending',
        type: 'boolean',
        default: false,
        description: 'Whether to include pending and under contract listings',
        routing: {
          request: {
            qs: {
              is_pending: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Price Reduced',
        name: 'is_price_reduced',
        type: 'boolean',
        default: false,
        description: 'Whether to show only homes whose price has been reduced',
        routing: {
          request: {
            qs: {
              is_price_reduced: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Is Single Story',
        name: 'is_single_story',
        type: 'boolean',
        default: false,
        description: 'Whether to show only single-story properties',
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
        description: 'Whether to show only waterfront properties',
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
          maxValue: 24,
          numberPrecision: 0,
        },
        default: 1,
        description: 'Indicates which page of results to return. Maximum is 24. Defaults to 1.',
        routing: {
          request: {
            qs: {
              page: '={{$value}}',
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

export const zillow = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/zillow-api',
};
