#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'contractor-profile-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Contractor legal profile'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-020');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationImplementedButNotVerified: r[9] === 'Implemented but not independently verified',
});

const profile = readFileSync('app/(authenticated)/contractors/[id]/page.tsx', 'utf8');
const portal = readFileSync('app/portal/page.tsx', 'utf8');
const agree = readFileSync('app/portal/agreements/page.tsx', 'utf8');

group('implementationFacts', {
  permissionGatedLegalTab: profile.includes("'legal.workflow.read'"),
  tenWorkflowLimit: profile.includes('limit 10'),
  requiredAwaitingBlockedCounts: profile.includes('required_count') && profile.includes('awaiting_count') && profile.includes('blocked_count'),
  agreementsNavigationLinkOnly: portal.includes("['/portal/agreements', 'Agreements'"),
  mostRecentlyUpdatedSemantics: agree.includes('order by updated_at desc'),
});

const wf = readFileSync('tests/e2e/legal-workflows.spec.ts', 'utf8');
const rls = readFileSync('tests/unit/legal-workflow-rls.test.ts', 'utf8');

group('coverageEnumerationVerified', {
  internalOnlyHidingToHaveCountZero: wf.includes("getByText('TP-LP-025')).toHaveCount(0)"),
  multipleInternalOnlyHidden: (wf.match(/toHaveCount\(0\)/g) || []).length >= 3,
  blockedSigningVisibility: wf.includes('Production signing remains blocked'),
  progressCountingVisibility: wf.includes('Agreement lifecycle progress'),
  managementProfileLinkage: wf.includes('contractor profile exposes restricted legal lifecycle link'),
  rlsInternalOnlyHidingAtDbLevel: rls.includes('hides internal-only manifest/checklist rows and other contractors workflow records at database level'),
});

group('honestNegativeSpace', {
  evidenceDisclosesNoMultiWorkflowCoverage: mp[2].includes('multiple simultaneous workflows'),
  evidenceDisclosesNoManagementDenialCoverage: mp[2].includes('management denial'),
  statusDisclosesMultiWorkflowUnverified: mp[3].includes('multi-workflow presentation semantics remain unverified'),
});

group('p11018CrossReference', {
  hidingCoverageExistsButInWorkflowsSpecNotSigningSpec: wf.includes('toHaveCount(0)') && !/toHaveCount\(0\)|notToBeVisible|toBeHidden/.test(readFileSync('tests/e2e/legal-signing.spec.ts', 'utf8')),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-contractor-profile-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
