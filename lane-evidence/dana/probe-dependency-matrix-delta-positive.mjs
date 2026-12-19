#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'dependency-matrix-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Document dependency matrix'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-007');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationAccurate: r[9] === 'Implemented but not independently verified',
});

const m106 = readFileSync('db/migrations/0106_legal_workflow_foundation.sql', 'utf8');
group('schemaConstraintFacts', {
  compositeUniqueness: m106.includes('unique (organization_id, manifest_entry_id, depends_on_manifest_entry_id, dependency_type)'),
  selfReferenceProhibition: m106.includes('check (manifest_entry_id is distinct from depends_on_manifest_entry_id)'),
  eitherOrInternalExternalCheck: m106.includes('check (depends_on_manifest_entry_id is not null or external_reference is not null)'),
  blockingEffectDefault: m106.includes("blocking_effect text not null default 'execution_blocked_until_dependency_complete'"),
  dependencyTypeDefaultCrossReference: m106.includes("dependency_type text not null default 'cross_reference'"),
});

const persistence = readFileSync('lib/legal-workflow/persistence.ts', 'utf8');
group('persistenceMechanics', {
  idempotentOnConflictDoNothing: persistence.includes('on conflict(organization_id,manifest_entry_id,depends_on_manifest_entry_id,dependency_type) do nothing'),
  latentSkipExact: persistence.includes('if (!dependency.referencedDocumentId || !documentById.has(dependency.referencedDocumentId)) continue;'),
});

const manifest = JSON.parse(readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8'));
const allDeps = manifest.documents.flatMap((d) => d.dependencies);
group('quantifiedDataFacts', {
  exactly82Dependencies: allDeps.length === 82,
  uniformlyCrossReference: allDeps.every((d) => d.dependencyType === 'cross_reference'),
  zeroUnresolved: allDeps.filter((d) => d.resolutionStatus !== 'resolved_in_inventory').length === 0,
  zeroNullReferences: allDeps.filter((d) => !d.referencedDocumentId).length === 0,
});

const reports = readFileSync('lib/legal-workflow/reports.ts', 'utf8');
group('reportSurface', {
  dependencyMatrixReportType: reports.includes("'dependency_matrix'") || reports.includes("dependency_matrix:"),
  exactBoundaryString: reports.includes('synthetic nonproduction export; dependency presence does not prove execution readiness'),
});

const manifestTest = readFileSync('tests/unit/phase11-legal-manifest.test.ts', 'utf8');
const persistTest = readFileSync('tests/unit/legal-workflow-persistence.test.ts', 'utf8');
const reportsTest = readFileSync('tests/unit/legal-reports.test.ts', 'utf8');
group('testInventoryFacts', {
  manifestTestTpLpDependencyCheck: /referencedDocumentId\)\.toMatch\(\/\^TP-LP-/.test(manifestTest) || manifestTest.includes('referencedDocumentId).toMatch(/^TP-LP-/'),
  persistenceTestCountsDependencyRows: persistTest.includes('legal_document_dependency_rules where organization_id'),
  legalReportsExportsDependencyMatrix: reportsTest.includes('dependency_matrix'),
  serializerCoverageInsideSameFile: reportsTest.includes('legalRowsToCsv') && reportsTest.includes('legalRowsToXlsx'),
  singleSerializerTestCaseNotSeparateSuite: (reportsTest.match(/it\('/g) || []).length === 3,
  noUnresolvedSkipTestAnywhere: (() => {
    const files = readdirSync('tests/unit').filter((f) => f.endsWith('.ts') && f !== 'phase11-legal-manifest.test.ts');
    return !files.some((f) => /unresolvable|referencedDocumentId\s*[=!]==?\s*null|skip.*dependency/.test(readFileSync('tests/unit/' + f, 'utf8')));
  })(),
});

// concordant observations
const legalPackage = readFileSync('lib/legal-package.ts', 'utf8');
group('concordantPrecisionObservations', {
  dormantLegacyParallelSurfaceExists: legalPackage.includes('insert into legal_document_dependencies'),
  legacyPathIsSeedOnly: readFileSync('scripts/seed.ts', 'utf8').includes('importLegalPackage'),
  col6FourthEntryIsDescriptiveLabelNotFilePath: r[6].includes('report serializer tests') && !r[6].includes('report-serializer'),
});

group('honestScopeBoundaries', {
  evidenceDisclosesNoPairCompleteness: mp[2].includes('no test verifies exact dependency-pair completeness'),
  evidenceDisclosesNoSkipCoverage: mp[2].includes('skip behavior'),
  statusHonestPending: mp[3].includes('remain pending'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-dependency-matrix-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
