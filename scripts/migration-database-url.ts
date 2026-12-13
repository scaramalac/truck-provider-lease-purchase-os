export function requireMigrationDatabaseUrl(env: NodeJS.ProcessEnv = process.env) {
  const url = env.MIGRATION_DATABASE_URL?.trim();
  if (!url) {
    throw new Error('MIGRATION_DATABASE_URL is required for migration execution; DATABASE_URL runtime credentials are not a fallback');
  }
  return url;
}
