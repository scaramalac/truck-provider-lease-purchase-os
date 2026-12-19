#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'transaction-generation-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
function group(name, controls) {
  const entries = Object.entries(controls);
  const pass = entries.every(([, v]) => v === true);
  out.groups.push({ name, pass, controls: entries.length });
  for (const [k, v] of entries) {
    out.controlCounts.total++;
    if (v === true) out.controlCounts.passed++;
    else { out.controlCounts.failed++; out.failedControls.push(`${name}.${k}`); }
  }
}

const mdText = readFileSync('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', 'utf8');
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Transaction-specific generation'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-016');
const artifact = readFileSync('lane-evidence/technical-writer/transaction-generation-dedup-repair-2026-12-19.md', 'utf8');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
});

const gen = readFileSync('lib/contracts/generation.ts', 'utf8');
const mig0140 = readFileSync('db/migrations/0140_legal_generation_immutability.sql', 'utf8');
const test = readFileSync('tests/unit/contract-generation.test.ts', 'utf8');

group('generationFacts', {
  perFormatSnapshotInsert: gen.includes('html_sha256,docx_sha256,pdf_sha256'),
  snapshotTableNameExact: gen.includes('contract_template_version_snapshots'),
  lockedInputThrow: gen.includes("throw new Error('transaction input is locked by an existing generated package')"),
  sha256HashingPresent: gen.includes("createHash('sha256')"),
  migration0140Exists: mig0140.length > 0,
  migration0140ImmutabilityTrigger: mig0140.includes('prevent_locked_contract_transaction_input_mutation') && mig0140.includes('locked transaction input is immutable'),
});

group('testInventoryFacts', {
  actualTestCountIsSeven: (test.match(/^\s*(?:it|test)\(/gm) || []).length === 7,
  rowClaimsEightTests: mp[2].includes('(8 tests)'),
  countOverstatementDetected: (test.match(/^\s*(?:it|test)\(/gm) || []).length === 7 && mp[2].includes('(8 tests)'),
  coversCrossDocumentConsistency: test.includes('cross-document') || test.includes('validates required structured fields'),
  coversWalkawayPurchase: test.includes('walk-away') || test.includes('walk away') || test.includes('walkaway'),
  coversConcurrentGeneration: test.includes('concurrent package generation'),
  coversLockedImmutability: test.includes('locked') || test.includes('immutable legal version artifacts'),
  coversApprovalEvidence: test.includes('approval evidence') || test.includes('pending independent attorney and business approval'),
  testFileExists: test.length > 0,
});

group('defectDetection', {
  artifactClaimsPartiallyImplemented: artifact.includes('Classification unchanged: Partially implemented'),
  actualClassificationImplementedButNotVerified: r[9] === 'Implemented but not independently verified',
  clDocR1ForwardRecurrenceDetected: artifact.includes('Classification unchanged: Partially implemented') && r[9] === 'Implemented but not independently verified',
});

group('honestNegativeSpace', {
  rowDisclosesNonReproducibility: mp[1].includes('not byte-reproducible across equivalent generation runs'),
  evidenceDisclosesMissingRegenerationCoverage: mp[2].includes('post-event regeneration/amendment workflow coverage is absent'),
  statusHonestlyIncomplete: mp[3].includes('remain incomplete'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-transaction-generation-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
