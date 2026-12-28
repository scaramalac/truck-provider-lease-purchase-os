import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';
import { HOME_QUERIES } from './portal-home-queries';

// Round-11 artifact 23: portal home-envelope anatomy. Artifact 1 measured the 22-query serial
// envelope total (p50 85ms); the per-query decomposition was never published. This artifact
// measures each production query byte-exactly as the portal issues it, ranked by contribution —
// mapping repair leverage onto the user-experience surface.

const MIG = process.env.MIGRATION_DATABASE_URL!;

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

async function main() {
  const migPool = new Pool({ connectionString: MIG, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '';
  let contractorA = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ contractor_id: string; organization_id: string }>(`select distinct contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 1`);
    contractorA = c.rows[0]!.contractor_id;
    organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally {
    sys.release();
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL_CONTRACTOR!, max: 1 });
  const client = await pool.connect();
  const results: Record<string, { p50ms: number; rows: number; share?: number }> = {};
  try {
    await client.query('begin');
    await client.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
    await client.query(`select set_config('app.contractor_id',$1,true)`, [contractorA]);
    await client.query(`select set_config('app.user_id','',true)`);

    const REPS = 9;
    for (const [name, sql, paramMode] of HOME_QUERIES) {
      const params = paramMode === 'co' ? [contractorA, organizationId] : [organizationId];
      const xs: number[] = [];
      let rows = -1;
      for (let i = 0; i < REPS + 2; i++) {
        const t0 = performance.now();
        try {
          const r = await client.query(sql, params);
          rows = r.rowCount ?? 0;
        } catch (e) {
          rows = -2;
          void e;
        }
        if (i >= 2) xs.push(performance.now() - t0);
      }
      results[name] = { p50ms: Math.round(median(xs) * 100) / 100, rows };
    }

    // composite serial envelope timing (production texture: one query after another)
    const envXs: number[] = [];
    for (let i = 0; i < 7; i++) {
      const t0 = performance.now();
      for (const [, sql, paramMode] of HOME_QUERIES) {
        const params = paramMode === 'co' ? [contractorA, organizationId] : [organizationId];
        await client.query(sql, params).catch(() => undefined);
      }
      if (i >= 2) envXs.push(performance.now() - t0);
    }
    await client.query('rollback');

    const total = Object.values(results).reduce((a, b) => a + b.p50ms, 0);
    for (const k of Object.keys(results)) {
      results[k]!.share = Math.round((results[k]!.p50ms / total) * 1000) / 10;
    }
    const ranked = Object.entries(results).sort((a, b) => b[1].p50ms - a[1].p50ms);

    output.methodology = 'byte-exact production home queries (scripts/portal-home-queries.ts extracted verbatim from app/portal/page.tsx), contractor runtime role, production RLS, 9 reps + 2 warmup per query, serial same-session texture. envelope composite = serial iteration as production renders. rowCount -2 = query error (registered).';
    output.arrangementDisposition = 'read-only, rolled back; no variants';
    output.perQuery = Object.fromEntries(ranked);
    output.sumOfParts = Math.round(total * 100) / 100;
    output.envelopeCompositeP50ms = Math.round(median(envXs) * 100) / 100;
    output.envelopeCompositeSamplesMs = envXs.map((x) => Math.round(x * 10) / 10);

    await writeFile('latency-round11-envelope-anatomy.json', JSON.stringify(output, null, 2));
    console.log('WRITTEN composite-p50', output.envelopeCompositeP50ms, 'sum-of-parts', output.sumOfParts);
    for (const [k, v] of ranked.slice(0, 10)) {
      console.log(k.padEnd(38), String(v.p50ms).padEnd(8), 'rows', String(v.rows).padEnd(5), 'share', v.share + '%');
    }
  } finally {
    client.release();
    await pool.end();
    await migPool.end();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
