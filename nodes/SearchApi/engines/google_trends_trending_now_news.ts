import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

const displayOptions = {
  show: {
    resource: ['google_trends_trending_now_news'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Trends Trending Now News',
  value: 'google_trends_trending_now_news'
};

const properties: INodeProperties[] = [
  {
    displayName: 'News Token',
    name: 'news_token',
    type: 'string',
    required: true,
    typeOptions: { password: true },
    default: '',
    description: 'The news_token of a trend from a recent Google Trends Trending Now response. If the request returns no results, get a fresh token for the trend.',
    displayOptions,
    routing: {
      request: {
        qs: {
          news_token: '={{$value}}',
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

export const google_trends_trending_now_news = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-trends-trending-now-news-api',
};
