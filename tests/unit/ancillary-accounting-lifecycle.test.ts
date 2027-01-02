import { readFileSync } from 'node:fs';
import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { activateSessionHarnessToken, arrangeAndActivateActorSession, createIsolatedContractor, firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';

// 0320-genus harness completion: direct contractor consent is written through the real
// contractor request lane inside createAncillaryConsentFixture. Arrange the production
// session plane — real auth_sessions binding plus served raw cookie — before that lane writes.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

async function arrangeDirectConsentSession(organizationId: string, contractorId: string) {
  const contractorUser = await migrationFixtureDb(async (db) => db.query<{ user_id: string }>(
    `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
    [organizationId, contractorId]
  ));
  if (!contractorUser.rows[0]) throw new Error('direct-consent arrangement requires a bound active contractor portal user');
  await arrangeAndActivateActorSession(organizationId, contractorUser.rows[0]!.user_id);
}

describe('ancillary accounting lifecycle validation', () => {
  beforeEach(() => {
    activateSessionHarnessToken(null);
  });

  it('validates representative services through election, authorization, settlement, allocation, refund and reversal controls', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const ownerId = await firstUser();
    // Production contractor consent is performed by the contractor's own portal principal,
    // not the management owner. A per-test principal also keeps repeated non-transactional
    // verify-database runs session-bound to this contractor rather than accumulating multiple
    // contractor mappings on the fixed seed owner.
    const portalUserId = await migrationFixtureDb(async (db) => (await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`synthetic.ancillary.lifecycle.portal.${tag}@example.invalid`, `Synthetic ancillary lifecycle portal ${tag}`]
    )).rows[0]!.id);
    const contractorId = await systemDb(async (db) => createIsolatedContractor(db, organizationId, tag, 'ancillary lifecycle', portalUserId));
    await arrangeDirectConsentSession(organizationId, contractorId);
    const categories = ['compliance_permit', 'insurance', 'maintenance', 'equipment_rental', 'tax_registration'] as const;

    const results = await systemDb(async (db) => {
      const entities = await db.query<{ id: string; legal_name: string }>(`select id,legal_name from legal_entities where organization_id=$1`, [organizationId]);
      const truckProvider = entities.rows.find((row) => row.legal_name === 'Truck Provider LLC')!;
      const external = entities.rows.find((row) => row.legal_name !== 'Truck Provider LLC')!;
      const output = [];
      for (const [index, category] of categories.entries()) {
        const serviceKey = `lifecycle-${category}-${tag}`;
        const responsible = index % 2 === 0 ? truckProvider : external;
        const document = await db.query<{ id: string }>(
          `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256)
           values($1,$2,'contractor',$2,$3,$4,'text/plain',20,$5) returning id`,
          [organizationId, contractorId, `test/${tag}/${serviceKey}.txt`, `${serviceKey}.txt`, hash64(`${serviceKey}-doc`)]
        );
        const service = await db.query<{ id: string }>(
          `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,legal_evidence_document_id,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic)
           values($1,$2,$3,$4,'Synthetic lifecycle accounting validation service',$5,true,'approved',true,$6,$7,now(),5000,'per_transaction','commercial_revenue',true) returning id`,
          [organizationId, serviceKey, `Lifecycle ${category} ${tag}`, category, responsible.id, document.rows[0]!.id, ownerId]
        );
        const version = await db.query<{ id: string }>(
          `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,government_fee_cents,premium_reimbursement_cents,contractor_price_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
           values($1,$2,1,current_date,'approved_for_modeling',1000,500,250,5000,'per_transaction','fixed_selling_price','synthetic lifecycle price terms',$3,$4,now()) returning id`,
          [organizationId, service.rows[0]!.id, hash64(`${serviceKey}-v1`), ownerId]
        );
        const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: serviceKey });
        const election = await db.query<{ id: string }>(
          `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,authorization_document_id,eligibility_status,eligibility_evidence_document_id,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
           values($1,$2,$3,$4,'active',true,$5,'verified',$5,now(),$6,$7,$8::jsonb,$9,$10,true) returning id`,
          [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, document.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
        );
        const charge = await db.query<{ id: string }>(
          `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,commission_revenue_cents,direct_cost_cents,incremental_administration_cost_cents,status,contractual_basis,supporting_document_id,source_reference,synthetic)
           values($1,$2,$3,$4,$5,$6,current_date,5000,500,250,3750,500,1000,100,'pending_authorization','Synthetic affirmative election and service authorization',$7,$8,true) returning id`,
          [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, responsible.id, `INV-${serviceKey}`, document.rows[0]!.id, `src-${serviceKey}`]
        );
        await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [organizationId, charge.rows[0]!.id]);
        // Non-overlapping active periods per contractor are database-enforced canon.
        // This fixture uses a per-test contractor, so even adjacent/repeated windows can
        // never collide with another test file or prior-run leftover for a different contractor.
        const weekOffsetDays = ((parseInt(tag, 16) % 200) + index) * 7;
        const windowStart = new Date(Date.UTC(2020, 0, 6) + weekOffsetDays * 86_400_000).toISOString().slice(0, 10);
        const windowEnd = new Date(Date.UTC(2020, 0, 6) + (weekOffsetDays + 6) * 86_400_000).toISOString().slice(0, 10);
        const statement = await db.query<{ id: string }>(
          `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,synthetic)
           values($1,$2,$4::date,$5::date,'draft',100000,77000,5000,72000,'synthetic_ancillary_validation',$3,true) returning id`,
          [organizationId, contractorId, `settlement-${serviceKey}`, windowStart, windowEnd]
        );
        const line = await db.query<{ id: string }>(
          `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,source_reference,supporting_document_id,authorization_document_id,contractual_basis,ancillary_service_charge_event_id,waterfall_tier)
           values($1,$2,'ancillary_service_charge',$3,-5000,$4,$5,$5,'Synthetic service election authorization',$6,'ancillary_optional_services') returning id`,
          [organizationId, statement.rows[0]!.id, `Lifecycle ${category}`, `line-${serviceKey}`, document.rows[0]!.id, charge.rows[0]!.id]
        );
        await db.query(`update ancillary_service_charge_events set status='settled',settlement_line_id=$3 where organization_id=$1 and id=$2`, [organizationId, charge.rows[0]!.id, line.rows[0]!.id]);
        for (const [eventType, amount] of [['provider_expense', 1000], ['commission_receivable', 500], ['refund', 750], ['reversal', 5000]] as const) {
          await db.query(
            `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
             values($1,$2,$3,$4,$5,current_date,'recorded','Synthetic lifecycle accounting validation',true)`,
            [organizationId, charge.rows[0]!.id, eventType, amount, responsible.id]
          );
        }
        await db.query(`update ancillary_service_charge_events set status='refunded',refund_cents=750 where organization_id=$1 and id=$2`, [organizationId, charge.rows[0]!.id]);
        await db.query(`update ancillary_service_charge_events set status='reversed' where organization_id=$1 and id=$2`, [organizationId, charge.rows[0]!.id]);
        await db.query(`update contractor_service_elections set status='cancelled',cancelled_at=now(),cancellation_refund_cents=750 where organization_id=$1 and id=$2`, [organizationId, election.rows[0]!.id]);
        output.push({ serviceKey, chargeId: charge.rows[0]!.id, entityId: responsible.id });
      }
      return output;
    });

    expect(results).toHaveLength(5);
    await systemDb(async (db) => {
      for (const row of results) {
        const validation = await db.query<{ status: string; refund: string; net: string; events: string; entity: string; settlement_link: string | null; document_links: string }>(
          `select ce.status,ce.refund_cents::text refund,ce.net_contribution_cents::text net,
                  (select count(*)::text from ancillary_service_financial_events fe where fe.charge_event_id=ce.id and fe.organization_id=ce.organization_id) events,
                  ce.responsible_legal_entity_id::text entity,ce.settlement_line_id::text settlement_link,
                  (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=ce.organization_id and link.charge_event_id=ce.id and link.link_type='supporting_document') document_links
             from ancillary_service_charge_events ce where ce.organization_id=$1 and ce.id=$2`,
          [organizationId, row.chargeId]
        );
        expect(validation.rows[0]).toMatchObject({ status: 'reversed', refund: '750', net: '3150', events: '4', entity: row.entityId });
        expect(validation.rows[0]!.settlement_link).toBeTruthy();
        expect(validation.rows[0]!.document_links).toBe('1');
      }
      const contractor = await db.query<{ status: string }>(`select status from contractors where organization_id=$1 and id=$2`, [organizationId, contractorId]);
      expect(contractor.rows[0]!.status).not.toBe('terminated');
      const actionSource = readFileSync('lib/actions/ancillary.ts', 'utf8');
      expect(actionSource).toContain("eventType === 'reversal'");
      expect(actionSource).toContain('Election cancellation refund');
    });
  });

  it('enforces verified eligibility before direct database charge authorization', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const ownerId = await firstUser();
    await arrangeDirectConsentSession(organizationId, contractorId);
    const ids = await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const service = await db.query<{ id: string }>(`insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,revenue_classification,synthetic) values($1,$2,$3,'other','synthetic eligibility gate',$4,false,'not_required',true,$5,now(),'commercial_revenue',true) returning id`, [organizationId, `eligibility-${tag}`, `Eligibility ${tag}`, entity.rows[0]!.id, ownerId]);
      const version = await db.query<{ id: string }>(`insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,billing_frequency,version_hash,approved_by,approved_at) values($1,$2,1,current_date,'approved_for_modeling','per_transaction',$3,$4,now()) returning id`, [organizationId, service.rows[0]!.id, hash64(`eligibility-${tag}`), ownerId]);
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `eligibility-${tag}` });
      const election = await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,'active',true,$5,$6,$7::jsonb,$8,$9,true) returning id`, [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]);
      const charge = await db.query<{ id: string }>(`insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,synthetic) values($1,$2,$3,$4,$5,$6,current_date,1000,1000,'pending_authorization','synthetic basis',true) returning id`, [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `ELIG-${tag}`]);
      const document = await db.query<{ id: string }>(`insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256) values($1,$2,'contractor',$2,$3,$4,'text/plain',20,$5) returning id`, [organizationId, contractorId, `test/${tag}/legal.txt`, `legal-${tag}.txt`, hash64(`legal-${tag}`)]);
      const commissionCharge = await db.query<{ id: string }>(`insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,commission_revenue_cents,status,contractual_basis,synthetic) values($1,$2,$3,$4,$5,$6,current_date,1000,500,500,'pending_authorization','synthetic regulated compensation basis',true) returning id`, [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `COMM-${tag}`]);
      return { election: election.rows[0]!.id, charge: charge.rows[0]!.id, commissionCharge: commissionCharge.rows[0]!.id, service: service.rows[0]!.id, document: document.rows[0]!.id };
    });
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [organizationId, ids.charge]))).rejects.toThrow(/verified contractor eligibility/);
    await systemDb(async (db) => db.query(`update contractor_service_elections set eligibility_status='verified',eligibility_verified_at=now() where organization_id=$1 and id=$2`, [organizationId, ids.election]));
    await systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [organizationId, ids.charge]));
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [organizationId, ids.commissionCharge]))).rejects.toThrow(/regulated compensation requires approved legal evidence/);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set legal_approval_status='approved',legal_evidence_document_id=$3 where organization_id=$1 and id=$2`, [organizationId, ids.service, ids.document]));
    await systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [organizationId, ids.commissionCharge]));
  });
});

