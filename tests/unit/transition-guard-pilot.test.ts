import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

// Transition-guard pilot atoms (migration 0313). The database planes are genuine:
// runtime lanes connect through their own credentials, RLS context is set exactly as
// withDbContext does in production, and the transition attempts are direct SQL at
// injection depth. Arrangement-only rows are inserted through the verified migration
// fixture lane; no arrangement lane is used as runtime evidence.

const actorTypes = ['anonymous', 'contractor', 'management', 'system'] as const;

type Fixture = {
  organizationId: string;
  contractorId: string;
};

async function arrangeContractor(tag: string): Promise<Fixture> {
  const organizationId = await firstOrganization();
  return migrationFixtureDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic)
       values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic transition guard ${tag}`]
    );
    return { organizationId, contractorId: contractor.rows[0]!.id };
  });
}

async function arrangeClosedAccount(tag: string): Promise<Fixture & { accountId: string }> {
  const fixture = await arrangeContractor(tag);
  return migrationFixtureDb(async (db) => {
    const account = await db.query<{ id: string }>(
      `insert into escrow_accounts(organization_id,contractor_id,account_type,status,synthetic)
       values($1,$2,'maintenance_reserve','open',true) returning id`,
      [fixture.organizationId, fixture.contractorId]
    );
    const accountId = account.rows[0]!.id;
    await db.query(
      `update escrow_accounts set status='closing' where organization_id=$1 and id=$2`,
      [fixture.organizationId, accountId]
    );
    await db.query(
      `update escrow_accounts set status='closed' where organization_id=$1 and id=$2`,
      [fixture.organizationId, accountId]
    );
    return { ...fixture, accountId };
  });
}

function laneContext(actorType: ActorContext['actorType'], fixture: Fixture): ActorContext {
  return {
    actorType,
    organizationId: fixture.organizationId,
    contractorId: actorType === 'contractor' ? fixture.contractorId : null
  };
}

describe('transition guard pilot — escrow_accounts lifecycle', () => {
  it('allows the legitimate management-lane birth and forward lifecycle open -> closing -> closed', async () => {
    const tag = suffix();
    const fixture = await arrangeContractor(tag);

    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const account = await db.query<{ id: string }>(
        `insert into escrow_accounts(organization_id,contractor_id,account_type,status,synthetic)
         values($1,$2,'maintenance_reserve','open',true) returning id`,
        [fixture.organizationId, fixture.contractorId]
      );
      const accountId = account.rows[0]!.id;
      await db.query(`update escrow_accounts set status='closing' where organization_id=$1 and id=$2`, [fixture.organizationId, accountId]);
      await db.query(`update escrow_accounts set status='closed' where organization_id=$1 and id=$2`, [fixture.organizationId, accountId]);
      const finalRow = await db.query<{ status: string }>(
        `select status from escrow_accounts where organization_id=$1 and id=$2`,
        [fixture.organizationId, accountId]
      );
      return finalRow.rows[0]?.status;
    });

    expect(result).toBe('closed');
  });

  it('allows the legitimate system-lane forward lifecycle without contractor or anonymous authority', async () => {
    const tag = suffix();
    const fixture = await arrangeContractor(tag);

    const result = await withDbContext(laneContext('system', fixture), async (db) => {
      const account = await db.query<{ id: string }>(
        `insert into escrow_accounts(organization_id,contractor_id,account_type,status,synthetic)
         values($1,$2,'maintenance_reserve','open',true) returning id`,
        [fixture.organizationId, fixture.contractorId]
      );
      const accountId = account.rows[0]!.id;
      await db.query(`update escrow_accounts set status='closing' where organization_id=$1 and id=$2`, [fixture.organizationId, accountId]);
      await db.query(`update escrow_accounts set status='closed' where organization_id=$1 and id=$2`, [fixture.organizationId, accountId]);
      const finalRow = await db.query<{ status: string }>(
        `select status from escrow_accounts where organization_id=$1 and id=$2`,
        [fixture.organizationId, accountId]
      );
      return finalRow.rows[0]?.status;
    });

    expect(result).toBe('closed');
  });

  it.each(actorTypes)('refuses closed -> open lifecycle inversion at injection depth in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeClosedAccount(tag);

    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const visible = await db.query<{ status: string }>(
        `select status from escrow_accounts where organization_id=$1 and id=$2`,
        [fixture.organizationId, fixture.accountId]
      );
      expect(visible.rows).toEqual([{ status: 'closed' }]);
      await db.query(
        `update escrow_accounts set status='open' where organization_id=$1 and id=$2`,
        [fixture.organizationId, fixture.accountId]
      );
    })).rejects.toThrow(new RegExp(`status transition guard refusal: escrow_accounts\\.status closed -> open is not registered for actor class ${actorType}`));
  });

  it.each(actorTypes)('refuses closing -> open lifecycle inversion at injection depth in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeContractor(tag);
    const accountId = await migrationFixtureDb(async (db) => {
      const account = await db.query<{ id: string }>(
        `insert into escrow_accounts(organization_id,contractor_id,account_type,status,synthetic)
         values($1,$2,'maintenance_reserve','open',true) returning id`,
        [fixture.organizationId, fixture.contractorId]
      );
      await db.query(
        `update escrow_accounts set status='closing' where organization_id=$1 and id=$2`,
        [fixture.organizationId, account.rows[0]!.id]
      );
      return account.rows[0]!.id;
    });

    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const visible = await db.query<{ status: string }>(
        `select status from escrow_accounts where organization_id=$1 and id=$2`,
        [fixture.organizationId, accountId]
      );
      expect(visible.rows).toEqual([{ status: 'closing' }]);
      await db.query(
        `update escrow_accounts set status='open' where organization_id=$1 and id=$2`,
        [fixture.organizationId, accountId]
      );
    })).rejects.toThrow(new RegExp(`status transition guard refusal: escrow_accounts\\.status closing -> open is not registered for actor class ${actorType}`));
  });

  it('catalog-pins invoker posture, universal runtime execute, attachment, and terminal closed shape', async () => {
    await systemDb(async (db) => {
      const posture = await db.query<{
        prosecdef: boolean;
        anonymous_execute: boolean;
        contractor_execute: boolean;
        management_execute: boolean;
        system_execute: boolean;
        trigger_count: string;
        table_mode: string;
        attachment_state: string;
        closed_outgoing_edges: string;
        contractor_or_anonymous_edges: string;
        invoker_policy_registered: boolean;
      }>(
        `select p.prosecdef,
                has_function_privilege('lpos_runtime_anonymous','public.enforce_status_transition()','EXECUTE') anonymous_execute,
                has_function_privilege('lpos_runtime_contractor','public.enforce_status_transition()','EXECUTE') contractor_execute,
                has_function_privilege('lpos_runtime_management','public.enforce_status_transition()','EXECUTE') management_execute,
                has_function_privilege('lpos_runtime_system','public.enforce_status_transition()','EXECUTE') system_execute,
                (select count(*)::text
                   from pg_trigger t
                   join pg_class c on c.oid=t.tgrelid
                   join pg_namespace n on n.oid=c.relnamespace
                  where n.nspname='public'
                    and c.relname='escrow_accounts'
                    and t.tgfoid=p.oid
                    and not t.tgisinternal) trigger_count,
                (select enforcement_mode from status_transition_guard_tables where table_name='escrow_accounts' and column_name='status') table_mode,
                (select attachment_validation_state from status_transition_guard_tables where table_name='escrow_accounts' and column_name='status') attachment_state,
                (select count(*)::text from status_transition_registry where table_name='escrow_accounts' and column_name='status' and from_status='closed') closed_outgoing_edges,
                (select count(*)::text from status_transition_registry where table_name='escrow_accounts' and column_name='status' and actor_class in ('contractor','anonymous','any')) contractor_or_anonymous_edges,
                coalesce((select security_invoker_required and allow_management_execute and allow_contractor_execute and allow_system_execute and allow_anonymous_execute
                          from runtime_invoker_enforcement_function_policy
                         where function_identity='public.enforce_status_transition()'), false) invoker_policy_registered
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public'
            and p.proname='enforce_status_transition'
            and oidvectortypes(p.proargtypes)=''`
      );
      expect(posture.rows[0]).toMatchObject({
        prosecdef: false,
        anonymous_execute: true,
        contractor_execute: true,
        management_execute: true,
        system_execute: true,
        trigger_count: '1',
        table_mode: 'enforce',
        attachment_state: 'validated',
        closed_outgoing_edges: '0',
        contractor_or_anonymous_edges: '0',
        invoker_policy_registered: true
      });
    });
  });
});

const registryPrivilegeProbes = [
  [
    `select count(*)::text count from public.status_transition_registry`,
    `insert into public.status_transition_registry(table_name,column_name,to_status,actor_class,rationale,migration_version) values('probe_table','status','probe','any','probe','9999')`,
    `update public.status_transition_registry set updated_at=now() where table_name='escrow_accounts'`,
    `delete from public.status_transition_registry where table_name='probe_table'`
  ],
  [
    `select count(*)::text count from public.status_transition_guard_tables`,
    `insert into public.status_transition_guard_tables(table_name,column_name,rationale,migration_version) values('probe_table','status','probe','9999')`,
    `update public.status_transition_guard_tables set updated_at=now() where table_name='escrow_accounts'`,
    `delete from public.status_transition_guard_tables where table_name='probe_table'`
  ],
  [
    `select count(*)::text count from public.runtime_invoker_enforcement_function_policy`,
    `insert into public.runtime_invoker_enforcement_function_policy(function_identity,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version) values('public.probe()',false,false,false,false,'probe','9999')`,
    `update public.runtime_invoker_enforcement_function_policy set rationale=rationale where function_identity='public.enforce_status_transition()'`,
    `delete from public.runtime_invoker_enforcement_function_policy where function_identity='public.probe()'`
  ]
] as const;

describe('transition guard registry privilege posture', () => {
  it.each(actorTypes)('is readable but not writable in the %s runtime lane', async (actorType) => {
    for (const [readSql, insertSql, updateSql, deleteSql] of registryPrivilegeProbes) {
      const visible = await withDbContext({ actorType }, async (db) => db.query<{ count: string }>(readSql));
      expect(Number(visible.rows[0]!.count)).toBeGreaterThan(0);

      await expect(withDbContext({ actorType }, async (db) => db.query(insertSql)))
        .rejects.toThrow(/permission denied/i);
      await expect(withDbContext({ actorType }, async (db) => db.query(updateSql)))
        .rejects.toThrow(/permission denied/i);
      await expect(withDbContext({ actorType }, async (db) => db.query(deleteSql)))
        .rejects.toThrow(/permission denied/i);
    }
  });
});
