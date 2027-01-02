import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { arrangeAndActivateActorSession, firstContractor, firstOrganization, firstUser, suffix } from './helpers';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';

// 0320 arrangement completion: the shared consent fixture executes the genuine
// contractor lane, whose evidence attribution now resolves the server-side session
// through the real cookie-token hash derivation.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

describe('contractor portal mutation and exposure boundary', () => {
  it('requires self-election mutation authority, RLS context, and active approved price/service selection', () => {
    const action = readFileSync('lib/actions/ancillary.ts', 'utf8');
    expect(action).toContain("requireContractorContext('ancillary.elect_self')");
    expect(action).toContain("actorType: 'contractor'");
    expect(action).toContain("s.active=true and (s.required_legal_approval=false or s.legal_approval_status='approved')");
    expect(action).toContain('contractor_ancillary_price_options');
    expect(action).toContain('effective_from<=current_date');
    expect(action).toContain('consent_evidence_reference_id');
    expect(action).toContain('terms_disclosure_hash');
    expect(action).toContain('terms_disclosure_payload');
    expect(action).toContain('terms_disclosure_canonical');
    expect(action).toContain('election_request_key');
    expect(action).toContain("evidenceType: 'contractor_consent'");
    expect(action).toContain('terms-changed-reconfirm');
    expect(action).toContain('recordAncillaryConsentEvidenceAction');
    expect(action).toContain('subjectContentHash: service.termsHash');
    expect(action).toContain('consent-document-contractor-lineage-required');
    expect(action).toContain("sourceSystem: 'management_intake'");
  });

  it('fails closed for multi-contractor identity selection and minimizes unused portal queries', () => {
    const guard = readFileSync('lib/auth/guard.ts', 'utf8');
    const portal = readFileSync('app/portal/page.tsx', 'utf8');
    expect(guard).toContain('context.contractorIds.length !== 1');
    expect(portal).toContain('No contractor record is implicitly selected');
    expect(portal).not.toContain('select ppe.* from purchase_payment_events');
    expect(portal).not.toContain('select t.*,a.account_type from escrow_transactions');
    expect(portal).not.toContain('actual_monthly_premium_cents');
    expect(portal).toContain('contractor_ancillary_charge_disclosures');
    expect(portal).toContain('contractor_rental_equipment_disclosures');
    expect(portal).toContain('contractor_maintenance_service_disclosures');
    expect(portal).toContain('ancillaryTermsDisclosureHash');
    expect(portal).toContain('I affirmatively elect these exact disclosed terms');
    expect(portal).toContain('electionRequestKey');
    expect(portal).toContain('termsDisclosureHash');
    const management = readFileSync('app/(authenticated)/ancillary-revenue/page.tsx', 'utf8');
    expect(management).toContain('recordAncillaryConsentEvidenceAction');
    expect(management).toContain('Register consent evidence');
  });


  it('uses a race-safe exclusion constraint and explicit publication projection controls', () => {
    const migration = readFileSync('db/migrations/0131_contractor_projection_publication_reconciliation.sql', 'utf8');
    expect(migration).toContain('exclude using gist');
    expect(migration).toContain("where (status='approved_for_modeling')");
    expect(migration).toContain('contractor_publication_state');
    expect(migration).toContain('contractor_ancillary_projection_reconciliation');
    expect(migration).toContain('effective_from <= current_date');
  });

  it('locks contractor projection policies to read-only contractor access with internal-only writes', () => {
    const migration = readFileSync('db/migrations/0134_contractor_projection_write_lockdown.sql', 'utf8');
    for (const table of ['contractor_ancillary_price_options','contractor_ancillary_charge_disclosures','contractor_rental_equipment_disclosures','contractor_maintenance_service_disclosures']) {
      expect(migration).toContain(`create policy contractor_projection_read on ${table}
  for select`);
      expect(migration).toContain(`create policy contractor_projection_internal_insert on ${table}
  for insert`);
      expect(migration).toContain(`create policy contractor_projection_internal_update on ${table}
  for update`);
      expect(migration).toContain(`create policy contractor_projection_internal_delete on ${table}
  for delete`);
    }
    expect(migration).toContain('revoke insert, update, delete');
    expect(migration).not.toContain("create policy tenant_contractor_isolation");
  });

  it('proves contractor service election inserts are scoped to the authenticated contractor identity', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const contractorAId = await firstContractor(organizationId);
    const tag = suffix();
    const contractorBinding = await migrationFixtureDb(async (db) => db.query<{ user_id: string }>(
      `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
      [organizationId, contractorAId]
    ));
    if (!contractorBinding.rows[0]) throw new Error('seeded active contractor portal user is required');
    await arrangeAndActivateActorSession(organizationId, contractorBinding.rows[0].user_id);
    const fixture = await systemDb(async (db) => {
      const contractorB = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Election Contractor B ${tag}`]);
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 order by created_at limit 1`, [organizationId]);
      const service = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,revenue_classification,synthetic)
         values($1,$2,$3,'equipment_rental','synthetic contractor boundary test',$4,false,'not_required',true,$5,now(),'commercial_revenue',true) returning id`,
        [organizationId, `boundary-${tag}`, `Boundary Service ${tag}`, entity.rows[0]!.id, userId]
      );
      const version = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
         values($1,$2,1,current_date,'approved_for_modeling',10000,'weekly',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, `${tag}`.padEnd(64, '0').slice(0, 64), userId]
      );
      const draftVersion = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
         values($1,$2,2,current_date,'draft',12000,'weekly',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, `${tag}draft`.padEnd(64, '0').slice(0, 64), userId]
      );
      await db.query(`update ancillary_service_price_versions set effective_to=current_date+30 where organization_id=$1 and id=$2`, [organizationId, version.rows[0]!.id]);
      const futureVersion = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
         values($1,$2,3,current_date+30,'approved_for_modeling',13000,'weekly',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, `${tag}future`.padEnd(64, '0').slice(0, 64), userId]
      );
      const rentalItem = await db.query<{ id: string }>(
        `insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,owning_legal_entity_id,synthetic)
         values($1,'tarps',$2,'Boundary rental item',$3,true) returning id`,
        [organizationId, `RENT-${tag}`, entity.rows[0]!.id]
      );
      const rentalAssignment = await db.query<{ id: string }>(
        `insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,status,rental_start,weekly_charge_cents,synthetic)
         values($1,$2,$3,'active',current_date,1000,true) returning id`,
        [organizationId, rentalItem.rows[0]!.id, contractorAId]
      );
      const maintenanceOrder = await db.query<{ id: string }>(
        `insert into maintenance_service_orders(organization_id,contractor_id,service_category,service_provider_entity_id,description,invoice_number,status,selling_price_cents,synthetic)
         values($1,$2,'preventive_maintenance',$3,'Boundary maintenance',$4,'completed',5000,true) returning id`,
        [organizationId, contractorAId, entity.rows[0]!.id, `MO-${tag}`]
      );
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId: contractorAId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: userId, tag: `boundary-${tag}` });
      return { contractorA: contractorAId, contractorB: contractorB.rows[0]!.id, entityId: entity.rows[0]!.id, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id, draftVersionId: draftVersion.rows[0]!.id, futureVersionId: futureVersion.rows[0]!.id, rentalAssignmentId: rentalAssignment.rows[0]!.id, maintenanceOrderId: maintenanceOrder.rows[0]!.id, consentEvidenceReferenceId: consent.evidenceReferenceId, consentRequestKey: consent.requestKey, termsHash: consent.termsHash, termsPayload: consent.termsPayload, termsCanonical: consent.termsCanonical };
    });
    // REAL-004 (migration 0309) deliberately revoked every direct contractor privilege on the
    // ancillary source family — contractor pricing reach is projection-mediated through
    // contractor_ancillary_price_options. The hardened contract is a fail-closed permission
    // denial, strictly stronger than the pre-narrowing zero-row RLS invisibility. The denial
    // aborts its transaction, so it is probed in its own actor-context invocation.
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) =>
      db.query(`select actual_cost_cents from ancillary_service_price_versions where organization_id=$1 and service_catalog_id=$2 limit 1`, [organizationId, fixture.serviceId])
    )).rejects.toThrow(/permission denied/);
    await withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) => {
      const visibleVersions = await db.query<{ id: string }>(`select price_version_id id from contractor_ancillary_price_options where organization_id=$1 and service_catalog_id=$2 order by version`, [organizationId, fixture.serviceId]);
      expect(visibleVersions.rows.map((row) => row.id)).toEqual([fixture.versionId]);
      expect(visibleVersions.rows.map((row) => row.id)).not.toContain(fixture.futureVersionId);
      await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,'elected_pending_activation',true,$5,$6,$7::jsonb,$8,$9,true)`,
        [organizationId, fixture.contractorA, fixture.serviceId, fixture.versionId, fixture.consentEvidenceReferenceId, fixture.termsHash, JSON.stringify(fixture.termsPayload), fixture.termsCanonical, fixture.consentRequestKey]
      );
    });
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,synthetic)
       values($1,$2,$3,$4,'elected_pending_activation',true,true)`,
      [organizationId, fixture.contractorB, fixture.serviceId, fixture.versionId]
    ))).rejects.toThrow(/row-level security|violates row-level security|consent evidence/);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
       values($1,$2,4,current_date,'approved_for_modeling',14000,'weekly',$3,$4,now())`,
      [organizationId, fixture.serviceId, `${tag}overlap`.padEnd(64, '0').slice(0, 64), userId]
    ))).rejects.toThrow(/must not overlap|no_overlapping_approved_price_version_ranges/);

    const election = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from contractor_service_elections where organization_id=$1 and contractor_id=$2 and service_catalog_id=$3 limit 1`,
      [organizationId, fixture.contractorA, fixture.serviceId]
    ));
    await systemDb(async (db) => {
      await db.query(`update contractor_service_elections set status='active',eligibility_status='verified',eligibility_verified_at=now() where organization_id=$1 and id=$2`, [organizationId, election.rows[0]!.id]);
      for (const suffixName of ['pending', 'reversed'] as const) {
        const charge = await db.query<{ id: string }>(
          `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
           values($1,$2,$3,$4,$5,$6,current_date,10000,'pending_authorization','synthetic contractor portal boundary basis',true) returning id`,
          [organizationId, election.rows[0]!.id, fixture.contractorA, fixture.serviceId, fixture.entityId, `INV-${tag}-${suffixName}`]
        );
        if (suffixName === 'reversed') {
          await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [organizationId, charge.rows[0]!.id]);
          await db.query(`insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic) values($1,$2,'reversal',10000,$3,current_date,'recorded','synthetic publication reversal evidence',true)`, [organizationId, charge.rows[0]!.id, fixture.entityId]);
          await db.query(`update ancillary_service_charge_events set status='reversed' where organization_id=$1 and id=$2`, [organizationId, charge.rows[0]!.id]);
        }
      }
    });
    const publicationVisibility = await withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) =>
      db.query<{ status: string; contractor_publication_state: string }>(
        `select status,contractor_publication_state from contractor_ancillary_charge_disclosures where organization_id=$1 and invoice_number like $2 order by status`,
        [organizationId, `INV-${tag}-%`]
      )
    );
    expect(publicationVisibility.rows).toEqual([{ status: 'reversed', contractor_publication_state: 'published' }]);

    const writeCharge = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,10000,'pending_authorization','synthetic contractor write boundary basis',true) returning id`,
      [organizationId, election.rows[0]!.id, fixture.contractorA, fixture.serviceId, fixture.entityId, `INV-${tag}-write`]
    ));
    const contractorWrite = <T>(fn: (db: Parameters<Parameters<typeof withDbContext>[1]>[0]) => Promise<T>) => withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, fn);
    const expectRlsDenied = async (promise: Promise<unknown>) => {
      try {
        const result = await promise as { rowCount?: number };
        expect(result.rowCount ?? 0).toBe(0);
      } catch (error) {
        expect(String(error instanceof Error ? error.message : error)).toMatch(/row-level security|permission denied/);
      }
    };

    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `insert into contractor_ancillary_price_options(organization_id,service_catalog_id,price_version_id,version,contractor_price_cents,billing_frequency,effective_from)
       values($1,$2,$3,99,1,'weekly',current_date)`,
      [organizationId, fixture.serviceId, fixture.draftVersionId]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `update contractor_ancillary_price_options set contractor_price_cents=1 where organization_id=$1 and price_version_id=$2`,
      [organizationId, fixture.versionId]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `delete from contractor_ancillary_price_options where organization_id=$1 and price_version_id=$2`,
      [organizationId, fixture.versionId]
    )));

    await migrationFixtureDb(async (db) => db.query(`delete from contractor_ancillary_charge_disclosures where organization_id=$1 and charge_event_id=$2`, [organizationId, writeCharge.rows[0]!.id]));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `insert into contractor_ancillary_charge_disclosures(organization_id,charge_event_id,contractor_id,service_catalog_id,invoice_number,service_date,status,contractor_charge_cents,contractor_publication_state)
       values($1,$2,$3,$4,$5,current_date,'reversed',10000,'published')`,
      [organizationId, writeCharge.rows[0]!.id, fixture.contractorA, fixture.serviceId, `INV-${tag}-write`]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `update contractor_ancillary_charge_disclosures set contractor_charge_cents=1 where organization_id=$1 and invoice_number=$2`,
      [organizationId, `INV-${tag}-reversed`]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `delete from contractor_ancillary_charge_disclosures where organization_id=$1 and invoice_number=$2`,
      [organizationId, `INV-${tag}-reversed`]
    )));
    await systemDb(async (db) => db.query(`update ancillary_service_charge_events set updated_at=now() where organization_id=$1 and id=$2`, [organizationId, writeCharge.rows[0]!.id]));

    await migrationFixtureDb(async (db) => db.query(`delete from contractor_rental_equipment_disclosures where organization_id=$1 and rental_assignment_id=$2`, [organizationId, fixture.rentalAssignmentId]));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `insert into contractor_rental_equipment_disclosures(organization_id,rental_assignment_id,contractor_id,inventory_tag,description,status,rental_start)
       values($1,$2,$3,'x','x','active',current_date)`,
      [organizationId, fixture.rentalAssignmentId, fixture.contractorA]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `update contractor_rental_equipment_disclosures set weekly_charge_cents=1 where organization_id=$1 and rental_assignment_id=$2`,
      [organizationId, fixture.rentalAssignmentId]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `delete from contractor_rental_equipment_disclosures where organization_id=$1 and rental_assignment_id=$2`,
      [organizationId, fixture.rentalAssignmentId]
    )));
    await systemDb(async (db) => db.query(`update rental_equipment_assignments set updated_at=now() where organization_id=$1 and id=$2`, [organizationId, fixture.rentalAssignmentId]));

    await migrationFixtureDb(async (db) => db.query(`delete from contractor_maintenance_service_disclosures where organization_id=$1 and maintenance_order_id=$2`, [organizationId, fixture.maintenanceOrderId]));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `insert into contractor_maintenance_service_disclosures(organization_id,maintenance_order_id,contractor_id,invoice_number,service_category,description,status,created_at)
       values($1,$2,$3,'x','other','x','completed',now())`,
      [organizationId, fixture.maintenanceOrderId, fixture.contractorA]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `update contractor_maintenance_service_disclosures set selling_price_cents=1 where organization_id=$1 and maintenance_order_id=$2`,
      [organizationId, fixture.maintenanceOrderId]
    )));
    await expectRlsDenied(contractorWrite(async (db) => db.query(
      `delete from contractor_maintenance_service_disclosures where organization_id=$1 and maintenance_order_id=$2`,
      [organizationId, fixture.maintenanceOrderId]
    )));
    await systemDb(async (db) => db.query(`update maintenance_service_orders set updated_at=now() where organization_id=$1 and id=$2`, [organizationId, fixture.maintenanceOrderId]));

    const reconciliation = await systemDb(async (db) => db.query<{ projection_name: string; mismatch_count: string }>(`select * from contractor_ancillary_projection_reconciliation()`));
    expect(Object.fromEntries(reconciliation.rows.map((row) => [row.projection_name, Number(row.mismatch_count)]))).toEqual({
      contractor_ancillary_price_options: 0,
      contractor_ancillary_charge_disclosures: 0,
      contractor_rental_equipment_disclosures: 0,
      contractor_maintenance_service_disclosures: 0
    });
  });
});
