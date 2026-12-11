import { getEnv } from '@/lib/env';

export function migrationDatabaseUrl() {
  const env = getEnv();
  return env.MIGRATION_DATABASE_URL ?? env.DATABASE_URL;
}
