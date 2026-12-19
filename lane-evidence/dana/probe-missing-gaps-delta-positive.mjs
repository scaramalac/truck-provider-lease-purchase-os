#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';

const out = { generatedAt: new Date().toISOString(), probe: 'missing-gaps-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Missing document gaps'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const csvText = readFileSync('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', 'utf8');
const csvRows = execSync('python -c "import csv,sys,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString();
const rows = JSON.parse(csvRows);
const r = rows.find((x) => x[0] === 'P11-003');

// 1. Synchronization integrity (MM-DOC-R1 lesson applied?)
group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6IsTestInventoryOnly: r[6] === 'tests/unit/phase11-legal-manifest.test.ts',
  col6IsNotUnionMergeDuplicationOfCol7: r[6] !== r[7],
});

// 2. Manifest gap inventory facts
const manifest = JSON.parse(readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8'));
const gaps = manifest.missingWorkflowDocumentTypes;
const expectedGaps = {
  'GAP-APPLICATION-001': { stage: 'application_initial_disclosures', blocking: 'contractor_activation_blocked_until_created_and_approved' },
  'GAP-PRIVACY-001': { stage: 'application_initial_disclosures', blocking: 'personal_information_collection_and_screening_blocked_until_created_and_approved' },
  'GAP-ECOMM-001': { stage: 'application_initial_disclosures', blocking: 'electronic_delivery_blocked_until_created_and_approved' },
  'GAP-ESIGN-001': { stage: 'application_initial_disclosures', blocking: 'electronic_execution_blocked_until_created_and_approved' },
  'GAP-SCREENING-001': { stage: 'qualification_screening', blocking: 'screening_and_qualification_blocked_until_created_and_approved' },
};
const gapMap = Object.fromEntries(gaps.map((g) => [g.gapId, g]));
group('manifestGapInventory', {
  exactlyFiveGaps: gaps.length === 5,
  allFiveExpectedIdsPresent: Object.keys(expectedGaps).every((id) => gapMap[id]),
  allStatusesMissingFromInventory: gaps.every((g) => g.status === 'missing_from_current_inventory'),
  lifecycleStagesMatchWriterClaims: Object.entries(expectedGaps).every(([id, e]) => gapMap[id]?.lifecycleStage === e.stage),
  blockingEffectsMatchWriterClaims: Object.entries(expectedGaps).every(([id, e]) => gapMap[id]?.blockingEffect === e.blocking),
  allGapsCarryReasons: gaps.every((g) => typeof g.reason === 'string' && g.reason.length > 20),
  screeningGapIsQualificationStage: gapMap['GAP-SCREENING-001']?.lifecycleStage === 'qualification_screening',
});

// 3. Rules-engine surfacing claim
const rulesEngine = readFileSync('lib/legal-workflow/rules-engine.ts', 'utf8');
const line267 = rulesEngine.split('\n')[266];
group('rulesEngineSurfacing', {
  line267IsWorkflowBlockersMapping: line267.includes('missingWorkflowDocumentTypes.map'),
  typedMissingWorkflowDocumentType: rulesEngine.includes("blockerType: 'missing_workflow_document_type' as const"),
  blockerCarriesGapIdStageEffectReason: rulesEngine.includes('blockerId: gap.gapId') && rulesEngine.includes('blockingEffect: gap.blockingEffect') && rulesEngine.includes('reason: gap.reason'),
  activationBlockedTrue: rulesEngine.includes('activationBlocked: true'),
  deterministicResolutionHash: rulesEngine.includes('resolutionHash: legalResolutionHash(resolution)'),
});

// 4. Page rendering claim
const page = readFileSync('app/(authenticated)/legal-workflows/page.tsx', 'utf8');
group('legalWorkflowsPageRendering', {
  rendersMandatoryMissingWorkflowDocumentsCard: page.includes('Mandatory missing workflow documents'),
  explicitBlockersNotOmissionsNotice: page.includes('These are explicit blockers, not omissions'),
  noProductionExecutionNotice: page.includes('No production execution may proceed until counsel-approved artifacts exist'),
  mapsOverManifestGaps: page.includes('manifest.missingWorkflowDocumentTypes.map'),
});

// 5. Positive defect detection — evidence cell false claims
const manifestTest = readFileSync('tests/unit/phase11-legal-manifest.test.ts', 'utf8');
const rulesTest = readFileSync('tests/unit/legal-workflow-rules.test.ts', 'utf8');
const persistenceTest = readFileSync('tests/unit/legal-workflow-persistence.test.ts', 'utf8');
const arrayContainingPresent = manifestTest.includes('expect.arrayContaining');
group('positiveDefectDetection', {
  arrayContainingSemanticsConfirmed: arrayContainingPresent,
  substitutionClaimIsFalse_arrayContainingWouldFailOnSubstitution: arrayContainingPresent,
  blockerPropagationTestExists_rulesRules: rulesTest.includes('resolution.workflowBlockers.map((blocker) => blocker.blockerId)') && rulesTest.includes("'GAP-APPLICATION-001'"),
  blockerPropagationExactCountExists_persistence: persistenceTest.includes('workflowBlockers).toHaveLength(5)'),
  writerEvidenceFalselyClaimsNoPropagationTest: mp[2].includes('no test verifies blocker propagation into rules-engine resolution output'),
  writerEvidenceFalselyClaimsSubstitutionSurvives: mp[2].includes('additional or substituted gap record would not fail the suite'),
  col6OmitsRulesEngineTestsDespiteImplementationClaim: !r[6].includes('legal-workflow-rules') && mp[1].includes('rules-engine.ts'),
});

// 6. Honest scope boundaries
group('honestScopeBoundaries', {
  statusHonestlyNotesDocumentsAbsent: mp[3].includes('remain absent') && mp[3].includes('remain blocked'),
  writerArtifactClassificationUnchangedClaim: readFileSync('lane-evidence/technical-writer/missing-document-gaps-dedup-repair-2026-12-19.md', 'utf8').includes('Classification unchanged'),
  noExecutionApprovalInferred: !mp[3].toLowerCase().includes('approved for production'),
});

// 7. Row hashes for indexing
const hashRow = (s) => crypto.createHash('sha256').update(s.replace(/\r\n/g, '\n')).digest('hex');
out.rowHashes = {
  matrixImplLen: mp[1].length, matrixEvidenceLen: mp[2].length, matrixStatusLen: mp[3].length,
  csvRowSha256: hashRow(r.join(',')),
};
out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
import { writeFileSync } from 'node:fs';
writeFileSync('lane-evidence/dana/probe-missing-gaps-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
