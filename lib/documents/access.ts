import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { systemDb, withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { hashToken, randomToken } from '@/lib/crypto';

export type AuthorizedDocument = {
  id: string;
  organization_id: string;
  contractor_id: string | null;
  storage_key: string;
  original_filename: string;
  content_type: string;
  sha256: string;
  quarantined_at: string | null;
  malware_scan_status: string;
  contractor_visible: boolean;
};

export async function authorizeDocumentAccess(documentId: string): Promise<AuthorizedDocument | null> {
  const session = await getSessionUser();
  if (!session) return null;
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) return null;
  const documents = await systemDb(async (db) => db.query<AuthorizedDocument>('select id,organization_id,contractor_id,storage_key,original_filename,content_type,sha256,quarantined_at,malware_scan_status,contractor_visible from document_objects where id=$1', [documentId]));
  const document = documents.rows[0];
  if (!document || document.quarantined_at || !['clean','not_required'].includes(document.malware_scan_status)) return null;
  const context = await getUserContext(session.userId, document.organization_id);
  if (!context.organizationIds.includes(document.organization_id)) return null;
  if (context.roles.includes('contractor')) {
    if (!context.contractorIds.includes(document.contractor_id ?? '') || !document.contractor_visible) return null;
  } else if (!context.permissions.has('documents.download')) {
    return null;
  }
  return document;
}

export async function issueDocumentDownloadToken(document: AuthorizedDocument, userId: string, contractorId?: string | null) {
  const token = randomToken(32);
  await withDbContext({ actorType: contractorId ? 'contractor' : 'management', organizationId: document.organization_id, contractorId: contractorId ?? null }, async (db) => {
    await db.query(
      `insert into document_download_tokens(organization_id,document_object_id,token_hash,expires_at,issued_to_user_id)
       values($1,$2,$3,now() + interval '5 minutes',$4)`,
      [document.organization_id, document.id, hashToken(token), userId]
    );
    await auditLog({ organizationId: document.organization_id, contractorId: document.contractor_id, actorUserId: userId, actorType: contractorId ? 'contractor' : 'management', action: 'document.download_url_issued', entityType: 'document_object', entityId: document.id }, db);
  });
  return token;
}

export async function consumeDocumentDownloadToken(token: string) {
  const row = await systemDb(async (db) => {
    const result = await db.query<AuthorizedDocument & { token_id: string }>(
      `update document_download_tokens t
         set used_at=now()
        from document_objects d
        where t.token_hash=$1
          and t.used_at is null
          and t.expires_at>now()
          and t.revoked_at is null
          and d.id=t.document_object_id
          and d.organization_id=t.organization_id
          and d.quarantined_at is null
          and d.malware_scan_status in ('clean','not_required')
        returning d.id,d.organization_id,d.contractor_id,d.storage_key,d.original_filename,d.content_type,d.sha256,d.quarantined_at,d.malware_scan_status,d.contractor_visible,t.id token_id`,
      [hashToken(token)]
    );
    const row = result.rows[0];
    if (row) await auditLog({ organizationId: row.organization_id, contractorId: row.contractor_id, actorType: 'system', action: 'document.downloaded', entityType: 'document_object', entityId: row.id, afterHash: row.sha256 }, db);
    return row ?? null;
  });
  return row;
}
