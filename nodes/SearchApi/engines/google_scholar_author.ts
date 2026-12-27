import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { languageOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['google_scholar_author'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Scholar Author',
  value: 'google_scholar_author'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Author ID',
    name: 'author_id',
    type: 'string',
    default: '',
    description: 'The Google Scholar author ID of the profile to return. Take the value from the author page URL, https://scholar.google.com/citations?user=author_id, or from an author link in a Google Scholar result. Note: Not required if the Citation ID parameter is being used on its own \u2014 either author_id or citation_id must be provided.',
    displayOptions,
    routing: {
      request: {
        qs: {
          author_id: '={{$value}}',
        },
      },
    },
  },
  {
    displayName: 'Citation ID',
    name: 'citation_id',
    type: 'string',
    default: '',
    description: 'Identifies one article or mandate of the author, and is required when Search Type is View Citation or View Mandate. Take the value from articles[].citation_id in a response that used the author ID on its own, from the mandates of a List Mandates response, or from the citation_for_view parameter of a Google Scholar page URL. It can also be used on its own, without the author ID.',
    displayOptions,
    routing: {
      request: {
        qs: {
          citation_id: '={{$value}}',
        },
      },
    },
  },
  {
    displayName: 'Localization',
    name: 'localization',
    type: 'collection',
    placeholder: 'Add Localization',
    default: {},
    options: [
      {
        displayName: 'Language',
        name: 'hl',
        type: 'options',
        options: languageOptions([
        'af', 'ak', 'sq', 'am', 'ar', 'hy', 'az', 'ban', 'eu', 'be', 'bem', 'bn', 'bs', 'br', 'bg', 'km',
        'ca', 'ceb', 'chr', 'ny', 'zh-cn', 'zh-tw', 'co', 'hr', 'cs', 'da', 'nl', 'en', 'eo', 'et', 'ee',
        'fo', 'fil', 'tl', 'fi', 'fr', 'fy', 'gaa', 'gl', 'ka', 'de', 'el', 'gn', 'gu', 'ht', 'ha', 'haw',
        'iw', 'hi', 'hu', 'is', 'ig', 'id', 'ia', 'ga', 'it', 'ja', 'jw', 'kn', 'kk', 'rw', 'rn', 'kg',
        'ko', 'kri', 'ku', 'ckb', 'ky', 'lo', 'la', 'lv', 'ln', 'lt', 'loz', 'lg', 'ach', 'mk', 'mg', 'my',
        'ms', 'ml', 'mt', 'mi', 'mr', 'mfe', 'mo', 'mn', 'sr-me', 'ne', 'pcm', 'nso', 'no', 'nn', 'oc',
        'or', 'om', 'ps', 'fa', 'pl', 'pt', 'pt-br', 'pt-pt', 'pa', 'qu', 'ro', 'rm', 'nyn', 'ru', 'gd',
        'sr', 'sr-latn', 'sh', 'st', 'tn', 'crs', 'sn', 'sd', 'si', 'sk', 'sl', 'so', 'es', 'es-419', 'su',
        'sw', 'sv', 'tg', 'ta', 'tt', 'te', 'th', 'ti', 'to', 'lua', 'tum', 'tr', 'tk', 'tw', 'ug', 'uk',
        'ur', 'uz', 'vi', 'cy', 'wo', 'xh', 'yi', 'yo', 'zu',
        ]),
        default: 'en',
        description: 'Sets the language of the Google Scholar interface, which also affects how some result text is returned. Defaults to en.',
        routing: {
          request: {
            qs: {
              hl: '={{$value}}',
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
        displayName: 'Agency ID',
        name: 'agencyid',
        type: 'string',
        default: '',
        description: 'Returns only the mandates of one funding agency, identified by its agency ID. Take the value from the mandates of a List Mandates response. Only used when Search Type is List Mandates.',
        routing: {
          request: {
            qs: {
              agencyid: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Search Type',
        name: 'view_op',
        type: 'options',
        options: [
          { name: 'Author Profile', value: '' },
          { name: 'List Co-Authors', value: 'list_colleagues' },
          { name: 'List Mandates', value: 'list_mandates' },
          { name: 'View Citation', value: 'view_citation' },
          { name: 'View Mandate', value: 'view_mandate' },
        ],
        default: '',
        description: 'Selects what the engine returns for the author. Defaults to the author profile with their articles and citation metrics. View Citation and View Mandate both need a Citation ID.',
        routing: {
          request: {
            qs: {
              view_op: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Sort By',
        name: 'sortby',
        type: 'options',
        options: [
          { name: 'Cited By', value: '' },
          { name: 'Publication Date', value: 'pubdate' },
          { name: 'Title', value: 'title' },
        ],
        default: '',
        description: 'Sorts the articles of the author. Defaults to the number of citations.',
        routing: {
          request: {
            qs: {
              sortby: '={{$value}}',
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
        description: 'Indicates which page of results to return. Defaults to 1. Only used when Search Type is the author profile or List Mandates.',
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
          maxValue: 100,
          numberPrecision: 0,
        },
        default: 20,
        description: 'Number of articles to return per page. Defaults to 20, and the API allows at most 100. Only used when Search Type is the author profile or List Mandates.',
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

export const google_scholar_author = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-scholar-author',
};
