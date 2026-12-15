// Opens every docs link the node shows (codex, credential, per-engine notice) and fails on any
// that doesn't load. n8n reviewers follow these links. Run after `npm run build`.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const links = new Map(); // url -> where it is used

function add(url, where) {
  if (url && !links.has(url)) links.set(url, where);
}

for (const nodePath of pkg.n8n.nodes) {
  const codexPath = nodePath.replace(/\.js$/, '.json');
  const codex = JSON.parse(readFileSync(codexPath, 'utf8'));
  for (const entries of Object.values(codex.resources ?? {})) {
    for (const { url } of entries) add(url, codexPath);
  }
}
for (const credPath of pkg.n8n.credentials) {
  const [CredClass] = Object.values(require(`../${credPath}`));
  add(new CredClass().documentationUrl, credPath);
}
for (const engine of Object.values(require('../dist/nodes/SearchApi/engines/index.js'))) {
  add(engine.docsUrl, `engine ${engine.resource.value}`);
}

async function status(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20_000) });
      if (response.ok || attempt === 2) return response.status;
    } catch (error) {
      if (attempt === 2) return error.name;
    }
  }
}

const problems = [];
const queue = [...links];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const [url, where] = item;
      const result = await status(url);
      if (result !== 200) problems.push(`${where}: ${url} -> ${result}`);
    }
  }),
);

if (problems.length) {
  for (const problem of problems.sort()) console.error(problem);
  console.error(`\n${problems.length} broken docs links`);
  process.exit(1);
}
console.log(`link check passed for ${links.size} docs links`);
