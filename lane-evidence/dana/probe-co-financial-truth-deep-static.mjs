import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const files = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split(/\r?\n/)
  .filter(Boolean);
const cache = new Map();
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  cache.set(file, { lower: text.toLowerCase(), lines: text.split(/\r?\n/) });
}

function scanNeedles(needles) {
  const rows = [];
  for (const needle of needles) {
    const hits = [];
    const wanted = needle.toLowerCase();
    for (const [file, cached] of cache) {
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

function filesContainingAll(needles) {
  const hits = [];
  for (const [file, cached] of cache) {
    if (needles.every((needle) => cached.lower.includes(needle.toLowerCase()))) hits.push(file);
  }
  return hits;
}

const exactFixtureScan = scanNeedles([
  '3.53535',
  '2.71318',
  '23.2558',
  '1277.10',
  '127710',
  '822.90',
  '82290',
  '594 loaded',
  '180 empty',
  '1.65 per total mile',
  'earned $500k',
  'invoiced $485k',
  'collected against those invoices $460k',
  '$15k unbilled',
  '$25k outstanding',
  'reserve opening $1,000',
  '$1,050 liability',
  '$50 unexplained variance',
  '1,000 synthetic rows twice',
  '1,000 unique eligible records'
]);

const semanticScan = scanNeedles([
  'allmilerpm',
  'all_mile_rpm',
  'all-mile rpm',
  'loadedrpm',
  'loaded_rpm',
  'deadhead percent',
  'deadhead_percent',
  'variablecostcents',
  'variable_cost_cents',
  'contributionbeforefixedcosts',
  'contribution_before_fixed_costs',
  'unknown driver cost',
  'driver cost incomplete',
  'zero denominator returns unavailable',
  'booked_completed_earned',
  'recognized_revenue',
  'invoiced_amount',
  'collected_amount',
  'restricted_balance',
  'bank_event',
  'bank_transaction',
  'bank transaction',
  'duplicate bank',
  'restricted cash',
  'reserve liability',
  'unbilled',
  'unexplained variance',
  'inconsistent odometer',
  'credential revocation',
  'unmapped driver',
  'stale flag',
  'source cursor',
  'late correction'
]);

const stageCooccurrenceNeedles = ['booked', 'completed', 'earned', 'recognized', 'invoiced', 'collected', 'disputed', 'payable', 'restricted'];
const integrationCooccurrenceNeedles = ['snapshot', 'cursor', 'backfill', 'replay', 'idempotency', 'source hash', 'late correction', 'deletion', 'revocation', 'health'];
const financialTruthCooccurrenceNeedles = ['load', 'accessorial', 'invoice', 'payment', 'deduction', 'allocation', 'adjustment'];

const expectedSurfaces = {
  'lib/actions/settlements.ts': [
    'insert into reconciliation_records',
    "status in ('open','exception')",
    'approveReconciliationExceptionAction',
    'triageReconciliationOpenAction',
    'reconciliation-disposition-reason-required',
    'settlement_journal_control',
    'purchase_settlement_payment_linkage'
  ],
  'lib/actions/escrow.ts': [
    '_principal_control',
    '_interest_control',
    "source === ledger ? 'matched' : 'exception'",
    'insert into reconciliation_records'
  ],
  'db/migrations/0243_reconciliation_exception_disposition.sql': [
    'approved reconciliation exception dispositions require reason, actor, and timestamp',
    'immutable except exception-to-approved-exception disposition',
    'reconciliation records are append-only control evidence',
    'must match authenticated user context'
  ],
  'tests/unit/settlement-reconciliation-approval.test.ts': [
    'hard-blocks approval while a linked reconciliation row is',
    'stores mandatory attributed exception disposition, audits it, and then permits settlement approval',
    'rejects a reason-less exception disposition without mutation or audit evidence',
    'database controls reject missing reasons and forged actor identity and make accepted dispositions immutable'
  ],
  'lib/performance/financial-correlation.ts': [
    'loaded_rpm',
    'sum(plo.freight_rate_cents)',
    'nullif(sum(plo.loaded_miles),0)'
  ],
  'lib/kpi.ts': [
    'average_deadhead_percent',
    'empty_miles',
    'loaded_miles+empty_miles',
    'insufficient validated mileage data'
  ]
};
const surfaces = {};
const missingSurfaceNeedles = [];
for (const [file, needles] of Object.entries(expectedSurfaces)) {
  if (!fs.existsSync(file)) {
    surfaces[file] = { exists: false, missingNeedles: needles };
    missingSurfaceNeedles.push(...needles.map((needle) => `${file}:${needle}`));
    continue;
  }
  const buffer = fs.readFileSync(file);
  const text = buffer.toString('utf8');
  const lines = text.split(/\r?\n/);
  const hits = {};
  const missing = [];
  for (const needle of needles) {
    const wanted = needle.toLowerCase();
    if (!text.toLowerCase().includes(wanted)) {
      missing.push(needle);
      missingSurfaceNeedles.push(`${file}:${needle}`);
      continue;
    }
    hits[needle] = lines.flatMap((line, index) => line.toLowerCase().includes(wanted) ? [index + 1] : []).slice(0, 8);
  }
  surfaces[file] = { exists: true, sha256: sha256(buffer), bytes: buffer.length, hits, missingNeedles: missing };
}

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'case-insensitive exact/co-occurrence triage scan; hits are implementation-presence evidence only, zero hits are evidence gaps rather than proof no differently named capability exists',
  scannedFileCount: files.length,
  exactFixtureScan,
  semanticScan,
  cooccurrence: {
    revenueStageVocabularyFiles: filesContainingAll(stageCooccurrenceNeedles),
    integrationAuthorityVocabularyFiles: filesContainingAll(integrationCooccurrenceNeedles),
    financialTruthContractVocabularyFiles: filesContainingAll(financialTruthCooccurrenceNeedles)
  },
  expectedAdjacentSurfaces: surfaces
};
result.summary = {
  exactFixtureHitCounts: Object.fromEntries(exactFixtureScan.map((row) => [row.needle, row.hitFiles])),
  exactFixtureTotalHits: exactFixtureScan.reduce((sum, row) => sum + row.hitFiles, 0),
  semanticHitCounts: Object.fromEntries(semanticScan.map((row) => [row.needle, row.hitFiles])),
  semanticTotalHits: semanticScan.reduce((sum, row) => sum + row.hitFiles, 0),
  revenueStageCooccurrenceFileCount: result.cooccurrence.revenueStageVocabularyFiles.length,
  integrationAuthorityCooccurrenceFileCount: result.cooccurrence.integrationAuthorityVocabularyFiles.length,
  financialTruthContractCooccurrenceFileCount: result.cooccurrence.financialTruthContractVocabularyFiles.length,
  missingExpectedSurfaceNeedleCount: missingSurfaceNeedles.length,
  missingExpectedSurfaceNeedles: missingSurfaceNeedles
};
fs.writeFileSync('lane-evidence/dana/probe-output/co-financial-truth-deep-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-financial-truth-deep-static.json', scannedFileCount: files.length, exactFixtureTotalHits: result.summary.exactFixtureTotalHits, semanticTotalHits: result.summary.semanticTotalHits, missingExpectedSurfaceNeedleCount: missingSurfaceNeedles.length }));
