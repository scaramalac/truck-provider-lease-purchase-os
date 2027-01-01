import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

type Db = Pick<PoolClient, 'query'>;

const invokerFamily = [
  { fn: 'approval_required_permission(text, text)', name: 'approval_required_permission' },
  { fn: 'validate_approval_event()', name: 'validate_approval_event' },
  { fn: 'enforce_permission_incompatible_pairings()', name: 'enforce_permission_incompatible_pairings' },
  { fn: 'enforce_posting_batch_actor_permissions()', name: 'enforce_posting_batch_actor_permissions' },
  { fn: 'validate_approval_evidence_relevance()', name: 'validate_approval_evidence_relevance' }
] as const;

async function firstOrganization() {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from organizations order by created_at limit 1`));
  return rows.rows[0]!.id;
}

// wave-2B tranche-2a (0305): approval-plane permission-oracle execute narrowing.
// approval_required_permission was PUBLIC-executable security invoker — every lane
// including anonymous could map the action-to-required-permission lattice directly.
// Its sole legitimate caller is the approval_events insert trigger chain, which fires
// in management/system lane context in production. The four sibling invoker trigger
// functions carry pure-residue PUBLIC grants (trigger invocation never checks EXECUTE).
// These atoms verify the narrowed posture at injection depth plus enforcement-chain
// continuity — the trigger chain must survive in the legitimate lanes.
describe('approval plane oracle execute narrowing (tranche-2a)', () => {
  it('anonymous and contractor direct oracle invocation refuses at injection depth', async () => {
    const organizationId = await firstOrganization();
    for (const actorType of ['anonymous', 'contractor'] as const) {
      await expect(withDbContext({ actorType, organizationId } as never, async (db: Db) => db.query(
        `select public.approval_required_permission('settlement.write_off', 'finalize')`
      ))).rejects.toThrow(/permission denied/i);
    }
  });

  it('catalog-pins the exact narrowed posture across the invoker family', async () => {
    const posture = await systemDb(async (db) => db.query<{ fn: string; role_name: string; held: boolean }>(
      `select fam.fn, lanes.role_name, has_function_privilege(lanes.role_name, format('public.%s', fam.fn), 'EXECUTE') held
         from (values ('approval_required_permission(text, text)'),('validate_approval_event()'),('enforce_permission_incompatible_pairings()'),('enforce_posting_batch_actor_permissions()'),('validate_approval_evidence_relevance()')) fam(fn)
         cross join (values ('lpos_runtime_anonymous'),('lpos_runtime_contractor'),('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)`
    ));
    for (const { fn } of invokerFamily) {
      const held = (role: string) => posture.rows.find((r) => r.fn === fn && r.role_name === role)?.held ?? false;
      expect(held('lpos_runtime_anonymous'), `${fn} anonymous`).toBe(false);
      expect(held('lpos_runtime_contractor'), `${fn} contractor`).toBe(false);
      if (fn.startsWith('approval_required_permission')) {
        expect(held('lpos_runtime_management'), `${fn} management`).toBe(true);
        expect(held('lpos_runtime_system'), `${fn} system`).toBe(true);
      } else {
        // Trigger functions: no lane holds execute — trigger invocation never checks it.
        expect(held('lpos_runtime_management'), `${fn} management`).toBe(false);
        expect(held('lpos_runtime_system'), `${fn} system`).toBe(false);
      }
    }
  });

  it('enforcement-chain continuity: management-lane approval insert still validates through the trigger chain', async () => {
    const organizationId = await firstOrganization();
    // The trigger chain fires validate_approval_event -> approval_required_permission in
    // the writing lane's context. If the resolver execute were missing for the lane, the
    // insert would fail closed with a function permission error — so a valid-shape insert
    // succeeding IS the decisive continuity proof. The actor must be a synthetic user with
    // genuine permission for the approval scope, or validation correctly refuses.
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from users order by created_at limit 1`
    ));
    const outcome = await withDbContext({ actorType: 'management', organizationId }, async (db: Db) => {
      try {
        await db.query(
          `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, idempotency_key)
           values ($1, 'other', gen_random_uuid(), 'operational', 'prepared', $2, repeat('a', 64), 'tranche2a-chain-probe-0001')`,
          [organizationId, user.rows[0]!.id]
        );
        return { inserted: true, error: null as string | null };
      } catch (error) {
        return { inserted: false, error: String(error) };
      }
    });
    // Whatever validation decides, the chain must have executed: a function-level
    // permission denial on the resolver is the failure signature we are hunting.
    expect(outcome.error ?? '', 'resolver must be reachable in the management lane').not.toMatch(/permission denied for function/i);
  });

  it('structural continuity: the four trigger invokers remain trigger-attached with unchanged enforcement posture', async () => {
    const structure = await systemDb(async (db) => db.query<{ proname: string; prosecdef: boolean; trigger_count: number }>(
      `select p.proname, p.prosecdef,
              (select count(*)::int from pg_trigger t where t.tgfoid = p.oid) trigger_count
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public'
          and p.proname in ('validate_approval_event','enforce_permission_incompatible_pairings','enforce_posting_batch_actor_permissions','validate_approval_evidence_relevance')
        order by 1`
    ));
    expect(structure.rows).toHaveLength(4);
    for (const row of structure.rows) {
      expect(row.trigger_count, `${row.proname} must remain trigger-attached`).toBeGreaterThanOrEqual(1);
      expect(row.prosecdef, `${row.proname} must remain security invoker — actor-discriminating enforcement is never definer-convertible (0304 genus)`).toBe(false);
    }
  });
});
