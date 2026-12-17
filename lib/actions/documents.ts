'use server';

import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { scanDocumentBytesLocally, storeDocumentBytes, validateDocumentFile } from '@/lib/storage';

const documentClassifications = new Set(['public','internal','confidential','restricted','legal_hold']);

export async function uploadDocumentAction(formData: FormData) {
  const context = await requirePermission('documents.write');
  const file = formData.get('file');
  const contractorId = String(formData.get('contractorId') ?? '') || null;
  const classification = String(formData.get('classification') ?? 'internal');
  const contractorVisible = ['true','on','1'].includes(String(formData.get('contractorVisible') ?? '').toLowerCase());
  const contractorSharedPurpose = String(formData.get('contractorSharedPurpose') ?? '').trim();
  if (!documentClassifications.has(classification)) throw new Error('Invalid document classification');
  if (contractorVisible && !contractorId) throw new Error('A contractor-visible document must belong to a contractor');
  if (contractorVisible && !contractorSharedPurpose) throw new Error('A contractor-visible document requires an explicit shared purpose');
  if (contractorSharedPurpose.length > 500) throw new Error('Contractor shared purpose must not exceed 500 characters');
  if (!(file instanceof File)) throw new Error('File is required');
  const bytes = Buffer.from(await file.arrayBuffer());
  validateDocumentFile(file.type, bytes.byteLength, file.name, bytes);
  const stored = await storeDocumentBytes(context.organizationId, bytes);
  const scan = scanDocumentBytesLocally(file.type, bytes);
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, contractorId }, async (db) => {
    const document = await db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,quarantined_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now(),case when $12 in ('suspicious','infected') then now() else null end,$13,$14,$15) returning id`,
      [context.organizationId, contractorId, contractorId ? 'contractor' : 'organization', contractorId ?? context.organizationId, stored.storageKey, file.name, file.type, bytes.byteLength, stored.sha256, classification, context.session.userId, scan.status, scan.evidenceReference, contractorVisible, contractorSharedPurpose || null]
    );
    await db.query(
      `insert into document_scan_events(organization_id,document_object_id,scanner_adapter,scan_status,evidence_reference,detail,sha256)
       values($1,$2,'local_heuristic_development_scanner',$3,$4,$5,$6)`,
      [context.organizationId, document.rows[0]!.id, scan.status, scan.evidenceReference, scan.detail, stored.sha256]
    );
    await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: scan.status === 'clean' ? 'document.uploaded' : 'document.uploaded_quarantined', entityType: 'document_object', entityId: document.rows[0]!.id, afterHash: stored.sha256, afterReference: { malwareScanStatus: scan.status, scanEvidenceReference: scan.evidenceReference } }, db);
  });
  redirect('/legal-documents?uploaded=1');
}
