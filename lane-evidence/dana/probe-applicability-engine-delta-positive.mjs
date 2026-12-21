#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'applicability-engine-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Applicability rules engine'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-005');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6NamesExactlyTwoTestFiles: r[6] === 'tests/unit/legal-workflow-rules.test.ts; tests/unit/legal-fact-derivation.test.ts',
  col6NotUnionDuplication: r[6] !== r[7],
});

const engine = readFileSync('lib/legal-workflow/rules-engine.ts', 'utf8');
group('rulesEngineSemantics', {
  unconditionalSevenTypes: ['all_independent_contractor_transactions','optional_services_disclosure_required','insurance_verification_required','internal_downtime_policy','internal_launch_control','internal_indiana_relocation_governance','related_party_disclosure_attachment_required'].every((t) => engine.includes(`case '${t}':`)),
  populationRestrictedEnumeratedFamilies: ['trailer_program_or_interchange_selected','illinois_operations_or_governing_law','approved_walkaway_option_selected','accelerated_lease_purchase_selected','equipment_purchase_selected','equipment_purchase_or_financing_selected','carrier_or_affiliate_equipment_use'].every((t) => engine.includes(`case '${t}':`)),
  awaitingInformationNamesMissingFacts: engine.includes('missing authoritative facts: ${missingFacts.join'),
  contradictoryEquipmentFactsBlock: engine.includes('contradictory authoritative facts must be resolved'),
  unimplementedRuleTypeFallback: engine.includes('is not implemented in the deterministic rules engine'),
  notYetApplicableFutureLifecycle: engine.includes('remains reserved for the future lifecycle event'),
  canonicalResolutionHash: engine.includes('legalResolutionHash') || readFileSync('lib/legal-workflow/rules-engine.ts','utf8').includes('resolutionHash'),
});

const derivation = readFileSync('lib/legal-workflow/fact-derivation.ts', 'utf8');
group('factDerivationProvenance', {
  provenanceFields: derivation.includes('sourceTable') && derivation.includes('sourceId') && derivation.includes('sourceTimestamp') && derivation.includes('derivation'),
  companyDriverUnimplementedAcknowledged: derivation.includes('unimplemented') && (derivation.includes('company') || derivation.includes('company-driver')),
});

const persistence = readFileSync('lib/legal-workflow/persistence.ts', 'utf8');
group('persistenceMachinery', {
  checklistResolvedEvent: persistence.includes('checklist_resolved'),
  keyedByResolutionHash: persistence.includes('resolutionHash'),
  appendOnlyEvidence: persistence.includes('if (!existingEvent.rows[0])') && persistence.includes("'checklist_resolved'") && persistence.includes('insert into legal_workflow_events'),
});

// test inventory exact counts
const rulesTests = (readFileSync('tests/unit/legal-workflow-rules.test.ts', 'utf8').match(/it\('/g) || []).length;
const derivTests = (readFileSync('tests/unit/legal-fact-derivation.test.ts', 'utf8').match(/it\('/g) || []).length;
group('testInventoryExact', {
  rulesTestCountExactly10: rulesTests === 10,
  derivationTestCountExactly5: derivTests === 5,
  determinismTestComparesHashesNotBytes: readFileSync('tests/unit/legal-workflow-rules.test.ts', 'utf8').includes('resolutionHash').valueOf() && !readFileSync('tests/unit/legal-workflow-rules.test.ts', 'utf8').includes('toBe(JSON.stringify'),
  missingContractorTypeTestExists: readFileSync('tests/unit/legal-workflow-rules.test.ts', 'utf8').includes('directly evaluates missing contractor type as awaiting information'),
});

// positive defect detection — enumeration omission
const manifest = JSON.parse(readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8'));
const usedTypes = new Set(manifest.documents.map((d) => d.applicabilityRule.ruleType));
const reserveTypes = ['maintenance_reserve_required', 'tire_reserve_required', 'security_escrow_required'];
const reserveUsed = reserveTypes.filter((t) => usedTypes.has(t));
const engineImplementsReserve = reserveTypes.every((t) => engine.includes(`case '${t}':`));
const enumerationText = mp[1];
const enumerationMentionsReserve = /escrow|reserve_required|maintenance reserve|tire reserve|security escrow|reserve election/i.test(enumerationText);
group('positiveDefectDetection', {
  reserveEscrowTypesImplementedInSwitch: engineImplementsReserve,
  reserveEscrowTypesUsedInManifest: reserveUsed.length === 3,
  implementationEnumerationOmitsReserveEscrowFamily: !enumerationMentionsReserve,
  artifactClaimsClassificationImplementedButNotVerified: readFileSync('lane-evidence/technical-writer/applicability-rules-engine-dedup-repair-2026-12-19.md', 'utf8').includes('Implemented but not independently verified'),
  actualClassificationPartiallyImplemented: r[9] === 'Partially implemented',
});

group('honestScopeBoundaries', {
  statusHonestAboutIncompleteness: mp[3].includes('remain incomplete'),
  evidenceDisclosesNoNegativeFallbackTest: mp[2].includes('no dedicated negative test'),
  evidenceDisclosesNoProductionFactSourceCoverage: mp[2].includes('no coverage exercises production authoritative fact sources'),
});

out.details = { reserveTypesUsedInManifest: reserveUsed, rulesTests, derivTests };
out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-applicability-engine-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
