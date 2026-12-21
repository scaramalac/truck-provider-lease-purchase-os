import { getEnv } from '@/lib/env';
import { databaseUrlsUseDistinctRoles } from '@/lib/migration-identity';

export function migrationDatabaseUrl() {
  const env = getEnv();
  if (env.APP_ENV === 'production') {
    if (!env.MIGRATION_DATABASE_URL) throw new Error('MIGRATION_DATABASE_URL is required in production; runtime credential fallback is not permitted');
    if (!databaseUrlsUseDistinctRoles(env.MIGRATION_DATABASE_URL, env.DATABASE_URL)) throw new Error('MIGRATION_DATABASE_URL must use a distinct database role from DATABASE_URL in production');
    return env.MIGRATION_DATABASE_URL;
  }
  return env.MIGRATION_DATABASE_URL ?? env.DATABASE_URL;
}
