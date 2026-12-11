import './load-env';
import { migrationDatabaseUrl } from './migration-env';
import { getPool } from '@/lib/db';

async function main() {
  if (process.env.APP_ENV === 'production') throw new Error('Refusing to reset production database');
  if (process.env.ALLOW_DESTRUCTIVE_RESET !== '1') throw new Error('Refusing destructive reset unless ALLOW_DESTRUCTIVE_RESET=1 is explicitly set');
  const databaseUrl = new URL(migrationDatabaseUrl() ?? '');
  if (!['localhost', '127.0.0.1', '::1'].includes(databaseUrl.hostname)) throw new Error('Refusing destructive reset against a non-local database host');
  const pool = getPool(migrationDatabaseUrl());
  await pool.query('drop schema public cascade; create schema public; grant all on schema public to public;');
  await pool.end();
  console.log('database reset complete');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
