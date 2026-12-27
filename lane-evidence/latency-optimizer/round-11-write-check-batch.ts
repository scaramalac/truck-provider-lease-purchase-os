import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Extension of artifact 29: single-row inserts showed hoisting gains nothing (1.05x — nothing to
// amortize). The crux: in BATCH inserts, does the hoisted check qual amortize across the batch's
// rows within one statement? batch31 cost baseline-check vs hoisted-check on settlement_lines.

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

const RESTORE_LINES = `create policy settlement_lines_tenant_contractor_isolation on settlement_lines using ((((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND ((app_actor_type() <> 'contractor'::text) OR (EXISTS ( SELECT 1
   FROM settlement_statements ss
  WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = app_current_contractor_id())))))))`;
const HOISTED_LINES = `create policy settlement_lines_tenant_contractor_isolation on settlement_lines using (((select app_actor_type()) = 'system'::text OR organization_id = (select app_current_organization_id())) AND ((select app_actor_type()) <> 'contractor'::text OR exists(select 1 from settlement_statements ss where ss.id=settlement_lines.settlement_statement_id and ss.organization_id=settlement_lines.organization_id and ss.contractor_id=(select app_current_contractor_id()))))`;

async function main() {
  const migPool = new Pool({ connectionString: process.env.MIGRATION_DATABASE_URL!, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '', statementId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ id: string; organization_id: string }>(`select id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 1`);
    statementId = c.rows[0]!.id; organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally { sys.release(); }

  const mgmt = new Pool({ connectionString: process.env.DATABASE_URL_MANAGEMENT!, max: 1 });

  async function batchProbe(tag: string, reps: number) {
    const conn = await mgmt.connect();
    const xs: number[] = [];
    try {
      await conn.query('begin');
      await conn.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
      await conn.query(`select set_config('app.contractor_id','',true)`);
      await conn.query(`select set_config('app.user_id','',true)`);
      for (let i = 0; i < reps + 2; i++) {
        const tuples = Array.from({ length: 31 }, (_, j) => `($1,$2,'linehaul_revenue','writecheck probe',1000,'${tag}-R${i}-${j}','measurement')`).join(',');
        const sql = `insert into settlement_lines (organization_id, settlement_statement_id, line_type, description, amount_cents, source_reference, contractual_basis) values ${tuples}`;
        const t0 = performance.now();
        await conn.query(sql, [organizationId, statementId]);
        if (i >= 2) xs.push(performance.now() - t0);
      }
      await conn.query('rollback');
    } finally { conn.release(); }
    return { p50ms: Math.round(median(xs) * 100) / 100, reps: xs.length };
  }

  const results: Record<string, unknown> = {};
  const admin = await migPool.connect();
  try {
    results.batch31_baselineCheck = await batchProbe('WB-BASE', 12);
    await admin.query(`drop policy settlement_lines_tenant_contractor_isolation on settlement_lines`);
    await admin.query(HOISTED_LINES);
    results.batch31_hoistedCheck = await batchProbe('WB-HOIST', 12);
    const b = (results.batch31_baselineCheck as { p50ms: number }).p50ms;
    const h = (results.batch31_hoistedCheck as { p50ms: number }).p50ms;
    results.improvement = Math.round((b / h) * 100) / 100;
  } finally {
    await admin.query(`drop policy if exists settlement_lines_tenant_contractor_isolation on settlement_lines`);
    await admin.query(RESTORE_LINES);
    const chk = await admin.query(`select count(*)::text c from pg_policy where polrelid='settlement_lines'::regclass`);
    results.restored = Number(chk.rows[0]!.c) === 1;
    admin.release();
  }

  output.methodology = 'batch31 single-statement insert cost p50, 12 reps, rolled back, management role. settlement_lines check = the USING qual (polcmd all). crux measurement: does the hoisted check amortize across in-batch rows?';
  output.results = results;
  await writeFile('latency-round11-write-check-batch.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN', JSON.stringify(results));
  await mgmt.end();
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
