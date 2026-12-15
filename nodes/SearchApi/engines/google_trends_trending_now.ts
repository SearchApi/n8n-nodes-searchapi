import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { countryOptions, languageOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['google_trends_trending_now'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Trends Trending Now',
  value: 'google_trends_trending_now'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Filters',
    name: 'filters',
    type: 'collection',
    placeholder: 'Add Filter',
    default: {},
    options: [
      {
        displayName: 'Time Range',
        name: 'time',
        type: 'options',
        options: [
          { name: 'Past 24 Hours', value: 'past_24_hours' },
          { name: 'Past 4 Hours', value: 'past_4_hours' },
          { name: 'Past 48 Hours', value: 'past_48_hours' },
          { name: 'Past 7 Days', value: 'past_7_days' },
        ],
        default: 'past_24_hours',
        description: 'How far back the trending searches started. Defaults to Past 24 Hours.',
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
        displayName: 'Country',
        name: 'geo',
        type: 'options',
        options: countryOptions([
          'AL', 'DZ', 'AO', 'AR', 'AM', 'AU', 'AT', 'AZ', 'BH', 'BD', 'BY', 'BE', 'BJ', 'BO', 'BA', 'BR', 'BG',
          'BF', 'KH', 'CM', 'CA', 'CL', 'CO', 'CD', 'CR', 'CI', 'HR', 'CU', 'CY', 'CZ', 'DK', 'DO', 'EC', 'EG',
          'SV', 'EE', 'ET', 'FI', 'FR', 'GE', 'DE', 'GH', 'GR', 'GT', 'HT', 'HN', 'HK', 'HU', 'IN', 'ID', 'IR',
          'IQ', 'IE', 'IL', 'IT', 'JM', 'JP', 'JO', 'KZ', 'KE', 'KW', 'KG', 'LV', 'LB', 'LY', 'LT', 'MY', 'ML',
          'MX', 'MD', 'MA', 'MZ', 'MM', 'NP', 'NL', 'NZ', 'NI', 'NG', 'MK', 'NO', 'OM', 'PK', 'PS', 'PA', 'PY',
          'PE', 'PH', 'PL', 'PT', 'PR', 'QA', 'RO', 'RU', 'SA', 'SN', 'RS', 'SG', 'SK', 'SI', 'ZA', 'KR', 'ES',
          'LK', 'SE', 'CH', 'SY', 'TW', 'TZ', 'TH', 'TT', 'TN', 'TR', 'TM', 'UG', 'UA', 'AE', 'GB', 'US', 'UY',
          'UZ', 'VE', 'VN', 'YE', 'ZM', 'ZW',
        ]),
        default: 'US',
        description: 'The country to get trending searches for. Defaults to United States. For a state, province or US metro area, set the field to an expression with its code, such as US-CA or 501. Codes are listed at https://www.searchapi.io/docs/parameters/google-trends-trending-now/geo.',
        routing: {
          request: {
            qs: {
              geo: '={{$value}}',
            },
          },
        },
      },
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
        description: 'The interface language of the search. Defaults to English.',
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

export const google_trends_trending_now = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-trends-trending-now-api',
};
