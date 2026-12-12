import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization, firstUser, suffix } from './helpers';

describe('contractor portal mutation and exposure boundary', () => {
  it('requires self-election mutation authority, RLS context, and active approved price/service selection', () => {
    const action = readFileSync('lib/actions/ancillary.ts', 'utf8');
    expect(action).toContain("requireContractorContext('ancillary.elect_self')");
    expect(action).toContain("actorType: 'contractor'");
    expect(action).toContain("active=true and (required_legal_approval=false or legal_approval_status='approved')");
    expect(action).toContain('contractor_ancillary_price_options');
    expect(action).toContain('effective_from<=current_date');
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
  });


  it('uses a race-safe exclusion constraint and explicit publication projection controls', () => {
    const migration = readFileSync('db/migrations/0131_contractor_projection_publication_reconciliation.sql', 'utf8');
    expect(migration).toContain('exclude using gist');
    expect(migration).toContain("where (status='approved_for_modeling')");
    expect(migration).toContain('contractor_publication_state');
    expect(migration).toContain('contractor_ancillary_projection_reconciliation');
    expect(migration).toContain('effective_from <= current_date');
  });

  it('proves contractor service election inserts are scoped to the authenticated contractor identity', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorA = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Election Contractor A ${tag}`]);
      const contractorB = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Election Contractor B ${tag}`]);
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 order by created_at limit 1`, [organizationId]);
      const service = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,synthetic)
         values($1,$2,$3,'equipment_rental','synthetic contractor boundary test',$4,false,'not_required',true,$5,now(),true) returning id`,
        [organizationId, `boundary-${tag}`, `Boundary Service ${tag}`, entity.rows[0]!.id, userId]
      );
      const version = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
         values($1,$2,1,current_date,'approved_for_modeling',10000,'weekly',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, `${tag}`.padEnd(64, '0').slice(0, 64), userId]
      );
      await db.query(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
         values($1,$2,2,current_date,'draft',12000,'weekly',$3,$4,now())`,
        [organizationId, service.rows[0]!.id, `${tag}draft`.padEnd(64, '0').slice(0, 64), userId]
      );
      await db.query(`update ancillary_service_price_versions set effective_to=current_date+30 where organization_id=$1 and id=$2`, [organizationId, version.rows[0]!.id]);
      const futureVersion = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
         values($1,$2,3,current_date+30,'approved_for_modeling',13000,'weekly',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, `${tag}future`.padEnd(64, '0').slice(0, 64), userId]
      );
      return { contractorA: contractorA.rows[0]!.id, contractorB: contractorB.rows[0]!.id, entityId: entity.rows[0]!.id, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id, futureVersionId: futureVersion.rows[0]!.id };
    });
    await withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) => {
      const visibleVersions = await db.query<{ id: string }>(`select price_version_id id from contractor_ancillary_price_options where organization_id=$1 and service_catalog_id=$2 order by version`, [organizationId, fixture.serviceId]);
      expect(visibleVersions.rows.map((row) => row.id)).toEqual([fixture.versionId]);
      expect(visibleVersions.rows.map((row) => row.id)).not.toContain(fixture.futureVersionId);
      const internalColumns = await db.query(`select actual_cost_cents from ancillary_service_price_versions where organization_id=$1 and service_catalog_id=$2 limit 1`, [organizationId, fixture.serviceId]);
      expect(internalColumns.rows).toHaveLength(0);
      await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,synthetic)
         values($1,$2,$3,$4,'elected_pending_activation',true,true)`,
        [organizationId, fixture.contractorA, fixture.serviceId, fixture.versionId]
      );
    });
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,synthetic)
       values($1,$2,$3,$4,'elected_pending_activation',true,true)`,
      [organizationId, fixture.contractorB, fixture.serviceId, fixture.versionId]
    ))).rejects.toThrow(/row-level security|violates row-level security/);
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
      for (const [suffixName, status] of [['pending', 'pending_authorization'], ['reversed', 'reversed']] as const) {
        await db.query(
          `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,synthetic)
           values($1,$2,$3,$4,$5,$6,current_date,10000,$7,true)`,
          [organizationId, election.rows[0]!.id, fixture.contractorA, fixture.serviceId, fixture.entityId, `INV-${tag}-${suffixName}`, status]
        );
      }
    });
    const publicationVisibility = await withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) =>
      db.query<{ status: string; contractor_publication_state: string }>(
        `select status,contractor_publication_state from contractor_ancillary_charge_disclosures where organization_id=$1 and invoice_number like $2 order by status`,
        [organizationId, `INV-${tag}-%`]
      )
    );
    expect(publicationVisibility.rows).toEqual([{ status: 'reversed', contractor_publication_state: 'published' }]);
    const reconciliation = await systemDb(async (db) => db.query<{ projection_name: string; mismatch_count: string }>(`select * from contractor_ancillary_projection_reconciliation()`));
    expect(Object.fromEntries(reconciliation.rows.map((row) => [row.projection_name, Number(row.mismatch_count)]))).toEqual({
      contractor_ancillary_price_options: 0,
      contractor_ancillary_charge_disclosures: 0,
      contractor_rental_equipment_disclosures: 0,
      contractor_maintenance_service_disclosures: 0
    });
  });
});
