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
      return { contractorA: contractorA.rows[0]!.id, contractorB: contractorB.rows[0]!.id, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id };
    });
    await withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractorA }, async (db) => {
      const visibleVersions = await db.query<{ id: string }>(`select price_version_id id from contractor_ancillary_price_options where organization_id=$1 and service_catalog_id=$2 order by version`, [organizationId, fixture.serviceId]);
      expect(visibleVersions.rows.map((row) => row.id)).toEqual([fixture.versionId]);
      const internalColumns = await db.query(`select actual_cost_cents from ancillary_service_price_versions where organization_id=$1 and service_catalog_id=$2 limit 1`, [organizationId, fixture.serviceId]);
      expect(internalColumns.rows).toHaveLength(0);
      await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,synthetic)
         values($1,$2,$3,$4,'elected_pending_activation',true,true)`,
        [organizationId, fixture.contractorA, fixture.serviceId, fixture.versionId]
      );
      await expect(db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,synthetic)
         values($1,$2,$3,$4,'elected_pending_activation',true,true)`,
        [organizationId, fixture.contractorB, fixture.serviceId, fixture.versionId]
      )).rejects.toThrow(/row-level security|violates row-level security/);
    });
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,version_hash,approved_by,approved_at)
       values($1,$2,3,current_date,'approved_for_modeling',13000,'weekly',$3,$4,now())`,
      [organizationId, fixture.serviceId, `${tag}overlap`.padEnd(64, '0').slice(0, 64), userId]
    ))).rejects.toThrow(/must not overlap/);
  });
});
