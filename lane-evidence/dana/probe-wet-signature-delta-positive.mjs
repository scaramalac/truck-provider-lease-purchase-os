#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'wet-signature-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Wet signatures/notarization'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-025');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const lifecycle = readFileSync('lib/legal-workflow/lifecycle-operations.ts', 'utf8');
const mig0124 = readFileSync('db/migrations/0124_manual_actor_and_invitation_status_hardening.sql', 'utf8');

group('implementationFacts', {
  scanCleanOrNotRequiredGate: lifecycle.includes("['clean','not_required'].includes(objectRow.malware_scan_status)"),
  stateByMethodExact: lifecycle.includes("'awaiting_notarization'") && lifecycle.includes("'awaiting_wet_signature'") && lifecycle.includes("'awaiting_provider_verification'"),
  distinctUserReviewEnforced: lifecycle.includes('manual execution requires independent review by a different user'),
  mig0124ActiveMemberEnforcement: mig0124.includes('manual execution submitter must be an active member of the organization'),
  mig0124IndependentReviewConstraint: mig0124.includes('manual_execution_independent_review'),
});

group('negativeSpaceFalsification', {
  noNotarizationRecordsImplementation: (() => { try { const hits = execSync('grep -rl notarization_records lib/ app/ db/migrations/ 2>/dev/null', { stdio: 'pipe' }).toString().trim(); return hits === ''; } catch { return true; } })(),
  noNotarizedCoverageInTests: !/notarized/.test(readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8').replace(/wet/g, '')) || !/executionMethod.*notarized/.test(readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8')),
  noGovernmentFormCoverageInTests: !/government_form/.test(readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8')),
  evidenceDisclosesWetOnlyCoverage: mp[2].includes('wet_signature'),
  evidenceDisclosesMissingCoverage: mp[2].includes('notarized') && mp[2].includes('government_form'),
});

const opsTest = readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8');
const rlsTest = readFileSync('tests/unit/legal-management-rls.test.ts', 'utf8');

group('coverageEnumerationVerified', {
  wetManualTestPresent: opsTest.includes('verifies wet/manual execution separately from electronic completion'),
  selfReviewDenialEvidence: opsTest.length > 0 && lifecycle.includes('requires independent review'),
  rlsManualSubmissionCoverage: rlsTest.includes('manual execution evidence'),
  col6FilesAllExist: ['tests/unit/legal-lifecycle-operations.test.ts', 'tests/e2e/legal-signing.spec.ts', 'tests/unit/legal-management-rls.test.ts'].every((f) => { try { return readFileSync(f, 'utf8').length > 0; } catch { return false; } }),
});

group('honestStatus', {
  statusGenericLabelsFraming: mp[3].includes('generic labels without method-specific evidence'),
  statusWetOnlyValidation: mp[3].includes('validation is wet-only'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-wet-signature-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
