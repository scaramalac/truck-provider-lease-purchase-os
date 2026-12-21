#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'compensation-structures-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Four compensation structures'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-006');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6NamesExactlyTwoTestFiles: r[6] === 'tests/unit/legal-workflow-rules.test.ts; tests/unit/legal-fact-derivation.test.ts',
  classificationCorrectlyLabeledThisTime: r[9] === 'Implemented but not independently verified',
});

const m1 = readFileSync('db/migrations/0001_foundation.sql', 'utf8');
const m41 = readFileSync('db/migrations/0041_settlement_freight_contract_reconciliation.sql', 'utf8');
group('migrationConstraintFacts', {
  fourCodeCheckAtInsert: m1.includes("check (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'))"),
  sumTo100Check: m1.includes('check (contractor_percent + gross_pool_percent = 100)'),
  weeklyTrailerRentCents: m1.includes('weekly_trailer_rent_cents integer not null'),
  tractorTiresConstrainedFalse: m1.includes('check (tractor_tires_included = false)'),
  ordinaryTireFlagPresent: m1.includes('ordinary_trailer_tires_included boolean not null'),
  versionedUniqueness: m1.includes('unique (organization_id, config_version_id, code)'),
  migration0041ExtendsCheckToReconciliation: m41.includes("program_option_code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE')"),
  migration0041CheckIsNullableVariant: m41.includes('program_option_code is null or'),
});

const engine = readFileSync('lib/legal-workflow/rules-engine.ts', 'utf8');
const deriv = readFileSync('lib/legal-workflow/fact-derivation.ts', 'utf8');
group('legalLayerExclusion', {
  tsFactTypeRestrictedToFourCodes: engine.includes("programCode?: 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE'"),
  derivationWhitelistExact: deriv.includes("['A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'].includes(contractRow.program_code)"),
  missingSourceRecordsApprovedProgramOptionCode: deriv.includes("missingSources.push('approved program option code')"),
  noSeparateEvaluatorRejectionBranch: !engine.includes('rejected program code') && !engine.includes('unsupported program'),
});

const rulesTest = readFileSync('tests/unit/legal-workflow-rules.test.ts', 'utf8');
const derivTest = readFileSync('tests/unit/legal-fact-derivation.test.ts', 'utf8');
group('testBehaviorClaims', {
  fourCodeResolutionTestExact: rulesTest.includes("if (programCode === 'A_OWNER') expect(trailer.requiredStatus).toBe('not_applicable')") && rulesTest.includes("expect(item(resolution, 'TP-LP-031').requiredStatus).toBe('required')"),
  contractorOwnedSeparationExact: rulesTest.includes("expect(item(contractorOwned, 'TP-LP-003').requiredStatus).toBe('not_applicable')") && rulesTest.includes("expect(item(financed, 'TP-LP-039').requiredStatus).toBe('conditionally_required')"),
  derivationSeedsFourProgramOptions: derivTest.includes("['A_OWNER', 80, 20]") && derivTest.includes("['D_INCLUSIVE', 65, 35]"),
  noNegativeUnsupportedCodeTestAnywhere: execSync('grep -rl "E_INCL\|unsupported.*program\|invalid.*program_code" tests/ 2>/dev/null || true').toString().trim() === '',
});

group('honestScopeBoundaries', {
  evidenceDisclosesNoEndToEndNegativeCoverage: mp[2].includes('no test supplies an unsupported program code'),
  statusHonestAboutPending: mp[3].includes('remain pending'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-compensation-structures-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
