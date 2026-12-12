import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { firstOrganization, hash64, suffix } from './helpers';

vi.mock('@/lib/auth/session', () => ({
  getSessionUser: vi.fn(),
  getUserContext: vi.fn()
}));

const sessionModule = await import('@/lib/auth/session');
const { authorizeDocumentAccess } = await import('@/lib/documents/access');
const getSessionUser = vi.mocked(sessionModule.getSessionUser);
const getUserContext = vi.mocked(sessionModule.getUserContext);

type AccessFixture = {
  organizationId: string;
  otherOrganizationId: string;
  contractorId: string;
  otherContractorId: string;
  sharedDocumentId: string;
  hiddenDocumentId: string;
  otherContractorDocumentId: string;
  crossTenantDocumentId: string;
};

async function createAccessFixture(): Promise<AccessFixture> {
  const tag = suffix();
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const otherOrganization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`,
      [`Synthetic Document Access Other Org ${tag}`]
    );
    const contractors = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values
        ($1,$2,'active',true),
        ($1,$3,'active',true)
       returning id`,
      [organizationId, `Synthetic Document Access Contractor ${tag}`, `Synthetic Document Access Other Contractor ${tag}`]
    );
    const otherContractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [otherOrganization.rows[0]!.id, `Synthetic Document Access Cross Tenant ${tag}`]
    );
    const documentValues = [
      [contractors.rows[0]!.id, true, 'shared'],
      [contractors.rows[0]!.id, false, 'hidden'],
      [contractors.rows[1]!.id, true, 'other-contractor'],
      [otherContractor.rows[0]!.id, true, 'cross-tenant']
    ] as const;
    const documentIds: string[] = [];
    for (const [contractorId, contractorVisible, label] of documentValues) {
      const owningOrganizationId = label === 'cross-tenant' ? otherOrganization.rows[0]!.id : organizationId;
      const inserted = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,malware_scan_status,contractor_visible,contractor_shared_purpose)
         values($1,$2,'contractor',$2,$3,$4,'application/pdf',100,$5,'clean',$6,case when $6 then 'synthetic portal evidence' else null end) returning id`,
        [owningOrganizationId, contractorId, `document-access/${tag}-${label}.pdf`, `${label}.pdf`, hash64(`${tag}-${label}`), contractorVisible]
      );
      documentIds.push(inserted.rows[0]!.id);
    }
    return {
      organizationId,
      otherOrganizationId: otherOrganization.rows[0]!.id,
      contractorId: contractors.rows[0]!.id,
      otherContractorId: contractors.rows[1]!.id,
      sharedDocumentId: documentIds[0]!,
      hiddenDocumentId: documentIds[1]!,
      otherContractorDocumentId: documentIds[2]!,
      crossTenantDocumentId: documentIds[3]!
    };
  });
}

function mockSession(userId: string) {
  getSessionUser.mockResolvedValue({
    userId,
    email: 'synthetic.document.access@example.invalid',
    fullName: 'Synthetic Document Access User',
    status: 'active',
    mfaRequired: false,
    mfaEnabled: false,
    sessionId: '00000000-0000-0000-0000-000000000001',
    mfaVerified: true,
    selectedOrganizationId: null
  });
}

function mockAccess(organizationIds: string[], context: { roles: string[]; permissions: Set<string>; managementPermissions?: Set<string>; contractorIds?: string[] }) {
  getUserContext.mockImplementation(async (_userId: string, selectedOrganizationId?: string | null) => ({
    organizationId: selectedOrganizationId && organizationIds.includes(selectedOrganizationId) ? selectedOrganizationId : organizationIds[0] ?? null,
    organizationIds,
    organizationName: null,
    contractorIds: context.contractorIds ?? [],
    roles: context.roles,
    permissions: context.permissions,
    managementPermissions: context.managementPermissions ?? (context.roles.includes('contractor') ? new Set<string>() : context.permissions)
  }));
}

describe('document download authorization database boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSession('00000000-0000-0000-0000-000000000002');
  });

  it('denies hidden, other-contractor, and cross-tenant documents to a contractor at the scoped database boundary', async () => {
    const fixture = await createAccessFixture();
    mockAccess([fixture.organizationId, fixture.otherOrganizationId], {
      roles: ['contractor'],
      permissions: new Set(['legal.workflow.read_self']),
      contractorIds: [fixture.contractorId]
    });

    const shared = await authorizeDocumentAccess(fixture.sharedDocumentId);
    expect(shared?.id).toBe(fixture.sharedDocumentId);
    expect(shared?.actor_type).toBe('contractor');

    await expect(authorizeDocumentAccess(fixture.hiddenDocumentId)).resolves.toBeNull();
    await expect(authorizeDocumentAccess(fixture.otherContractorDocumentId)).resolves.toBeNull();
    await expect(authorizeDocumentAccess(fixture.crossTenantDocumentId)).resolves.toBeNull();
  });

  it('denies management document access without documents.download even when the row is tenant-visible to RLS', async () => {
    const fixture = await createAccessFixture();
    mockAccess([fixture.organizationId], {
      roles: ['company_owner'],
      permissions: new Set()
    });

    await expect(authorizeDocumentAccess(fixture.hiddenDocumentId)).resolves.toBeNull();
  });

  it('does not expose another tenant document to management access in the selected tenant', async () => {
    const fixture = await createAccessFixture();
    mockAccess([fixture.organizationId], {
      roles: ['company_owner'],
      permissions: new Set(['documents.download'])
    });

    await expect(authorizeDocumentAccess(fixture.crossTenantDocumentId)).resolves.toBeNull();
  });

  it('permits management access only through the tenant that owns the document', async () => {
    const fixture = await createAccessFixture();
    mockAccess([fixture.otherOrganizationId], {
      roles: ['company_owner'],
      permissions: new Set(['documents.download'])
    });

    const document = await authorizeDocumentAccess(fixture.crossTenantDocumentId);
    expect(document?.id).toBe(fixture.crossTenantDocumentId);
    expect(document?.organization_id).toBe(fixture.otherOrganizationId);
    expect(document?.actor_type).toBe('management');
  });

  it('evaluates authorized management access before contractor restrictions for a dual-role user', async () => {
    const fixture = await createAccessFixture();
    mockAccess([fixture.organizationId], {
      roles: ['contractor', 'company_owner'],
      permissions: new Set(['documents.download']),
      managementPermissions: new Set(['documents.download']),
      contractorIds: [fixture.contractorId]
    });

    const document = await authorizeDocumentAccess(fixture.hiddenDocumentId);
    expect(document?.id).toBe(fixture.hiddenDocumentId);
    expect(document?.actor_type).toBe('management');
  });


  it('does not treat a contractor-origin documents.download grant as management authority', async () => {
    const fixture = await createAccessFixture();
    mockAccess([fixture.organizationId], {
      roles: ['contractor', 'dispatcher'],
      permissions: new Set(['documents.download']),
      managementPermissions: new Set(),
      contractorIds: [fixture.contractorId]
    });

    const shared = await authorizeDocumentAccess(fixture.sharedDocumentId);
    expect(shared?.actor_type).toBe('contractor');
    await expect(authorizeDocumentAccess(fixture.hiddenDocumentId)).resolves.toBeNull();
    await expect(authorizeDocumentAccess(fixture.otherContractorDocumentId)).resolves.toBeNull();
  });

  it('keeps contractor restrictions for a dual-role user without documents.download', async () => {
    const fixture = await createAccessFixture();
    mockAccess([fixture.organizationId], {
      roles: ['contractor', 'company_owner'],
      permissions: new Set(),
      contractorIds: [fixture.contractorId]
    });

    const shared = await authorizeDocumentAccess(fixture.sharedDocumentId);
    expect(shared?.actor_type).toBe('contractor');
    await expect(authorizeDocumentAccess(fixture.hiddenDocumentId)).resolves.toBeNull();
    await expect(authorizeDocumentAccess(fixture.otherContractorDocumentId)).resolves.toBeNull();
  });
});
