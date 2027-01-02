import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';

type Db = Pick<PoolClient, 'query'>;

const sourceTables = [
  'rental_equipment_assignments',
  'rental_equipment_items',
  'ancillary_service_price_versions',
  'ancillary_service_charge_events',
  'maintenance_service_orders',
  'ancillary_insurance_coverage_details',
  'ancillary_service_financial_events'
] as const;

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

// REAL-004 (0309): rental-assignment and statutory-disclosure source-plane binding.
// Pre-repair, rental_equipment_assignments inherited legacy_mutable full CRUD in every
// lane and its RLS read caller-assertable organization/contractor GUCs; the neighboring
// 0056 management_only policies admitted anonymous because they tested only
// app_actor_type() <> 'contractor'. These atoms measure grant posture, injection-depth
// mutation refusal, session-bound management continuity, and projection-sync continuity.
describe('REAL-004 rental assignment registry and source-plane session binding', () => {
  it('catalog-pins the exact per-lane grant posture across the byte-confirmed source family', async () => {
    for (const table of sourceTables) {
      const posture = await systemDb(async (db) => db.query<{ role_name: string; priv: string; held: boolean }>(
        `select lanes.role_name, privs.priv,
                has_table_privilege(lanes.role_name, format('public.%I', $1::text), privs.priv) held
           from (values ('lpos_runtime_anonymous'),('lpos_runtime_contractor'),('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)
           cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) privs(priv)`,
        [table]
      ));
      const held = (role: string) => posture.rows.filter((r) => r.role_name === role && r.held).map((r) => r.priv).sort();
      expect(held('lpos_runtime_anonymous'), `${table} anonymous`).toEqual([]);
      expect(held('lpos_runtime_contractor'), `${table} contractor`).toEqual([]);
      if (table === 'ancillary_service_financial_events') {
        expect(held('lpos_runtime_management'), `${table} management`).toEqual(['INSERT', 'SELECT']);
        expect(held('lpos_runtime_system'), `${table} system`).toEqual(['INSERT', 'SELECT']);
      } else {
        expect(held('lpos_runtime_management'), `${table} management`).toEqual(['INSERT', 'SELECT', 'UPDATE']);
        expect(held('lpos_runtime_system'), `${table} system`).toEqual(['INSERT', 'SELECT', 'UPDATE']);
      }
    }
  });

  it('anonymous and contractor source-table mutation refuses at injection depth even with forged tenant context', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    for (const table of sourceTables) {
      for (const actorType of ['anonymous', 'contractor'] as const) {
        for (const sql of [
          `update ${table} set organization_id=organization_id where false`,
          `delete from ${table} where false`
        ]) {
          // contractorId is the victim contractor-shaped context; the grant plane must
          // refuse before either mutable-GUC contractor or organization truth is consulted.
          await expect(withDbContext({ actorType, organizationId, contractorId: actorType === 'contractor' ? contractorId : null }, async (db: Db) => db.query(sql))).rejects.toThrow(/permission denied/i);
        }
      }
    }
  });

  it('session-bound management rental assign/return and maintenance writes pass and definer projection sync fires', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const tokenHash = hash64(`real004-${tag}`);
    await arrangeSession(organizationId, userId, tokenHash);
    const lineage = await migrationFixtureDb(async (db) => db.query<{ contractor_id: string; legal_entity_id: string }>(
      `select c.id contractor_id, le.id legal_entity_id
         from contractors c
         join legal_entities le on le.organization_id=c.organization_id
        where c.organization_id=$1
        order by c.created_at, le.created_at
        limit 1`,
      [organizationId]
    ));
    expect(lineage.rows.length).toBeGreaterThan(0);
    const inventoryTag = `REAL004-${tag}`;
    const created = await withDbContext({ actorType: 'management', organizationId, sessionTokenHash: tokenHash }, async (db: Db) => {
      const item = await db.query<{ id: string }>(
        `insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,acquisition_cost_cents,replacement_value_cents,owning_legal_entity_id,synthetic)
         values ($1,'other',$2,'REAL-004 atom rental item',1000,2000,$3,true) returning id`,
        [organizationId, inventoryTag, lineage.rows[0]!.legal_entity_id]
      );
      const assignment = await db.query<{ id: string }>(
        `insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,status,rental_start,weekly_charge_cents,deposit_cents,synthetic)
         values ($1,$2,$3,'active',current_date,2500,10000,true) returning id`,
        [organizationId, item.rows[0]!.id, lineage.rows[0]!.contractor_id]
      );
      const maintenance = await db.query<{ id: string }>(
        `insert into maintenance_service_orders(organization_id,contractor_id,service_category,service_provider_entity_id,description,invoice_number,status,estimated_parts_cost_cents,estimated_labor_cost_cents,selling_price_cents,synthetic)
         values ($1,$2,'other',$3,'REAL-004 atom maintenance order',$4,'estimate',1000,2000,5000,true) returning id`,
        [organizationId, lineage.rows[0]!.contractor_id, lineage.rows[0]!.legal_entity_id, `REAL004-M-${tag}`]
      );
      return { itemId: item.rows[0]!.id, assignmentId: assignment.rows[0]!.id, maintenanceId: maintenance.rows[0]!.id };
    });

    const initialProjection = await systemDb(async (db) => db.query<{ inventory_tag: string; status: string }>(
      `select inventory_tag,status from contractor_rental_equipment_disclosures where organization_id=$1 and rental_assignment_id=$2`,
      [organizationId, created.assignmentId]
    ));
    expect(initialProjection.rows[0]).toMatchObject({ inventory_tag: inventoryTag, status: 'active' });

    const returned = await withDbContext({ actorType: 'management', organizationId, sessionTokenHash: tokenHash }, async (db: Db) => db.query(
      `update rental_equipment_assignments set status='returned',ended_at=now(),return_condition='good',updated_at=now() where organization_id=$1 and id=$2`,
      [organizationId, created.assignmentId]
    ));
    expect(returned.rowCount).toBe(1);
    const syncedProjection = await systemDb(async (db) => db.query<{ status: string }>(
      `select status from contractor_rental_equipment_disclosures where organization_id=$1 and rental_assignment_id=$2`,
      [organizationId, created.assignmentId]
    ));
    expect(syncedProjection.rows[0]?.status).toBe('returned');

    const updatedMaintenance = await withDbContext({ actorType: 'management', organizationId, sessionTokenHash: tokenHash }, async (db: Db) => db.query(
      `update maintenance_service_orders set status='in_progress',actual_parts_cost_cents=1100,actual_labor_cost_cents=2100,updated_at=now() where organization_id=$1 and id=$2`,
      [organizationId, created.maintenanceId]
    ));
    expect(updatedMaintenance.rowCount).toBe(1);
    const maintenanceProjection = await systemDb(async (db) => db.query<{ status: string }>(
      `select status from contractor_maintenance_service_disclosures where organization_id=$1 and maintenance_order_id=$2`,
      [organizationId, created.maintenanceId]
    ));
    expect(maintenanceProjection.rows[0]?.status).toBe('in_progress');
  });

  it('forged mutable tenant context without the matching session binding cannot read or write the rental source plane', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const tokenHash = hash64(`real004-forge-${tag}`);
    await arrangeSession(organizationId, userId, tokenHash);
    const probe = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from rental_equipment_items where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    ));
    expect(probe.rows.length, 'seed rental equipment probe row').toBeGreaterThan(0);

    // Zero session binding: the forged mutable organization GUC is exactly the pre-repair
    // injection shape. RLS now evaluates against null session truth, so UPDATE/SELECT see
    // zero rows rather than the victim tenant row.
    const zeroContextRead = await withDbContext({ actorType: 'management', organizationId }, async (db: Db) => db.query(
      `select id from rental_equipment_items where organization_id=$1 and id=$2`,
      [organizationId, probe.rows[0]!.id]
    ));
    expect(zeroContextRead.rows).toHaveLength(0);
    const zeroContextUpdate = await withDbContext({ actorType: 'management', organizationId }, async (db: Db) => db.query(
      `update rental_equipment_items set updated_at=now() where organization_id=$1 and id=$2`,
      [organizationId, probe.rows[0]!.id]
    ));
    expect(zeroContextUpdate.rowCount ?? 0).toBe(0);

    // Foreign-tenant forged context with a genuine session for the original tenant: the
    // foreign legal entity makes the insert referentially valid, so row-level security is
    // the decisive refusing control.
    const foreign = await migrationFixtureDb(async (db) => {
      const org = await db.query<{ id: string }>(
        `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
        [`REAL004 foreign org ${tag}`]
      );
      const legalEntity = await db.query<{ id: string }>(
        `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status) values($1,$2,'carrier','unverified') returning id`,
        [org.rows[0]!.id, `REAL004 foreign entity ${tag}`]
      );
      return { organizationId: org.rows[0]!.id, legalEntityId: legalEntity.rows[0]!.id };
    });
    await expect(withDbContext({ actorType: 'management', organizationId: foreign.organizationId, sessionTokenHash: tokenHash }, async (db: Db) => db.query(
      `insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,owning_legal_entity_id,synthetic)
       values ($1,'other',$2,'REAL-004 foreign forge probe',$3,true)`,
      [foreign.organizationId, `REAL004-F-${tag}`, foreign.legalEntityId]
    ))).rejects.toThrow(/row-level security/i);
  });

  it('policy catalog pins session-bound positive enumeration and no residual mutable-GUC or negative-contractor bytes', async () => {
    const policies = await migrationFixtureDb(async (db) => db.query<{ table_name: string; policy_name: string; qual: string | null; check_expr: string | null }>(
      `select c.relname table_name,p.polname policy_name,
              pg_get_expr(p.polqual,p.polrelid) qual,
              pg_get_expr(p.polwithcheck,p.polrelid) check_expr
         from pg_policy p
         join pg_class c on c.oid=p.polrelid
         join pg_namespace n on n.oid=c.relnamespace
        where n.nspname='public'
          and c.relname = any($1::text[])
        order by c.relname,p.polname`,
      [sourceTables]
    ));
    for (const table of sourceTables) {
      const rows = policies.rows.filter((row) => row.table_name === table);
      expect(rows, `${table} policy count`).toHaveLength(1);
      const row = rows[0]!;
      expect(row.policy_name).toBe('session_bound_management_system_isolation');
      const combined = `${row.qual ?? ''} ${row.check_expr ?? ''}`;
      expect(combined).toContain('app_session_bound_organization_id');
      expect(combined).not.toContain('app_current_organization_id');
      expect(combined).not.toContain('app_current_contractor_id');
      expect(combined).not.toMatch(/<>\s*'contractor'/);
    }
  });
});
