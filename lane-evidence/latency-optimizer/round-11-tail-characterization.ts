import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 20: tail-latency characterization. The mission specification asked for
// p50/p95/p99; the cost-anatomy series reported p50 throughout (appropriate for species isolation)
// but the adjudicator's capacity-planning input requires the tail. This artifact measures the full
// percentile spread on the canonical read/write shapes under production RLS enforcement.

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
  let contractorA = '';
  let statementId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ id: string; contractor_id: string; organization_id: string }>(`select id, contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 1`);
    statementId = c.rows[0]!.id;
    contractorA = c.rows[0]!.contractor_id;
    organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally {
    sys.release();
  }

  const REPS = 40;
  const SHAPES: [string, string, string, unknown[]][] = [
    ['contractor', 'detail_lines_indexed', `select count(*)::text c, coalesce(sum(amount_cents),0)::text s from settlement_lines where organization_id=$1 and settlement_statement_id=$2`, []],
    ['contractor', 'list_statements_indexed', `select count(*)::text c from settlement_statements where organization_id=$1 and contractor_id=$2`, []],
    ['management', 'org_lines_scan', `select count(*)::text c from settlement_lines where organization_id=$1`, []],
    ['management', 'statements_list_100', `select count(*)::text c from (select id from settlement_statements where organization_id=$1 order by created_at desc limit 100) t`, []]
  ];

  const results: Record<string, unknown> = {};

  for (const [actorLabel, shapeName, sql] of SHAPES) {
    const pool = new Pool({ connectionString: actorLabel === 'contractor' ? process.env.DATABASE_URL_CONTRACTOR! : process.env.DATABASE_URL_MANAGEMENT!, max: 1 });
    const c = await pool.connect();
    try {
      await c.query('begin');
      await c.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
      await c.query(`select set_config('app.contractor_id',$1,true)`, [actorLabel === 'contractor' ? contractorA : '']);
      await c.query(`select set_config('app.user_id',$1,true)`, ['']);
      const params = shapeName.startsWith('detail') ? [organizationId, statementId]
        : shapeName.startsWith('list') ? [organizationId, contractorA]
        : [organizationId];
      const xs: number[] = [];
      for (let i = 0; i < REPS + 3; i++) {
        const t0 = performance.now();
        await c.query(sql, params);
        if (i >= 3) xs.push(performance.now() - t0);
      }
      await c.query('rollback');
      results[`${actorLabel}/${shapeName}`] = {
        reps: REPS,
        p50ms: Math.round(pct(xs, 50) * 100) / 100,
        p95ms: Math.round(pct(xs, 95) * 100) / 100,
        p99ms: Math.round(pct(xs, 99) * 100) / 100,
        minms: Math.round(Math.min(...xs) * 100) / 100,
        maxms: Math.round(Math.max(...xs) * 100) / 100,
        tailRatio95over50: Math.round((pct(xs, 95) / pct(xs, 50)) * 100) / 100
      };
    } finally {
      c.release();
      await pool.end();
    }
  }

  // write-path tail: serial31 envelope under management+RLS
  const mgmt = new Pool({ connectionString: process.env.DATABASE_URL_MANAGEMENT!, max: 1 });
  const mc = await mgmt.connect();
  try {
    await mc.query('begin');
    await mc.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
    await mc.query(`select set_config('app.contractor_id','',true)`);
    await mc.query(`select set_config('app.user_id','',true)`);
    // pre-create statement shells for insert measurement (rolled back)
    const xs: number[] = [];
    for (let i = 0; i < 12; i++) {
      const t0 = performance.now();
      await mc.query(`insert into settlement_statements (organization_id, contractor_id, period_start, period_end, status, synthetic, source_reference) values ($1,$2,('2099-01-01'::date + $4*7),('2099-01-01'::date + $4*7 + 6),'draft',true,$3) returning id`, [organizationId, contractorA, 'TAILPROBE-' + i, i]);
      const dt = performance.now() - t0;
      if (i >= 2) xs.push(dt);
    }
    await mc.query('rollback');
    results['management/statement_insert_tail'] = {
      reps: xs.length,
      note: 'per-insert latency distribution, 10 measured reps (insert volume limited by rollback-window cost)',
      p50ms: Math.round(pct(xs, 50) * 100) / 100,
      p95ms: Math.round(pct(xs, 95) * 100) / 100,
      minms: Math.round(Math.min(...xs) * 100) / 100,
      maxms: Math.round(Math.max(...xs) * 100) / 100,
      tailRatio95over50: Math.round((pct(xs, 95) / pct(xs, 50)) * 100) / 100
    };
  } finally {
    mc.release();
    await mgmt.end();
  }

  output.methodology = 'p50/p95/p99 from 40 measured reps after 3 warmup, same-session GUC context per lib/db.ts texture, production RLS enforcement (no policy variants). write-path tail from 10 reps within one rolled-back transaction. p99 at n=40 is the max-order-statistic neighborhood — registered honestly as approximate.';
  output.arrangementDisposition = 'read-only probes rolled back; insert probes rolled back within transaction; zero durable writes';
  output.results = results;

  await writeFile('latency-round11-tail-characterization.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN');
  for (const [k, v] of Object.entries(results)) {
    const r = v as { p50ms: number; p95ms: number; p99ms?: number; maxms: number; tailRatio95over50: number };
    console.log(k.padEnd(42), 'p50', String(r.p50ms).padEnd(9), 'p95', String(r.p95ms).padEnd(9), 'p99/max', String(r.p99ms ?? '-').padEnd(8), String(r.maxms).padEnd(8), 'ratio95/50', r.tailRatio95over50);
  }
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
