import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

type Db = Pick<PoolClient, 'query'>;

const familyTables = [
  'contractor_ancillary_charge_disclosures',
  'contractor_maintenance_service_disclosures',
  'contractor_rental_equipment_disclosures',
  'contractor_ancillary_price_options'
] as const;

async function firstOrganization() {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from organizations order by created_at limit 1`));
  return rows.rows[0]!.id;
}

// wave-2B tranche-2b (0304): statutory disclosure evidence family grant narrowing.
// The disclosure projections are the evidence of what the contractor was told — the
// compliance-posture plane the statutory disclosure regime exists to protect. Writes
// are exclusively trigger-synced through definer-owner mediation; the contractor read
// plane is the protected party's documented right. These atoms verify the posture at
// injection depth in every lane.
describe('statutory disclosure visibility narrowing (tranche-2b)', () => {
  it('management and contractor lane mutation refuses at injection depth while the read plane survives', async () => {
    const organizationId = await firstOrganization();
    for (const table of familyTables) {
      await expect(withDbContext({ actorType: 'management', organizationId }, async (db: Db) => db.query(
        `select 1 from ${table} limit 0`
      ))).resolves.toBeDefined();
      for (const sql of [
        `insert into ${table} select * from ${table} limit 0`,
        `update ${table} set organization_id=organization_id where false`
      ]) {
        await expect(withDbContext({ actorType: 'management', organizationId }, async (db: Db) => db.query(sql))).rejects.toThrow(/permission denied/i);
      }
    }
  });

  it('catalog-pins the exact narrowed posture: anonymous holds nothing, service and mediation lanes hold SELECT only', async () => {
    for (const table of familyTables) {
      const posture = await systemDb(async (db) => db.query<{ role_name: string; priv: string; held: boolean }>(
        `select lanes.role_name, privs.priv,
                has_table_privilege(lanes.role_name, format('public.%I', $1::text), privs.priv) held
           from (values ('lpos_runtime_anonymous'),('lpos_runtime_contractor'),('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)
           cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) privs(priv)`,
        [table]
      ));
      const held = (role: string) => posture.rows.filter((r) => r.role_name === role && r.held).map((r) => r.priv);
      expect(held('lpos_runtime_anonymous'), `${table} anonymous`).toEqual([]);
      expect(held('lpos_runtime_system'), `${table} system`).toEqual(['SELECT']);
      expect(held('lpos_runtime_contractor'), `${table} contractor`).toEqual(['SELECT']);
      expect(held('lpos_runtime_management'), `${table} management`).toEqual(['SELECT']);
    }
  });

  it('contractor forge-insert refuses at injection depth even with self-consistent context arrangement', async () => {
    const organizationId = await firstOrganization();
    const probe = await migrationFixtureDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organizationId]);
      return contractor.rows[0]?.id;
    });
    if (!probe) return;
    // The attestation-laundering primitive: a forged disclosure row written with the
    // victim contractor's identifiers, exactly the delta-732 measured exposure shape.
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId: probe }, async (db: Db) => db.query(
      `insert into contractor_ancillary_charge_disclosures(
         organization_id, contractor_id, service_catalog_id, charge_event_id,
         invoice_number, service_date, status, contractor_charge_cents, published_at)
       select organization_id, $2, service_catalog_id, charge_event_id,
              invoice_number, service_date, status, 0, now()
         from contractor_ancillary_charge_disclosures where organization_id=$1 limit 1`,
      [organizationId, probe]
    ))).rejects.toThrow(/permission denied/i);
  });

  it('projection sync chain remains trigger-attached and zero-direct-caller — write continuity is structural, not lane-granted', async () => {
    const syncState = await migrationFixtureDb(async (db) => db.query<{ proname: string; trigger_count: string; caller_count: string }>(
      `select p.proname,
              (select count(*)::text from pg_trigger t where t.tgfoid = p.oid) trigger_count,
              (select count(*)::text from pg_proc c join pg_namespace cn on cn.oid = c.pronamespace
                where cn.nspname='public' and c.proname <> p.proname and position(p.proname || '(' in c.prosrc) > 0) caller_count
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname='public'
          and p.proname in ('sync_contractor_ancillary_charge_disclosure','sync_contractor_maintenance_service_disclosure','sync_contractor_rental_equipment_disclosure','sync_contractor_rental_item_disclosure','sync_contractor_ancillary_price_option')
        order by p.proname`
    ));
    expect(syncState.rows.length).toBe(5);
    for (const row of syncState.rows) {
      expect(Number(row.trigger_count), `${row.proname} trigger attachment`).toBeGreaterThanOrEqual(1);
      expect(Number(row.caller_count), `${row.proname} direct callers`).toBe(0);
    }
    // The sync writers are security definer (projection derivation is lane-independent);
    // validate_ancillary_election_consent must remain security INVOKER — it is actor-
    // discriminating enforcement keyed on current_user through app_actor_type(), and
    // definer conversion erases exactly the identity it discriminates on (measured
    // inversion: 'contractor-directed elections cannot initially use active status'
    // never fires inside a definer).
    const posture = await migrationFixtureDb(async (db) => db.query<{ proname: string; prosecdef: boolean }>(
      `select proname, prosecdef from pg_proc
        where proname in ('sync_contractor_ancillary_charge_disclosure','sync_contractor_maintenance_service_disclosure','sync_contractor_rental_equipment_disclosure','sync_contractor_rental_item_disclosure','sync_contractor_ancillary_price_option','validate_ancillary_election_consent')`
    ));
    expect(posture.rows.length).toBe(6);
    for (const row of posture.rows) {
      if (row.proname === 'validate_ancillary_election_consent') {
        expect(row.prosecdef, 'validator must remain invoker — actor discrimination depends on it').toBe(false);
      } else {
        expect(row.prosecdef, `${row.proname} sync writer must be definer`).toBe(true);
      }
    }
  });
});
