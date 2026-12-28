import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 22: the batching x parallelization interaction — the gap registered in artifact 21.
// Both multipliers validated independently (batching 7.2x artifact 12; writers 2.3x artifact 21).
// Does the compound hold? Measured: serial31/batch31 x 1/4 writers, lines/sec throughput.

const MIG = process.env.MIGRATION_DATABASE_URL!;

async function main() {
  const migPool = new Pool({ connectionString: MIG, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '';
  let contractors: string[] = [];
  let statementIds: string[] = [];
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ id: string; contractor_id: string; organization_id: string }>(`select id, contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 8`);
    contractors = c.rows.map((r) => r.contractor_id);
    statementIds = c.rows.map((r) => r.id);
    organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally {
    sys.release();
  }

  const mgmt = new Pool({ connectionString: process.env.DATABASE_URL_MANAGEMENT!, max: 6 });

  async function writerLines(writerIdx: number, mode: 'serial' | 'batch', nLines: number, tag: string) {
    const conn = await mgmt.connect();
    try {
      await conn.query('begin');
      await conn.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
      await conn.query(`select set_config('app.contractor_id','',true)`);
      await conn.query(`select set_config('app.user_id','',true)`);
      const sid = statementIds[writerIdx % statementIds.length];
      if (mode === 'serial') {
        for (let i = 0; i < nLines; i++) {
          await conn.query(
            `insert into settlement_lines (organization_id, settlement_statement_id, line_type, description, amount_cents, source_reference, contractual_basis) values ($1,$2,'linehaul_revenue','compound-probe',100,$3,'measurement')`,
            [organizationId, sid, `${tag}-W${writerIdx}-${i}`]
          );
        }
      } else {
        const tuples = Array.from({ length: nLines }, (_, i) => `($1,$2,'linehaul_revenue','compound-probe',100,'${tag}-W${writerIdx}-B${i}','measurement')`).join(',');
        await conn.query(`insert into settlement_lines (organization_id, settlement_statement_id, line_type, description, amount_cents, source_reference, contractual_basis) values ${tuples}`, [organizationId, sid]);
      }
      await conn.query('rollback');
    } finally {
      conn.release();
    }
  }

  async function probe(mode: 'serial' | 'batch', writers: number, linesPerWriter: number) {
    // inspect actual columns first run safety: use freight line minimal insert; if constraint fails, surface error
    const start = performance.now();
    try {
      await Promise.all(Array.from({ length: writers }, (_, w) => writerLines(w, mode, linesPerWriter, `${mode}${writers}`)));
    } catch (e) {
      return { mode, writers, error: (e as Error).message.slice(0, 120) };
    }
    const wall = performance.now() - start;
    const rows = writers * linesPerWriter;
    return { mode, writers, rows, wallMs: Math.round(wall * 10) / 10, linesPerSec: Math.round((rows / (wall / 1000)) * 10) / 10 };
  }

  const results: Record<string, unknown> = {};
  // warmup all shapes once
  for (const [m, w] of [['serial', 1], ['serial', 4], ['batch', 1], ['batch', 4]] as const) await probe(m, w, 31);
  results.serial1 = await probe('serial', 1, 31);
  results.batch1 = await probe('batch', 1, 31);
  results.serial4 = await probe('serial', 4, 31);
  results.batch4 = await probe('batch', 4, 31);

  output.methodology = 'interaction measurement: 31-line settlement-line persist per writer (the production envelope shape from artifact 11), serial-row vs single-batch-31 textures x 1/4 concurrent writers, warm, all rolled back. throughput in lines/sec. distinct writers share statement ids rarely (8 distinct) — exclusion/lock contention partially representative; registered honestly.';
  output.arrangementDisposition = 'all inserts rolled back; production RLS; no policy variants';
  output.results = results;

  const get = (k: string) => (results[k] as { linesPerSec?: number }).linesPerSec ?? 0;
  const s1 = get('serial1'), b1 = get('batch1'), s4 = get('serial4'), b4 = get('batch4');
  output.compoundAnalysis = {
    batchingMultiplier1w: s1 ? Math.round((b1 / s1) * 100) / 100 : null,
    parallelMultiplierSerial: s1 ? Math.round((s4 / s1) * 100) / 100 : null,
    compoundObserved: s1 ? Math.round((b4 / s1) * 100) / 100 : null,
    compoundPredictedIndependent: s1 ? Math.round((b1 / s1) * (s4 / s1) * 100) / 100 : null,
    interactionVerdict: 'see artifact'
  };

  await writeFile('latency-round11-write-compound.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN');
  console.log('serial1', results.serial1);
  console.log('batch1', results.batch1);
  console.log('serial4', results.serial4);
  console.log('batch4', results.batch4);
  console.log('compound', output.compoundAnalysis);
  await mgmt.end();
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
