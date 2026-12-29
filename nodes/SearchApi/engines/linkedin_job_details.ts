import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['linkedin_job_details'],
  },
};

const resource: INodePropertyOptions = {
  name: 'LinkedIn Job Details',
  value: 'linkedin_job_details',
};

const properties: INodeProperties[] = [
  {
    displayName: 'Job ID',
    name: 'job_id',
    type: 'string',
    required: true,
    default: '',
    placeholder: '4470016722',
    description:
      'LinkedIn job ID, the job_id of a job in a recent LinkedIn Jobs response',
    displayOptions,
    routing: {
      request: {
        qs: {
          job_id: '={{$value}}',
        },
      },
    },
  },
];

export const linkedin_job_details = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/linkedin-job-details-api',
};
