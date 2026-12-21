import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const files = execSync('git ls-files app lib db tests scripts docs', { encoding: 'utf8' })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((file) => !file.startsWith('docs/evidence/'));

const groups = {
  co12ManagedOwnerOperator: [
    'managed owner-operator',
    'managed owner operator',
    'managed_owner_operator',
    'configurable compensation',
    'configurable retention',
    'owner-operator services',
    'managed oo'
  ],
  co13CompanyFleetPayroll: [
    'payroll',
    'payroll import',
    'employee compensation',
    'company fleet',
    'company_fleet',
    'payroll burden',
    'payroll correction',
    'split assignment'
  ],
  co14HybridFinancialTruth: [
    'unified financial truth',
    'intercompany elimination',
    'intercompany_elimination',
    'matched cohort',
    'matched_cohort',
    'shop economics',
    'portfolio intelligence'
  ],
  co19OutcomeIndependentEvidence: [
    'shadow settlement',
    'shadow_settlement',
    'independent financial evidence',
    'outcome value ledger',
    'outcome_value_ledger',
    'customer net value',
    'causal attribution ledger',
    'subscription cost'
  ],
  canonicalHybridSchemaVocabulary: [
    'worker engagement',
    'operating arrangement',
    'asset arrangement',
    'compensation channel',
    'company_fleet',
    'observedrelationship',
    'materially_incomplete'
  ]
};

const productFiles = files.filter((file) => ['app/', 'lib/', 'db/', 'tests/', 'scripts/'].some((root) => file === root || file.startsWith(root)));
const productCache = new Map();
for (const file of productFiles) {
  const text = fs.readFileSync(file, 'utf8');
  productCache.set(file, { lower: text.toLowerCase(), lines: text.split(/\r?\n/) });
}

function scan(needles) {
  const rows = [];
  for (const needle of needles) {
    const hits = [];
    const wanted = needle.toLowerCase();
    for (const [file, cached] of productCache) {
      if (!cached.lower.includes(wanted)) continue;
      hits.push({
        file,
        lines: cached.lines.flatMap((line, index) => line.toLowerCase().includes(wanted) ? [index + 1] : []).slice(0, 8),
        occurrences: cached.lower.split(wanted).length - 1
      });
    }
    rows.push({ needle, hitFiles: hits.length, hits: hits.slice(0, 20) });
  }
  return rows;
}

const designDoc = 'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md';
const designBuffer = fs.readFileSync(designDoc);
const designText = designBuffer.toString('utf8');
const designNeedles = [
  'Binding posture:** design-only',
  'authorizes no schema migration, production activation, contract execution, payroll or settlement posting, money movement, worker classification, employment decision, or live external adapter write',
  'No finance-engine fork',
  'Missing data is unknown, not zero',
  'Duplicate source replay does not duplicate canonical facts or financial outcomes',
  'materially incomplete financial truth, not definitive margin',
  'Managed owner-operator economics use versioned approved terms',
  'Baseline and outcome comparisons must either compare like-for-like dimension snapshots or disclose mix/structure change'
];
const designHits = {};
const missingDesignNeedles = [];
const designLines = designText.split(/\r?\n/);
for (const needle of designNeedles) {
  const wanted = needle.toLowerCase();
  if (!designText.toLowerCase().includes(wanted)) {
    missingDesignNeedles.push(needle);
    continue;
  }
  designHits[needle] = designLines.flatMap((line, index) => line.toLowerCase().includes(wanted) ? [index + 1] : []).slice(0, 10);
}

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'case-insensitive exact-needle triage scan; zero hits are evidence gaps, not proof no adjacent capability exists; hits are not implementation proof',
  scannedFileCount: files.length,
  productScannedFileCount: productFiles.length,
  productSurfaceScan: {},
  designDocument: {
    file: designDoc,
    sha256: sha256(designBuffer),
    bytes: designBuffer.length,
    hits: designHits,
    missingNeedles: designNeedles.length ? missingDesignNeedles : []
  }
};
for (const [group, needles] of Object.entries(groups)) {
  result.productSurfaceScan[group] = scan(needles);
}
result.summary = {
  designOnlyBoundaryNeedlesMissing: missingDesignNeedles.length,
  productHitCounts: Object.fromEntries(Object.entries(result.productSurfaceScan).map(([group, rows]) => [group, Object.fromEntries(rows.map((row) => [row.needle, row.hitFiles]))])),
  totalProductNeedleHits: Object.values(result.productSurfaceScan).flat().reduce((sum, row) => sum + row.hitFiles, 0)
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-hybrid-outcome-static-surfaces.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-hybrid-outcome-static-surfaces.json', scannedFileCount: files.length,
  productScannedFileCount: productFiles.length, totalProductNeedleHits: result.summary.totalProductNeedleHits, designNeedlesMissing: missingDesignNeedles.length }));
