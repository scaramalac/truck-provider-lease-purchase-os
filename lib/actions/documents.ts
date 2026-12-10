'use server';

import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { storeDocumentBytes, validateDocumentFile } from '@/lib/storage';

const documentClassifications = new Set(['public','internal','confidential','restricted','legal_hold']);

export async function uploadDocumentAction(formData: FormData) {
  const context = await requirePermission('documents.write');
  const file = formData.get('file');
  const contractorId = String(formData.get('contractorId') ?? '') || null;
  const classification = String(formData.get('classification') ?? 'internal');
  if (!documentClassifications.has(classification)) throw new Error('Invalid document classification');
  if (!(file instanceof File)) throw new Error('File is required');
  const bytes = Buffer.from(await file.arrayBuffer());
  validateDocumentFile(file.type, bytes.byteLength, file.name, bytes);
  const stored = await storeDocumentBytes(context.organizationId, bytes);
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, contractorId }, async (db) => {
    const document = await db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
      [context.organizationId, contractorId, contractorId ? 'contractor' : 'organization', contractorId ?? context.organizationId, stored.storageKey, file.name, file.type, bytes.byteLength, stored.sha256, classification, context.session.userId]
    );
    await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'document.uploaded', entityType: 'document_object', entityId: document.rows[0]!.id, afterHash: stored.sha256 }, db);
  });
  redirect('/legal-documents?uploaded=1');
}
