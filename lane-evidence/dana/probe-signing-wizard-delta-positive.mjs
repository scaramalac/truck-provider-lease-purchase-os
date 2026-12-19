#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'signing-wizard-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Contractor signing wizard'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-018');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const page = readFileSync('app/portal/agreements/sign/[sessionId]/page.tsx', 'utf8');
const e2e = readFileSync('tests/e2e/legal-signing.spec.ts', 'utf8');
const iso = readFileSync('tests/unit/contractor-signing-isolation.test.ts', 'utf8');

group('implementationFacts', {
  workspacePageExists: readFileSync('app/portal/agreements/page.tsx', 'utf8').length > 0,
  sessionPageListsIdentifiersTitlesHashes: page.includes('document_identifier') && page.includes('title') && page.includes('document_hash'),
  declineFormWithReason: page.includes('declineSyntheticSigningAction') && page.includes('declineReason'),
  noPreviewDownloadInSessionPage: !/download|preview/i.test(page.replace(/synthetic_preview/g, '')),
  migration0224Exists: readFileSync('db/migrations/0224_contractor_signature_write_isolation.sql', 'utf8').length > 0,
});

group('testCoverageFacts', {
  isolationExactlySevenTests: (iso.match(/^\s*it\(/gm) || []).length === 7,
  e2eCoversConsent: e2e.includes('Electronic signature consent'),
  e2eCoversProgressCounting: e2e.includes('1/2 signers') && e2e.includes('2/2 signers'),
  e2eCoversTypedNameMismatch: e2e.includes('typed-name-mismatch'),
  e2eCoversProductionBlockedNotice: e2e.includes('not production execution'),
  e2eCoversDeclineOutcome: e2e.includes("'declined'"),
  e2eCoversCompletionEvidence: e2e.includes('executed copy delivered'),
});

group('defectDetection', {
  evidenceClaimsHiddenInternalOnlyCoverage: mp[2].includes('hidden internal-only rows'),
  noNegativeVisibilityAssertionExists: !/notToBeVisible|toBeHidden|toHaveCount\(0\)/.test(e2e),
  noInternalOnlyAssertionInSpec: !/internal.only|internal-only/.test(e2e),
  hiddenInternalOnlyOverstatementDetected: mp[2].includes('hidden internal-only rows') && !/notToBeVisible|toBeHidden|internal.only/.test(e2e),
});

group('honestNegativeSpace', {
  evidenceDisclosesNoPreviewCoverage: mp[2].includes('generated-document preview/download'),
  evidenceDisclosesNoMobileWidth: mp[2].includes('mobile-width'),
  statusHonestlyPending: mp[3].includes('remain pending'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-signing-wizard-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
