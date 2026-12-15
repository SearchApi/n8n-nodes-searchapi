import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { countryOptions, currencyOptions, languageOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['amazon_product'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Amazon Product',
  value: 'amazon_product',
};

const properties: INodeProperties[] = [
  {
    displayName: 'ASIN',
    name: 'asin',
    type: 'string',
    required: true,
    default: '',
    placeholder: 'B0CGCMS31N',
    description: 'Amazon Standard Identification Number for the product to retrieve details for',
    displayOptions,
    routing: {
      request: {
        qs: {
          asin: '={{$value}}',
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
          'Delivery country for pricing and availability. Defaults to the country of the selected Amazon domain.',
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
    displayName: 'Product Options',
    name: 'product_options',
    type: 'collection',
    placeholder: 'Add Product Options',
    default: {},
    options: [
      {
        displayName: 'All Similar Products',
        name: 'all_similar_products',
        type: 'boolean',
        default: false,
        description:
          'Whether to return every product from the similar products carousel instead of only the first page. Enabling it may increase response time.',
        routing: {
          request: {
            qs: {
              all_similar_products: '={{$value}}',
            },
          },
        },
      },
      {
        displayName: 'Variant Prices',
        name: 'variant_prices',
        type: 'boolean',
        default: false,
        description:
          'Whether to include the price of each product variant. Enabling it may increase response time.',
        routing: {
          request: {
            qs: {
              variant_prices: '={{$value}}',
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

export const amazon_product = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/amazon-product',
};
