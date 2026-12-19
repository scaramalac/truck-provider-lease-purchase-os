#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'consent-intent-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| E-SIGN consent'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-014');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const mig0106 = readFileSync('db/migrations/0106_legal_workflow_foundation.sql', 'utf8');
const mig0111 = readFileSync('db/migrations/0111_signature_operations_foundation.sql', 'utf8');
const svc = readFileSync('lib/legal-workflow/signature-service.ts', 'utf8');

group('migrationFacts', {
  fiveValueConsentCheck: mig0106.includes("consent_type in ('electronic_transactions','electronic_communications','electronic_signatures','privacy_information_collection','screening_authorization')"),
  actionThreeValueCheck: mig0106.includes("action in ('granted','withdrawn','expired')"),
  consentAppendOnlyTrigger: mig0106.includes('electronic_consent_records_append_only') && mig0106.includes('prevent_update_delete()'),
  packageIntentTableIn0111: mig0111.includes('create table signature_package_intent_records'),
  packageIntentAppendOnlyTrigger: mig0111.includes('signature_package_intent_records_append_only'),
  requiredFieldsPresent: mig0106.includes('consent_document_version text not null') && mig0106.includes('consent_method text not null') && mig0106.includes('intent_confirmed boolean not null'),
});

group('serviceBehaviorFacts', {
  insertMethodTypedNamePlusCheckboxes: svc.includes("'typed_name_plus_separate_checkboxes'"),
  consentRecordedEventEmitted: svc.includes("'electronic_consent_recorded'"),
  envelopeEnforcesLatestRow: svc.includes("order by occurred_at desc,created_at desc limit 1"),
  envelopeThrowOnNonGranted: svc.includes("action !== 'granted' || consent.rows[0]?.intent_confirmed !== true"),
  throwMessageExact: svc.includes('current affirmative electronic signature consent and intent are required'),
});

const svcTest = readFileSync('tests/unit/signature-service.test.ts', 'utf8');
const e2e = readFileSync('tests/e2e/legal-signing.spec.ts', 'utf8');

group('testCoverageFacts', {
  testWithdrawnConsentFixture: svcTest.includes("'withdrawn','test_setup_withdrawal'"),
  testRejectsConsentAndIntent: svcTest.includes('rejects.toThrow(/consent and intent/)'),
  e2eSeparatePackageIntentCheckbox: e2e.includes('input[name="packageIntent"]') || e2e.includes('packageIntent'),
  e2eSeparateIdentityAssertion: e2e.includes('identityAssertion'),
  e2eSeparateSignatureIntent: e2e.includes('signatureIntent'),
});

group('negativeSpaceScan', {
  noPortalWithdrawalAction: (() => { try { execSync('grep -rln withdraw app/portal/ 2>/dev/null', { stdio: 'pipe' }); return false; } catch { return true; } })(),
  evidenceDisclosesNoWithdrawalCoverage: mp[2].includes('no test exercises an implemented contractor withdrawal flow because none exists'),
  statusHonestlyPending: mp[3].includes('remain pending'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-consent-intent-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
