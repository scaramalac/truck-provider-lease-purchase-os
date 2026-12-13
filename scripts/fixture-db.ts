import './load-env';
import type { PoolClient } from 'pg';
import { getPool, withDbContext } from '@/lib/db';
import { databaseUrlDatabaseName, databaseUrlsUseDistinctRoles, databaseUrlUsername } from '@/lib/migration-identity';
import { requireMigrationDatabaseUrl } from './migration-database-url';

const runtimeUrlVariables = [
  'DATABASE_URL',
  'DATABASE_URL_ANONYMOUS',
  'DATABASE_URL_MANAGEMENT',
  'DATABASE_URL_CONTRACTOR',
  'DATABASE_URL_SYSTEM'
] as const;

type MigrationOwnerFixtureAuthority = {
  migrationUrl: string;
  migrationRole: string;
  migrationDatabase: string;
  runtimeRoles: string[];
};

export function requireMigrationOwnerFixtureAuthority(env: NodeJS.ProcessEnv = process.env): MigrationOwnerFixtureAuthority {
  if (env.APP_ENV === 'production' || env.NODE_ENV === 'production') {
    throw new Error('migration-owner fixture access is non-production only');
  }
  const migrationUrl = requireMigrationDatabaseUrl(env);
  const migrationRole = databaseUrlUsername(migrationUrl);
  const migrationDatabase = databaseUrlDatabaseName(migrationUrl);
  if (!migrationRole || !migrationDatabase) {
    throw new Error('migration-owner fixture access requires MIGRATION_DATABASE_URL to identify an exact database role and database');
  }
  const runtimeRoles: string[] = [];
  for (const variable of runtimeUrlVariables) {
    const runtimeUrl = env[variable];
    if (runtimeUrl && !databaseUrlsUseDistinctRoles(migrationUrl, runtimeUrl)) {
      throw new Error(`migration-owner fixture access requires MIGRATION_DATABASE_URL to use a distinct database role from ${variable}`);
    }
    const runtimeRole = databaseUrlUsername(runtimeUrl);
    if (runtimeRole) runtimeRoles.push(runtimeRole);
  }
  return { migrationUrl, migrationRole, migrationDatabase, runtimeRoles };
}

export function requireMigrationOwnerFixtureDatabaseUrl(env: NodeJS.ProcessEnv = process.env) {
  return requireMigrationOwnerFixtureAuthority(env).migrationUrl;
}

function productionLikeDatabaseName(databaseName: string) {
  return /(^|[_-])(prod|production)([_-]|$)/i.test(databaseName);
}

export async function verifyMigrationOwnerExecutionAuthority(client: PoolClient, env: NodeJS.ProcessEnv = process.env) {
  const authority = requireMigrationOwnerFixtureAuthority(env);
  const identity = await client.query<{ database_name: string; current_role: string }>(
    `select d.datname database_name,current_user current_role
       from pg_catalog.pg_database d
      where d.datname=current_database()`
  );
  const row = identity.rows[0];
  if (!row) throw new Error('migration-owner fixture execution cannot verify current database identity');
  if (row.database_name !== authority.migrationDatabase) {
    throw new Error('migration-owner fixture execution database does not match MIGRATION_DATABASE_URL database identity');
  }
  if (productionLikeDatabaseName(row.database_name)) {
    throw new Error('migration-owner fixture execution refuses a production-like database name');
  }
  if (row.current_role !== authority.migrationRole) {
    throw new Error('migration-owner fixture execution role does not exactly match MIGRATION_DATABASE_URL role identity');
  }
  if (authority.runtimeRoles.includes(row.current_role)) {
    throw new Error('migration-owner fixture execution role must be distinct from every runtime actor role');
  }
  return { databaseName: row.database_name, migrationRole: row.current_role };
}

async function withVerifiedMigrationOwnerDbContext<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const authority = requireMigrationOwnerFixtureAuthority();
  return withDbContext({ actorType: 'system' }, async (client) => {
    await verifyMigrationOwnerExecutionAuthority(client);
    return work(client);
  }, authority.migrationUrl);
}

/**
 * Non-production fixture/bootstrap arrangement connection owned by the migration role.
 *
 * Use this only to arrange synthetic fixture state in tests, seeds, and non-production
 * scripts. Reads of target tables are permitted only as test-control input: values the
 * test harness itself requires in order to drive or arrange behavior, where the same
 * value could not have been fixed at arrangement time. Such reads are never evidence:
 * they must not be asserted as proof of application behavior, runtime visibility, or
 * lane posture, must not feed or constitute a negative/denial probe, and must not verify
 * anything the application did. Do not use this helper to execute application behavior
 * under test, controlled-system runtime assertions, or negative privilege/denial probes;
 * those must remain on the exact runtime lane they validate (for example systemDb or an
 * explicit withDbContext actor lane).
 */
export async function migrationFixtureDb<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  return withVerifiedMigrationOwnerDbContext(work);
}

/**
 * Non-production migration-owner conformance oracle lane.
 *
 * Use only in database-function conformance/projection suites for post-execution state
 * that is nonsecret or boolean-comparison-only. Never use this lane for runtime behavior
 * evidence, application-integration evidence, sign-in arrangement, or secret read-back.
 */
export async function migrationDb<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  return withVerifiedMigrationOwnerDbContext(work);
}

/**
 * Non-production raw migration-owner client for probes that intentionally control their
 * own transaction isolation. Callers remain responsible for rollback/cleanup and must not
 * use this lane for runtime evidence or application behavior.
 */
export async function migrationOwnerDbClient<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const authority = requireMigrationOwnerFixtureAuthority();
  const client = await getPool(authority.migrationUrl).connect();
  try {
    await verifyMigrationOwnerExecutionAuthority(client);
    return await work(client);
  } finally {
    client.release();
  }
}
