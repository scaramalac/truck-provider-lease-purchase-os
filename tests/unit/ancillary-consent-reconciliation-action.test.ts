import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { activateSessionHarnessToken, arrangeAndActivateActorSession, firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';
import { recordAncillaryConsentReconciliationAction } from '@/lib/actions/ancillary';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission,
  requireContractorContext: vi.fn(),
  requireManagementContext: vi.fn()
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

// 0307-genus harness completion: the reconciliation action appends audit_events through the
// governed write path. Production request serving always carries the server-side session
// binding login minted, so the positive arrangement activates the raw cookie token whose real
// hash derivation resolves that binding.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function redirectPath(action: () => Promise<void>) {
  try {
    await action();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.startsWith('redirect:')) return message.slice('redirect:'.length);
    throw error;
  }
  throw new Error('expected redirect');
}

async function seedService(tag: string) {
  const organizationId = await firstOrganization();
  const ownerId = await firstUser();
  return migrationFixtureDb(async (db) => {
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
    const service = await db.query<{ id: string }>(
      `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,inclusion_key,legal_approval_status,active,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic)
       values($1,$2,$3,'compliance_permit','synthetic reconciliation action service',$4,$5,'pending',false,3000,'per_transaction','commercial_revenue',true) returning id`,
      [organizationId, `reconciliation-action-service-${tag}`, `Reconciliation Action Service ${tag}`, entity.rows[0]!.id, `recon-inc-${tag}`]
    );
    const version = await db.query<{ id: string }>(
      `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,contractor_price_cents,billing_frequency,terms_summary,version_hash,approved_by,approved_at)
       values($1,$2,1,current_date,'approved_for_modeling',1000,3000,'per_transaction','synthetic reconciliation action terms',$3,$4,now()) returning id`,
      [organizationId, service.rows[0]!.id, hash64(`reconciliation-action-${tag}`), ownerId]
    );
    return { organizationId, ownerId, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id };
  });
}

describe('recordAncillaryConsentReconciliationAction live-silence repair', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    activateSessionHarnessToken(null);
  });

  it('redirects with the created external-reconciliation evidence id and exact replay verifies the same row', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: setup.organizationId,
      session: { userId: setup.ownerId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));

    const ownerSessionToken = await arrangeAndActivateActorSession(setup.organizationId, setup.ownerId);
    // 0320-genus harness completion: the direct consent fixture itself writes through the
    // contractor request lane, so temporarily activate the real contractor portal session
    // production would carry for that write, then restore the owner session that drives the
    // management reconciliation action under test.
    const contractorUser = await migrationFixtureDb(async (db) => db.query<{ user_id: string }>(
      `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
      [setup.organizationId, contractorId]
    ));
    if (!contractorUser.rows[0]) throw new Error('direct-consent arrangement requires a bound active contractor portal user');
    await arrangeAndActivateActorSession(setup.organizationId, contractorUser.rows[0]!.user_id);
    const consent = await migrationFixtureDb(async (db) => createAncillaryConsentFixture(db, {
      organizationId: setup.organizationId,
      contractorId,
      serviceId: setup.serviceId,
      priceVersionId: setup.versionId,
      submittedBy: setup.ownerId,
      tag
    }));
    activateSessionHarnessToken(ownerSessionToken);
    const document = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
       values($1,$2,'contractor',$2,$3,$4,'text/plain',100,$5,'internal',$6,'clean',now(),$7,true,'synthetic reconciliation action evidence') returning id`,
      [setup.organizationId, contractorId, `test/reconciliation-action/${tag}-${randomUUID()}.txt`, `reconciliation-action-${tag}.txt`, hash64(`reconciliation-action-document-${tag}`), setup.ownerId, `synthetic-recon-action-scan-${tag}`]
    ));

    const input = {
      consentEvidenceReferenceId: consent.evidenceReferenceId,
      reconciliationRequestKey: randomUUID(),
      reconciliationDocumentObjectId: document.rows[0]!.id,
      reconciliationExternalReference: `external-reconciliation-action-${tag}`,
      reconciliationPurpose: 'Synthetic external reconciliation action verification'
    };
    const firstPath = await redirectPath(() => recordAncillaryConsentReconciliationAction(form(input)));
    const match = firstPath.match(/^\/ancillary-revenue\?consentReconciliation=([0-9a-f-]{36})$/);
    expect(match, firstPath).toBeTruthy();
    const evidenceId = match![1]!;

    const stored = await systemDb(async (db) => db.query<{ id: string; evidence_type: string; related_evidence_reference_id: string | null }>(
      `select id,evidence_type,related_evidence_reference_id from evidence_references where organization_id=$1 and id=$2`,
      [setup.organizationId, evidenceId]
    ));
    expect(stored.rows[0]?.evidence_type).toBe('external_reconciliation');
    expect(stored.rows[0]?.related_evidence_reference_id).toBe(consent.evidenceReferenceId);

    const replayPath = await redirectPath(() => recordAncillaryConsentReconciliationAction(form(input)));
    expect(replayPath).toBe(firstPath);
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from evidence_references where organization_id=$1 and evidence_type='external_reconciliation' and idempotency_key=$2`,
      [setup.organizationId, input.reconciliationRequestKey]
    ));
    expect(count.rows[0]?.count).toBe('1');
  });
});
