import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['glassdoor_jobs'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Glassdoor Jobs',
  value: 'glassdoor_jobs',
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description:
      'Keywords to search for, such as a job title, a skill or a company name. At least one of Search Query, Location and Company ID is required.',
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
          { name: '0 Miles', value: 0 },
          { name: '10 Miles', value: 10 },
          { name: '100 Miles', value: 100 },
          { name: '15 Miles', value: 15 },
          { name: '25 Miles', value: 25 },
          { name: '5 Miles', value: 5 },
          { name: '50 Miles', value: 50 },
          { name: 'Default', value: '' },
        ],
        default: '',
        description:
          'Search radius around Location. Requires Location.',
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
        placeholder: 'Austin, TX',
        description:
          'City, state or country to search in, such as "Austin, TX" or "United Kingdom". A search of a whole country needs a Search Query or Company ID to be reliable. Without a location, jobs come from the United States.',
        routing: {
          request: {
            qs: {
              location: '={{$value}}',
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
        placeholder: '9079',
        description:
          'Glassdoor company ID, the number after E in its Glassdoor URL. For example, 9079 for glassdoor.com/Reviews/Google-Reviews-E9079.htm.',
        routing: {
          request: {
            qs: {
              company_id: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Company Size',
        name: 'company_size',
        type: 'options',
        options: [
          { name: 'Any', value: '' },
          { name: 'Huge (Over 5,000)', value: 'huge' },
          { name: 'Large (1,001 to 5,000)', value: 'large' },
          { name: 'Medium (501 to 1,000)', value: 'medium' },
          { name: 'Small (201 to 500)', value: 'small' },
          { name: 'Tiny (1 to 200 Employees)', value: 'tiny' },
        ],
        default: '',
        description:
          'Number of employees at the hiring company',
        routing: {
          request: {
            qs: {
              company_size: '={{$value}}',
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
          'Whether to apply Glassdoor\'s Easy Apply filter. Other jobs can still appear, so check is_easy_apply of each job for a strict match.',
        routing: {
          request: {
            qs: {
              is_easy_apply: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Experience Level',
        name: 'experience_level',
        type: 'options',
        options: [
          { name: 'Any', value: '' },
          { name: 'Director', value: 'director' },
          { name: 'Entry Level', value: 'entry_level' },
          { name: 'Executive', value: 'executive' },
          { name: 'Internship', value: 'internship' },
          { name: 'Mid-Senior Level', value: 'mid_senior_level' },
        ],
        default: '',
        description:
          'Seniority level of the job',
        routing: {
          request: {
            qs: {
              experience_level: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Job Type',
        name: 'job_type',
        type: 'options',
        options: [
          { name: 'Any', value: '' },
          { name: 'Apprenticeship', value: 'apprenticeship' },
          { name: 'Contract', value: 'contract' },
          { name: 'Full Time', value: 'full_time' },
          { name: 'Internship', value: 'internship' },
          { name: 'Part Time', value: 'part_time' },
          { name: 'Temporary', value: 'temporary' },
        ],
        default: '',
        description:
          'Employment type of the job',
        routing: {
          request: {
            qs: {
              job_type: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Minimum Company Rating',
        name: 'min_rating',
        type: 'options',
        options: [
          { name: '1 Star', value: 1 },
          { name: '2 Stars', value: 2 },
          { name: '3 Stars', value: 3 },
          { name: '4 Stars', value: 4 },
          { name: 'Any', value: '' },
        ],
        default: '',
        description:
          'Glassdoor\'s minimum company rating filter. Lower-rated companies can still appear, so check company_rating of each job for a strict match.',
        routing: {
          request: {
            qs: {
              min_rating: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Remote',
        name: 'is_remote',
        type: 'boolean',
        default: false,
        description:
          'Whether to return only remote jobs',
        routing: {
          request: {
            qs: {
              is_remote: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Salary Max',
        name: 'salary_max',
        type: 'number',
        typeOptions: {
          maxValue: 10000000,
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description:
          'Highest median yearly pay, such as 150000. Must be at least Salary Min. Leave at 0 for no limit.',
        routing: {
          request: {
            qs: {
              salary_max: '={{$value == 0 ? "" : $value}}',
            },
          },
        },
      },
      {
        displayName: 'Salary Min',
        name: 'salary_min',
        type: 'number',
        typeOptions: {
          maxValue: 10000000,
          minValue: 0,
          numberPrecision: 0,
        },
        default: 0,
        description:
          'Lowest median yearly pay, such as 80000. Jobs without pay information can still appear. Leave at 0 for no limit.',
        routing: {
          request: {
            qs: {
              salary_min: '={{$value == 0 ? "" : $value}}',
            },
          },
        },
      },
      {
        displayName: 'Sort By',
        name: 'sort_by',
        type: 'options',
        options: [
          { name: 'Date', value: 'date' },
          { name: 'Relevance', value: 'relevance' },
        ],
        default: 'relevance',
        description:
          'Order of the jobs. Date is not strictly newest first, so set Time Period to get only recent jobs.',
        routing: {
          request: {
            qs: {
              sort_by: '={{$value}}',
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
          { name: 'Last 2 Weeks', value: 'last_2_weeks' },
          { name: 'Last 3 Days', value: 'last_3_days' },
          { name: 'Last Day', value: 'last_day' },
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
        displayName: 'Next Page Token',
        name: 'next_page_token',
        type: 'string',
        typeOptions: {
          password: true,
        },
        default: '',
        description:
          'Token for the next page, from pagination.next_page_token of the previous page. Send it with the same search parameters. Each page holds up to 30 jobs.',
        routing: {
          request: {
            qs: {
              next_page_token: '={{$value}}',
            },
          },
        },
      },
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
        description:
          'Whether to keep no copy of this search. Its parameters, HTML and JSON response are not stored or logged, and it returns no debug link. Operational metadata such as the engine, status and timing may still be recorded. Enterprise plans only.',
        routing: {
          request: {
            qs: {
              zero_retention: '={{$value}}',
            },
          },
        },
      },
    ],
    displayOptions,
  },
];

export const glassdoor_jobs = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/glassdoor-jobs-api',
};
