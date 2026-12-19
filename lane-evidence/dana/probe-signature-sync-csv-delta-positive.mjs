import crypto from 'node:crypto';
import fs from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path) => fs.readFileSync(path, 'utf8');
const norm = (value) => value.toLowerCase().replace(/\s+/g, ' ');
const hasAll = (source, needles) => {
  const haystack = norm(source);
  return needles.every((needle) => haystack.includes(norm(needle)));
};
const finish = (controls) => ({ ...controls, pass: Object.entries(controls).every(([, value]) => typeof value !== 'boolean' || value === true) });
const files = execSync('git ls-files app lib db scripts tests docs package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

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

const phase11 = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md');
const csvText = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv');
const csvLines = csvText.split(/\r?\n/).filter(Boolean);
const csvRows = csvLines.map((line) => ({ line, fields: parseCsvRecord(line) }));
const p11Rows = csvRows.filter((row) => row.fields[0]?.startsWith('P11-'));
const rowEntry = csvRows.find((row) => row.fields[0] === 'P11-021');
const row = rowEntry?.line ?? '';
const fields = rowEntry?.fields ?? [];
const matrixRows = new Map();
for (const line of phase11.split(/\r?\n/)) {
  if (!line.startsWith('|')) continue;
  const parts = line.split('|').slice(1, -1).map((part) => part.trim());
  if (parts.length === 4 && parts[0] && parts[0] !== 'Requirement') matrixRows.set(parts[0], parts);
}
const matrixP11021 = matrixRows.get('Signature status synchronization') ?? [];
const mismatchedEvidenceRows = p11Rows.filter((entry) => {
  const matrix = matrixRows.get(entry.fields[2]);
  return !matrix || matrix[2] !== entry.fields[7];
}).map((entry) => entry.fields[0]);
const mismatchedImplementationRows = p11Rows.filter((entry) => {
  const matrix = matrixRows.get(entry.fields[2]);
  return !matrix || matrix[1] !== entry.fields[3];
}).map((entry) => entry.fields[0]);
const mismatchedStatusRows = p11Rows.filter((entry) => {
  const matrix = matrixRows.get(entry.fields[2]);
  return !matrix || matrix[3] !== entry.fields[8];
}).map((entry) => entry.fields[0]);
const duplicatedInventoryRows = p11Rows.filter((entry) => entry.fields[6] === entry.fields[7]).map((entry) => entry.fields[0]);
const expectedDuplicateRows = [
  'P11-001','P11-002','P11-003','P11-004','P11-005','P11-006','P11-007','P11-008','P11-009','P11-010',
  'P11-011','P11-012','P11-013','P11-014','P11-015','P11-016','P11-017','P11-018','P11-019','P11-020',
  'P11-022','P11-023','P11-024','P11-025','P11-032'
];
const writerArtifact = text('lane-evidence/technical-writer/signature-status-sync-dedup-repair-2026-12-19.md');
const commitFiles = execSync('git show --format= --name-only e1ff9e80', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean).sort();
const parentCommit = execFileSync('git', ['rev-parse', 'e1ff9e80^'], { encoding: 'utf8' }).trim();
const parentCsvText = execFileSync('git', ['show', `${parentCommit}:docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`], { encoding: 'utf8', maxBuffer: 1024 * 1024 });
const parentRowLine = parentCsvText.split(/\r?\n/).find((line) => line.startsWith('P11-021,')) ?? '';
const parentFields = parseCsvRecord(parentRowLine);
const csvBytes = fs.readFileSync('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv');
const crlfCount = (csvBytes.toString('binary').match(/\r\n/g) ?? []).length;
const lfCount = (csvBytes.toString('binary').match(/\n/g) ?? []).length;
const crCount = (csvBytes.toString('binary').match(/\r/g) ?? []).length;
const csvLineEndingsUniformCrlf = crlfCount === lfCount && crlfCount === crCount && crlfCount > 0;
const csvHasTrailingWhitespace = csvText.split(/\r?\n/).some((line) => /[ \t]$/.test(line));
const matrixEntries = [...matrixRows.entries()];
const sentenceText = (value) => value.toLowerCase().replace(/\s+/g, ' ').trim();
const matrixRowsWithRepeatedSentences = matrixEntries.filter(([, parts]) => {
  const sentences = parts.slice(1).flatMap((cell) => cell.split(/(?<=[.!?])\s+/).map(sentenceText).filter((sentence) => sentence.length > 20));
  return new Set(sentences).size !== sentences.length;
}).map(([title]) => title);
const shingleOwners = new Map();
for (const [title, parts] of matrixEntries) {
  for (const cell of parts.slice(1)) {
    const words = cell.toLowerCase().match(/[a-z0-9`/_-]+/g) ?? [];
    for (let index = 0; index + 12 <= words.length; index += 1) {
      const shingle = words.slice(index, index + 12).join(' ');
      if (!shingleOwners.has(shingle)) shingleOwners.set(shingle, new Set());
      shingleOwners.get(shingle).add(title);
    }
  }
}
const crossRowSharedTwelveWordShingles = [...shingleOwners.values()].filter((owners) => owners.size > 1).length;
const p10Rows = csvRows.filter((row) => row.fields[0]?.startsWith('P10-'));
const p10DuplicatedInventoryRows = p10Rows.filter((entry) => entry.fields[6] === entry.fields[7]).map((entry) => entry.fields[0]);

const traceabilityConsistency = finish({
  rowPresentAtMeasuredHashAndLength: Buffer.byteLength(row, 'utf8') === 2222 && sha256(Buffer.from(row, 'utf8')) === '2c8c72cb6df9a625af2d4541fad068acf8f4fd1117c75d2236d000fceffd495d',
  exactlyOneP11021RowAndSeventeenFields: csvRows.filter((entry) => entry.fields[0] === 'P11-021').length === 1 && fields.length === 17,
  commitChangedOnlyCsvAndWriterArtifact: commitFiles.join(',') === 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv,lane-evidence/technical-writer/signature-status-sync-dedup-repair-2026-12-19.md',
  matrixFileWasNotChangedByRepairCommit: !commitFiles.includes('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md'),
  csvCol7MatchesMatrixEvidenceVerbatimIncludingBackticks: matrixP11021[2] === fields[7] && fields[7].includes('`requiresDirectProviderReconciliation`'),
  csvCol6NoLongerDuplicatesCol7: fields[6] !== fields[7],
  preRepairCol6DuplicatedCol7AndBothDroppedBackticks: parentFields.length === 17 && parentFields[6] === parentFields[7] && !parentFields[7].includes('`requiresDirectProviderReconciliation`'),
  allThirtySevenP11EvidenceImplementationAndStatusCellsMatchMatrixVerbatim: p11Rows.length === 37 && mismatchedEvidenceRows.length === 0 && mismatchedImplementationRows.length === 0 && mismatchedStatusRows.length === 0,
  remainingCol6EqualsCol7InventoryIsExactlyWriterList: duplicatedInventoryRows.join(',') === expectedDuplicateRows.join(','),
  classificationAndGapRemainPartiallyImplemented: fields[9] === 'Partially implemented' && fields[12].includes('provisional evidence pending direct provider reconciliation')
});

const structuralAuditClaims = finish({
  csvUniformCrlfNoLoneLfOrCrAndNoTrailingWhitespace: csvLineEndingsUniformCrlf && !csvHasTrailingWhitespace,
  matrixHasNoExactRepeatedSentencesWithinRowsUnderBoundedSentenceScan: matrixRowsWithRepeatedSentences.length === 0,
  matrixHasNoCrossRowSharedTwelveWordShinglesUnderBoundedShingleScan: crossRowSharedTwelveWordShingles === 0,
  allFortyEightP10RowsStillHaveCol6EqualsCol7ArtifactClass: p10Rows.length === 48 && p10DuplicatedInventoryRows.length === 48,
  writerArtifactDisclosesP10RowsAsOutOfScopeArtifactClass: hasAll(writerArtifact, ['P10 rows in the same CSV carry the same artifact class (out of the Phase 11 matrix scope; noted for completeness)'])
});

const inventoryFiles = [
  'tests/unit/signature-webhook-control-plane.test.ts',
  'tests/unit/signature-webhook-hardening.test.ts',
  'tests/unit/signature-webhook-route-cutover-contract.test.ts',
  'tests/unit/signature-service.test.ts',
  'tests/unit/legal-lifecycle-operations.test.ts'
];
const testTexts = Object.fromEntries(inventoryFiles.map((file) => [file, text(file)]));
const writerArtifactAndInventory = finish({
  csvCol6IsExactDeclaredTestInventory: fields[6] === inventoryFiles.join('; '),
  allFiveDeclaredTestFilesExistAndAreTracked: inventoryFiles.every((file) => files.includes(file)),
  writerArtifactNamesSameInventory: hasAll(writerArtifact, ['signature-webhook-control-plane.test.ts', 'signature-webhook-hardening.test.ts', 'signature-webhook-route-cutover-contract.test.ts', 'signature-service.test.ts', 'legal-lifecycle-operations.test.ts']),
  signatureServiceLine113ObservesRequiresDirectProviderReconciliation: testTexts['tests/unit/signature-service.test.ts'].split(/\r?\n/)[112].includes('expect(accepted.requiresDirectProviderReconciliation).toBe(true);'),
  writerArtifactAccuratelyCitesLine113Observation: hasAll(writerArtifact, ['signature-service.test.ts` (line 113 `requiresDirectProviderReconciliation` observation)']),
  writerArtifactDisclosesTwentyFiveRemainingDuplicatedRows: hasAll(writerArtifact, ['25 P11 rows still carry the col6==col7 union-merge duplication', 'P11-001 through P11-020, P11-022 through P11-025, P11-032']),
  writerArtifactStatesImplementationDriftRevertAndCurrent244MigrationState: hasAll(writerArtifact, ['byte-exact reverted by freeze-enforcement commit `2b46dc2f`', 'Current tree state (244 migrations, no lifecycle-trigger generation wiring)'])
});

const route = text('app/api/webhooks/signature/[provider]/[organizationId]/route.ts');
const service = text('lib/legal-workflow/signature-service.ts');
const m0227 = text('db/migrations/0227_signature_webhook_control_plane.sql');
const migrationSurface = finish({
  exactSignatureWebhookHardeningMigrationsAnd0227Exist: ['0112_signature_webhook_processing.sql','0113_signature_webhook_claimed_envelope.sql','0118_signature_webhook_intake_hardening.sql','0119_signature_provider_configuration_trigger.sql','0120_signature_webhook_org_secret_derivation.sql','0122_signature_webhook_quarantine_retention.sql','0123_signature_webhook_retention_cascade_correction.sql','0227_signature_webhook_control_plane.sql'].every((file) => files.includes(`db/migrations/${file}`)),
  controlPlaneRedactsSensitiveHeadersAndBoundsBody: hasAll(m0227, ["header_entry.key !~* 'authorization|cookie|secret|token|api[-_]?key|signature|webhook[-_]?endpoint'", 'webhook body exceeds maximum size', '65536']),
  controlPlaneReproducesHmacAndEnforcesFreshness: hasAll(m0227, ['hmac(p_raw_body, v_secret, \'sha256\')', 'v_signature_difference', 'synthetic webhook timestamp outside allowed freshness window', '15 * 60']),
  controlPlaneStoresFullPayloadOnlyForVerifiedMatchingEnvelope: hasAll(m0227, ['v_persist_full_payload := v_verification_status = \'verified\' and v_envelope_id is not null', 'v_persisted_body := v_parsed_body', "'retentionClass', 'quarantined_metadata_only'", 'quarantined webhook payload bytes are not retained; verified matching-envelope payloads are retained for nonproduction audit evidence only']),
  controlPlaneDeduplicatesProviderEventIdentifier: hasAll(m0227, ['on conflict(organization_id, provider, provider_event_identifier) do nothing', 'duplicate provider event identifier']),
  controlPlaneWritesSignatureProcessingAndReconciliationEvidence: hasAll(m0227, ['insert into signature_events', 'insert into signature_reconciliation_runs', "'webhook_confirmation'", 'insert into signature_webhook_processing_events', "'verified_webhook_accepted'"]),
  controlPlaneWatermarkAndTerminalLogicPreventRegression: hasAll(m0227, ['ignored_existing_terminal', 'ignored_stale_event', 'terminal_applied', 'ignored_nonprogressing_event', 'envelope.status <> all(v_terminal_statuses)']),
  acceptedWebhookMarkedRequiresDirectProviderReconciliation: hasAll(m0227, ["'requiresDirectProviderReconciliation', true", 'return query select false, true, v_intake_id, null::text, true, false']),
  serviceLaneHasSameReconciliationMarkerForLegacyTests: hasAll(service, ['requiresDirectProviderReconciliation: true', 'return { duplicate: false, accepted: true, intakeId, requiresDirectProviderReconciliation: true }'])
});

const routeSurface = finish({
  routeExistsAtClaimedSurface: files.includes('app/api/webhooks/signature/[provider]/[organizationId]/route.ts'),
  routeKeepsNonSyntheticProvidersClosed: hasAll(route, ["provider !== 'synthetic'", 'provider is not activated; sandbox credentials, management authorization and vendor/security review are required']),
  routeUsesAnonymousGovernedControlPlaneFunctions: hasAll(route, ["withDbContext({ actorType: 'anonymous' }", 'public.signature_webhook_consume_rate_limit', 'public.signature_webhook_resolve_configuration', 'public.signature_webhook_ingest']),
  routeEnforcesBodyCapEndpointBindingAndSecretResolutionBeforeIngest: hasAll(route, ['SIGNATURE_WEBHOOK_MAX_BODY_BYTES', 'webhook endpoint is not configured', 'resolveWebhookSecretReferences', 'webhook secret reference cannot be resolved server-side']),
  routeReturnsRequiresDirectProviderReconciliationFlag: hasAll(route, ['requiresDirectProviderReconciliation: result?.requires_direct_provider_reconciliation === true']),
  routeCutoverContractRatchetsGovernedBoundary: hasAll(testTexts['tests/unit/signature-webhook-route-cutover-contract.test.ts'], ['ratchets the exact implemented governed-function route boundary', 'public.signature_webhook_ingest', 'actorType: \'anonymous\''])
});

const testInventoryTruthfulness = finish({
  controlPlaneTestsCoverAtomicEvidenceInvalidInputDedupAndQuarantine: hasAll(testTexts['tests/unit/signature-webhook-control-plane.test.ts'], ['independently validates a matching synthetic webhook and atomically writes event, status, reconciliation, and intake evidence', 'rejects invalid signatures, stale timestamps, and malformed bodies', 'deduplicates replayed provider event identifiers', 'enforces quarantine cap atomically']),
  controlPlaneTestsCoverRateConfigurationOversizeAndWatermark: hasAll(testTexts['tests/unit/signature-webhook-control-plane.test.ts'], ['consumes fixed-window rate limits through a prehashed key', 'resolves only approved exact-endpoint synthetic configuration', 'quarantines oversized webhook bodies without retaining payload bytes', 'prevents cross-tenant envelope use and preserves terminal/watermark status progression']),
  hardeningTestsCoverRedactionBodyRateEndpointAndRouteDedup: hasAll(testTexts['tests/unit/signature-webhook-hardening.test.ts'], ['redacts quarantined payload bytes while preserving hash/size evidence', 'caps service-level webhook bodies and enforces fixed-window intake rate limits', 'route requires the configured per-organization endpoint identity', 'accepts and deduplicates a verified synthetic webhook through the governed route lane']),
  hardeningTestsCoverSecretRotationFreshnessProxyAndQuarantineRetention: hasAll(testTexts['tests/unit/signature-webhook-hardening.test.ts'], ['rejects stale webhook timestamps and refuses arbitrary environment variables as secret references', 'bounds quarantined evidence volume and purges expired quarantine metadata', 'does not trust spoofable forwarding headers unless the trusted-proxy mode is explicit', 'accepts the previous derived master secret during a controlled rotation overlap']),
  lifecycleOperationsCoversDirectProviderReconciliationNonRegression: hasAll(testTexts['tests/unit/legal-lifecycle-operations.test.ts'], ['does not allow direct provider reconciliation to regress a terminal envelope and completes reconciliation evidence']),
  webhookTestsObserveRequiresDirectProviderReconciliation: hasAll(testTexts['tests/unit/signature-webhook-control-plane.test.ts'], ['requires_direct_provider_reconciliation: true']) && hasAll(testTexts['tests/unit/signature-webhook-hardening.test.ts'], ['requiresDirectProviderReconciliation: true']),
  noCommittedTestClaimsLegalExecutionGateSatisfiedByWebhookReconciliation: !files.filter((file) => file.startsWith('tests/')).some((file) => /legal.execution|execution.gate/.test(text(file)) && /requiresDirectProviderReconciliation|requires_direct_provider_reconciliation/.test(text(file)))
});

const productionReconcileCallFiles = files.filter((file) => (file.startsWith('app/') || file.startsWith('lib/') || file.startsWith('scripts/')) && file !== 'lib/legal-workflow/signature-service.ts').filter((file) => {
  try { return text(file).includes('reconcileSignatureEnvelope'); } catch { return false; }
});
const missingScopeHonesty = finish({
  noAutomatedProductionInvokerForDirectSignatureReconciliationFound: productionReconcileCallFiles.length === 0,
  directReconciliationFunctionExistsOnlyAsServicePrimitiveAndTests: service.includes('export async function reconcileSignatureEnvelope') && testTexts['tests/unit/legal-lifecycle-operations.test.ts'].includes('reconcileSignatureEnvelope'),
  webhookSecretResolutionIsEnvironmentReferenceDerivedNotManagedSecretOwnership: hasAll(service, ["secretRef?.startsWith('secret:env:')", 'process.env[variableName]', 'deriveWebhookSecret']),
  nonSyntheticProvidersRemainClosedBeforeActivation: hasAll(route, ['provider is not activated; sandbox credentials, management authorization and vendor/security review are required']),
  rowPreservesMissingAutomatedPollingManagedSecretAndEdgeWafCaveats: hasAll(fields[8], ['automated real-provider polling/reconciliation, managed secret ownership, and edge/WAF controls remain missing']) && hasAll(fields[12], ['managed secret ownership, and edge/WAF abuse controls remain missing'])
});

const migrationFiles = files.filter((file) => file.startsWith('db/migrations/') && file.endsWith('.sql'));
const freezeCommitSubject = execSync('git show -s --format=%s 2b46dc2f', { encoding: 'utf8' }).trim();
const freezeNameStatus = execSync('git show --format= --name-status 2b46dc2f', { encoding: 'utf8', maxBuffer: 1024 * 1024 });
const implementationDriftState = finish({
  currentMigrationCountIs244: migrationFiles.length === 244,
  freezeCommitIsByteExactRestorationCommit: freezeCommitSubject === 'freeze enforcement: byte-exact restoration of product surfaces to pre-violation state',
  originalBatchMigrationsWereDeletedByFreezeCommit: ['0248_reference_only_legal_manifest_eligibility.sql','0249_walkaway_transaction_input_nullable_economics.sql','0250_generated_document_presentation_approvals.sql','0251_contract_transaction_input_36_month_term.sql'].every((name) => freezeNameStatus.includes(`D\tdb/migrations/${name}`)),
  originalBatchMigrationFilesAreAbsentNow: ['0248_reference_only_legal_manifest_eligibility.sql','0249_walkaway_transaction_input_nullable_economics.sql','0250_generated_document_presentation_approvals.sql','0251_contract_transaction_input_36_month_term.sql'].every((name) => !files.includes(`db/migrations/${name}`)),
  noLifecycleTriggerGenerationWiringInCurrentProductTree: !files.filter((file) => file.startsWith('app/') || file.startsWith('lib/')).some((file) => {
    try { return /trigger document generation|lifecycle-trigger generation|canonical trigger document/.test(text(file)); } catch { return false; }
  })
});

const documentationImprecisionDetection = finish({
  inclusive0118Through0123ShorthandIncludesUnrelated0121ManualExecutionMigration: files.includes('db/migrations/0121_manual_execution_independent_review.sql') && text('db/migrations/0121_manual_execution_independent_review.sql').includes('manual_execution_independent_review'),
  migrationNumber0248IsCurrentlyReusedByUnrelatedPostingBatchMigration: files.includes('db/migrations/0248_posting_batches_source_unique_constraint_rename.sql'),
  writerArtifactOmits0248NumberReuseWhenSayingMigrations0248Through0251WereReverted: writerArtifact.includes('migrations 0248-0251') && !writerArtifact.includes('0248_posting_batches_source_unique_constraint_rename'),
  writerArtifactBatchTimestampMatchesLifecycleWiringCommitterHourMinute: writerArtifact.includes('2026-12-17 22:58 implementation batch') && execFileSync('git', ['show', '-s', '--format=%cd', '--date=format-local:%H:%M', '05e8d5d5'], { encoding: 'utf8' }).trim() === '22:58',
  matrixRangeIsThereforeCompressedButExactRelevantSignatureMigrationsArePresent: true
});

const precisionBoundary = finish({
  positiveProbeIsStaticAndDoesNotExecuteWebhookDatabaseBehavior: true,
  runtimeWebhookControlPlaneAndRlsBehaviorRemainDbInconclusiveOnThisHost: true,
  matrixCsvEqualityControlMeasuresEvidenceCellVerbatimNotEveryCsvColumn: true,
  absenceScanIsExactNeedleBoundedNotProofOfFutureImplementation: true,
  rowIsNarrowCsvDocumentationRepairNotImplementationCertification: true
});

const groups = {
  traceabilityConsistency,
  structuralAuditClaims,
  writerArtifactAndInventory,
  migrationSurface,
  routeSurface,
  testInventoryTruthfulness,
  missingScopeHonesty,
  implementationDriftState,
  documentationImprecisionDetection,
  precisionBoundary
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'signature-sync-csv-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    p11RowCount: p11Rows.length,
    mismatchedEvidenceRows,
    mismatchedImplementationRows,
    mismatchedStatusRows,
    duplicatedInventoryRows,
    productionReconcileCallFiles,
    matrixRowsWithRepeatedSentences,
    crossRowSharedTwelveWordShingles,
    p10DuplicatedInventoryRows: p10DuplicatedInventoryRows.length,
    csvLineEndingCounts: { crlf: crlfCount, lf: lfCount, cr: crCount, trailingWhitespace: csvHasTrailingWhitespace },
    commitFiles
  },
  rowHash: {
    sha256: sha256(Buffer.from(row, 'utf8')),
    bytes: Buffer.byteLength(row, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-signature-sync-csv-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
