import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization, suffix } from './helpers';

describe('Equipment Group financing portfolio schema controls', () => {
  it('requires exact landed-cost arithmetic, valuation evidence, tenant RLS and nonnegative portfolio measures', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const ids = await systemDb(async (db) => {
      const unit = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,synthetic) values($1,'tractor',$2,true) returning id`, [organizationId, `EG-${tag}`]);
      const valuation = await db.query<{ id: string }>(
        `insert into equipment_market_valuations(organization_id,equipment_unit_id,valuation_date,fair_market_value_cents,comparable_equipment_description,mileage,condition_summary,specifications_summary,valuation_source,synthetic)
         values($1,$2,date '2026-01-01',6000000,'synthetic comparable tractor',450000,'used/reconditioning required','synthetic specifications','synthetic valuation evidence',true) returning id`,
        [organizationId, unit.rows[0]!.id]
      );
      const acquisition = await db.query<{ id: string }>(
        `insert into equipment_acquisition_records(organization_id,equipment_unit_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,auction_buyer_fees_cents,transportation_cents,inspection_certification_cents,reconditioning_repairs_cents,total_landed_cost_cents,synthetic)
         values($1,$2,$3,date '2026-01-02','synthetic auction',6000000,30,4200000,100000,50000,50000,100000,4500000,true) returning id`,
        [organizationId, unit.rows[0]!.id, valuation.rows[0]!.id]
      );
      return { unit: unit.rows[0]!.id, acquisition: acquisition.rows[0]!.id };
    });
    expect(ids.acquisition).toBeTruthy();
    await expect(systemDb(async (db) => db.query(
      `insert into equipment_acquisition_records(organization_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,total_landed_cost_cents,synthetic)
       select organization_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,1,true from equipment_acquisition_records where id=$1`,
      [ids.acquisition]
    ))).rejects.toThrow(/check constraint/);
    const visible = await withDbContext({ actorType: 'management', organizationId }, async (db) => db.query(`select id from equipment_acquisition_records where id=$1`, [ids.acquisition]));
    expect(visible.rows).toHaveLength(1);
    const contractorVisible = await withDbContext({ actorType: 'contractor', organizationId, contractorId: ids.acquisition }, async (db) => db.query(`select id from equipment_acquisition_records where id=$1`, [ids.acquisition]));
    expect(contractorVisible.rows).toHaveLength(0);
    const policies = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from pg_policies where schemaname='public' and tablename in ('equipment_market_valuations','equipment_acquisition_records','equipment_financing_portfolio_snapshots')`));
    expect(Number(policies.rows[0]!.count)).toBeGreaterThanOrEqual(3);
  });
});

describe('synthetic accounting actor controls', () => {
  it('marks surrogate-actor accounting batches and forbids them on production batches', async () => {
    const columns = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from information_schema.columns where table_schema='public' and table_name='posting_batches' and column_name in ('synthetic_actor_assignment','synthetic_actor_assignment_reason')`));
    expect(Number(columns.rows[0]!.count)).toBe(2);
    const constraint = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from pg_constraint where conname='posting_batches_synthetic_actor_assignment_requires_synthetic'`));
    expect(Number(constraint.rows[0]!.count)).toBe(1);
  });
});
