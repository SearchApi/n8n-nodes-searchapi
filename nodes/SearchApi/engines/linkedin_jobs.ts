import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['linkedin_jobs'],
  },
};

const resource: INodePropertyOptions = {
  name: 'LinkedIn Jobs',
  value: 'linkedin_jobs',
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description:
      'Keywords to search for, such as a job title, a skill or a company name',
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
    displayName: 'Geographic Location',
    name: 'geographic_location',
    type: 'collection',
    placeholder: 'Add Geographic Location',
    default: {},
    options: [
      {
        displayName: 'Distance',
        name: 'distance',
        type: 'options',
        options: [
          { name: '10 Miles', value: '10' },
          { name: '100 Miles', value: '100' },
          { name: '25 Miles', value: '25' },
          { name: '50 Miles', value: '50' },
          { name: 'Default', value: '' },
        ],
        default: '',
        description:
          'Search radius around a city. LinkedIn uses 50 miles when it is not set and ignores it for a country. Requires Location or Location ID.',
        routing: {
          request: {
            qs: {
              distance: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Location',
        name: 'location',
        type: 'string',
        default: '',
        placeholder: 'Berlin',
        description:
          'City, region or country to search jobs in. Without Location or Location ID, jobs are searched worldwide.',
        routing: {
          request: {
            qs: {
              location: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Location ID',
        name: 'location_id',
        type: 'string',
        default: '',
        placeholder: '103644278',
        description:
          'LinkedIn location ID, the geoId value in a LinkedIn job search URL. For example, 103644278 is the United States. Use either Location or Location ID.',
        routing: {
          request: {
            qs: {
              location_id: '={{$value}}',
            },
          },
        },
      },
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
        displayName: 'Company ID',
        name: 'company_id',
        type: 'string',
        default: '',
        placeholder: '1035,1441',
        description:
          'LinkedIn company IDs separated by commas, up to 50. The filters block of a response lists the companies hiring for the search with their IDs.',
        routing: {
          request: {
            qs: {
              company_id: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Easy Apply',
        name: 'is_easy_apply',
        type: 'boolean',
        default: false,
        description:
          'Whether to return only Easy Apply jobs, which candidates apply to on LinkedIn',
        routing: {
          request: {
            qs: {
              is_easy_apply: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Time Period',
        name: 'time_period',
        type: 'options',
        options: [
          { name: 'Any', value: '' },
          { name: 'Last Day', value: 'last_day' },
          { name: 'Last Hour', value: 'last_hour' },
          { name: 'Last Month', value: 'last_month' },
          { name: 'Last Week', value: 'last_week' },
        ],
        default: '',
        description:
          'How recently the job was posted',
        routing: {
          request: {
            qs: {
              time_period: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Under 10 Applicants',
        name: 'has_under_10_applicants',
        type: 'boolean',
        default: false,
        description:
          'Whether to return only jobs with fewer than 10 applicants',
        routing: {
          request: {
            qs: {
              has_under_10_applicants: '={{$value}}',
            },
          },
        },
      },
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
          maxValue: 95,
          numberPrecision: 0,
        },
        default: 1,
        description:
          'Page of results, from 1 to 95. Page 1 returns up to 60 jobs and each later page up to 10.',
        routing: {
          request: {
            qs: {
              page: '={{$value}}',
            },
          },
        },
      },
    ],
    displayOptions,
  },
];

export const linkedin_jobs = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/linkedin-jobs-api',
};
