import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { systemDb, withDbContext } from '@/lib/db';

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
  actor_type: 'management' | 'contractor';
};

export async function authorizeDocumentAccess(documentId: string): Promise<AuthorizedDocument | null> {
  const session = await getSessionUser();
  if (!session) return null;
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) return null;
  const documentIdentity = await systemDb(async (db) => db.query<Pick<AuthorizedDocument, 'id' | 'organization_id' | 'contractor_id' | 'contractor_visible'>>(
    'select id,organization_id,contractor_id,contractor_visible from document_objects where id=$1',
    [documentId]
  ));
  const identity = documentIdentity.rows[0];
  if (!identity) return null;
  const context = await getUserContext(session.userId, identity.organization_id);
  if (!context.organizationIds.includes(identity.organization_id)) return null;
  const actorType = context.roles.includes('contractor') ? 'contractor' : 'management';
  const contractorId = actorType === 'contractor' ? context.contractorIds.find((id) => id === identity.contractor_id) ?? null : null;
  if (actorType === 'contractor' && (!contractorId || !identity.contractor_visible)) return null;
  if (actorType === 'management' && !context.permissions.has('documents.download')) return null;
  const documents = await withDbContext({ actorType, organizationId: identity.organization_id, contractorId }, async (db) => db.query<Omit<AuthorizedDocument, 'actor_type'>>(
    'select id,organization_id,contractor_id,storage_key,original_filename,content_type,sha256,quarantined_at,malware_scan_status,contractor_visible from document_objects where id=$1',
    [documentId]
  ));
  const document = documents.rows[0];
  if (!document || document.quarantined_at || !['clean','not_required'].includes(document.malware_scan_status)) return null;
  return { ...document, actor_type: actorType };
}
