import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { languageOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['google_trends_autocomplete'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Trends Autocomplete',
  value: 'google_trends_autocomplete'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    required: true,
    default: '',
    description: 'The text to get Google Trends topic and search term suggestions for, at least 3 characters',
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
          'ca', 'ceb', 'chr', 'ny', 'zh-cn', 'zh-tw', 'co', 'hr', 'cs', 'da', 'nl', 'en', 'eo', 'et', 'ee', 'fo',
          'fil', 'tl', 'fi', 'fr', 'fy', 'gaa', 'gl', 'ka', 'de', 'el', 'gn', 'gu', 'ht', 'ha', 'haw', 'iw',
          'hi', 'hu', 'is', 'ig', 'id', 'ia', 'ga', 'it', 'ja', 'jw', 'kn', 'kk', 'rw', 'rn', 'kg', 'ko',
          'kri', 'ku', 'ckb', 'ky', 'lo', 'la', 'lv', 'ln', 'lt', 'loz', 'lg', 'ach', 'mk', 'mg', 'my', 'ms',
          'ml', 'mt', 'mi', 'mr', 'mfe', 'mo', 'mn', 'sr-me', 'ne', 'pcm', 'nso', 'no', 'nn', 'oc', 'or', 'om',
          'ps', 'fa', 'pl', 'pt', 'pt-br', 'pt-pt', 'pa', 'qu', 'ro', 'rm', 'nyn', 'ru', 'gd', 'sr', 'sr-latn', 'sh',
          'st', 'tn', 'crs', 'sn', 'sd', 'si', 'sk', 'sl', 'so', 'es', 'es-419', 'su', 'sw', 'sv', 'tg', 'ta',
          'tt', 'te', 'th', 'ti', 'to', 'lua', 'tum', 'tr', 'tk', 'tw', 'ug', 'uk', 'ur', 'uz', 'vi', 'cy',
          'wo', 'xh', 'yi', 'yo', 'zu',
        ]),
        default: 'en',
        description: 'The language of the suggestions. Defaults to English.',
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

export const google_trends_autocomplete = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-trends-autocomplete',
};
