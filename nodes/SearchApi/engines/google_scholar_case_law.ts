import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['google_scholar_case_law'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Scholar Case Law',
  value: 'google_scholar_case_law'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Case Law ID',
    name: 'caselaw_id',
    type: 'string',
    required: true,
    default: '',
    description: 'The Google Scholar case identifier of the opinion to return. Take the value from organic_results.caselaw_id in a Google Scholar response searched in case-law mode, through the Patents and Case Law filter, or from referenced_cases.caselaw_id in another Google Scholar Case Law response.',
    displayOptions,
    routing: {
      request: {
        qs: {
          caselaw_id: '={{$value}}',
        },
      },
    },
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

export const google_scholar_case_law = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-scholar-case-law-api',
};
