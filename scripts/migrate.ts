import './load-env';
import { migrationDatabaseUrl } from './migration-env';
import fs from 'node:fs';
import path from 'node:path';
import { getPool } from '@/lib/db';

async function main() {
  const pool = getPool(migrationDatabaseUrl());
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock(72741001)');
    await client.query(`select set_config('app.actor_type','system',true)`);
    await client.query(`create table if not exists schema_migrations (
      filename text primary key,
      sha256 text not null,
      applied_at timestamptz not null default now()
    )`);
    const dir = path.resolve(process.cwd(), 'db/migrations');
    const files = fs.readdirSync(dir).filter((file) => file.endsWith('.sql')).sort();
    for (const file of files) {
      const sql = fs.readFileSync(path.join(dir, file), 'utf8');
      const crypto = await import('node:crypto');
      const hash = crypto.createHash('sha256').update(sql).digest('hex');
      const existing = await client.query('select sha256 from schema_migrations where filename=$1', [file]);
      if (existing.rowCount) {
        if (existing.rows[0].sha256 !== hash) throw new Error(`Migration ${file} already applied with a different hash`);
        continue;
      }
      console.log(`applying ${file}`);
      await client.query(sql);
      await client.query('insert into schema_migrations(filename,sha256) values($1,$2)', [file, hash]);
    }
    await client.query('commit');
    console.log('migrations complete');
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
