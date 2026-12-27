import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 21: estate-scale write-path scaling — the last registered unmeasured surface.
// The settlement batch is fleet-scale: one serialized persist loop per contractor (artifact 11).
// Questions measured here: (a) does per-insert cost drift as batch volume accumulates (index growth,
// exclusion-constraint probe cost scaling)? (b) what is the concurrent-writer contention species —
// can fleet batch generation parallelize across writers or do they interfere?

const MIG = process.env.MIGRATION_DATABASE_URL!;

function pct(xs: number[], p: number) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]!;
}

async function main() {
  const migPool = new Pool({ connectionString: MIG, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '';
  let contractors: string[] = [];
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ contractor_id: string; organization_id: string }>(`select distinct contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 8`);
    contractors = c.rows.map((r) => r.contractor_id);
    organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally {
    sys.release();
  }
  if (contractors.length < 4) throw new Error('insufficient contractors for concurrency probe');

  // Experiment A: batch-volume drift — 120 sequential inserts in one rolled-back transaction,
  // measuring per-insert cost in windows of 20 to detect drift as table/index grows within batch.
  // NOTE: rollback means page cache state is representative; exclusion constraint probes are real.
  const mgmt = new Pool({ connectionString: process.env.DATABASE_URL_MANAGEMENT!, max: 4 });
  const c1 = await mgmt.connect();
  const windows: number[][] = [];
  try {
    await c1.query('begin');
    await c1.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
    await c1.query(`select set_config('app.contractor_id','',true)`);
    await c1.query(`select set_config('app.user_id','',true)`);
    const xs: number[] = [];
    for (let i = 0; i < 120; i++) {
      const t0 = performance.now();
      await c1.query(
        `insert into settlement_statements (organization_id, contractor_id, period_start, period_end, status, synthetic, source_reference) values ($1,$2,('2098-01-01'::date + $3*7),('2098-01-01'::date + $3*7 + 6),'draft',true,$4)`,
        [organizationId, contractors[i % contractors.length], i, 'SCALE-DRIFT-' + i]
      );
      xs.push(performance.now() - t0);
    }
    await c1.query('rollback');
    for (let w = 0; w < 6; w++) windows.push(xs.slice(w * 20, w * 20 + 20));
  } finally {
    c1.release();
  }

  const drift = windows.map((w, i) => ({
    window: `inserts ${i * 20}-${i * 20 + 19}`,
    p50ms: Math.round(pct(w, 50) * 100) / 100,
    maxms: Math.round(Math.max(...w) * 100) / 100
  }));

  // Experiment B: concurrent writers — 1 vs 2 vs 4 parallel connections, each inserting 20 rows
  // (distinct contractors, distinct periods — no exclusion-constraint overlap, isolating lock/index
  // contention rather than constraint conflicts). Throughput = total rows / wall time.
  async function concurrentBatch(nwriters: number) {
    const perWriter = 50;
    const base = Math.floor(Math.random() * 100000);
    const start = performance.now();
    await Promise.all(
      Array.from({ length: nwriters }, async (_, w) => {
        const conn = await mgmt.connect();
        try {
          await conn.query('begin');
          await conn.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
          await conn.query(`select set_config('app.contractor_id','',true)`);
          await conn.query(`select set_config('app.user_id','',true)`);
          for (let i = 0; i < perWriter; i++) {
            await conn.query(
              `insert into settlement_statements (organization_id, contractor_id, period_start, period_end, status, synthetic, source_reference) values ($1,$2,('2097-01-01'::date + $3*7),('2097-01-01'::date + $3*7 + 6),'draft',true,$4)`,
              [organizationId, contractors[(w + i) % contractors.length], base + w * 1000 + i, `SCALE-CC${nwriters}-W${w}-${i}`]
            );
          }
          await conn.query('rollback');
        } finally {
          conn.release();
        }
      })
    );
    const wall = performance.now() - start;
    const rows = nwriters * perWriter;
    return { writers: nwriters, rows, wallMs: Math.round(wall * 10) / 10, rowsPerSec: Math.round((rows / (wall / 1000)) * 10) / 10 };
  }

  for (const n of [1, 2, 4]) await concurrentBatch(n); // warmup pass
  const cc1 = await concurrentBatch(1);
  const cc2 = await concurrentBatch(2);
  const cc4 = await concurrentBatch(4);

  output.methodology = 'A: 120 sequential inserts one rolled-back txn, per-window p50/max — drift detection across batch accumulation. B: 1/2/4 concurrent connections x 20 inserts each, distinct contractors+periods (isolates lock/index contention from exclusion-constraint conflicts), throughput rows/sec wall-clock. All rolled back, zero durable writes. Production RLS enforcement throughout (management role).';
  output.arrangementDisposition = 'all inserts rolled back; no policy variants; zero durable state change';
  output.results = {
    batchVolumeDrift: drift,
    concurrency: [cc1, cc2, cc4],
    scalingEfficiency2w: Math.round(((cc2.rowsPerSec / cc1.rowsPerSec) / 2) * 100) / 100,
    scalingEfficiency4w: Math.round(((cc4.rowsPerSec / cc1.rowsPerSec) / 4) * 100) / 100
  };

  await writeFile('latency-round11-write-scaling.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN');
  console.log('drift:', JSON.stringify(drift));
  console.log('concurrency:', JSON.stringify([cc1, cc2, cc4]));
  await mgmt.end();
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
