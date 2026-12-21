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
const files = execSync('git ls-files app lib db scripts tests docs package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);
const readMany = (predicate) => files.filter(predicate).map((file) => ({ file, source: text(file) }));

const phase11 = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md');
const phase12 = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv');
const row = phase11.split(/\r?\n/).find((line) => line.startsWith('| Uploaded legal evidence |')) ?? '';
const rowFields = row ? row.split('|').slice(1, -1).map((part) => part.trim()) : [];
const writerArtifact = text('lane-evidence/technical-writer/uploaded-legal-evidence-control-repair-2026-12-18.md');
const traceabilityConsistency = finish({
  rowPresentAtClaimedLengthAndHash: Buffer.byteLength(row, 'utf8') === 1775 && sha256(Buffer.from(row, 'utf8')) === 'f2afa4de2d3aac1fb74e1c60e2901e157e97eb508bf525dcfb82175e7a296705',
  rowHasFourMatrixCellsAndSingleOccurrence: rowFields.length === 4 && (phase11.match(/^\| Uploaded legal evidence \|/gm) ?? []).length === 1,
  supportingRowHasNoCsvCounterpart: !phase12.includes('Uploaded legal evidence'),
  writerArtifactAccuratelyStatesSupportingRowsHaveNoCsvCounterpart: hasAll(writerArtifact, ['Supporting rows have no `P11-*` CSV counterpart, so the CSV is untouched']),
  centralGapHonestlyPreservedInRow: hasAll(rowFields[3] ?? '', ['production object-byte orphan reconciliation/remediation remains missing', 'orphan detection exists only as backup-restore verification evidence']) && hasAll(rowFields[2] ?? '', ['performs no remediation', 'no production orphan-reconciliation control exists'])
});

const m0141 = text('db/migrations/0141_document_upload_idempotency.sql');
const m0142 = text('db/migrations/0142_document_upload_identity_immutability.sql');
const m0143 = text('db/migrations/0143_document_upload_identity_scope_immutability.sql');
const m0001 = text('db/migrations/0001_foundation.sql');
const m0037 = text('db/migrations/0037_audit_update_delete_tripwire.sql');
const migrationControls = finish({
  migration0141FormatCheckAndPartialUniqueIndex: hasAll(m0141, ['alter table document_objects add column if not exists idempotency_key text', "check (idempotency_key is null or idempotency_key ~ '^[A-Za-z0-9_-]{16,128}$')", 'create unique index if not exists document_objects_idempotency_key_idx', 'on document_objects (organization_id, idempotency_key)', 'where idempotency_key is not null']),
  migration0142KeyedRowsUndeletableAndIdentityMetadataImmutable: hasAll(m0142, ['create or replace function prevent_document_upload_identity_mutation()', "if OLD.idempotency_key is not null then", 'idempotent document upload evidence cannot be deleted', 'NEW.idempotency_key is distinct from OLD.idempotency_key', 'NEW.storage_key is distinct from OLD.storage_key', 'NEW.sha256 is distinct from OLD.sha256', 'NEW.malware_scan_status is distinct from OLD.malware_scan_status', 'idempotent document upload identity metadata is immutable', 'before update or delete on document_objects']),
  migration0143ExtendsTenantAndObjectIdentityAndHardensFunction: hasAll(m0143, ['create or replace function prevent_document_upload_identity_mutation()', 'security invoker', 'set search_path = pg_catalog', 'NEW.id is distinct from OLD.id', 'NEW.organization_id is distinct from OLD.organization_id', 'NEW.contractor_visible is distinct from OLD.contractor_visible', 'NEW.contractor_shared_purpose is distinct from OLD.contractor_shared_purpose']),
  auditEvidenceAppendOnlyDatabaseSubstratePresent: hasAll(m0001, ['create trigger audit_events_append_only before update or delete on audit_events', 'for each row execute function prevent_update_delete()']) && hasAll(m0037, ['create policy audit_events_update_append_only_tripwire', 'create policy audit_events_delete_append_only_tripwire'])
});

const action = text('lib/actions/documents.ts');
const precheckIndex = action.indexOf('const preliminary = await withDbContext');
const storeIndex = action.indexOf('const stored = await storeDocumentBytes');
const actionFlow = finish({
  actionRequiresPermissionValidatesKeyFileAndScansBeforePrecheck: hasAll(action, ["requirePermission('documents.write')", '/^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey)', 'validateDocumentFile(file.type, bytes.byteLength, file.name, bytes)', 'scanDocumentBytesLocally(file.type, bytes)']),
  retryPrecheckOccursBeforeObjectStorage: precheckIndex > 0 && storeIndex > precheckIndex,
  preliminaryDuplicateAndConflictReturnBeforeStorage: hasAll(action, ["if (preliminary.status === 'duplicate') redirect('/legal-documents?duplicate=upload')", "if (preliminary.status === 'conflict') redirect('/legal-documents?error=upload-idempotency-conflict')"]),
  storedSha256MustMatchInputHashOrCleanupAndThrow: hasAll(action, ['if (stored.sha256 !== inputWithoutStorage.sha256)', 'deleteUncommittedDocumentObject(stored.storageKey, stored.sha256)', "throw new Error('Stored document integrity evidence mismatch')"]),
  cleanupRunsOnProcessingFailureAndNonCreatedOutcomes: hasAll(action, ['} catch (error) {', 'await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);', "if (upload.status !== 'created') await deleteUncommittedDocumentObject"]),
  duplicateAndConflictRedirectSemanticsPresent: hasAll(action, ["if (upload.status === 'conflict') redirect('/legal-documents?error=upload-idempotency-conflict')", "if (upload.status === 'duplicate') redirect('/legal-documents?duplicate=upload')"])
});

const upload = text('lib/documents/upload.ts');
const sameUploadFields = ['contractor_id','owner_type','owner_id','original_filename','content_type','size_bytes','sha256','classification','uploaded_by','malware_scan_status','scan_evidence_reference','contractor_visible','contractor_shared_purpose'];
const uploadHelperSemantics = finish({
  inputValidationCoversKeyClassificationScanStatusShaSizeAndVisibility: hasAll(upload, ['document idempotency key format is invalid', 'document classification is invalid', 'document scan status is invalid', 'document SHA-256 evidence is invalid', 'document size is invalid', 'contractor-visible document sharing requires a contractor and explicit purpose']),
  exactComparisonCoversThirteenIdentityPayloadFields: sameUploadFields.every((field) => upload.includes(`existing.${field}`)) && hasAll(upload, ['function sameUpload']),
  retryEvidenceDistinguishesExactDuplicateFromChangedPayloadConflict: hasAll(upload, ["action: exact ? 'document.upload_duplicate_retry' : 'document.upload_idempotency_conflict'", 'afterHash: objectHash({ idempotencyKey: input.idempotencyKey, exact })']),
  insertUsesOrganizationScopedKeyConflictDoNothing: hasAll(upload, ['on conflict (organization_id,idempotency_key) where idempotency_key is not null do nothing']),
  suspiciousAndInfectedRowsQuarantinedAtInsert: hasAll(upload, ["case when $12 in ('suspicious','infected') then now() else null end"]),
  scanEventsAndUploadAuditOnlyAfterCreated: upload.indexOf("if (upload.status !== 'created') return upload;") > 0 && upload.indexOf('insert into document_scan_events') > upload.indexOf("if (upload.status !== 'created') return upload;") && upload.indexOf("action: input.malwareScanStatus === 'clean' ? 'document.uploaded' : 'document.uploaded_quarantined'") > upload.indexOf('insert into document_scan_events'),
  nonCreatedOutcomesReturnBeforeScanAndUploadAudit: hasAll(upload, ["if (upload.status !== 'created') return upload;"])
});

const storage = text('lib/storage.ts');
const storageValidationScanAndCleanup = finish({
  validationFailClosedOnTypeSizeExtensionAndSignature: hasAll(storage, ['Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, ZIP.', 'Document is empty', 'Document exceeds the 20 MB limit', 'File extension must match content type', 'File content signature does not match declared type']),
  localScannerClassifiesExecutablePdfActiveAndArchiveRisk: hasAll(storage, ["status: 'infected'", 'Executable binary signature detected', "status: 'suspicious", 'PDF contains active-content markers', 'Archive appears to contain executable filenames', 'production malware scanning remains unconfigured']),
  objectStorageReturnsSha256AndPrivateLocalModes: hasAll(storage, ['sha256: crypto.createHash', 'mode: 0o600', 'mode: 0o700']),
  uncommittedCleanupIntegrityVerifiesBytesBeforeDelete: hasAll(storage, ['async deleteUncommittedObject(storageKey: string, expectedSha256: string)', 'const actualSha256 = crypto.createHash', 'if (actualSha256 !== expectedSha256) throw new Error', 'Uncommitted object cleanup integrity mismatch', 'await fs.rm(objectPath)'])
});

const uploadTest = text('tests/unit/document-upload-idempotency.test.ts');
const storageTest = text('tests/unit/document-storage.test.ts');
const securityTest = text('tests/unit/document-security.test.ts');
const testInventoryTruthfulness = finish({
  uploadIdempotencyTestCoversConcurrentExactRetryAndEvidenceCounts: hasAll(uploadTest, ['returns exact concurrent retries without duplicate document records', 'Promise.all', 'expect(Number(evidenceCounts.rows[0]!.scans)).toBe(1)', 'expect(Number(evidenceCounts.rows[0]!.audits)).toBe(1)', 'expect(Number(evidenceCounts.rows[0]!.duplicateAudits)).toBe(1)']),
  uploadIdempotencyTestCoversConflictImmutableCleanupMalformedAndUniqueness: hasAll(uploadTest, ['rejects key reuse with different document input without a second record', 'preserves committed upload identity metadata and keyed rows', 'verifies object integrity before deleting uncommitted bytes', 'rejects malformed keys and enforces the database uniqueness constraint', 'document.upload_idempotency_conflict']),
  storageTestCoversFailClosedTypeExtensionContentAndSize: hasAll(storageTest, ['rejects unsupported types and extension/content mismatch fail closed', 'rejects spoofed executable content using a PDF extension and MIME type', 'rejects empty and oversized files']),
  securityTestCoversLocalScanQuarantineClassification: hasAll(securityTest, ['quarantine-classifies executable signatures and active PDF content', "status).toBe('suspicious')", "status).toBe('infected')"])
});

const downloadRoute = text('app/api/documents/[documentId]/download/route.ts');
const storageIntegrityPrecisionBoundary = finish({
  localPutObjectHashesOriginalInputBytesAfterWrite: /await fs\.writeFile\(fullPath, bytes, \{ mode: 0o600 \}\);[\s\S]*sha256: crypto\.createHash\('sha256'\)\.update\(bytes\)\.digest\('hex'\)/.test(storage),
  localPutObjectDoesNotReadBackStoredBytesBeforeReturningHash: !/async putObject[\s\S]*readFile\(fullPath\)[\s\S]*return\s*\{/.test(storage),
  downloadRoutePerformsTrueReadBackHashVerificationBeforeStreaming: hasAll(downloadRoute, ['if (await hashDocumentObject(document.storage_key) !== document.sha256)', "new NextResponse('Document integrity verification failed'", 'createDocumentObjectReadStream(document.storage_key)']),
  noIngestionWriteCorruptionReadbackTestInDeclaredInventory: !hasAll(uploadTest + storageTest + securityTest, ['write corruption', 'corrupt stored bytes', 'post-write readback', 'read-back verification'])
});

const backup = text('scripts/backup-restore-test.ts');
const backupDocs = text('docs/BACKUP_RESTORE.md');
const implementationFiles = readMany((file) => file.startsWith('app/') || file.startsWith('lib/') || file.startsWith('db/') || file.startsWith('scripts/'));
const orphanReconciliationHits = implementationFiles.filter(({ source }) => /orphanReconciliation|reconcileOrphan|reconcile_orphan|orphanRemediation|remediateOrphan|remediate_orphan|repairOrphanedStorage|deleteOrphanedStorage|orphan.*remediation|remediation.*orphan/i.test(source)).map(({ file }) => file);
const orphanDetectionWithoutRemediation = finish({
  backupRestoreCountsAndEvidenceOrphanedFiles: hasAll(backup, ['const orphanedFiles = Object.keys(afterFiles).filter((key) => !rowKeys.has(key))', 'orphaned_file_count: orphanedFiles.length', 'orphaned_files: orphanedFiles.slice(0, 50)', 'await fs.writeFile(evidencePath']),
  backupRestoreDocsDescribeOrphansAsNonFatalEvidenceOnly: hasAll(backupDocs, ['files without database rows are reported as non-fatal orphans in the evidence']),
  boundedScanFindsNoProductionOrphanReconciliationOrRemediationControl: orphanReconciliationHits.length === 0,
  rowPreservesRatherThanHidesOrphanControlGap: hasAll(row, ['no production orphan-reconciliation control exists', 'production object-byte orphan reconciliation/remediation remains missing'])
});

const groups = {
  traceabilityConsistency,
  migrationControls,
  actionFlow,
  uploadHelperSemantics,
  storageValidationScanAndCleanup,
  storageIntegrityPrecisionBoundary,
  testInventoryTruthfulness,
  orphanDetectionWithoutRemediation
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'uploaded-legal-evidence-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    orphanReconciliationHits,
    implementationFilesScanned: implementationFiles.length,
    sameUploadFieldCount: sameUploadFields.length,
    precheckIndex,
    storeIndex
  },
  rowHash: {
    sha256: sha256(Buffer.from(row, 'utf8')),
    bytes: Buffer.byteLength(row, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-uploaded-legal-evidence-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
