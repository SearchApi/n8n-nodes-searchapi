import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { countryOptions, currencyOptions, languageOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['amazon_search'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Amazon Search',
  value: 'amazon_search',
};

const properties: INodeProperties[] = [
  {
    displayName: 'Search Query',
    name: 'q',
    type: 'string',
    default: '',
    description:
      'Search query. Required unless Seller ID is provided. When combined with Seller ID, searches within that seller\'s products.',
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
    displayName: 'Seller ID',
    name: 'seller_id',
    type: 'string',
    default: '',
    placeholder: 'A294P4X9EWVXLJ',
    description:
      'Amazon seller ID to return products sold by that seller at their own prices. Required unless Search Query is provided. Seller IDs can differ across Amazon domains, so match the Amazon Domain it came from.',
    displayOptions,
    routing: {
      request: {
        qs: {
          seller_id: '={{$value}}',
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
        displayName: 'Amazon Domain',
        name: 'amazon_domain',
        type: 'options',
        options: [
          { name: 'Amazon.ae', value: 'amazon.ae' },
          { name: 'Amazon.ca', value: 'amazon.ca' },
          { name: 'Amazon.co.jp', value: 'amazon.co.jp' },
          { name: 'Amazon.co.uk', value: 'amazon.co.uk' },
          { name: 'Amazon.co.za', value: 'amazon.co.za' },
          { name: 'Amazon.com', value: 'amazon.com' },
          { name: 'Amazon.com.au', value: 'amazon.com.au' },
          { name: 'Amazon.com.be', value: 'amazon.com.be' },
          { name: 'Amazon.com.br', value: 'amazon.com.br' },
          { name: 'Amazon.com.mx', value: 'amazon.com.mx' },
          { name: 'Amazon.com.tr', value: 'amazon.com.tr' },
          { name: 'Amazon.de', value: 'amazon.de' },
          { name: 'Amazon.eg', value: 'amazon.eg' },
          { name: 'Amazon.es', value: 'amazon.es' },
          { name: 'Amazon.fr', value: 'amazon.fr' },
          { name: 'Amazon.ie', value: 'amazon.ie' },
          { name: 'Amazon.in', value: 'amazon.in' },
          { name: 'Amazon.it', value: 'amazon.it' },
          { name: 'Amazon.nl', value: 'amazon.nl' },
          { name: 'Amazon.pl', value: 'amazon.pl' },
          { name: 'Amazon.sa', value: 'amazon.sa' },
          { name: 'Amazon.se', value: 'amazon.se' },
          { name: 'Amazon.sg', value: 'amazon.sg' },
        ],
        default: 'amazon.com',
        description: 'Amazon marketplace domain to search. Defaults to amazon.com.',
        routing: {
          request: {
            qs: {
              amazon_domain: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Currency',
        name: 'currency',
        type: 'options',
        options: currencyOptions([
          '', 'AED', 'AMD', 'ARS', 'AUD', 'AWG', 'AZN', 'BBD', 'BGN', 'BHD', 'BMD', 'BND', 'BOB', 'BRL',
          'BSD', 'BZD', 'CAD', 'CHF', 'CLP', 'CNY', 'COP', 'CRC', 'CZK', 'DKK', 'DOP', 'EGP', 'EUR', 'GBP',
          'GEL', 'GHS', 'GTQ', 'GYD', 'HKD', 'HNL', 'HUF', 'IDR', 'ILS', 'INR', 'JMD', 'JOD', 'JPY', 'KES',
          'KHR', 'KRW', 'KWD', 'KYD', 'KZT', 'LBP', 'LKR', 'MAD', 'MNT', 'MOP', 'MUR', 'MVR', 'MXN', 'MYR',
          'NAD', 'NGN', 'NIO', 'NOK', 'NZD', 'OMR', 'PAB', 'PEN', 'PHP', 'PKR', 'PLN', 'PYG', 'QAR', 'RON',
          'RUB', 'SAR', 'SEK', 'SGD', 'THB', 'TRY', 'TTD', 'TWD', 'TZS', 'USD', 'UYU', 'UZS', 'VND', 'XAF',
          'XCD', 'XOF', 'XPF', 'ZAR',
        ]),
        default: '',
        description:
          'ISO 4217 currency code for displayed prices. Only amazon.com, amazon.ae, amazon.co.jp, amazon.co.uk, amazon.com.au, amazon.de, amazon.es, amazon.fr and amazon.it convert prices, each with its own list (https://www.searchapi.io/docs/parameters/amazon/currency). On amazon.com, set a Delivery Country other than us or br first.',
        routing: {
          request: {
            qs: {
              currency: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Language',
        name: 'language',
        type: 'options',
        options: languageOptions([
          '', 'ar_AE', 'ar_EG', 'ar_SA', 'de_DE', 'en_AE', 'en_GB', 'es_ES', 'es_MX', 'es_US', 'fr_BE',
          'fr_FR', 'it_IT', 'ja_JP', 'nl_BE', 'nl_NL', 'pl_PL', 'pt_BR', 'se_SE', 'sv_SE', 'tr_TR', 'zh_CN',
        ]),
        default: '',
        description:
          'Display language for Amazon results. Use sv_SE for Swedish; se_SE is accepted as a legacy alias.',
        routing: {
          request: {
            qs: {
              language: '={{$value}}',
            },
          },
        },
      },
    ],
    displayOptions,
  },
  {
    displayName: 'Delivery Location',
    name: 'delivery_location',
    type: 'collection',
    placeholder: 'Add Delivery Location',
    default: {},
    options: [
      {
        displayName: 'Delivery Area',
        name: 'delivery_area',
        type: 'string',
        default: '',
        placeholder: 'business_bay',
        description:
          'Area or district within the city for city-based marketplaces that support it (e.g., business_bay on amazon.ae). Must be sent together with Delivery City.',
        routing: {
          request: {
            qs: {
              delivery_area: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Delivery City',
        name: 'delivery_city',
        type: 'string',
        default: '',
        placeholder: 'riyadh',
        description:
          'Delivery city in snake_case (e.g., riyadh, abu_dhabi, cairo), used only by city-based marketplaces (Saudi Arabia, UAE, Egypt). Cannot be used together with Postal Code.',
        routing: {
          request: {
            qs: {
              delivery_city: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Delivery Country',
        name: 'delivery_country',
        type: 'options',
        options: countryOptions([
          '', 'ad', 'ae', 'al', 'am', 'ao', 'ar', 'at', 'au', 'aw', 'ba', 'bb', 'bd', 'be', 'bg', 'bh', 'bm',
          'bo', 'br', 'bw', 'by', 'bz', 'ca', 'ch', 'cl', 'cm', 'cn', 'co', 'cr', 'cy', 'cz', 'de', 'dk',
          'do', 'dz', 'ec', 'ee', 'eg', 'es', 'fi', 'fj', 'fm', 'fo', 'fr', 'gb', 'ge', 'gf', 'gh', 'gi',
          'gp', 'gr', 'gt', 'hk', 'hn', 'hr', 'hu', 'id', 'ie', 'il', 'in', 'is', 'it', 'jm', 'jo', 'jp',
          'ke', 'kg', 'kh', 'kn', 'kr', 'kw', 'ky', 'kz', 'li', 'lk', 'lt', 'lu', 'lv', 'ma', 'mc', 'md',
          'me', 'mf', 'mh', 'mk', 'mo', 'mq', 'mt', 'mu', 'mx', 'my', 'na', 'nc', 'ng', 'nl', 'no', 'nz',
          'om', 'pa', 'pe', 'ph', 'pk', 'pl', 'ps', 'pt', 'pw', 'py', 'qa', 're', 'ro', 'rs', 'ru', 'sa',
          'se', 'sg', 'si', 'sk', 'sm', 'sn', 'sv', 'th', 'tn', 'tr', 'tt', 'tw', 'tz', 'ua', 'ug', 'us',
          'uy', 'va', 've', 'vn', 'yt', 'za', 'zw',
        ]),
        default: '',
        description:
          'Country for delivery calculations. Defaults to the country of the selected Amazon domain.',
        routing: {
          request: {
            qs: {
              delivery_country: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Postal Code',
        name: 'postal_code',
        type: 'string',
        default: '',
        placeholder: '10001',
        description:
          'Postal or ZIP code for the delivery address in postal-code marketplaces (e.g., 10001 for US, SW1A 0AA for UK, 10115 for DE). Cannot be used together with Delivery City.',
        routing: {
          request: {
            qs: {
              postal_code: '={{$value}}',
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
        displayName: 'Category ID',
        name: 'category_id',
        type: 'string',
        default: '',
        placeholder: '172282',
        description: 'Amazon browse node ID that limits results to a specific category',
        routing: {
          request: {
            qs: {
              category_id: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Price Max',
        name: 'price_max',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description:
          'Maximum price filter, in the marketplace\'s own currency even when Currency is set. Default is unlimited.',
        routing: {
          request: {
            qs: {
              price_max: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Price Min',
        name: 'price_min',
        type: 'number',
        typeOptions: {
          minValue: 0,
        },
        default: 0,
        description:
          'Minimum price filter, in the marketplace\'s own currency even when Currency is set',
        routing: {
          request: {
            qs: {
              price_min: '={{$value || ""}}',
            },
          },
        },
      },
      {
        displayName: 'Refine By',
        name: 'rh',
        type: 'string',
        default: '',
        placeholder: 'p_72:2661618011,p_36:2661612011',
        description:
          'Comma-separated Amazon refinement filters such as brand or rating (e.g., p_72:2661618011,p_36:2661612011)',
        routing: {
          request: {
            qs: {
              rh: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Sort By',
        name: 'sort_by',
        type: 'options',
        options: [
          { name: 'Average Customer Review', value: 'average_review' },
          { name: 'Bestsellers', value: 'bestsellers' },
          { name: 'Featured', value: 'featured' },
          { name: 'Newest Arrivals', value: 'newest_arrivals' },
          { name: 'Price (High to Low)', value: 'price_high_to_low' },
          { name: 'Price (Low to High)', value: 'price_low_to_high' },
        ],
        default: 'featured',
        description: 'Sort order for search results. Defaults to featured.',
        routing: {
          request: {
            qs: {
              sort_by: '={{$value}}',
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
        displayName: 'Page',
        name: 'page',
        type: 'number',
        typeOptions: {
          minValue: 1,
          numberPrecision: 0,
        },
        default: 1,
        description: 'Page number of results to return. Defaults to 1.',
        routing: {
          request: {
            qs: {
              page: '={{$value}}',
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
          'Whether to disable all logging and persistent storage. No request parameters, HTML, or JSON responses are stored or logged. Suitable for high-compliance use cases. Debugging and support may be limited while enabled.',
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

export const amazon_search = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/amazon-search',
};
