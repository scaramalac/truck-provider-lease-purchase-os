import type { PoolClient } from 'pg';
import { withDbContext } from '@/lib/db';
import { databaseUrlsUseDistinctRoles } from '@/lib/migration-identity';
import { requireMigrationDatabaseUrl } from './migrate';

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
 * scripts. Post-condition inspection may use it only when the assertion concerns fixture
 * arrangement itself, never runtime visibility. Do not use it to execute application behavior under test,
 * controlled-system runtime assertions, or negative privilege/denial probes; those
 * must remain on the exact runtime lane they validate (for example systemDb or an
 * explicit withDbContext actor lane).
 */
export async function migrationFixtureDb<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  return withDbContext({ actorType: 'system' }, work, requireMigrationOwnerFixtureDatabaseUrl());
}
