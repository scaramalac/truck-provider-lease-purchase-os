import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { getEnv } from '@/lib/env';
import { runtimeBootstrapRoles } from '@/scripts/migrate';

describe('role-derived runtime actor identity', () => {
  it.each([
    ['management'],
    ['contractor'],
    ['system'],
    ['anonymous']
  ] as const)('derives %s actor class from the authenticated role rather than app.actor_type', async (actorType) => {
    await withDbContext({ actorType }, async (db) => {
      const result = await db.query<{ before_spoof: string; spoofed_guc: string; after_spoof: string }>(
        `select public.app_actor_type() before_spoof,
                set_config('app.actor_type','system',true) spoofed_guc,
                public.app_actor_type() after_spoof`
      );
      expect(result.rows[0]).toMatchObject({ before_spoof: actorType, after_spoof: actorType });
    });
  });

  it('keeps tenant isolation enforced after a contractor attempts system actor GUC spoofing', async () => {
    await withDbContext({ actorType: 'contractor' }, async (db) => {
      const result = await db.query<{ spoofed_guc: string; visible_organizations: string }>(
        `select set_config('app.actor_type','system',true) spoofed_guc,
                (select count(*)::text from organizations) visible_organizations`
      );
      expect(result.rows[0]).toMatchObject({ spoofed_guc: 'system', visible_organizations: '0' });
    });
    const systemVisible = await systemDb(async (db) => db.query<{ count: string }>('select count(*)::text from organizations'));
    expect(Number(systemVisible.rows[0]?.count)).toBeGreaterThan(0);
  });

  it('rejects a mismatched pool/credential instead of silently trusting the requested actor lane', async () => {
    await expect(withDbContext({ actorType: 'management' }, async () => undefined, getEnv().DATABASE_URL))
      .rejects.toThrow(/does not match requested management lane/);
  });

  it('keeps mutable actor GUC reads out of active public functions and policies', async () => {
    await systemDb(async (db) => {
      const scanUniverse = await db.query<{ function_count: string; policy_count: string }>(
        `select (select count(*)::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prokind <> 'a') function_count,
                (select count(*)::text from pg_policies where schemaname='public') policy_count`
      );
      expect(Number(scanUniverse.rows[0]!.function_count)).toBeGreaterThan(0);
      expect(Number(scanUniverse.rows[0]!.policy_count)).toBeGreaterThan(0);
      const rows = await db.query<{ object_kind: string; object_name: string }>(
        `select 'function' object_kind,p.proname||'('||oidvectortypes(p.proargtypes)||')' object_name
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public'
            and p.prokind <> 'a'
            and pg_get_functiondef(p.oid) ilike '%current_setting(''app.actor_type''%'
         union all
         select 'policy',tablename||'.'||policyname
           from pg_policies
          where schemaname='public'
            and (coalesce(qual,'') ilike '%current_setting(''app.actor_type''%'
              or coalesce(with_check,'') ilike '%current_setting(''app.actor_type''%')
         order by 1,2`
      );
      expect(rows.rows).toEqual([]);
    });
  });

  it('registers four separated runtime actor lanes in the role mapping table', async () => {
    const result = await systemDb(async (db) => db.query<{ actor_class: ActorContext['actorType']; lane: string; count: string }>(
      `select actor_class,lane,count(*)::text
         from runtime_actor_role_policy
        where enabled
          and lane <> 'migration'
        group by actor_class,lane`
    ));
    expect(Object.fromEntries(result.rows.map((row) => [row.actor_class, row]))).toMatchObject({
      management: { lane: 'request_runtime', count: '1' },
      contractor: { lane: 'request_runtime', count: '1' },
      anonymous: { lane: 'request_runtime', count: '1' },
      system: { lane: 'controlled_system', count: '1' }
    });
  });

  it('keeps serving runtime roles free of privilege-escalation role attributes', async () => {
    await systemDb(async (db) => {
      const roleUniverse = await db.query<{ count: string }>(
        `select count(*)::text count
           from pg_roles
          where rolname in (
            select role_name from runtime_actor_role_policy where enabled and lane in ('request_runtime','controlled_system')
          )`
      );
      expect(Number(roleUniverse.rows[0]!.count)).toBeGreaterThan(0);
      const result = await db.query<{ rolname: string }>(
        `select rolname
           from pg_roles
          where rolname in (
            select role_name from runtime_actor_role_policy where enabled and lane in ('request_runtime','controlled_system')
          )
            and (rolsuper or rolbypassrls or rolcreatedb or rolcreaterole or rolreplication)`
      );
      expect(result.rows).toEqual([]);
    });
  });

  it('expands immutable table privilege policy across all successor actor classes', async () => {
    await systemDb(async (db) => {
      const triggerTableUniverse = await db.query<{ count: string }>(
        `select count(distinct rtp.table_name)::text count
           from runtime_table_privilege_policy rtp
          where exists(
            select 1
              from pg_trigger t
              join pg_class c on c.oid=t.tgrelid
              join pg_namespace n on n.oid=c.relnamespace
              join pg_proc p on p.oid=t.tgfoid
             where not t.tgisinternal
               and n.nspname='public'
               and c.relname=rtp.table_name
               and (p.proname='prevent_update_delete' or p.proname ~ '^protect_.*(immutability|delete)$')
          )`
      );
      expect(Number(triggerTableUniverse.rows[0]!.count)).toBeGreaterThan(0);
      const result = await db.query<{ incomplete_tables: string }>(
        `select count(*)::text incomplete_tables
           from (
             select rtp.table_name
               from runtime_table_privilege_policy rtp
              where exists(
                select 1
                  from pg_trigger t
                  join pg_class c on c.oid=t.tgrelid
                  join pg_namespace n on n.oid=c.relnamespace
                  join pg_proc p on p.oid=t.tgfoid
                 where not t.tgisinternal
                   and n.nspname='public'
                   and c.relname=rtp.table_name
                   and (p.proname='prevent_update_delete' or p.proname ~ '^protect_.*(immutability|delete)$')
              )
              group by rtp.table_name
             having count(distinct rtp.actor_class) <> 4
           ) incomplete`
      );
      expect(result.rows[0]?.incomplete_tables).toBe('0');
    });
  });

  it('documents transitional monolithic execute backfill semantics in migration 0223', () => {
    const migration = readFileSync('db/migrations/0223_role_derived_actor_identity.sql', 'utf8');
    expect(migration).toContain('set allow_management_execute=allow_runtime_execute');
    expect(migration).toContain('allow_contractor_execute=allow_runtime_execute');
    expect(migration).toContain('allow_system_execute=allow_runtime_execute');
    expect(migration).toContain('allow_anonymous_execute=allow_runtime_execute');
    expect(migration).toContain('current_user is distinct from session_user');
    expect(migration).toContain('must not be members of one another');
  });

  it('derives environment-specific bootstrap role names from actor database URLs', () => {
    expect(runtimeBootstrapRoles({
      ...process.env,
      DATABASE_URL: 'postgresql://runtime_anon_ci:secret@db.example.com/app',
      DATABASE_URL_ANONYMOUS: 'postgresql://runtime_anon_ci:secret@db.example.com/app',
      DATABASE_URL_MANAGEMENT: 'postgresql://runtime_mgmt_ci:secret@db.example.com/app',
      DATABASE_URL_CONTRACTOR: 'postgresql://runtime_contractor_ci:secret@db.example.com/app',
      DATABASE_URL_SYSTEM: 'postgresql://runtime_system_ci:secret@db.example.com/app'
    })).toEqual({
      anonymous: 'runtime_anon_ci',
      management: 'runtime_mgmt_ci',
      contractor: 'runtime_contractor_ci',
      system: 'runtime_system_ci'
    });
  });

  it('refuses to align the migration owner as a serving runtime lane', async () => {
    const migrationUrl = getEnv().MIGRATION_DATABASE_URL;
    expect(migrationUrl).toBeTruthy();
    await expect(systemDb(async (db) => db.query('select public.align_runtime_privileges(current_user)'), migrationUrl))
      .rejects.toThrow(/not registered in runtime_actor_role_policy/);
  });
});
