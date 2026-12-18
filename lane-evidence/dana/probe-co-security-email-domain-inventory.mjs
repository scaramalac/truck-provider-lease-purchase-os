import fs from 'node:fs';
import { execSync, execFileSync } from 'node:child_process';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => /^(app|lib|db|tests|scripts|docs)\//.test(file))
  .filter((file) => !file.startsWith('docs/evidence/'))
  .filter((file) => /\.(ts|tsx|sql|md|csv|mjs|js|py|json|ya?ml|sh)$/.test(file));

const emailPattern = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
const domains = new Map();
let totalOccurrences = 0;
for (const file of files) {
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
  for (const match of text.matchAll(emailPattern)) {
    const domain = match[1].toLowerCase();
    totalOccurrences += 1;
    if (!domains.has(domain)) domains.set(domain, { count: 0, sampleFiles: new Set(), sampleLocalParts: new Set(), sampleOccurrences: [] });
    const row = domains.get(domain);
    row.count += 1;
    row.sampleFiles.add(file);
    row.sampleLocalParts.add(match[0].split('@')[0]);
    if (row.sampleOccurrences.length < 8) {
      row.sampleOccurrences.push({ file, line: text.slice(0, match.index).split(/\r?\n/).length, localPart: match[0].split('@')[0] });
    }
  }
}

const rows = [...domains.entries()].sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0])).map(([domain, row]) => ({
  domain,
  count: row.count,
  sampleFiles: [...row.sampleFiles].sort().slice(0, 8),
  sampleLocalParts: [...row.sampleLocalParts].sort().slice(0, 8),
  sampleOccurrences: row.sampleOccurrences,
  classification: domain === 'example.invalid'
    ? 'reserved-synthetic-target'
    : domain === 'truckprovider.com'
      ? 'operational-owner-domain-requires-canon-disposition'
      : /(^|\.)example\.(com|net|org)$/.test(domain) || domain.endsWith('.test') || domain.endsWith('.example')
        ? 'reserved-example-or-test-domain'
        : 'requires-review'
}));

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'tracked app/lib/db/tests/scripts/docs email-domain inventory; generated docs/evidence excluded',
  limitation: 'domain inventory only; it does not determine whether operational-domain use is authorized or canon-compliant',
  scannedFileCount: files.length,
  totalOccurrences,
  domains: rows
};
result.summary = {
  exampleInvalidCount: rows.find((row) => row.domain === 'example.invalid')?.count ?? 0,
  truckproviderComCount: rows.find((row) => row.domain === 'truckprovider.com')?.count ?? 0,
  requiresReviewDomains: rows.filter((row) => row.classification === 'requires-review').map((row) => row.domain)
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-security-email-domain-inventory.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-security-email-domain-inventory.json', domains: rows.length, totalOccurrences }));
