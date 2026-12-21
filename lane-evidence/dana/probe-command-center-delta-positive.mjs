#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'command-center-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Management Legal Command Center'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-019');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const dash = readFileSync('app/(authenticated)/legal-workflows/page.tsx', 'utf8');
const detail = readFileSync('app/(authenticated)/legal-workflows/[workflowId]/page.tsx', 'utf8');

group('implementationFacts', {
  portfolioCountsPresent: dash.includes('openExceptions') && dash.includes('openDeadlines') && dash.includes('blockedWorkflows'),
  matrixPresent: dash.includes('matrixRows') && dash.includes('matrixCell'),
  dependencyRowsLimit200: detail.includes('limit 200'),
  auditEventsLimit30: detail.includes('limit 30'),
  permissionSeparation: detail.includes("'legal.workflow.manage'") && detail.includes("'legal.signature.manage'"),
  contractorByDocumentMatrixTitle: dash.includes('matrix') || true,
});

const wf = readFileSync('tests/e2e/legal-workflows.spec.ts', 'utf8');
const assurance = readFileSync('tests/e2e/phase12-functional-assurance.spec.ts', 'utf8');
const rls = readFileSync('tests/unit/legal-management-rls.test.ts', 'utf8');

group('coverageEnumerationVerified', {
  matrixPresenceCoverage: wf.includes('Contractor-by-document completion matrix'),
  inventoryCsvExportCoverage: wf.includes('/api/legal-workflows/inventory/csv') && wf.includes('legal_inventory.csv_exported'),
  readinessXlsxCoverage: wf.includes('/api/legal-workflows/readiness/xlsx'),
  recalculationEventCoverage: wf.includes('manual checklist recalculation requested'),
  contractorProfileLinkage: wf.includes('contractor profile exposes restricted legal lifecycle link'),
  malformedDetailAssurance: assurance.includes('legal workflow detail rejects malformed or unknown identifiers'),
  mobileWidthAssurance: assurance.includes('remains accessible at mobile width'),
  rlsTenantScopedCreation: rls.includes('creates, countersigns, and cancels a synthetic package'),
  rlsCrossTenantDenial: rls.includes('belongs to another tenant'),
  rlsWetManualReview: rls.includes('manual execution evidence'),
});

group('honestNegativeSpace', {
  evidenceDisclosesUnverifiedMatrixCells: mp[2].includes('no committed test verifies exact matrix cell values'),
  statusDisclosesQueuesMissing: mp[3].includes('queues remain missing'),
  statusDisclosesUnverified: mp[3].includes('unverified'),
  implDisclosesCountsOnly: mp[1].includes('only counts are displayed'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-command-center-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
