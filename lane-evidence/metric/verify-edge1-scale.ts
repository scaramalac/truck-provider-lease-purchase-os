// EDGE-1 scale re-measurement: on the seeded disposable DB, baseline-hash the
// rolling_365 snapshots, then time a full recompute on a scratch clone and
// verify bit-identical output. Exact commands:
//   createdb -T lpos_metric_v2 lpos_metric_v2verify   (then drop append-only triggers there)
//   VERIFY_DATABASE_URL=...lpos_metric_v2verify npx tsx verify-edge1-scale.ts
import crypto from 'node:crypto';
import { Pool } from 'pg';
import { calculatePerformanceSnapshots } from './lib/performance/calculation-service';

async function main() {
  const pool = new Pool({ connectionString: process.env.VERIFY_DATABASE_URL });
  const client = await pool.connect();
  try {
    const org = await client.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    const organizationId = org.rows[0]!.id;

    // pre-state: rolling_365 must be empty in the scratch clone (caller deletes first)
    const pre = await client.query<{ c: string }>(`select count(*)::text c from performance_score_snapshots where organization_id=$1 and period_type='rolling_365'`, [organizationId]);
    console.log('pre rolling_365 count:', pre.rows[0]!.c);

    const t0 = Date.now();
    const result = await calculatePerformanceSnapshots(client, organizationId, { periodType: 'rolling_365' });
    const ms = Date.now() - t0;
    console.log('recompute result:', JSON.stringify(result), `in ${(ms / 1000).toFixed(1)}s`);

    const rows = await client.query<{ snap: string; metric_code: string; calc: string }>(
      `select ss.subject_type || '|' || coalesce(ss.contractor_id::text,'') || '|' || coalesce(ss.driver_id::text,'') || '|' || ss.period_end::text snap,
         mr.metric_code,
         (mr.earned_points::text || '|' || mr.lost_points::text || '|' || mr.numerator::text || '|' || mr.denominator::text || '|' ||
          coalesce(mr.observed_value::text,'') || '|' || coalesce(mr.applied_recency_weight::text,'') || '|' || mr.confidence_status || '|' ||
          coalesce(mr.exclusion_reason,'') || '|' || ss.calculation_hash::text) calc
       from performance_metric_results mr join performance_score_snapshots ss on ss.id=mr.snapshot_id
       where mr.organization_id=$1 and ss.period_type='rolling_365' order by 1, 2`,
      [organizationId]
    );
    const hash = crypto.createHash('md5');
    for (const r of rows.rows) hash.update(`${r.snap}|${r.metric_code}|${r.calc}\n`);
    const snaps = await client.query<{ c: string }>(`select count(*)::text c from performance_score_snapshots where organization_id=$1 and period_type='rolling_365'`, [organizationId]);
    console.log('post rolling_365 snapshots:', snaps.rows[0]!.c, 'results:', rows.rows.length, 'md5:', hash.digest('hex'));
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
