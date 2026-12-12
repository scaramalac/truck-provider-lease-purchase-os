import './load-env';
import { migrationDatabaseUrl } from './migration-env';
import { systemDb } from '@/lib/db';
import { calculatePerformanceSnapshots } from '@/lib/performance/calculation-service';

async function main() {
  const result = await systemDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    if (!organization.rows[0]) throw new Error('seed organization missing');
    return calculatePerformanceSnapshots(db, organization.rows[0].id, { periodType: 'calendar_month' });
  }, migrationDatabaseUrl());
  console.log(JSON.stringify(result));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
