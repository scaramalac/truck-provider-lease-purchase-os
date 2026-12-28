import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 36: system-role write enforcement texture — arrangement-correctness validation.
// lib/db.ts systemDb() is the production settlement-generation lane. Artifacts 11-12/21-22 measured
// write enforcement under MANAGEMENT role. If system-role enforcement differs materially, those
// artifacts' conclusions need scoping. Measured: per-insert cost, system vs management vs bypass.

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

async function main() {
  const migPool = new Pool({ connectionString: process.env.MIGRATION_DATABASE_URL!, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '', contractorA = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ contractor_id: string; organization_id: string }>(`select distinct contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 1`);
    contractorA = c.rows[0]!.contractor_id; organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally { sys.release(); }

  async function insertProbe(connStr: string, gucs: Record<string, string>, tag: string, reps: number) {
    const pool = new Pool({ connectionString: connStr, max: 1 });
    const conn = await pool.connect();
    const xs: number[] = [];
    try {
      await conn.query('begin');
      for (const [k, v] of Object.entries(gucs)) await conn.query(`select set_config($1,$2,true)`, [k, v]);
      for (let i = 0; i < reps + 2; i++) {
        const t0 = performance.now();
        await conn.query(
          `insert into settlement_statements (organization_id, contractor_id, period_start, period_end, status, synthetic, source_reference) values ($1,$2,('2094-01-01'::date + $3*7),('2094-01-01'::date + $3*7 + 6),'draft',true,$4)`,
          [organizationId, contractorA, i, `${tag}-${i}`]
        );
        if (i >= 2) xs.push(performance.now() - t0);
      }
      await conn.query('rollback');
    } finally { conn.release(); await pool.end(); }
    return { p50ms: Math.round(median(xs) * 100) / 100, reps: xs.length };
  }

  const results: Record<string, unknown> = {};
  // warmup each lane once
  await insertProbe(process.env.DATABASE_URL_SYSTEM!, { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }, 'SYSW-WARM', 5);
  await insertProbe(process.env.DATABASE_URL_MANAGEMENT!, { 'app.organization_id': organizationId, 'app.contractor_id': '', 'app.user_id': '' }, 'MGTW-WARM', 5);

  results.systemRole = await insertProbe(process.env.DATABASE_URL_SYSTEM!, { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }, 'SYSW', 25);
  results.managementRole = await insertProbe(process.env.DATABASE_URL_MANAGEMENT!, { 'app.organization_id': organizationId, 'app.contractor_id': '', 'app.user_id': '' }, 'MGTW', 25);
  results.bypassControl = await insertProbe(process.env.MIGRATION_DATABASE_URL!.replace('lpos:', 'postgres:postgres@').replace('lpos@', 'postgres@'), { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }, 'BYPW', 25).catch((e) => ({ error: (e as Error).message.slice(0, 80) }));

  output.methodology = 'per-insert p50, 25 reps, rolled back, byte-identical insert shape across three roles. system = production generation lane texture (empty GUCs per systemDb). management = artifact-11 arrangement. bypass = superuser control (connection-string rewrite).';
  output.arrangementDisposition = 'all inserts rolled back; zero durable writes; no policy variants';
  output.results = results;

  await writeFile('latency-round11-system-write-texture.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN', JSON.stringify(results));
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
