import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';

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

type DocumentRow = Omit<AuthorizedDocument, 'actor_type'>;

const documentSelect = `
  select id,organization_id,contractor_id,storage_key,original_filename,content_type,sha256,quarantined_at,malware_scan_status,contractor_visible
    from document_objects
   where id=$1 and organization_id=$2
`;

async function readScopedDocument(documentId: string, actorType: 'management' | 'contractor', organizationId: string, userId: string, contractorId?: string | null) {
  const documents = await withDbContext({ actorType, organizationId, contractorId: contractorId ?? null, userId }, async (db) => db.query<DocumentRow>(
    actorType === 'contractor' ? `${documentSelect} and contractor_id=$3 and contractor_visible` : documentSelect,
    actorType === 'contractor' ? [documentId, organizationId, contractorId ?? null] : [documentId, organizationId]
  ));
  const document = documents.rows[0];
  if (!document || document.organization_id !== organizationId) return null;
  if (actorType === 'contractor' && (!contractorId || document.contractor_id !== contractorId || !document.contractor_visible)) return null;
  if (document.quarantined_at || !['clean', 'not_required'].includes(document.malware_scan_status)) return null;
  return { ...document, actor_type: actorType };
}

export async function authorizeDocumentAccess(documentId: string): Promise<AuthorizedDocument | null> {
  const session = await getSessionUser();
  if (!session) return null;
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) return null;

  const access = await getUserContext(session.userId, session.selectedOrganizationId);
  const orderedOrganizationIds = access.organizationId
    ? [access.organizationId, ...access.organizationIds.filter((organizationId) => organizationId !== access.organizationId)]
    : access.organizationIds;

  for (const organizationId of orderedOrganizationIds) {
    const context = organizationId === access.organizationId
      ? access
      : await getUserContext(session.userId, organizationId);
    const actorType = context.roles.includes('contractor') ? 'contractor' : 'management';

    if (actorType === 'contractor') {
      for (const contractorId of context.contractorIds) {
        const document = await readScopedDocument(documentId, actorType, organizationId, session.userId, contractorId);
        if (document) return document;
      }
      continue;
    }

    if (!context.permissions.has('documents.download')) continue;
    const document = await readScopedDocument(documentId, actorType, organizationId, session.userId);
    if (document) return document;
  }

  return null;
}
