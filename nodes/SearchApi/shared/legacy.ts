import { INodeProperties } from 'n8n-workflow';

// Version 2.0.4 (the last version n8n approved) stored these engines' settings
// in collections that 2.0.5 replaced with top-level fields. Saved workflows
// still carry the old collections, and n8n drops parameters the node no longer
// declares, so v1 re-declares them to keep sending what users saved.
// Collection name -> the parameter names it held. A ':string' or ':multi' suffix
// marks a field whose 2.0.4 type differs from today's (free text then, a list now,
// or a multi-select then), so saved values stay valid.
export const LEGACY_V204_COLLECTIONS: Record<string, Record<string, string[]>> = {
	google: {
		locationSettings: ['gl', 'cr:string', 'uule', 'location', 'google_domain'],
		languageSettings: ['hl', 'lr:multi'],
		searchOptions: ['filter', 'device', 'nfpr', 'optimization_strategy', 'safe'],
		timeFilters: ['time_period', 'time_period_min', 'time_period_max'],
		advancedOptions: ['kgmid'],
	},
	google_images: {
		locationLanguageSettings: ['location', 'uule', 'gl', 'hl'],
		searchFilters: ['filter', 'cr:string', 'tbs', 'lr:string', 'nfpr', 'safe'],
		imageOptions: ['aspect_ratio', 'color', 'size', 'image_type', 'time_period', 'usage_rights'],
		technicalSettings: ['device', 'google_domain', 'page:string'],
	},
	google_maps: {
		locationSettings: ['ll'],
		searchConfiguration: ['google_domain', 'hl'],
		pagination: ['page:string'],
	},
	google_shopping: {
		locationSettings: ['location', 'uule', 'google_domain', 'gl:string'],
		languageSettings: ['hl:string'],
		priceFilters: ['price_min', 'price_max', 'condition'],
		advancedOptions: ['shoprs', 'page:string'],
	},
};

// Finds a parameter by name anywhere in an engine's fields, including inside
// collections, so the legacy collections reuse today's labels, options and routing.
function findField(properties: INodeProperties[], name: string): INodeProperties | undefined {
	for (const property of properties) {
		if (property.name === name && property.type !== 'collection' && property.type !== 'fixedCollection') return property;
		const nested = (property.options ?? []).flatMap((option) =>
			'values' in option ? (option.values as INodeProperties[]) : 'type' in option ? [option as INodeProperties] : [],
		);
		const found = nested.length ? findField(nested, name) : undefined;
		if (found) return found;
	}
	return undefined;
}

function plainField(name: string, current?: INodeProperties): INodeProperties {
	return {
		displayName: current?.displayName ?? name.split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
		name,
		type: 'string',
		default: '',
		routing: { request: { qs: { [name]: '={{$value}}' } } },
	};
}

function label(name: string): string {
	return name.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}

// The 2.0.4 collections of one engine, minus any whose name the engine still
// declares (n8n keeps those values already).
export function legacyCollections(engine: string, properties: INodeProperties[]): INodeProperties[] {
	const current = new Set(properties.map((property) => property.name));
	return Object.entries(LEGACY_V204_COLLECTIONS[engine] ?? {})
		.filter(([collection]) => !current.has(collection))
		.map(([collection, fields]) => ({
			displayName: `${label(collection)} (Legacy)`,
			name: collection,
			type: 'collection',
			placeholder: 'Add Setting',
			description: 'Settings saved by version 2.0.4 of this node. Use the fields above for new searches.',
			default: {},
			options: fields.map((spec) => {
				const [name, legacyType] = spec.split(':');
				const current = findField(properties, name);
				const field = { ...(legacyType === 'string' || !current ? plainField(name, current) : current) };
				if (legacyType === 'multi') {
					Object.assign(field, { type: 'multiOptions', default: [], routing: { request: { qs: { [name]: '={{$value.join("|")}}' } } } });
				}
				delete field.displayOptions;
				delete field.required;
				return field;
			}).sort((a, b) => a.displayName.localeCompare(b.displayName)),
		}));
}
