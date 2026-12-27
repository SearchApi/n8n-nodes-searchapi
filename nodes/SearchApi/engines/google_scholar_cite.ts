import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { languageOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['google_scholar_cite'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Scholar Cite',
  value: 'google_scholar_cite'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Article Cite ID',
    name: 'data_cid',
    type: 'string',
    required: true,
    default: '',
    description: 'The cite ID of the article whose citations to return. Take the value from the data_cid field of an organic result in a Google Scholar response.',
    displayOptions,
    routing: {
      request: {
        qs: {
          data_cid: '={{$value}}',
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

export const google_scholar_cite = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-scholar-cite',
};
