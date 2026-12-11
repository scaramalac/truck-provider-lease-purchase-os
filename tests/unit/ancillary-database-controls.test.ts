import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';

async function seedService(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
    const service = await db.query<{ id: string }>(`insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,inclusion_key,legal_approval_status,active,contractor_display_price_cents,contractor_display_billing_frequency,synthetic) values($1,$2,$3,'compliance_permit','synthetic test service',$4,$5,'pending',false,3000,'per_transaction',true) returning id`, [organizationId, `test-service-${tag}`, `Test Service ${tag}`, entity.rows[0]!.id, `inc-${tag}`]);
    const version = await db.query<{ id: string }>(`insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,contractor_price_cents,billing_frequency,terms_summary,version_hash,approved_by,approved_at) values($1,$2,1,current_date,'approved_for_modeling',1000,3000,'per_transaction','synthetic test',$3,$4,now()) returning id`, [organizationId, service.rows[0]!.id, hash64(tag), await firstUser()]);
    return { organizationId, entityId: entity.rows[0]!.id, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id };
  });
}

describe('ancillary database controls', () => {
  it('prevents duplicate active service elections and duplicate active inclusion keys', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    await systemDb(async (db) => {
      await db.query(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,synthetic) values($1,$2,$3,$4,$5,'elected_pending_activation',true,true)`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`]);
    });
    await expect(systemDb(async (db) => db.query(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,synthetic) values($1,$2,$3,$4,$5,'elected_pending_activation',true,true)`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`]))).rejects.toThrow(/duplicate key/);
    const other = await seedService(`${tag}x`);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set inclusion_key=$3 where id=$1 and organization_id=$2`, [other.serviceId, setup.organizationId, `inc-${tag}`]));
    await expect(systemDb(async (db) => db.query(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,synthetic) values($1,$2,$3,$4,$5,'elected_pending_activation',true,true)`, [setup.organizationId, contractorId, other.serviceId, other.versionId, `inc-${tag}`]))).rejects.toThrow(/duplicate key/);
  });

  it('requires legal evidence and management approval before service activation', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    await expect(systemDb(async (db) => db.query(`update ancillary_service_catalog set active=true where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId]))).rejects.toThrow(/ancillary_service_activation_requires_approval/);
  });

  it('enforces pass-through plus commercial decomposition does not exceed contractor charge', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const election = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,synthetic) values($1,$2,$3,$4,$5,'cancelled',true,true) returning id`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`])).rows[0]!.id);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,600,300,200,'pending_authorization','test basis',true)`,
      [setup.organizationId, election, contractorId, setup.serviceId, setup.entityId, `INV-${tag}`]
    ))).rejects.toThrow(/ancillary_charge_decomposition_within_contractor_charge/);
  });

  it('prevents direct authorization of charges for inactive or unapproved services', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const election = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,synthetic) values($1,$2,$3,$4,$5,'cancelled',true,true) returning id`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`])).rows[0]!.id);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,3000,500,0,2500,'authorized','test basis',true)`,
      [setup.organizationId, election, contractorId, setup.serviceId, setup.entityId, `INV-AUTH-${tag}`]
    ))).rejects.toThrow(/ancillary charge authorization requires an active approved service/);
  });

  it('prevents overlapping active rental assignments for the same inventory item', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const itemId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,owning_legal_entity_id,synthetic) values($1,'tarps',$2,'test tarp',$3,true) returning id`, [setup.organizationId, `TARP-${tag}`, setup.entityId])).rows[0]!.id);
    await systemDb(async (db) => db.query(`insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,rental_start,weekly_charge_cents,synthetic) values($1,$2,$3,current_date,5000,true)`, [setup.organizationId, itemId, contractorId]));
    await expect(systemDb(async (db) => db.query(`insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,rental_start,weekly_charge_cents,synthetic) values($1,$2,$3,current_date,5000,true)`, [setup.organizationId, itemId, contractorId]))).rejects.toThrow(/no_overlapping_rental_equipment_assignments/);
  });

  it('prevents duplicate tax filings using null-safe dedupe keys', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const year = 2100;
    const periodDate = new Date(Date.UTC(2100, 0, 1 + (parseInt(tag, 16) % 30000))).toISOString().slice(0, 10);
    const insert = `insert into tax_compliance_filings(organization_id,contractor_id,responsible_legal_entity_id,jurisdiction_code,program_type,period_year,period_quarter,period_start,period_end,filing_frequency,status,synthetic) values($1,$2,$3,'NM','new_mexico_weight_distance',${year},1,date '${periodDate}',date '${periodDate}','quarterly','not_started',true)`;
    await systemDb(async (db) => db.query(insert, [setup.organizationId, contractorId, setup.entityId]));
    await expect(systemDb(async (db) => db.query(insert, [setup.organizationId, contractorId, setup.entityId]))).rejects.toThrow(/duplicate key/);
  });

  it('denies contractors direct access to internal ancillary cost, margin and compensation tables', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const visibility = await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => ({
      versions: (await db.query<{ count: string }>(`select count(*)::text count from ancillary_service_price_versions`)).rows[0]!.count,
      charges: (await db.query<{ count: string }>(`select count(*)::text count from ancillary_service_charge_events`)).rows[0]!.count,
      insurance: (await db.query<{ count: string }>(`select count(*)::text count from ancillary_insurance_coverage_details`)).rows[0]!.count,
      maintenance: (await db.query<{ count: string }>(`select count(*)::text count from maintenance_service_orders`)).rows[0]!.count
    }));
    expect(visibility).toEqual({ versions: '0', charges: '0', insurance: '0', maintenance: '0' });
  });
});
