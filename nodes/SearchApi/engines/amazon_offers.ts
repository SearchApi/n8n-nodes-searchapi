import { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { countryOptions } from '../shared/options';

const displayOptions = {
  show: {
    resource: ['amazon_offers'],
  },
};

const resource: INodePropertyOptions = {
  name: 'Amazon Offers',
  value: 'amazon_offers',
};

const properties: INodeProperties[] = [
  {
    displayName: 'ASIN',
    name: 'asin',
    type: 'string',
    required: true,
    default: '',
    placeholder: 'B0D3J98W75',
    description:
      'Amazon Standard Identification Number (10-character alphanumeric identifier) for the product to retrieve offers for',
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
          'Country for delivery options. Defaults to the country of the selected Amazon domain.',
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
        displayName: 'Offer Filters',
        name: 'filters',
        type: 'multiOptions',
        options: [
          { name: 'Collectible', value: 'collectible' },
          { name: 'Free Shipping', value: 'free_shipping' },
          { name: 'New', value: 'new' },
          { name: 'Prime', value: 'prime' },
          { name: 'Used - Acceptable', value: 'used_acceptable' },
          { name: 'Used - Good', value: 'used_good' },
          { name: 'Used - Like New', value: 'used_like_new' },
          { name: 'Used - Very Good', value: 'used_very_good' },
        ],
        default: [],
        description: 'Filter offers by item condition and shipping options',
        routing: {
          request: {
            qs: {
              filters: '={{$value}}',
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

export const amazon_offers = {
  resource,
  properties,
  docsUrl: 'https://www.searchapi.io/docs/amazon-offers-api',
};
