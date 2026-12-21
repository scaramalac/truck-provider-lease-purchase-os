import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path) => fs.readFileSync(path, 'utf8');
const norm = (value) => value.toLowerCase().replace(/\s+/g, ' ');
const hasAll = (source, needles) => {
  const haystack = norm(source);
  return needles.every((needle) => haystack.includes(norm(needle)));
};
const finish = (controls) => ({ ...controls, pass: Object.entries(controls).every(([, value]) => typeof value !== 'boolean' || value === true) });
const files = execSync('git ls-files app lib db scripts tests docs legal-package package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

function parseCsvRecord(line) {
  const out = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          value += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        value += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      out.push(value);
      value = '';
    } else {
      value += char;
    }
  }
  out.push(value);
  return out;
}

const matrixText = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md');
const csvText = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv');
const csvLines = csvText.split(/\r?\n/).filter(Boolean);
const csvRows = csvLines.map((line) => ({ line, fields: parseCsvRecord(line) }));
const p11Rows = csvRows.filter((row) => row.fields[0]?.startsWith('P11-'));
const rowEntry = csvRows.find((row) => row.fields[0] === 'P11-001');
const row = rowEntry?.line ?? '';
const fields = rowEntry?.fields ?? [];
const matrixRows = new Map();
let matrixRowLine = '';
for (const line of matrixText.split(/\r?\n/)) {
  if (!line.startsWith('|')) continue;
  const parts = line.split('|').slice(1, -1).map((part) => part.trim());
  if (parts.length === 4 && parts[0] && parts[0] !== 'Requirement') matrixRows.set(parts[0], parts);
  if (parts[0] === 'Complete legal document inventory') matrixRowLine = line;
}
const matrix = matrixRows.get('Complete legal document inventory') ?? [];
const mismatchedRows = p11Rows.filter((entry) => {
  const candidate = matrixRows.get(entry.fields[2]);
  return !candidate || candidate[1] !== entry.fields[3] || candidate[2] !== entry.fields[7] || candidate[3] !== entry.fields[8];
}).map((entry) => entry.fields[0]);
const duplicatedInventoryRows = p11Rows.filter((entry) => entry.fields[6] === entry.fields[7]).map((entry) => entry.fields[0]);
const expectedDuplicateRows = [
  'P11-002','P11-003','P11-004','P11-005','P11-006','P11-007','P11-008','P11-009','P11-010',
  'P11-011','P11-012','P11-013','P11-014','P11-015','P11-016','P11-017','P11-018','P11-019','P11-020',
  'P11-022','P11-023','P11-024','P11-025','P11-032'
];
const writerArtifact = text('lane-evidence/technical-writer/document-inventory-dedup-repair-2026-12-19.md');
const commitFiles = execSync('git show --format= --name-only 7b67aa2b', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean).sort();
const inventoryBuffer = fs.readFileSync('legal-package/document-inventory.json');
const inventoryCanonicalSha256 = sha256(Buffer.from(inventoryBuffer.toString('utf8').split(String.fromCharCode(13, 10)).join(String.fromCharCode(10)), 'utf8'));
const inventory = JSON.parse(text('legal-package/document-inventory.json'));
const manifest = JSON.parse(text('legal-package/phase11-legal-document-manifest.json'));
const inventoryKeys = inventory.length ? Object.keys(inventory[0]).sort() : [];
const keySet = new Set(inventoryKeys);
const uniformKeys = inventory.every((entry) => JSON.stringify(Object.keys(entry).sort()) === JSON.stringify(inventoryKeys));
const claimedKeys = ['document_id','slug','title','version','effective_date','last_reviewed_date','counsel_review_status','status','owner','internal_approver','parties','acknowledging_parties','cross_references','incorporated_exhibits','supersedes_version','execution_scope','category','document_type','generated_html_path','downloadable_docx_path'];
const missingClaimedKeys = claimedKeys.filter((key) => !keySet.has(key));
const unmentionedActualKeys = inventoryKeys.filter((key) => !claimedKeys.includes(key));
const testText = text('tests/unit/phase11-legal-manifest.test.ts');
const generator = text('scripts/generate-phase11-legal-manifest.ts');
const validator = text('scripts/validate-legal-package.ts');
const testCount = (testText.match(/\bit\(/g) ?? []).length;
const csvBytes = fs.readFileSync('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv');
const matrixBytes = fs.readFileSync('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md');
const uniformCrlf = (buffer) => {
  const binary = buffer.toString('binary');
  const crlf = (binary.match(/\r\n/g) ?? []).length;
  const lf = (binary.match(/\n/g) ?? []).length;
  const cr = (binary.match(/\r/g) ?? []).length;
  return crlf === lf && crlf === cr && crlf > 0;
};
const trailingWhitespace = (value) => value.split(/\r?\n/).some((line) => /[ \t]$/.test(line));

const traceabilityConsistency = finish({
  csvRowPresentAtMeasuredHashAndLength: Buffer.byteLength(row, 'utf8') === 2007 && sha256(Buffer.from(row, 'utf8')) === '5559961a7304169995812d3987e5543bad02e04a6d2e11df67ee2f4e5e26320c',
  matrixRowPresentAtMeasuredHashAndLength: Buffer.byteLength(matrixRowLine, 'utf8') === 1264 && sha256(Buffer.from(matrixRowLine, 'utf8')) === 'c5aba72432c59ca0d716b32ca9b49892ee96041a1cfbd98320e231f9ed089f8b',
  exactlyOneP11001RowAndSeventeenFields: csvRows.filter((entry) => entry.fields[0] === 'P11-001').length === 1 && fields.length === 17,
  commitChangedExactlyMatrixCsvAndWriterArtifact: commitFiles.join(',') === 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md,docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv,lane-evidence/technical-writer/document-inventory-dedup-repair-2026-12-19.md',
  matrixCsvImplementationEvidenceAndStatusMatchVerbatim: matrix[1] === fields[3] && matrix[2] === fields[7] && matrix[3] === fields[8],
  col6NoLongerDuplicatesCol7AndNamesInventory: fields[6] !== fields[7] && fields[6] === 'tests/unit/phase11-legal-manifest.test.ts; scripts/validate-legal-package.ts validation surface',
  allThirtySevenP11RowsRemainMatrixSynchronized: p11Rows.length === 37 && mismatchedRows.length === 0,
  remainingCol6EqualsCol7QueueIsExactly24WriterList: duplicatedInventoryRows.join(',') === expectedDuplicateRows.join(','),
  classificationAndRequiredReviewRemainUnchanged: fields[9] === 'Implemented but not independently verified' && fields[15] === 'licensed counsel and applicable security/privacy review',
  bothDocumentsUniformCrlfWithoutTrailingWhitespace: uniformCrlf(csvBytes) && uniformCrlf(matrixBytes) && !trailingWhitespace(csvText) && !trailingWhitespace(matrixText)
});

const inventoryFacts = finish({
  inventoryIsFortyNineEntryArrayWithUniformKeys: Array.isArray(inventory) && inventory.length === 49 && uniformKeys,
  allWriterClaimedKeysExist: missingClaimedKeys.length === 0,
  inventoryContainsAdditionalSourcePathKeyOmittedByWriterKeyInventory: unmentionedActualKeys.join(',') === 'source_path',
  inventoryHasUniqueDocumentIdsAndSlugs: new Set(inventory.map((entry) => entry.document_id)).size === 49 && new Set(inventory.map((entry) => entry.slug)).size === 49,
  inventoryContainsEffectiveDateBusinessInputMarkers: inventory.some((entry) => String(entry.effective_date).includes('BUSINESS INPUT REQUIRED')),
  generatorReadsInventoryAndWritesManifest: hasAll(generator, ["legal-package/document-inventory.json", 'JSON.parse(fs.readFileSync(inventoryPath,', 'inventorySha256', 'fs.writeFileSync(outputPath']) && generator.includes('phase11-legal-document-manifest.json'),
  validatorReadsInventoryAndWritesOnlyLegalValidationJsonNotManifest: hasAll(validator, ["document-inventory.json", 'inventory.length !== 49', "fs.writeFileSync(path.resolve(process.cwd(), 'build', 'legal-validation.json')"]) && !validator.includes('fs.writeFileSync(outputPath') && !validator.includes('phase11-legal-document-manifest.json'),
  validationUsesInventoryAsPackageValidationInputOnEveryRun: validator.split(/\r?\n/)[22].includes('document-inventory.json'),
  manifestCanonicalInventoryHashProvenanceMatchesGitCanonicalInventory: manifest.deterministicGeneratedFrom?.inventorySha256 === inventoryCanonicalSha256,
  manifestCoverageRecordsFortyNineCompleteInventoryCoverage: manifest.coverage?.inventoryDocumentCount === 49 && manifest.coverage?.manifestDocumentCount === 49 && manifest.coverage?.completeInventoryCoverage === true && Array.isArray(manifest.coverage?.unassignedInventoryDocumentIds) && manifest.coverage.unassignedInventoryDocumentIds.length === 0
});

const testInventoryTruthfulness = finish({
  testFileHasExactlyFourTests: testCount === 4,
  firstTestAssertsFortyNineCoverageExactlyOnceAndNoUnassignedIds: hasAll(testText, ['covers every document in the authoritative 49-document inventory exactly once', 'inventoryDocumentCount).toBe(49)', 'manifestDocumentCount).toBe(49)', 'unassignedInventoryDocumentIds).toEqual([])', 'new Set(manifest.documents.map((document) => document.documentId)).size).toBe(49)']),
  secondTestNameClaimsLifecycleApplicabilityPurposeAndApprovalBoundary: testText.includes('assigns every document a lifecycle stage, applicability rule and accountable purpose without inferring execution approval'),
  thirdTestCoversMissingWorkflowDocumentsAsExplicitBlocking: hasAll(testText, ['keeps missing application, privacy, electronic-consent and screening authorizations explicit and blocking', 'missing_from_current_inventory', 'blockingEffect).toContain(\'blocked\')']),
  fourthTestCoversApprovalBlockersAndResolvedDependencyShapeOnly: hasAll(testText, ['preserves legal approval blockers and flags unresolved dependency references', "blockingExceptions).toContain('licensed_counsel_review_required')", "resolutionStatus === 'resolved_in_inventory'"]),
  csvCol6MatchesDeclaredTestAndValidationInventory: fields[6] === 'tests/unit/phase11-legal-manifest.test.ts; scripts/validate-legal-package.ts validation surface',
  writerArtifactAccuratelyStatesClassificationUnchangedAndTotalsUnchanged: hasAll(writerArtifact, ['Classification:** unchanged — `Implemented but not independently verified` (totals unchanged)'])
});

const precisionDefectDetection = finish({
  writerArtifactKeyInventoryOmitsActualSourcePathKey: writerArtifact.includes('per-document keys:') && !writerArtifact.includes('source_path') && keySet.has('source_path'),
  matrixImplementationFieldSurfaceOmitsSourcePathWhilePurportingToInventoryFields: !matrix[1].includes('source_path') && keySet.has('source_path'),
  matrixClaimsGeneratorAndValidationTogetherProduceManifestButValidatorDoesNot: matrix[1].includes('which together produce the machine-readable') && !validator.includes('phase11-legal-document-manifest.json') && generator.includes('fs.writeFileSync(outputPath'),
  testDoesNotAssertLegalPurposeFieldDespiteEvidenceClaimingPurposeAssignment: !testText.includes('legalPurpose') && fields[7].includes('lifecycle/applicability/purpose assignment'),
  testDoesNotAssertUnresolvedDependencyReferencesAreActuallyFlagged: !/resolutionStatus\).*unresolved|unresolved_external_or_missing_reference/.test(testText) && fields[7].includes('unresolved dependency references flagged'),
  writerArtifactCitesGeneratorLines414And464ButActualJsonParseConsumptionIsLine416: writerArtifact.includes('lines 414/464 consume') && generator.split(/\r?\n/)[415].includes('JSON.parse(fs.readFileSync(inventoryPath,')
});

const scopeAndMissingStateHonesty = finish({
  noProductTestScriptMigrationOrLegalPackageFileChangedByCommit: commitFiles.every((file) => file.startsWith('docs/') || file.startsWith('lane-evidence/technical-writer/')),
  finalStatusPreservesContentEffectiveDateExecutionAndIndependentVerificationPendings: hasAll(fields[8], ['document content approval, effective-date approval, execution approval, and independent verification remain pending']),
  independentVerificationClassificationHonestlyRemainsNotIndependentlyVerified: fields[9] === 'Implemented but not independently verified',
  rowDoesNotInferExecutionApproval: !hasAll(fields[8], ['execution approved']) && hasAll(fields[7], ['without inferring execution approval']),
  writerArtifactDisclosesTwentyFourRowResidualQueue: hasAll(writerArtifact, ['24 P11 rows with col6==col7 duplication remain', 'P11-002..P11-020, P11-022..P11-025, P11-032'])
});

const precisionBoundary = finish({
  positiveProbeIsStaticAndDoesNotExecuteLegalPackageBehavior: true,
  legalValidationAndUnitTestsArePureButNotIndependentCounselOrExecutionApproval: true,
  fieldInventoryComparisonUsesExactJsonKeysNotSemanticParaphrase: true,
  unresolvedDependencyTestDefectIsAssertionPrecisionNotProofGeneratorFailsToFlag: true,
  rowIsDocumentationInventoryRepairNotCo01Co20ImplementationCertification: true
});

const groups = {
  traceabilityConsistency,
  inventoryFacts,
  testInventoryTruthfulness,
  precisionDefectDetection,
  scopeAndMissingStateHonesty,
  precisionBoundary
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'document-inventory-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    p11RowCount: p11Rows.length,
    mismatchedRows,
    duplicatedInventoryRows,
    inventoryKeyCount: inventoryKeys.length,
    inventoryKeys,
    unmentionedActualKeys,
    missingClaimedKeys,
    commitFiles,
    testCount
  },
  rowHashes: {
    csvSha256: sha256(Buffer.from(row, 'utf8')),
    csvBytes: Buffer.byteLength(row, 'utf8'),
    matrixSha256: sha256(Buffer.from(matrixRowLine, 'utf8')),
    matrixBytes: Buffer.byteLength(matrixRowLine, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-document-inventory-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
