# Development guide

The SearchApi.io community node for n8n. One node (`nodes/SearchApi/SearchApi.node.ts`) with one action per SearchApi engine.

## Layout

- `nodes/SearchApi/engines/<engine>.ts`: one file per engine. Exports `{ resource, properties, docsUrl }`.
- `nodes/SearchApi/engines/index.ts`: exports every engine. The node loads them all from here.
- `nodes/SearchApi/shared/groups.ts`: v2 engine families (actions panel headings) and `SEARCH_ALIASES`.
- `nodes/SearchApi/shared/actions.ts`: action name and description per engine.
- `nodes/SearchApi/shared/options.ts` + `labels.ts`: shared country, language, currency and locale lists.
- `nodes/SearchApi/shared/legacy.ts`: 2.0.4 settings collections, kept so old saved workflows still send their values.

## Adding an engine

1. Copy a sibling engine file. Set `resource.name` to the brand spelling (`YouTube`, `TikTok`) and `resource.value` to the API engine name.
2. Export it from `engines/index.ts`.
3. Add it to a group in `shared/groups.ts` and give it an action in `shared/actions.ts`. The node throws at load if either is missing.
4. Add any new brand or task words to `SEARCH_ALIASES` and to `alias` in `SearchApi.node.json`. Keep both lists the same. n8n search only matches the node name and these aliases.
5. For country, language, currency or locale fields, use `countryOptions([...])` etc. from `shared/options.ts`. Run `npm run generate:labels` if a code has no label yet.

## Parameter labels

- `displayName` is a plain readable label. The API name lives only in `name`. Examples: `q` → `Search Query`, `gl` → `Country`, `hl` → `Language`, `cr` → `Country Restrict`, `lr` → `Language Restrict`, `uule` → `Encoded Location`, `num` → `Results Per Page`.
- Reuse the label a sibling engine already uses for the same parameter.
- Group optional fields into collections (`Localization`, `Filters`, `Pagination`...). Options inside a collection are sorted by `displayName`. `node scripts/sort-collections.mjs` fixes the order.

## Don't break saved workflows

- Never rename or remove a parameter `name`, a `resource` or `operation` value, or the credential (`searchApi`, field `apiKey`). n8n drops values a node no longer declares.
- Changes to the node shape go in a new node version (`version`, `@version` in `displayOptions`). v1 stays as it is.

## Checks before pushing

- `npm run build` and `npm run lint`. Use `npm run lint:fix` for the auto-fixable rules.
- `npm run check:enums` compares option lists with the API specs in `../searchapi.io/public/openapi`.
- `npx @n8n/scan-community-package .` is what n8n's review runs. Reviewers send back warnings too, so it must show 0 errors and 0 warnings. CI fails on either.
- Adding a node version? Bump `nodeVersion` in `SearchApi.node.json` in the same PR.

## Releasing

`npm run release`. It bumps the version and tags it, and `.github/workflows/publish.yml` publishes to npm with provenance.
