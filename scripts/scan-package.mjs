// Runs n8n's own scanner (what the Creator Portal review runs) on the files `npm pack` would publish.
// The scanner passes with warnings, but reviewers send every warning back as a change request,
// so any warning fails here. Run after `npm run build`.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Latest by default: reviewers use the newest rules, so we want to hear about new ones first.
const version = process.env.N8N_SCAN_VERSION ?? 'latest';
const dir = mkdtempSync(join(tmpdir(), 'n8n-scan-'));
const output = join(dir, 'scan.json');

let report;
try {
  try {
    execFileSync(
      'npx',
      ['--yes', `@n8n/scan-community-package@${version}`, '.', '--output', output],
      { stdio: 'inherit' },
    );
  } catch {
    // Non-zero exit means errors; the report below lists them.
  }
  report = JSON.parse(readFileSync(output, 'utf8'));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const format = (f) => `${f.file}:${f.line}:${f.column} ${f.message} (${f.rule})`;
const findings = report.findings ?? [];
const warnings = report.warnings ?? [];
for (const finding of findings) console.error(`error: ${format(finding)}`);
for (const warning of warnings) console.error(`warning: ${format(warning)}`);

if (report.status !== 'passed' || findings.length || warnings.length) {
  console.error(
    `\nn8n scan: status ${report.status}, ${findings.length} errors, ${warnings.length} warnings. The review needs 0 of each.`,
  );
  process.exit(1);
}
console.log('n8n scan passed with 0 errors and 0 warnings');
