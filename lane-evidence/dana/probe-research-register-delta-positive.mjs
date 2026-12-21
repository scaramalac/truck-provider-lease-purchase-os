#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'research-register-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Legal/regulatory research matrix'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-004');

// 1. synchronization
group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6NotUnionDuplicationOfCol7: r[6] !== r[7],
});

// 2. register structure facts
const reg = readFileSync('docs/PHASE11_LEGAL_RESEARCH_REGISTER.md', 'utf8');
const fourColHeader = '| Source | Verified principle relevant to design | Workflow control implication | Open legal decision |';
const tableCount = reg.split(fourColHeader).length - 1;
const conclusionSection = reg.split('## Preliminary legal-control conclusions for engineering design')[1] || '';
const conclusions = (conclusionSection.split('## Required counsel')[0].match(/^\d+\. /gm) || []).length;
const counselSection = reg.split('## Required counsel verification before production')[1] || '';
const counselItems = counselSection.split('\n').filter((l) => l.trim().startsWith('- ')).length;
group('researchRegisterFacts', {
  fourFourColumnTables: tableCount === 4,
  exactlySevenEngineeringConclusions: conclusions === 7,
  exactlyEightCounselVerificationItems: counselItems === 8,
  verificationDate20261212Present: reg.includes('2026-12-12'),
  noNewerVerificationDate: !/2026-12-(1[3-9]|2\d)|2027-/.test(reg),
  federalLeasingDomain: reg.includes('376.11') && reg.includes('376.12') && reg.includes('391.51') && reg.includes('391.23'),
  clearinghouseScreeningDomain: reg.includes('382.701') && reg.includes('382.703') && reg.includes('1681b') && reg.includes('2721'),
  esignUetaDomain: reg.includes('7001') && reg.includes('7003') && reg.includes('815 ILCS 333') && reg.includes('26-2-8'),
  ilInContractorFinancingDomain: reg.includes('820 ILCS 405/212.1') && reg.includes('9-311') && reg.includes('625 ILCS 5/3-202') && reg.includes('ELT'),
  eltMandatory20260701: reg.includes('July 1, 2026'),
  indianaLienBranching: reg.includes('paper/electronic'),
  notLegalAdviceBoundary: reg.includes('not legal advice'),
});

// 3. decision matrix and assessments facts
const cdm = readFileSync('docs/counsel-decision-matrix-rr026.md', 'utf8');
const assessments = JSON.parse(readFileSync('legal-package/legal-document-assessments.json', 'utf8'));
const ids = assessments.map((a) => a.document_id);
const fiveFields = ['applicable_law', 'conflicting_provisions', 'cross_document_dependencies', 'drafting_quality_issues', 'final_counsel_review_requirements'];
group('decisionMatrixAndAssessments', {
  exactly32AssessmentRows: assessments.length === 32,
  sequentialTpLp001To032: ids.every((id, i) => id === `TP-LP-${String(i + 1).padStart(3, '0')}`),
  allRowsCarryFiveClaimedFields: assessments.every((a) => fiveFields.every((k) => k in a)),
  cdmKeyedToAssessmentsJson: cdm.includes('legal-package/legal-document-assessments.json'),
  cdmExplicitlyDocuments033to049Gap: cdm.includes('TP-LP-033 through TP-LP-049') && cdm.includes('lack') && cdm.includes('clause-by-clause assessment gap'),
  cdmNotLegalAdviceBoundary: cdm.includes('not legal advice'),
});

// 4. zero-coverage scan claim
const testFiles = execSync('grep -rl "PHASE11_LEGAL_RESEARCH_REGISTER\|counsel-decision-matrix" tests/ scripts/ 2>/dev/null || true').toString().trim();
const assessmentsInTests = execSync('grep -rln "legal-document-assessments" tests/ 2>/dev/null || true').toString().trim();
const validatorRefs = execSync('grep -l "assessments\|RESEARCH_REGISTER" scripts/validate-legal-package.ts 2>/dev/null || true').toString().trim();
group('zeroCoverageScan', {
  noTestOrScriptReferencesRegister: testFiles === '',
  noTestReferencesAssessmentsFile: assessmentsInTests === '',
  validatorDoesNotValidateAssessmentsOrRegister: validatorRefs === '',
});

// 5. defect detection (artifact-level precision)
const artifact = readFileSync('lane-evidence/technical-writer/legal-research-register-dedup-repair-2026-12-19.md', 'utf8');
group('positiveDefectDetection', {
  artifactClaimsClassificationImplementedButNotIndependentlyVerified: artifact.includes('Implemented but not independently verified'),
  actualCsvClassificationIsPartiallyImplemented: r[9] === 'Partially implemented',
  artifactClassificationLabelMismatchDetected: artifact.includes('Implemented but not independently verified') && r[9] === 'Partially implemented',
  col6ContainsNegativeDeclarationNotTestPath: r[6].includes('no automated coverage'),
});

// 6. honest scope
group('honestScopeBoundaries', {
  statusClaimsNoLegalConclusionOrCounselApproval: mp[3].includes('no legal conclusion or counsel approval is claimed'),
  statusRequiresLicensedCounselConversion: mp[3].includes('licensed counsel must convert'),
  evidenceHonestlyNotesNoReverificationSince20261212: mp[2].includes('2026-12-12') && mp[2].includes('not been re-verified'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-research-register-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
