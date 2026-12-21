import '../../../tests/load-env-helper';
import { migrationOwnerDbClient } from '@/scripts/fixture-db';
import { readFileSync } from 'node:fs';
const sql = readFileSync('db/migrations/0248_posting_batches_source_unique_constraint_rename.sql', 'utf8');
await migrationOwnerDbClient(async (db) => { await db.query(sql); });
const rows = await migrationOwnerDbClient(async (db) => (await db.query<{ conname: string }>(
  `select conname from pg_constraint where conrelid='posting_batches'::regclass and contype='u' order by 1`)).rows);
console.log('post-0248 unique constraints:', JSON.stringify(rows));
await migrationOwnerDbClient(async (db) => { await db.query(sql); });
console.log('second application: clean (idempotent)');
