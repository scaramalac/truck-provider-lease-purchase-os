// Deploy-gate migration-currency check (validation-only wiring): connects to the
// target database and runs the exact witness the application runs at startup.
// Exit nonzero on mismatch or scan failure — never silent pass.
import './load-env';
import { Pool } from 'pg';
import { assertMigrationCurrencyWitness } from '@/lib/migration-currency';

async function main() {
  const databaseUrl = process.env.DATABASE_URL_SYSTEM ?? process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('migration-currency-check: no database URL in environment — scan failure, not silence');
    process.exit(2);
  }
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    await assertMigrationCurrencyWitness(pool);
    console.log('migration-currency witness: database matches artifact-embedded migration chain — CURRENT');
    process.exit(0);
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  } finally {
    await pool.end().catch(() => undefined);
  }
}

main();
