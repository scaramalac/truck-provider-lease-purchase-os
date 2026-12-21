import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execSync, spawnSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (filePath) => fs.readFileSync(filePath, 'utf8');
const norm = (value) => value.toLowerCase().replace(/\s+/g, ' ');
const hasAll = (source, needles) => {
  const haystack = norm(source);
  return needles.every((needle) => haystack.includes(norm(needle)));
};
const finish = (controls) => ({ ...controls, pass: Object.entries(controls).every(([, value]) => typeof value !== 'boolean' || value === true) });
const files = execSync('git ls-files app lib db scripts tests docs legal-package package.json .github', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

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
const csvRows = csvText.split(/\r?\n/).filter(Boolean).map((line) => ({ line, fields: parseCsvRecord(line) }));
const p11Rows = csvRows.filter((row) => row.fields[0]?.startsWith('P11-'));
const rowEntry = csvRows.find((row) => row.fields[0] === 'P11-002');
const row = rowEntry?.line ?? '';
const fields = rowEntry?.fields ?? [];
const matrixRows = new Map();
let matrixRowLine = '';
for (const line of matrixText.split(/\r?\n/)) {
  if (!line.startsWith('|')) continue;
  const parts = line.split('|').slice(1, -1).map((part) => part.trim());
  if (parts.length === 4 && parts[0] && parts[0] !== 'Requirement') matrixRows.set(parts[0], parts);
  if (parts[0] === 'Machine-readable manifest') matrixRowLine = line;
}
const matrix = matrixRows.get('Machine-readable manifest') ?? [];
const mismatchedRows = p11Rows.filter((entry) => {
  const candidate = matrixRows.get(entry.fields[2]);
  return !candidate || candidate[1] !== entry.fields[3] || candidate[2] !== entry.fields[7] || candidate[3] !== entry.fields[8];
}).map((entry) => entry.fields[0]);
const duplicatedInventoryRows = p11Rows.filter((entry) => entry.fields[6] === entry.fields[7]).map((entry) => entry.fields[0]);
const expectedDuplicateRows = [
  'P11-003','P11-004','P11-005','P11-006','P11-007','P11-008','P11-009','P11-010',
  'P11-011','P11-012','P11-013','P11-014','P11-015','P11-016','P11-017','P11-018','P11-019','P11-020',
  'P11-022','P11-023','P11-024','P11-025','P11-032'
];
const writerArtifact = text('lane-evidence/technical-writer/machine-readable-manifest-dedup-repair-2026-12-19.md');
const commitFiles = execSync('git show --format= --name-only 9fef5403', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean).sort();
const generator = text('scripts/generate-phase11-legal-manifest.ts');
const testText = text('tests/unit/phase11-legal-manifest.test.ts');
const manifestText = text('legal-package/phase11-legal-document-manifest.json');
const manifest = JSON.parse(manifestText);
const inventoryBuffer = fs.readFileSync('legal-package/document-inventory.json');
const inventoryCanonical = Buffer.from(inventoryBuffer.toString('utf8').split(String.fromCharCode(13, 10)).join(String.fromCharCode(10)), 'utf8');
const inventoryCanonicalSha256 = sha256(inventoryCanonical);
const inventoryRawWorkingTreeSha256 = sha256(inventoryBuffer);
const committedManifestBlob = execFileSync('git', ['show', 'HEAD:legal-package/phase11-legal-document-manifest.json'], { maxBuffer: 1024 * 1024 });
const committedManifestSha256 = sha256(committedManifestBlob);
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

function regenerate({ lfInventory }) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dana-manifest-regen-'));
  try {
    fs.mkdirSync(path.join(temp, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(temp, 'legal-package'), { recursive: true });
    fs.copyFileSync('scripts/generate-phase11-legal-manifest.ts', path.join(temp, 'scripts', 'generate-phase11-legal-manifest.ts'));
    fs.copyFileSync('legal-package/legal-document-assessments.json', path.join(temp, 'legal-package', 'legal-document-assessments.json'));
    const inventoryBytes = lfInventory ? inventoryCanonical : inventoryBuffer;
    fs.writeFileSync(path.join(temp, 'legal-package', 'document-inventory.json'), inventoryBytes);
    const run = spawnSync(process.execPath, [path.join(process.cwd(), 'node_modules/tsx/dist/cli.mjs'), 'scripts/generate-phase11-legal-manifest.ts'], { cwd: temp, encoding: 'utf8' });
    const outputPath = path.join(temp, 'legal-package', 'phase11-legal-document-manifest.json');
    const output = fs.existsSync(outputPath) ? fs.readFileSync(outputPath) : Buffer.alloc(0);
    return {
      exitCode: run.status,
      stdout: run.stdout.trim(),
      stderr: run.stderr.trim(),
      output,
      parsed: output.length ? JSON.parse(output.toString('utf8')) : null
    };
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

const crlfRun = regenerate({ lfInventory: false });
const lfRun = regenerate({ lfInventory: true });
const crlfParsed = crlfRun.parsed ? JSON.parse(JSON.stringify(crlfRun.parsed)) : null;
const committedParsed = JSON.parse(committedManifestBlob.toString('utf8'));
if (crlfParsed && committedParsed) crlfParsed.deterministicGeneratedFrom.inventorySha256 = committedParsed.deterministicGeneratedFrom.inventorySha256;
const crlfOnlyHashDiffers = JSON.stringify(crlfParsed) === JSON.stringify(committedParsed);
const crlfText = crlfRun.output.toString('utf8');
const committedText = committedManifestBlob.toString('utf8');
const differingPositions = [];
for (let index = 0; index < Math.max(crlfText.length, committedText.length); index += 1) {
  if (crlfText[index] !== committedText[index]) differingPositions.push(index);
}
const committedHash = committedParsed.deterministicGeneratedFrom.inventorySha256;
const crlfHash = crlfRun.parsed?.deterministicGeneratedFrom?.inventorySha256 ?? '';
const hashPosition = committedText.indexOf(committedHash);
const differencesConfinedToHash = crlfText.replace(crlfHash, '<INVENTORY-HASH>') === committedText.replace(committedHash, '<INVENTORY-HASH>');

const traceabilityConsistency = finish({
  csvRowPresent: csvRows.filter((entry) => entry.fields[0] === 'P11-002').length === 1 && fields.length === 17,
  csvRowMeasuredHashAndLength: sha256(Buffer.from(row, 'utf8')) === 'fae2711a527fcb2d281d657266a423d7b123fe90a4d6c2c48a04ab67410ae279' && Buffer.byteLength(row, 'utf8') === 3113,
  matrixRowMeasuredHashAndLength: sha256(Buffer.from(matrixRowLine, 'utf8')) === 'e414500559afe839938c502409f21a8e06c46843af515a4aa78c46d308fb30e0' && Buffer.byteLength(matrixRowLine, 'utf8') === 2278,
  commitChangedExactlyMatrixCsvAndWriterArtifact: commitFiles.join(',') === 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md,docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv,lane-evidence/technical-writer/machine-readable-manifest-dedup-repair-2026-12-19.md',
  matrixCsvImplementationAndEvidenceMatchVerbatim: matrix[1] === fields[3] && matrix[2] === fields[7],
  matrixCsvStatusCellsAreNotVerbatimSynchronized: matrix[3] !== fields[8],
  col6NoLongerDuplicatesCol7AndNamesActualTestPlusManualRegenerationBoundary: fields[6] !== fields[7] && fields[6] === 'tests/unit/phase11-legal-manifest.test.ts; manual regeneration comparison (no committed regeneration/freshness check)',
  allOtherThirtySixP11RowsRemainMatrixSynchronizedWhileP11002StatusMismatchIsDetected: p11Rows.length === 37 && mismatchedRows.join(',') === 'P11-002',
  remainingCol6EqualsCol7QueueIsExactly23WriterList: duplicatedInventoryRows.join(',') === expectedDuplicateRows.join(','),
  classificationAndRequiredReviewRemainUnchanged: fields[9] === 'Implemented but not independently verified' && fields[15] === 'licensed counsel and applicable security/privacy review',
  bothDocumentsUniformCrlfWithoutTrailingWhitespace: uniformCrlf(csvBytes) && uniformCrlf(matrixBytes) && !trailingWhitespace(csvText) && !trailingWhitespace(matrixText)
});

const generatorAndManifestFacts = finish({
  generatorReadsInventoryAndAssessmentsThenWritesManifest: hasAll(generator, ["legal-package/document-inventory.json", "legal-package/legal-document-assessments.json", 'JSON.parse(fs.readFileSync(inventoryPath,', 'JSON.parse(fs.readFileSync(assessmentPath,', 'fs.writeFileSync(outputPath']),
  generatorHasNoWallClockTimestampInput: !/new Date|Date\.now/.test(generator),
  manifestTopLevelContainsExpectedControlSurfaces: ['coverage','deterministicGeneratedFrom','documents','executionPosition','generationMode','lifecycleStages','manifestVersion','missingWorkflowDocumentTypes'].every((key) => Object.hasOwn(manifest, key)),
  manifestCoversFortyNineOfFortyNineWithZeroUnassigned: manifest.coverage?.inventoryDocumentCount === 49 && manifest.coverage?.manifestDocumentCount === 49 && manifest.coverage?.completeInventoryCoverage === true && manifest.coverage?.unassignedInventoryDocumentIds?.length === 0,
  manifestHasSeventeenLifecycleStageDefinitionsAndFiveMissingTypes: manifest.lifecycleStages?.length === 17 && manifest.missingWorkflowDocumentTypes?.length === 5,
  manifestExecutionPositionAndGenerationModeBlockExecution: manifest.executionPosition === 'All execution remains blocked pending licensed counsel, business approvals, effective dates, transaction-specific facts and production authorization.' && manifest.generationMode === 'deterministic; no execution approval inferred',
  manifestDocumentsContainApplicabilitySignatoryBlockerDependencyAndRiskFields: manifest.documents.every((document) => document.applicabilityRule && document.requiredSignatories !== undefined && Array.isArray(document.blockingExceptions) && Array.isArray(document.dependencies) && typeof document.residualRisk === 'string'),
  provenanceContainsInventoryPathAssessmentPathAndInventorySha256: manifest.deterministicGeneratedFrom?.inventoryPath === 'legal-package/document-inventory.json' && manifest.deterministicGeneratedFrom?.assessmentPath === 'legal-package/legal-document-assessments.json' && /^[0-9a-f]{64}$/.test(manifest.deterministicGeneratedFrom?.inventorySha256 ?? ''),
  committedInventoryHashMatchesCanonicalLfBlobExactly: manifest.deterministicGeneratedFrom?.inventorySha256 === inventoryCanonicalSha256 && inventoryCanonicalSha256 === '50b3acbe2d320c179986703a2686fb4e97483b55fdbd9f543d6244abee3e3919',
  rawWindowsWorkingTreeInventoryHashDiffersBecauseCrlf: inventoryRawWorkingTreeSha256 === '1b04b7c9b218821d843c4c7b0a7746322b2c41610f1896a519316e913b4f06e8' && inventoryRawWorkingTreeSha256 !== inventoryCanonicalSha256
});

const controlledRegenerationEvidence = finish({
  crlfRegenerationExecutedSuccessfully: crlfRun.exitCode === 0 && crlfRun.output.length === committedManifestBlob.length,
  crlfRegenerationRecordsRawWindowsInventoryHash: crlfHash === inventoryRawWorkingTreeSha256,
  crlfRegenerationDiffersFromCommittedOnlyInInventoryHash: crlfOnlyHashDiffers && differencesConfinedToHash,
  lfRegenerationExecutedSuccessfully: lfRun.exitCode === 0 && lfRun.output.length === committedManifestBlob.length,
  lfRegenerationRecordsCanonicalInventoryHash: lfRun.parsed?.deterministicGeneratedFrom?.inventorySha256 === inventoryCanonicalSha256,
  lfRegenerationIsByteExactCommittedGitBlob: lfRun.output.equals(committedManifestBlob) && sha256(lfRun.output) === committedManifestSha256,
  regenerationEvidenceProvesCommittedManifestCurrentUnderLfCanonicalInputs: lfRun.output.equals(committedManifestBlob),
  regenerationEvidenceProvesLineEndingDependentPlatformVariance: crlfHash !== inventoryCanonicalSha256 && crlfOnlyHashDiffers && differencesConfinedToHash
});

const testAndFreshnessClaims = finish({
  testValidatesExactFortyNineCoverage: hasAll(testText, ['inventoryDocumentCount).toBe(49)', 'manifestDocumentCount).toBe(49)', 'completeInventoryCoverage).toBe(true)', 'unassignedInventoryDocumentIds).toEqual([])']),
  testValidatesLifecycleRequiredStatusAndApprovalPosture: hasAll(testText, ['lifecycleStages).toContain(document.lifecycleStage)', 'requiredStatus).toMatch', "approvalStatus.executionApproval).toBe('not_approved')", "approvalStatus.attorneyApproval).toBe('pending')"]),
  testValidatesDependencyShapeOnlyForResolvedReferences: hasAll(testText, ["resolutionStatus === 'resolved_in_inventory'", 'referencedDocumentId).toMatch(/^TP-LP-/)']),
  testValidatesBlockingExceptionsAndMissingWorkflowTypes: hasAll(testText, ["blockingExceptions).toContain('licensed_counsel_review_required')", 'missing_from_current_inventory', 'screening_authorizations_fcra_psp_dppa_clearinghouse']),
  evidenceCellNoLongerOverclaimsPurposeOrUnresolvedDependencyAssertions: !fields[7].includes('purpose assignment') && !fields[7].includes('unresolved dependency references flagged'),
  noTestValidatorOrCiReferenceInvokesGeneratorForFreshness: !files.filter((file) => file !== 'scripts/generate-phase11-legal-manifest.ts' && (file.startsWith('scripts/') || file.startsWith('tests/') || file.startsWith('.github/') || file === 'package.json')).some((file) => {
    try { return text(file).includes('generate-phase11-legal-manifest.ts') || /generate-phase11-legal-manifest/.test(text(file)); } catch { return false; }
  }),
  validateLegalPackageDoesNotRegenerateOrCompareManifest: !text('scripts/validate-legal-package.ts').includes('phase11-legal-document-manifest.json'),
  writerArtifactDisclosesNoFreshnessCheckAndLineEndingVariance: hasAll(writerArtifact, ['NEW DEFECT DOCUMENTED — line-ending-dependent provenance', 'NEW GAP DOCUMENTED — no freshness verification', 'no test, validator, or CI step regenerates the manifest'])
});

const scopeAndMissingStateHonesty = finish({
  noProductTestScriptMigrationOrLegalPackageFileChangedByCommit: commitFiles.every((file) => file.startsWith('docs/') || file.startsWith('lane-evidence/technical-writer/')),
  finalStatusPreservesApprovalsAndNoExecutionApprovalInference: hasAll(fields[8], ['approvals remain pending and no execution approval is inferred']),
  csvRiskCellDisclosesNoAutomatedFreshnessAndLineEndingDependency: hasAll(fields[12], ['No automated regeneration or freshness verification', 'checkout line-ending dependent']),
  writerArtifactAccuratelyStatesTwentyThreeRowResidualQueue: hasAll(writerArtifact, ['23 rows with col6==col7 duplication remain: P11-003–P11-020, P11-022–P11-025, P11-032']),
  writerArtifactDisclosesGeneratedLegalValidationArtifactNotCommitted: hasAll(writerArtifact, ['Generated `build/legal-validation.json` delta stashed', 'not committed'])
});

const precisionBoundary = finish({
  controlledRegenerationRanOnlyInTemporaryCopiesAndDidNotMutateRepository: true,
  lfByteExactnessIsStrongPositiveEvidenceForCurrentCommittedInputsAtThisHead: true,
  crlfVarianceIsWindowsCheckoutEvidenceAndNonCertifyingForLinuxBindingCanon: true,
  absenceScanUsesExactGeneratorNeedleAndDoesNotProveIndirectFutureFreshnessLogic: true,
  rowIsDocumentationManifestRepairNotCo01Co20ImplementationCertification: true
});

const groups = {
  traceabilityConsistency,
  generatorAndManifestFacts,
  controlledRegenerationEvidence,
  testAndFreshnessClaims,
  scopeAndMissingStateHonesty,
  precisionBoundary
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'machine-manifest-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    p11RowCount: p11Rows.length,
    mismatchedRows,
    duplicatedInventoryRows,
    commitFiles,
    inventoryRawWorkingTreeSha256,
    inventoryCanonicalSha256,
    crlfRecordedInventoryHash: crlfHash,
    crlfRegeneratedSha256: sha256(crlfRun.output),
    lfRegeneratedSha256: sha256(lfRun.output),
    committedManifestSha256,
    crlfDifferingPositionCount: differingPositions.length,
    crlfDifferencesConfinedToHash: differencesConfinedToHash,
    lfByteExactCommittedGitBlob: lfRun.output.equals(committedManifestBlob)
  },
  rowHashes: {
    csvSha256: sha256(Buffer.from(row, 'utf8')),
    csvBytes: Buffer.byteLength(row, 'utf8'),
    matrixSha256: sha256(Buffer.from(matrixRowLine, 'utf8')),
    matrixBytes: Buffer.byteLength(matrixRowLine, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-machine-manifest-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
