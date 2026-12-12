import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { systemDb } from '@/lib/db';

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
