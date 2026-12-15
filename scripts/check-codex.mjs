// Checks the codex (.node.json) of every built node the way n8n's Creator Portal review does.
// Run after `npm run build`: it reads the files that ship in dist.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const problems = [];

for (const nodePath of pkg.n8n.nodes) {
  const codexPath = nodePath.replace(/\.js$/, '.json');
  if (!existsSync(codexPath)) {
    problems.push(`${codexPath}: missing, run npm run build`);
    continue;
  }
  const codex = JSON.parse(readFileSync(codexPath, 'utf8'));
  const [NodeClass] = Object.values(require(`../${nodePath}`));
  const description = new NodeClass().description;
  const where = codexPath.replace(/^dist\//, '');

  // n8n matches the codex to the node by "<package>.<node name>".
  const expectedId = `${pkg.name}.${description.name}`;
  if (codex.node !== expectedId) {
    problems.push(`${where}: "node" is "${codex.node}", expected "${expectedId}"`);
  }

  // nodeVersion is the newest node version, written as "2.0".
  const versions = [description.version].flat();
  const expectedVersion = `${Math.max(...versions)}.0`;
  if (codex.nodeVersion !== expectedVersion) {
    problems.push(
      `${where}: "nodeVersion" is "${codex.nodeVersion}", but the node is version ${versions.join(', ')}. Set it to "${expectedVersion}"`,
    );
  }

  // A codex on the description makes n8n skip the .node.json, so the two must say the same thing.
  if (description.codex) {
    for (const key of ['categories', 'alias', 'resources']) {
      if (!isDeepStrictEqual(description.codex[key], codex[key])) {
        problems.push(`${where}: "${key}" differs from description.codex.${key} in the node`);
      }
    }
  }
  for (const key of ['primaryDocumentation', 'credentialDocumentation']) {
    if (!codex.resources?.[key]?.[0]?.url) {
      problems.push(`${where}: resources.${key} has no url`);
    }
  }
}

if (problems.length) {
  for (const problem of problems) console.error(problem);
  console.error(`\n${problems.length} codex problems`);
  process.exit(1);
}
console.log(`codex check passed for ${pkg.n8n.nodes.length} node(s)`);
