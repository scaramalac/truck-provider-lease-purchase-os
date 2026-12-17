import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const scanRoots = ['app', 'lib', 'db', 'tests', 'scripts', 'docs'];
const extensions = new Set(['.ts', '.tsx', '.sql', '.md', '.csv', '.mjs', '.js', '.py', '.json']);
const excludedParts = new Set(['node_modules', '.git', 'lane-evidence', 'evidence']);

// Generic surface-discovery needles only. These are not acceptance-criterion quotations.
const needleSets = {
  CO01: ['freight_transactions', 'freight transaction', 'transportation truth', 'data fabric', 'event-grain', 'integration_events', 'external_record_id'],
  CO02: ['true load profitability', 'loadedmilerpm', 'allmilerpm', 'deadhead', 'costpermile', 'contribution', 'linehaul', 'accessorial'],
  CO03: ['purchaseschedulesummary', 'ownership principal', 'documented basis', 'acquisition cost basis', 'equipment financing allocation', 'payoff vector'],
  CO04: ['control total', 'duplicate detection', 'reconciliation exception', 'revenue leakage', 'financial exception', 'restricted cash', 'bank transaction', 'earned', 'invoiced', 'collected'],
  CO05: ['business opportunity', 'portfolio optimization', 'opportunity'],
  CO06: ['health index', 'evidence ux', 'business control', 'control tower'],
  CO07: ['digital twin', 'predictive intelligence', 'net present value', 'internal rate of return', 'acquisition cost basis', 'fair market value'],
  CO08: ['tenant boundary', 'tenant isolation', 'cross-tenant', 'executive advisory', 'ai advisory'],
  CO09: ['outcome intelligence', 'customer value ledger', 'value ledger', 'causal attribution', 'observed outcome', 'cost avoidance'],
  CO10: ['growth partner', 'strata ip', 'ip governance', 'intellectual property', 'partner governance'],
  CO11: ['hybrid fleet', 'program_options', 'owner_operator', 'owner-operator', 'policy migration', 'hybrid authority'],
  CO12: ['managed owner-operator', 'managed owner operator', 'owner_operator', 'owner-operator', 'service refusal', 'duplicate service'],
  CO13: ['payroll', 'company fleet', 'driver cost', 'cost intelligence'],
  CO14: ['shop economics', 'maintenance_service_orders', 'gross_margin_percent', 'intercompany elimination', 'matched cohort'],
  CO15: ['baseline consolidation', 'hybrid authority', 'canonical authority', 'authority consolidation'],
  CO16: ['autonomous runtime', 'scoped adapter', 'adapter scope', 'runtime adapter'],
  CO17: ['recipe library', 'recipe builder', 'automation recipe', 'recipe'],
  CO18: ['commercial entitlement', 'marketplace', 'entitlement'],
  CO19: ['independent financial evidence', 'shadow settlement', 'outcome evidence', 'value ledger', 'subscription cost'],
  CO20: ['production assurance', 'legal approval', 'security assessment', 'production readiness', 'secret scanning', 'example.invalid']
};

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (excludedParts.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (extensions.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

const files = scanRoots.flatMap((root) => walk(root));
const contents = files.map((file) => {
  let text = '';
  try { text = fs.readFileSync(file, 'utf8').toLowerCase(); } catch {}
  return { file: file.replaceAll('\\', '/'), text };
});

const results = {};
for (const [co, needles] of Object.entries(needleSets)) {
  const needleResults = {};
  const unionFiles = new Set();
  for (const needle of needles) {
    const normalizedNeedle = needle.toLowerCase();
    const matches = [];
    for (const row of contents) {
      const count = row.text.split(normalizedNeedle).length - 1;
      if (count > 0) {
        matches.push({ file: row.file, count });
        unionFiles.add(row.file);
      }
    }
    matches.sort((a, b) => b.count - a.count || a.file.localeCompare(b.file));
    needleResults[needle] = {
      totalFiles: matches.length,
      totalOccurrences: matches.reduce((sum, row) => sum + row.count, 0),
      sampleFiles: matches.slice(0, 8)
    };
  }
  results[co] = {
    scannedNeedles: needles,
    matchedFileUnionCount: unionFiles.size,
    sampleMatchedFiles: [...unionFiles].sort().slice(0, 12),
    needles: needleResults
  };
}

const output = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'case-insensitive substring surface scan over app/lib/db/tests/scripts/docs, excluding generated docs/evidence and lane-evidence',
  limitation: 'surface presence only; no semantic implementation or acceptance-test claim',
  scannedFileCount: contents.length,
  results
};
fs.writeFileSync('lane-evidence/dana/probe-output/co-surface-matrix.json', `${JSON.stringify(output, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', scannedFileCount: contents.length, output: 'lane-evidence/dana/probe-output/co-surface-matrix.json' }));
