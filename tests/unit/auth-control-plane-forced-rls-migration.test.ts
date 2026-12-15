import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';

const targetTables = [
  'auth_login_attempts',
  'auth_sessions',
  'mfa_enrollments',
  'password_reset_tokens',
  'permissions',
  'role_permissions',
  'roles',
  'users'
] as const;

function migrationDatabaseUrl() {
  const url = process.env.MIGRATION_DATABASE_URL;
  if (!url) throw new Error('MIGRATION_DATABASE_URL is required for migration-internal catalog evidence');
  return url;
}

describe('auth control-plane forced RLS migration', () => {
  it('enables and forces RLS with exactly the migration-owner and management reference policies', async () => {
    await systemDb(async (db) => {
      const ownerResult = await db.query<{ current_user: string }>('select current_user');
      const owner = ownerResult.rows[0]!.current_user;
      const managementResult = await db.query<{ role_name: string }>(
        `select role_name
           from public.runtime_actor_role_policy
          where actor_class='management'
            and lane='request_runtime'
            and enabled`
      );
      expect(managementResult.rows).toHaveLength(1);
      const managementRole = managementResult.rows[0]!.role_name;

      const flags = await db.query<{ table_name: string; enabled: boolean; forced: boolean }>(
        `select table_row.relname table_name,table_row.relrowsecurity enabled,table_row.relforcerowsecurity forced
           from pg_class table_row
           join pg_namespace schema_row on schema_row.oid=table_row.relnamespace
          where schema_row.nspname='public'
            and table_row.relkind='r'
            and table_row.relname=any($1::text[])
          order by table_row.relname`,
        [[...targetTables]]
      );
      expect(flags.rows).toEqual(targetTables.map((tableName) => ({ table_name: tableName, enabled: true, forced: true })));

      const policies = await db.query<{
        tablename: string;
        policyname: string;
        cmd: string;
        roles: string;
        qual: string | null;
        with_check: string | null;
      }>(
        `select tablename,policyname,cmd,roles::text roles,qual,with_check
           from pg_policies
          where schemaname='public'
            and tablename=any($1::text[])
          order by tablename,policyname`,
        [[...targetTables]]
      );
      const expectedPolicies = [
        ...targetTables.filter((tableName) => tableName !== 'roles').map((tableName) => ({
          tablename: tableName,
          policyname: 'migration_owner_control_plane',
          cmd: 'ALL',
          roles: `{${owner}}`,
          qual: 'true',
          with_check: 'true'
        })),
        {
          tablename: 'roles',
          policyname: 'migration_owner_control_plane',
          cmd: 'ALL',
          roles: `{${owner}}`,
          qual: 'true',
          with_check: 'true'
        },
        {
          tablename: 'roles',
          policyname: 'roles_management_reference_read',
          cmd: 'SELECT',
          roles: `{${managementRole}}`,
          qual: 'true',
          with_check: null
        }
      ];
      expect(policies.rows).toHaveLength(expectedPolicies.length);
      expect(policies.rows).toEqual(expect.arrayContaining(expectedPolicies));
    }, migrationDatabaseUrl());
  });

  it('records migration-owner role attributes and validates governed definer ownership', async () => {
    await systemDb(async (db) => {
      const ownerAttributes = await db.query<{ rolname: string; rolbypassrls: boolean; rolsuper: boolean }>(
        `select rolname,rolbypassrls,rolsuper
           from pg_roles
          where rolname=current_user`
      );
      expect(ownerAttributes.rows).toHaveLength(1);
      expect(typeof ownerAttributes.rows[0]!.rolbypassrls).toBe('boolean');
      expect(typeof ownerAttributes.rows[0]!.rolsuper).toBe('boolean');

      const registryUniverse = await db.query<{ count: string }>(
        `select count(*)::text count from public.runtime_security_definer_function_policy`
      );
      expect(Number(registryUniverse.rows[0]!.count)).toBeGreaterThan(0);

      const violations = await db.query<{ function_identity: string }>(
        `select function_policy.function_identity
           from public.runtime_security_definer_function_policy function_policy
           left join pg_proc procedure_row
             on procedure_row.oid=to_regprocedure(function_policy.function_identity)
           left join pg_roles owner_role
             on owner_role.oid=procedure_row.proowner
          where procedure_row.oid is null
             or owner_role.oid is null
             or not procedure_row.prosecdef
             or owner_role.rolname is distinct from current_user
          order by function_policy.function_identity`
      );
      expect(violations.rows).toEqual([]);
    }, migrationDatabaseUrl());
  });
});
