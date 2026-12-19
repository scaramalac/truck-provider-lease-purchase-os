#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'copy-delivery-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Executed-copy delivery'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-024');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const svc = readFileSync('lib/legal-workflow/signature-service.ts', 'utf8');
const lifecycle = readFileSync('lib/legal-workflow/lifecycle-operations.ts', 'utf8');
const mig0115 = readFileSync('db/migrations/0115_synthetic_gate_execution_boundary.sql', 'utf8');

group('deliveryMechanicsFacts', {
  electronicDualRecipients: svc.includes("recipientType: 'contractor', recipientIdentifier: 'contractor_portal'") && svc.includes("recipientType: 'carrier_internal', recipientIdentifier: 'legal_command_center'"),
  electronicMethodSyntheticPortalRecord: svc.includes("'synthetic_portal_record'"),
  manualDualRecipients: lifecycle.includes("recipientType: 'contractor', recipientIdentifier: 'contractor_portal'") && lifecycle.includes("recipientType: 'carrier_internal', recipientIdentifier: 'legal_command_center'"),
  manualMethodSyntheticManualRecord: lifecycle.includes("'synthetic_manual_record'"),
  bothInsertDeliveredStatus: svc.includes("'delivered',now()") && lifecycle.includes("'delivered',now()"),
});

group('gateEnforcementAsymmetry', {
  gateExistsClausePresent: mig0115.includes("delivery.status = 'delivered'"),
  gateUsesExistsNotRecipientConstraint: mig0115.includes('exists (') && !/recipient_type\s*=/.test(mig0115),
  noRecipientConstraintInGate: !/delivery\.recipient/.test(mig0115),
  rowDisclosesAsymmetry: mp[1].includes('application-level convention rather than database enforcement'),
});

const opsTest = readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8');

group('coverageFacts', {
  testVerifiesDeliveredCount2: opsTest.includes("delivered: '2'"),
  testDoesNotAssertRecipientPairs: !/recipient_type.*contractor_portal.*expect|expect[^;]*recipientType/i.test(opsTest),
  evidenceDisclosesNoRecipientAssertion: mp[2].includes('do not assert recipient type/identifier pairs'),
  evidenceDisclosesNoProductionDelivery: mp[2].includes('no secure production delivery'),
  statusHonestlyMissing: mp[3].includes('remain missing'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-copy-delivery-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
