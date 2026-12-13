import './load-env';
import type { PoolClient } from 'pg';
import { getPool, withDbContext } from '@/lib/db';
import { databaseUrlsUseDistinctRoles } from '@/lib/migration-identity';
import { requireMigrationDatabaseUrl } from './migration-database-url';

const runtimeUrlVariables = [
  'DATABASE_URL',
  'DATABASE_URL_ANONYMOUS',
  'DATABASE_URL_MANAGEMENT',
  'DATABASE_URL_CONTRACTOR',
  'DATABASE_URL_SYSTEM'
] as const;

export function requireMigrationOwnerFixtureDatabaseUrl(env: NodeJS.ProcessEnv = process.env) {
  if (env.APP_ENV === 'production' || env.NODE_ENV === 'production') {
    throw new Error('migration-owner fixture access is non-production only');
  }
  const migrationUrl = requireMigrationDatabaseUrl(env);
  for (const variable of runtimeUrlVariables) {
    const runtimeUrl = env[variable];
    if (runtimeUrl && !databaseUrlsUseDistinctRoles(migrationUrl, runtimeUrl)) {
      throw new Error(`migration-owner fixture access requires MIGRATION_DATABASE_URL to use a distinct database role from ${variable}`);
    }
  }
  return migrationUrl;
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
  return withDbContext({ actorType: 'system' }, work, requireMigrationOwnerFixtureDatabaseUrl());
}

/**
 * Non-production migration-owner conformance oracle lane.
 *
 * Use only in database-function conformance/projection suites for post-execution state
 * that is nonsecret or boolean-comparison-only. Never use this lane for runtime behavior
 * evidence, application-integration evidence, sign-in arrangement, or secret read-back.
 */
export async function migrationDb<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  return withDbContext({ actorType: 'system' }, work, requireMigrationOwnerFixtureDatabaseUrl());
}

/**
 * Non-production raw migration-owner client for probes that intentionally control their
 * own transaction isolation. Callers remain responsible for rollback/cleanup and must not
 * use this lane for runtime evidence or application behavior.
 */
export async function migrationOwnerDbClient<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool(requireMigrationOwnerFixtureDatabaseUrl()).connect();
  try {
    return await work(client);
  } finally {
    client.release();
  }
}
