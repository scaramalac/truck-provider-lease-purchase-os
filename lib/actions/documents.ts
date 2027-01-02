'use server';

import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { commitDocumentObjectRetention, deleteUncommittedDocumentObject, scanDocumentBytesLocally, storeDocumentBytes, validateDocumentFile } from '@/lib/storage';
import { isUuidString } from '@/lib/validation-guards';
import { checkDocumentUploadRetry, processDocumentUpload, type DocumentUploadRecordInput } from '@/lib/documents/upload';

const documentClassifications = new Set(['public','internal','confidential','restricted','legal_hold']);

// Operator-correctable document-input validation emerges from the storage validation
// helper as internal Error text. Convert only the exact whitelisted validation species
// to keyed redirects; unknown machinery failures rethrow untouched and never egress
// internal detail to the operator.
function documentFileValidationErrorKey(message: string) {
  if (message === 'Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, ZIP.') return 'unsupported-document-file-type';
  if (message === 'Document is empty') return 'document-file-empty';
  if (message === 'Document exceeds the 20 MB limit') return 'document-file-too-large';
  if (message === 'File extension must match content type') return 'document-file-extension-mismatch';
  if (message === 'File content signature does not match declared type') return 'document-file-signature-mismatch';
  if (message === 'Text document contains binary content') return 'document-file-binary-content';
  return null;
}

export async function uploadDocumentAction(formData: FormData) {
  const context = await requirePermission('documents.write');
  const file = formData.get('file');
  const contractorId = String(formData.get('contractorId') ?? '') || null;
  const classification = String(formData.get('classification') ?? 'internal');
  const contractorVisible = ['true','on','1'].includes(String(formData.get('contractorVisible') ?? '').toLowerCase());
  const contractorSharedPurpose = String(formData.get('contractorSharedPurpose') ?? '').trim();
  if (!documentClassifications.has(classification)) redirect('/legal-documents?error=invalid-document-classification');
  if (contractorId && !isUuidString(contractorId)) redirect('/legal-documents?error=invalid-contractor-id');
  if (contractorVisible && !contractorId) redirect('/legal-documents?error=contractor-visible-document-requires-contractor');
  if (contractorVisible && !contractorSharedPurpose) redirect('/legal-documents?error=contractor-visible-purpose-required');
  if (contractorSharedPurpose.length > 500) redirect('/legal-documents?error=contractor-shared-purpose-too-long');
  if (!(file instanceof File)) redirect('/legal-documents?error=document-file-required');
  const idempotencyKey = String(formData.get('idempotencyKey') ?? '');
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey)) redirect('/legal-documents?error=invalid-upload-idempotency-key');
  const bytes = Buffer.from(await file.arrayBuffer());
  try {
    validateDocumentFile(file.type, bytes.byteLength, file.name, bytes);
  } catch (error) {
    const key = error instanceof Error ? documentFileValidationErrorKey(error.message) : null;
    if (key) redirect(`/legal-documents?error=${key}`);
    throw error;
  }
  const scan = scanDocumentBytesLocally(file.type, bytes);
  const inputWithoutStorage = {
    organizationId: context.organizationId,
    contractorId,
    ownerType: contractorId ? 'contractor' : 'organization',
    ownerId: contractorId ?? context.organizationId,
    storageKey: 'pending-storage',
    originalFilename: file.name,
    contentType: file.type,
    sizeBytes: bytes.byteLength,
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    classification,
    uploadedBy: context.session.userId,
    malwareScanStatus: scan.status,
    scanEvidenceReference: scan.evidenceReference,
    contractorVisible,
    contractorSharedPurpose: contractorSharedPurpose || null,
    idempotencyKey
  } satisfies Omit<DocumentUploadRecordInput, 'storageKey'> & { storageKey: string };
  const preliminary = await withDbContext({ actorType: 'management', organizationId: context.organizationId, contractorId }, async (db) => checkDocumentUploadRetry(db, inputWithoutStorage));
  if (preliminary.status === 'duplicate') redirect('/legal-documents?duplicate=upload');
  if (preliminary.status === 'conflict') redirect('/legal-documents?error=upload-idempotency-conflict');

  const stored = await storeDocumentBytes(context.organizationId, bytes);
  if (stored.sha256 !== inputWithoutStorage.sha256) {
    await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
    throw new Error('Stored document integrity evidence mismatch');
  }
  // R5-1 retention-first commit (CTO-adjudicated Option A): compliance-mode
  // per-object retention attaches BEFORE the evidence commit point below, so a
  // crash can never leave a committed-reference-but-unretained object. If this
  // throws, the object never carried retention and the cleanup path remains
  // valid; if it succeeds and the database write later fails, the object is an
  // adjudicated-benign retained orphan that cleanup correctly refuses.
  try {
    await commitDocumentObjectRetention(stored.storageKey, stored.sha256);
  } catch (error) {
    await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
    throw error;
  }
  let upload;
  try {
    upload = await withDbContext({ actorType: 'management', organizationId: context.organizationId, contractorId }, async (db) => processDocumentUpload(db, {
      ...inputWithoutStorage,
      storageKey: stored.storageKey,
      scanDetail: scan.detail
    }));
  } catch (error) {
    await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
    throw error;
  }
  if (upload.status !== 'created') await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
  if (upload.status === 'conflict') redirect('/legal-documents?error=upload-idempotency-conflict');
  if (upload.status === 'duplicate') redirect('/legal-documents?duplicate=upload');
  redirect('/legal-documents?uploaded=1');
}
