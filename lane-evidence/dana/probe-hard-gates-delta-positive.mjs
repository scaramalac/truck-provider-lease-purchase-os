#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'hard-gates-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Hard operational gates'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-009');
const artifact = readFileSync('lane-evidence/technical-writer/hard-operational-gates-dedup-repair-2026-12-19.md', 'utf8');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6SingleTestFile: r[6] === 'tests/unit/legal-execution-gates.test.ts',
});

const m114 = readFileSync('db/migrations/0114_legal_execution_operational_gates.sql', 'utf8');
const m115 = readFileSync('db/migrations/0115_synthetic_gate_execution_boundary.sql', 'utf8');
const m116 = readFileSync('db/migrations/0116_ancillary_activation_control_restoration.sql', 'utf8');
group('gateSurfaceFacts', {
  sevenGateEnforcementFunctions: ['enforce_contract_execution_gate','enforce_contractor_activation_gate','enforce_equipment_assignment_legal_gate','enforce_settlement_posting_gate','enforce_settlement_line_legal_gate','enforce_ancillary_charge_activation','enforce_title_transfer_gate'].every((f) => m114.includes(`function ${f}(`)),
  deductionGateNegativeAmountsOnly: m114.includes('and NEW.amount_cents < 0'),
  deductionGateEnumeratedTypes: m114.includes("'ancillary_service_charge'") && m114.includes("'maintenance_reserve_contribution'"),
  ancillaryRequiresOptionalServiceElectionsStage: m114.includes("'optional_service_elections'"),
  centralConjunctsExactIn0115: m115.includes("rdi.state in ('fully_executed','executed_copy_delivered','active')") && m115.includes("independent_validation_status = 'validated'") && m115.includes("eld.execution_method = 'synthetic_simulation' or eld.completion_certificate_sha256 is not null") && m115.includes("delivery.status = 'delivered'"),
  productionAdditionalConjuncts: m115.includes('(p_allow_synthetic or rdi.execution_blocked = false)') && m115.includes('(p_allow_synthetic or eld.nonbinding_synthetic = false)'),
  m116ReferencesUnintentionalReplacement: m116.includes('unintentionally replaced'),
});

group('syntheticBoundaryAttribution', {
  enforcementSettingMachineryLivesIn0114: m114.includes('app.enforce_synthetic_legal_gates') && m114.includes('legal_gate_enforced_for_row'),
  migration0115DoesNotTouchGateEnforcedForRow: !m115.includes('legal_gate_enforced_for_row'),
  rowAttributesNonFiringMechanismTo0115: mp[1].includes('migration `0115` establishes the synthetic boundary') && mp[1].includes('app.enforce_synthetic_legal_gates'),
  misattributionDetected: !m115.includes('legal_gate_enforced_for_row') && m114.includes('legal_gate_enforced_for_row') && mp[1].includes('migration `0115` establishes the synthetic boundary') && mp[1].includes('gates do not fire for synthetic rows unless'),
});

const testFile = readFileSync('tests/unit/legal-execution-gates.test.ts', 'utf8');
group('testInventoryFacts', {
  exactly2Tests: (testFile.match(/it\('/g) || []).length === 2,
  blockingPinPresent: testFile.includes('blocks consequential mutations without verified legal execution and does not block nonwaivable credits'),
  syntheticBoundaryPinPresent: testFile.includes('keeps synthetic fixtures unblocked unless synthetic legal-gate enforcement is explicitly enabled'),
  evidenceDisclosesMissingNegativeCorpus: mp[2].includes('no dedicated negative test corpus covers the ancillary-charge, contract-execution, or title-transfer legal gates'),
  evidenceDisclosesNoPositivePath: mp[2].includes('no positive-path coverage'),
});

group('artifactClassificationDefect', {
  artifactClaimsPartiallyImplemented: artifact.includes('Classification unchanged: Partially implemented'),
  actualClassificationIsImplementedButNotIndependentlyVerified: r[9] === 'Implemented but not independently verified',
  clDocR1RecurrenceDetected: artifact.includes('Classification unchanged: Partially implemented') && r[9] === 'Implemented but not independently verified',
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-hard-gates-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
