import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 37: performance-portal anatomy — the last un-anatomized contractor surface.
// 7 queries byte-copied from app/portal/performance/page.tsx; the contractor-scoped read texture
// against the 123k-row org-only genus table pair.

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

async function main() {
  const migPool = new Pool({ connectionString: process.env.MIGRATION_DATABASE_URL!, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '', contractorA = '', snapshotId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ id: string; contractor_id: string; organization_id: string }>(`select id, contractor_id, organization_id from performance_score_snapshots where subject_type='contractor' order by period_end desc limit 1`);
    if (c.rows[0]) { snapshotId = c.rows[0].id; contractorA = c.rows[0].contractor_id; organizationId = c.rows[0].organization_id; }
    await sys.query('rollback');
  } finally { sys.release(); }
  if (!snapshotId) { console.log('NO-SNAPSHOT-PROBE-AVAILABLE'); process.exit(1); }

  const QUERIES: [string, string, unknown[]][] = [
    ['current_snapshot', `select id,period_start::text,period_end::text,raw_score::text,final_score::text,grade,classification,safety_ceiling::text,coverage_percent::text,rating_status,lower_bound_score::text,upper_bound_score::text from performance_score_snapshots where organization_id=$1 and contractor_id=$2 and subject_type='contractor' and period_type='rolling_90' order by period_end desc limit 1`, []],
    ['metric_results', `select id,category_code,metric_code,max_points::text,earned_points::text,confidence_status,improvement_explanation,observed_value::text,numerator::text,denominator::text from performance_metric_results where organization_id=$1 and snapshot_id=$2 order by category_code,metric_code`, []],
    ['history_24', `select * from (select period_end::text,final_score::text,coverage_percent::text from performance_score_snapshots where organization_id=$1 and contractor_id=$2 and subject_type='contractor' and period_type='rolling_90' order by period_end desc limit 24) t order by t.period_end`, []],
    ['driver_scores', `select ss.id,d.display_name,ss.final_score::text,ss.grade,ss.rating_status,ss.coverage_percent::text from performance_score_snapshots ss join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id where ss.organization_id=$1 and ss.contractor_id=$2 and ss.subject_type='driver' and ss.period_type='rolling_90' and ss.period_end=(select max(period_end) from performance_score_snapshots where organization_id=$1 and contractor_id=$2 and subject_type='driver' and period_type='rolling_90') order by d.display_name`, []],
    ['coaching', `select id,coaching_type,plan_classification,identified_issue,applicable_standard,agreed_corrective_action,target_completion_date::text,status,measured_improvement from performance_coaching_plans where organization_id=$1 and contractor_id=$2 order by created_at desc limit 10`, []],
    ['protected_count', `select count(*)::text count from performance_availability_records where organization_id=$1 and contractor_id=$2 and scoring_treatment='excluded_protected'`, []],
    ['disputes', `select id,status,disagreement_text,decision_text,created_at::text from performance_score_disputes where organization_id=$1 and contractor_id=$2 order by created_at desc limit 8`, []]
  ];

  const pool = new Pool({ connectionString: process.env.DATABASE_URL_CONTRACTOR!, max: 1 });
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
    await client.query(`select set_config('app.contractor_id',$1,true)`, [contractorA]);
    await client.query(`select set_config('app.user_id','',true)`);

    const results: Record<string, { p50ms: number; rows: number; share?: number }> = {};
    const REPS = 9;
    for (const [name, sql] of QUERIES) {
      const params = name === 'metric_results' ? [organizationId, snapshotId] : [organizationId, contractorA];
      const xs: number[] = [];
      let rows = -1;
      for (let i = 0; i < REPS + 2; i++) {
        const t0 = performance.now();
        try { const r = await client.query(sql, params); rows = r.rowCount ?? 0; } catch { rows = -2; }
        if (i >= 2) xs.push(performance.now() - t0);
      }
      results[name] = { p50ms: Math.round(median(xs) * 100) / 100, rows };
    }
    const envXs: number[] = [];
    for (let i = 0; i < 7; i++) {
      const t0 = performance.now();
      for (const [name, sql] of QUERIES) {
        const params = name === 'metric_results' ? [organizationId, snapshotId] : [organizationId, contractorA];
        await client.query(sql, params).catch(() => undefined);
      }
      if (i >= 2) envXs.push(performance.now() - t0);
    }
    await client.query('rollback');

    const total = Object.values(results).reduce((a, b) => a + b.p50ms, 0);
    for (const k of Object.keys(results)) results[k]!.share = Math.round((results[k]!.p50ms / total) * 1000) / 10;
    const ranked = Object.entries(results).sort((a, b) => b[1].p50ms - a[1].p50ms);
    output.methodology = 'byte-copied production queries from app/portal/performance/page.tsx, contractor runtime role, production RLS, 9 reps + 2 warmup. probe = most recent contractor snapshot estate row.';
    output.perQuery = Object.fromEntries(ranked);
    output.sumOfParts = Math.round(total * 100) / 100;
    output.envelopeCompositeP50ms = Math.round(median(envXs) * 100) / 100;
    await writeFile('latency-round11-perf-portal-anatomy.json', JSON.stringify(output, null, 2));
    console.log('WRITTEN composite', output.envelopeCompositeP50ms, 'sum', output.sumOfParts);
    for (const [k, v] of ranked) console.log(k.padEnd(20), String(v.p50ms).padEnd(8), 'rows', String(v.rows).padEnd(4), v.share + '%');
  } finally {
    client.release();
    await pool.end();
    await migPool.end();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
