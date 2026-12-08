import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { languageOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['google_scholar'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Google Scholar',
  value: 'google_scholar'
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description: 'Search terms for Google Scholar. Queries can include operators such as author:"albert einstein" or source:nature. Note: Not required if the cites or cluster parameter is being used \u2014 either q, cites or cluster must be provided.',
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
    displayName: 'Cited By Cluster ID',
    name: 'cites',
    type: 'string',
    default: '',
    description: 'Lists the documents that cite a given article, identified by its Google Scholar cluster ID. Take the value from inline_links.cited_by.cites_id in an organic result. When combined with a search query, the query searches within the citing articles rather than the whole index.',
    displayOptions,
    routing: {
      request: {
        qs: {
          cites: '={{$value}}',
        },
      },
    },
  },
  {
    displayName: 'Versions Cluster ID',
    name: 'cluster',
    type: 'string',
    default: '',
    description: 'Lists all versions of a given article, identified by its Google Scholar cluster ID. Take the value from inline_links.versions.cluster_id in an organic result. If a search query is also supplied, the query takes priority and this is ignored.',
    displayOptions,
    routing: {
      request: {
        qs: {
          cluster: '={{$value}}',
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

          'af', 'ak', 'sq', 'am', 'ar', 'hy', 'az', 'eu', 'be', 'bem', 'bn', 'bh', 'xx-bork', 'bs', 'br', 'bg',
          'my', 'km', 'ca', 'chr', 'ny', 'zh-cn', 'zh-tw', 'co', 'hr', 'cs', 'da', 'nl', 'xx-elmer', 'en',
          'eo', 'et', 'ee', 'fo', 'tl', 'fi', 'fr', 'fy', 'gaa', 'gl', 'ka', 'de', 'el', 'kl', 'gn', 'gu',
          'xx-hacker', 'ht', 'ha', 'haw', 'iw', 'hi', 'hu', 'is', 'ig', 'id', 'ia', 'ga', 'it', 'ja', 'jw',
          'kn', 'kk', 'rw', 'rn', 'xx-klingon', 'kg', 'ko', 'kri', 'ku', 'ckb', 'ky', 'lo', 'la', 'lv', 'ln',
          'lt', 'loz', 'lg', 'ach', 'mk', 'mg', 'ms', 'ml', 'mv', 'mt', 'mi', 'mr', 'mfe', 'mo', 'mn', 'sr-me',
          'ne', 'pcm', 'nso', 'no', 'nn', 'oc', 'or', 'om', 'ps', 'fa', 'xx-pirate', 'pl', 'pt', 'pt-br',
          'pt-pt', 'pa', 'qu', 'ro', 'rm', 'nyn', 'ru', 'gd', 'sr', 'sh', 'st', 'tn', 'crs', 'sn', 'sd', 'si',
          'sk', 'sl', 'so', 'es', 'es-419', 'su', 'sw', 'sv', 'tg', 'ta', 'tt', 'te', 'th', 'ti', 'to', 'lua',
          'tum', 'tr', 'tk', 'tw', 'ug', 'uk', 'ur', 'uz', 'vu', 'vi', 'cy', 'wo', 'xh', 'yi', 'yo', 'zu',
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
      },
      {
        displayName: 'Language Restrict',
        name: 'lr',
        type: 'options',
        options: languageOptions([

          '', 'lang_ar', 'lang_hy', 'lang_bg', 'lang_ca', 'lang_zh-CN', 'lang_zh-TW', 'lang_hr', 'lang_cs',
          'lang_da', 'lang_nl', 'lang_en', 'lang_et', 'lang_tl', 'lang_fi', 'lang_fr', 'lang_de', 'lang_el',
          'lang_iw', 'lang_hi', 'lang_hu', 'lang_is', 'lang_id', 'lang_it', 'lang_ja', 'lang_ko', 'lang_lv',
          'lang_lt', 'lang_no', 'lang_fa', 'lang_pl', 'lang_pt', 'lang_ro', 'lang_ru', 'lang_sr', 'lang_sk',
          'lang_sl', 'lang_es', 'lang_sv', 'lang_th', 'lang_tr', 'lang_uk', 'lang_vi',
        ]),
        default: '',
        description: 'Restricts results to documents written in a particular language. The accepted format is lang_{2-letter language code} \u2014 for example, lang_jp for Japanese. To restrict to several languages at once, combine them with a pipe, such as lang_it|lang_de, which this single-select cannot express; supply the combined value through an expression if you need it.',
        routing: {
          request: {
            qs: {
              lr: '={{$value}}',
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
        displayName: 'Citations',
        name: 'as_vis',
        type: 'options',
        options: [
          { name: 'Include Citations', value: '0' },
          { name: 'Exclude Citations', value: '1' },
        ],
        default: '0',
        description: 'Controls whether citation-only entries, which have no full document behind them, appear in the results. Defaults to 0 (included).',
        routing: {
          request: {
            qs: {
              as_vis: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Filter',
        name: 'filter',
        type: 'options',
        options: [
          { name: 'Disable "Duplicate Content" and "Host Crowding" Filters', value: '0' },
          { name: 'Enable "Duplicate Content" and "Host Crowding" Filters', value: '1' },
        ],
        default: '1',
        description: 'Controls whether the "Duplicate Content" and "Host Crowding" filters are enabled. Defaults to 1 (enabled).',
        routing: {
          request: {
            qs: {
              filter: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Patents and Case Law',
        name: 'as_sdt',
        type: 'options',
        options: [
          { name: 'Articles, Excluding Patents', value: '0' },
          { name: 'Articles, Including Patents', value: '7' },
          { name: 'Case Law: All US Courts', value: '4' },
          { name: 'Case Law: US Federal Courts', value: '3' },
          { name: 'Case Law: US State Courts', value: 'ffffffffffffe04' },
        ],
        default: '0',
        description: 'Switches between article search and US case-law search, and decides whether patents are included. Defaults to 0 (articles, no patents). To target one specific court, append its code to 4 \u2014 for example 4,192 \u2014 which this single-select cannot express; supply that value through an expression if you need it. Note: This does not control citations; use the Citations filter for those.',
        routing: {
          request: {
            qs: {
              as_sdt: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Review Articles',
        name: 'as_rr',
        type: 'options',
        options: [
          { name: 'All Article Types', value: '0' },
          { name: 'Review Articles Only', value: '1' },
        ],
        default: '0',
        description: 'Restricts results to review articles. Defaults to 0 (all article types).',
        routing: {
          request: {
            qs: {
              as_rr: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Source',
        name: 'source',
        type: 'string',
        default: '',
        description: 'Filters organic results by their source, such as a journal or publisher name. It is appended to the search query, so it cannot be combined with Cited By Cluster ID or Versions Cluster ID.',
        routing: {
          request: {
            qs: {
              source: '={{$value}}',
            },
          },
        },
      }
    ],
    displayOptions,
  },
  {
    displayName: 'Date and Sorting',
    name: 'date_and_sorting',
    type: 'collection',
    placeholder: 'Add Date and Sorting',
    default: {},
    options: [
      {
        displayName: 'From Year',
        name: 'as_ylo',
        type: 'number',
        typeOptions: {
          minValue: 1000,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Returns only documents published in or after this year, as a four-digit year such as 2022. Cannot be combined with Sort By Date unless that is left at 0 (relevance).',
        routing: {
          request: {
            qs: {
              as_ylo: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Sort By Date',
        name: 'scisbd',
        type: 'options',
        options: [
          { name: 'Sort by Relevance', value: '0' },
          { name: 'Added in the Last Year, Sorted by Date', value: '2' },
          { name: 'Added in the Last Year, Abstracts Only, Sorted by Date', value: '1' },
        ],
        default: '0',
        description: 'Sorts results by date instead of relevance, restricted to documents added in the last year. Defaults to 0 (relevance), which can be combined with From Year and To Year. The other values cannot.',
        routing: {
          request: {
            qs: {
              scisbd: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'To Year',
        name: 'as_yhi',
        type: 'number',
        typeOptions: {
          minValue: 1000,
          numberPrecision: 0,
        },
        default: 0,
        description: 'Returns only documents published in or before this year, as a four-digit year such as 2022. Cannot be combined with Sort By Date unless that is left at 0 (relevance).',
        routing: {
          request: {
            qs: {
              as_yhi: '={{$value || ""}}',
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
        description: 'Indicates which page of results to return. Defaults to 1.',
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
          maxValue: 20,
          numberPrecision: 0,
        },
        default: 10,
        description: 'Number of results to return per page. Defaults to 10, and Google Scholar allows at most 20.',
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

export const google_scholar = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/google-scholar',
};
