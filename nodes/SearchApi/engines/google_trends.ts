import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['google_trends'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Trends',
  value: 'google_trends'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description: 'Up to 5 search terms separated by commas, such as Java,JavaScript,Python, each at most 100 characters. Required for Interest by Region, and for Interest Over Time unless a category is set. Optional for Related Queries and Related Topics.',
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
    displayName: 'Data Type',
    name: 'data_type',
    type: 'options',
    required: true,
    options: [
      { name: 'Interest by Region', value: 'GEO_MAP' },
      { name: 'Interest Over Time', value: 'TIMESERIES' },
      { name: 'Related Queries', value: 'RELATED_QUERIES' },
      { name: 'Related Topics', value: 'RELATED_TOPICS' },
    ],
    default: 'TIMESERIES',
    description: 'The Google Trends data to get. Google Trends computes its values from a sample of searches, so identical requests can return different values, most of all for low-volume searches and city-level data.',
    displayOptions,
    routing: {
      request: {
        qs: {
          data_type: '={{$value}}',
        },
      },
    },
  },
  {
    displayName: 'Geographic Location',
    name: 'geographic_location',
    type: 'collection',
    placeholder: 'Add Geographic Location',
    default: {},
    options: [
      {
        displayName: 'Include Low Search Volume',
        name: 'include_low_search_volume',
        type: 'boolean',
        default: false,
        description: 'Whether to include locations with low search volume, like the option of the same name on Google Trends. It returns data for more locations, most of all with City resolution, but a small location can then get the top value of 100 and lower the values of large ones.',
        displayOptions: {
          show: {
            '/data_type': ['GEO_MAP'],
          },
        },
        routing: {
          request: {
            qs: {
              include_low_search_volume: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Location',
        name: 'geo',
        type: 'string',
        default: '',
        placeholder: 'US',
        description: 'The country, region or metro area to get data for, by its code: US, US-CA or US-CA-807. Leave empty for worldwide. Codes are listed at https://www.searchapi.io/docs/parameters/google-trends/geo.',
        routing: {
          request: {
            qs: {
              geo: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Resolution',
        name: 'region',
        type: 'options',
        options: [
          { name: 'Automatic', value: '' },
          { name: 'City', value: 'CITY' },
          { name: 'Country', value: 'COUNTRY' },
          { name: 'Metro Area', value: 'DMA' },
          { name: 'Region', value: 'REGION' },
        ],
        default: '',
        description: 'The level of the locations Interest by Region returns. Automatic uses City when a location is set and Country otherwise. Country works only worldwide. Google Trends often has no city data for a search. For a country such as US, Region has data more often. Region needs a country location such as US. It fails worldwide and with US-CA.',
        displayOptions: {
          show: {
            '/data_type': ['GEO_MAP'],
          },
        },
        routing: {
          request: {
            qs: {
              region: '={{$value}}',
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
    placeholder: 'Add Filter',
    default: {},
    options: [
      {
        displayName: 'Category',
        name: 'cat',
        type: 'string',
        default: '0',
        description: 'The category ID to search in, such as 3 for Arts & Entertainment. Defaults to 0, all categories. IDs are listed at https://www.searchapi.io/docs/parameters/google-trends/categories.',
        routing: {
          request: {
            qs: {
              cat: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Google Property',
        name: 'gprop',
        type: 'options',
        options: [
          { name: 'Google Images', value: 'images' },
          { name: 'Google News', value: 'news' },
          { name: 'Google Shopping', value: 'froogle' },
          { name: 'Web Search', value: '' },
          { name: 'YouTube', value: 'youtube' },
        ],
        default: '',
        description: 'The Google property whose searches are counted. Defaults to Web Search. Related Topics has no data for Google Images and Google Shopping. Related Queries works with both.',
        routing: {
          request: {
            qs: {
              gprop: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Time Range',
        name: 'time',
        type: 'string',
        default: 'today 12-m',
        description: 'The period to get data for: now 1-H, now 4-H, now 1-d, now 7-d, today 1-m, today 3-m, today 12-m, today 5-y or all (since 2004), or two dates such as 2019-01-01 2019-12-31. Two hours such as 2026-12-08T21 2026-12-09T04 select an hourly range within the past week. Defaults to today 12-m.',
        routing: {
          request: {
            qs: {
              time: '={{$value}}',
            },
          },
        },
      }
    ],
    displayOptions,
  },
  {
    displayName: 'Localization',
    name: 'localization',
    type: 'collection',
    placeholder: 'Add Localization',
    default: {},
    options: [
      {
        displayName: 'Time Zone Offset',
        name: 'tz',
        type: 'number',
        typeOptions: {
          minValue: -1439,
          maxValue: 1439,
        },
        default: 420,
        description: 'The time zone offset in minutes behind UTC, from -1439 to 1439, so 420 is UTC-7 and -120 is UTC+2. It shifts the time series, and an hourly range a lot. Defaults to 420.',
        routing: {
          request: {
            qs: {
              tz: '={{$value}}',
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

export const google_trends = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-trends',
};
