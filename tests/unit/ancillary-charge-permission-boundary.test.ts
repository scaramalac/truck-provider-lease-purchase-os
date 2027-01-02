import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { arrangeRequestSessionToken, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';
import { authorizeAncillaryChargeAction, createAncillaryChargeEventAction, recordAncillaryFinancialEventAction, recordContractorServiceElectionAction, upsertAncillaryServiceAction } from '@/lib/actions/ancillary';

const sessionState = vi.hoisted(() => ({ token: null as string | null, actionSurface: null as string | null }));

vi.mock('next/headers', () => ({
  headers: async () => new Headers(sessionState.actionSurface ? {
    'next-action': 'synthetic-permission-boundary-action',
    referer: `https://ops.example.invalid${sessionState.actionSurface}`
  } : {}),
  cookies: async () => ({
    get: (name: string) => name === 'lpos_session' && sessionState.token ? { name, value: sessionState.token } : undefined
  })
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn()
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.ancillary.${input.label}.${input.tag}@example.invalid`, `Synthetic ancillary ${input.label} ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, input.roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  return { userId, token };
}

function serveSession(token: string | null) {
  sessionState.token = token;
}

function useServerActionSurface(surface: string | null) {
  sessionState.actionSurface = surface;
}

async function createAncillaryFixture(tag: string) {
  const organizationId = await firstOrganization();
  const ownerId = await firstUser();
  const base = await migrationFixtureDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Ancillary Boundary Contractor ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const portalUser = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`synthetic.ancillary.portal.${tag}@example.invalid`, `Synthetic Ancillary Portal ${tag}`]
    );
    await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, portalUser.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'contractor','organization',$1)`, [organizationId, portalUser.rows[0]!.id]);
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractorId, portalUser.rows[0]!.id]);
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
    const service = await db.query<{ id: string }>(
      `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,classification_provenance,synthetic)
       values($1,$2,$3,'compliance_permit','Synthetic ancillary boundary service',$4,false,'not_required',true,$5,now(),3000,'per_transaction','commercial_revenue','management_asserted',true) returning id`,
      [organizationId, `boundary-service-${tag}`, `Boundary service ${tag}`, entity.rows[0]!.id, ownerId]
    );
    const version = await db.query<{ id: string }>(
      `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
       values($1,$2,1,date '2026-01-01','approved_for_modeling',3000,'per_transaction','fixed_selling_price','synthetic ancillary boundary terms',$3,$4,now()) returning id`,
      [organizationId, service.rows[0]!.id, hash64(`boundary-service-${tag}`), ownerId]
    );
    const characterizationDocument = await db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256)
       values($1,$2,'contractor',$2,$3,$4,'text/plain',20,$5) returning id`,
      [organizationId, contractorId, `test/${tag}/characterization.txt`, `characterization-${tag}.txt`, hash64(`characterization-${tag}`)]
    );
    return { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, ownerId, portalUserId: portalUser.rows[0]!.id, eligibilityEvidenceDocumentId: characterizationDocument.rows[0]!.id };
  });
  // 0320-genus harness completion: the consent fixture writes through the real contractor
  // request lane. Serve the portal user's raw cookie whose hash resolves the real
  // auth_sessions binding arranged by the helpers.ts primitive; the keyed-copy oracle is
  // unchanged because session arrangement creates no ancillary domain or audit rows.
  const contractorConsentToken = await arrangeRequestSessionToken(organizationId, base.portalUserId);
  serveSession(contractorConsentToken);
  const consent = await systemDb(async (db) => createAncillaryConsentFixture(db, {
    organizationId,
    contractorId: base.contractorId,
    serviceId: base.serviceId,
    priceVersionId: base.priceVersionId,
    submittedBy: base.ownerId,
    tag: `boundary-${tag}`
  }));
  serveSession(null);
  return { ...base, consent };
}

async function ancillarySnapshot(organizationId: string, contractorId: string, serviceId: string) {
  const result = await systemDb(async (db) => db.query<{
    evidence_count: string; election_count: string; active_election_count: string; charge_count: string; pending_charge_count: string; authorized_charge_count: string; reversed_charge_count: string; financial_event_count: string; ancillary_audit_events: string;
  }>(
    `select
       (select count(*)::text from evidence_references er where er.organization_id=$1 and er.contractor_id=$2) evidence_count,
       (select count(*)::text from contractor_service_elections cse where cse.organization_id=$1 and cse.contractor_id=$2 and cse.service_catalog_id=$3) election_count,
       (select count(*)::text from contractor_service_elections cse where cse.organization_id=$1 and cse.contractor_id=$2 and cse.service_catalog_id=$3 and cse.status='active') active_election_count,
       (select count(*)::text from ancillary_service_charge_events ce where ce.organization_id=$1 and ce.contractor_id=$2 and ce.service_catalog_id=$3) charge_count,
       (select count(*)::text from ancillary_service_charge_events ce where ce.organization_id=$1 and ce.contractor_id=$2 and ce.service_catalog_id=$3 and ce.status='pending_authorization') pending_charge_count,
       (select count(*)::text from ancillary_service_charge_events ce where ce.organization_id=$1 and ce.contractor_id=$2 and ce.service_catalog_id=$3 and ce.status='authorized') authorized_charge_count,
       (select count(*)::text from ancillary_service_charge_events ce where ce.organization_id=$1 and ce.contractor_id=$2 and ce.service_catalog_id=$3 and ce.status='reversed') reversed_charge_count,
       (select count(*)::text from ancillary_service_financial_events fe join ancillary_service_charge_events ce on ce.organization_id=fe.organization_id and ce.id=fe.charge_event_id where fe.organization_id=$1 and ce.contractor_id=$2 and ce.service_catalog_id=$3) financial_event_count,
       (select count(*)::text from audit_events ae where ae.organization_id=$1 and ae.contractor_id=$2 and ae.action in ('ancillary.service_election_recorded','ancillary.charge_created_pending_authorization','ancillary.charge_authorized_synthetic','ancillary.financial_event_recorded')) ancillary_audit_events`,
    [organizationId, contractorId, serviceId]
  ));
  return result.rows[0]!;
}

describe('ancillary election and charge financial permission boundaries', () => {
  it('rejects missing ancillary.manage before election/charge/financial mutation while authorized real-role paths succeed', async () => {
    const tag = suffix();
    const fixture = await createAncillaryFixture(tag);
    const actors = await migrationFixtureDb(async (db) => {
      const denied = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'denied', roleCode: 'executive_management' });
      const manager = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'manager', roleCode: 'accounting' });
      return { denied, manager };
    });

    const electionInput = {
      contractorId: fixture.contractorId,
      serviceCatalogId: fixture.serviceId,
      priceVersionId: fixture.priceVersionId,
      consentEvidenceReferenceId: fixture.consent.evidenceReferenceId,
      affirmativeElection: 'on',
      eligibilityStatus: 'not_applicable',
      eligibilityEvidenceDocumentId: fixture.eligibilityEvidenceDocumentId
    };

    serveSession(actors.denied.token);
    const beforeElectionDenied = await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId);
    useServerActionSurface('/ancillary-revenue');
    await expect(upsertAncillaryServiceAction(form({}))).rejects.toThrow('redirect:/ancillary-revenue?permission_error=permission-denied');
    await expect(recordContractorServiceElectionAction(form(electionInput))).rejects.toThrow('redirect:/ancillary-revenue?permission_error=permission-denied');
    expect(await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId)).toEqual(beforeElectionDenied);
    expect(beforeElectionDenied).toMatchObject({ evidence_count: '1', election_count: '0', charge_count: '0', financial_event_count: '0', ancillary_audit_events: '0' });

    serveSession(actors.manager.token);
    await expect(recordContractorServiceElectionAction(form(electionInput))).rejects.toThrow(/redirect:\/ancillary-revenue\?election=[0-9a-f-]{36}/);
    const elected = await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId);
    expect(elected).toMatchObject({ election_count: '1', active_election_count: '1', ancillary_audit_events: '1' });

    const election = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from contractor_service_elections where organization_id=$1 and contractor_id=$2 and service_catalog_id=$3 order by created_at desc limit 1`,
      [fixture.organizationId, fixture.contractorId, fixture.serviceId]
    ));
    const electionId = election.rows[0]!.id;
    const chargeInput = {
      electionId,
      invoiceNumber: `BOUNDARY-ANC-${tag}`,
      serviceDate: '2026-01-05',
      quantity: '1',
      contractorChargeCents: '3000',
      commercialRevenueCents: '2000',
      contractualBasis: 'Synthetic ancillary boundary charge authorization',
      sourceReference: `boundary-ancillary-charge-${tag}`
    };

    serveSession(actors.denied.token);
    const beforeChargeDenied = await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId);
    await expect(createAncillaryChargeEventAction(form(chargeInput))).rejects.toThrow('redirect:/ancillary-revenue?permission_error=permission-denied');
    expect(await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId)).toEqual(beforeChargeDenied);

    serveSession(actors.manager.token);
    await expect(createAncillaryChargeEventAction(form(chargeInput))).rejects.toThrow(/redirect:\/ancillary-revenue\?charge=[0-9a-f-]{36}/);
    const chargeCreated = await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId);
    expect(chargeCreated).toMatchObject({ charge_count: '1', pending_charge_count: '1', ancillary_audit_events: '2' });

    const charge = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from ancillary_service_charge_events where organization_id=$1 and contractor_id=$2 and service_catalog_id=$3 order by created_at desc limit 1`,
      [fixture.organizationId, fixture.contractorId, fixture.serviceId]
    ));
    const chargeEventId = charge.rows[0]!.id;
    await expect(authorizeAncillaryChargeAction(form({ chargeEventId }))).rejects.toThrow(/redirect:\/ancillary-revenue\?chargeAuthorized=[0-9a-f-]{36}/);
    const authorized = await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId);
    expect(authorized).toMatchObject({ pending_charge_count: '0', authorized_charge_count: '1', ancillary_audit_events: '3' });

    const reversalInput = { chargeEventId, eventType: 'reversal', amountCents: '3000', eventDate: '2026-01-10', notes: 'Synthetic ancillary boundary reversal' };
    serveSession(actors.denied.token);
    const beforeReversalDenied = await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId);
    await expect(recordAncillaryFinancialEventAction(form(reversalInput))).rejects.toThrow('redirect:/ancillary-revenue?permission_error=permission-denied');
    expect(await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId)).toEqual(beforeReversalDenied);
    expect(beforeReversalDenied).toMatchObject({ financial_event_count: '0', reversed_charge_count: '0' });

    serveSession(actors.manager.token);
    await expect(recordAncillaryFinancialEventAction(form(reversalInput))).rejects.toThrow(/redirect:\/ancillary-revenue\?financial=[0-9a-f-]{36}/);
    const reversed = await ancillarySnapshot(fixture.organizationId, fixture.contractorId, fixture.serviceId);
    expect(reversed).toMatchObject({ authorized_charge_count: '0', reversed_charge_count: '1', financial_event_count: '1', ancillary_audit_events: '4' });
    useServerActionSurface(null);
    serveSession(null);
  });
});
