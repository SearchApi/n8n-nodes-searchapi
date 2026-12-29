import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { countryOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['indeed_jobs'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Indeed Jobs',
  value: 'indeed_jobs',
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    required: true,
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
        displayName: 'Location',
        name: 'location',
        type: 'string',
        default: '',
        placeholder: 'Austin, TX',
        description:
          'City, region or ZIP code to search jobs in',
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
    displayName: 'Localization',
    name: 'localization',
    type: 'collection',
    placeholder: 'Add Localization',
    default: {},
    options: [
      {
        displayName: 'Country',
        name: 'gl',
        type: 'options',
        options: countryOptions([
          'us', 'gb', 'ca', 'au', 'ie', 'nz', 'in', 'sg', 'ph', 'my', 'hk', 'pk', 'de', 'fr', 'es', 'it',
          'nl', 'be', 'at', 'ch', 'pl', 'se', 'no', 'dk', 'fi', 'pt', 'ro', 'cz', 'hu', 'gr', 'br', 'mx',
          'ar', 'cl', 'co', 'pe', 'jp', 'kr', 'tr', 'ae', 'sa', 'za', 'ng', 'eg', 'il',
        ]),
        default: 'us',
        description:
          'Country whose Indeed site to search. Default is the United States.',
        routing: {
          request: {
            qs: {
              gl: '={{$value}}',
            },
          },
        },
      },
    ],
    displayOptions,
  },
];

export const indeed_jobs = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/indeed-jobs-api',
};
