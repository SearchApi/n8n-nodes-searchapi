import {
	IExecuteSingleFunctions, IHttpRequestOptions, IN8nHttpFullResponse, INodeExecutionData,
	INodeProperties, JsonObject, NodeApiError, NodeOperationError,
} from 'n8n-workflow';

const resource = { name: 'Google Resolve', value: 'google_resolve' };
const displayOptions = { show: { resource: [resource.value] } };

// Keep rows out of the shared query cleanup, which joins arrays into strings.
async function resolveLinks(this: IExecuteSingleFunctions, request: IHttpRequestOptions): Promise<IHttpRequestOptions> {
	let results: unknown = this.getNodeParameter('results');
	if (typeof results === 'string') {
		try {
			results = JSON.parse(results);
		} catch {
			throw new NodeOperationError(this.getNode(), 'Results must be a valid JSON array');
		}
	}

	if (!Array.isArray(results) || results.length < 1 || results.length > 25) {
		throw new NodeOperationError(this.getNode(), 'Results must be an array of 1 to 25 objects');
	}
	for (const [index, row] of results.entries()) {
		if (
			!row || typeof row !== 'object' || Array.isArray(row) ||
			!Object.prototype.hasOwnProperty.call(row, 'link_token') ||
			typeof row.link_token !== 'string' || !row.link_token.trim()
		) {
			throw new NodeOperationError(this.getNode(), `Results[${index}] must be an object with a nonblank link_token string`);
		}
	}

	const retention = this.getNodeParameter('zero_data_retention', {}) as { zero_retention?: boolean };
	request.method = 'POST';
	// n8n's authenticated HTTP helper retries a rejected 401. Check the status after dispatch instead.
	request.ignoreHttpStatusErrors = true;
	request.headers = { ...request.headers, 'Content-Type': 'application/json' };
	request.body = {
		engine: resource.value,
		results,
		...(typeof retention?.zero_retention === 'boolean' ? { zero_retention: retention.zero_retention } : {}),
	};
	delete request.qs;
	return request;
}

async function checkStatus(this: IExecuteSingleFunctions, items: INodeExecutionData[], response: IN8nHttpFullResponse) {
	if (response.statusCode < 200 || response.statusCode >= 300) {
		throw new NodeApiError(this.getNode(), { error: response.body as JsonObject }, {
			httpCode: String(response.statusCode),
		});
	}
	return items;
}

const properties: INodeProperties[] = [
	{
		displayName: 'Results',
		name: 'results',
		type: 'json',
		required: true,
		default: '',
		description: 'Array of 1 to 25 objects, each with a link_token from SearchApi. The entire JSON array, including extra fields, must fit within 1 MB.',
		hint: 'Example: [{"link_token":"LINK_TOKEN","id":"result-1"}]',
		displayOptions,
		routing: {
			send: { preSend: [resolveLinks] },
			output: { postReceive: [checkStatus] },
		},
	},
	{
		displayName: 'Zero Data Retention',
		name: 'zero_data_retention',
		type: 'collection',
		placeholder: 'Add Zero Data Retention',
		default: {},
		displayOptions,
		options: [
			{
				displayName: 'Zero Retention',
				name: 'zero_retention',
				type: 'boolean',
				default: false,
				description: 'Whether to prevent SearchApi from storing search parameters and results. Enterprise plans only.',
			},
		],
	},
];

export const google_resolve = {
	resource,
	properties,
	docsUrl: 'https://www.searchapi.io/docs/google-resolve-api',
};
