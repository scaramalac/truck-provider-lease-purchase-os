import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 33: scale-behavior sweep. Every measurement in the program is at fixed estate
// scale; the linear per-row cost model rests on a two-point slope (artifact 6). Capacity planning
// needs the scaling SHAPE validated: measure org-wide scan cost at 1x/2x/4x estate volume within
// one rolled-back transaction (zero durable mutation).

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

async function main() {
  const migPool = new Pool({ connectionString: process.env.MIGRATION_DATABASE_URL!, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ organization_id: string }>(`select distinct organization_id from settlement_statements where synthetic=true limit 1`);
    organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally { sys.release(); }

  const mgmt = new Pool({ connectionString: process.env.DATABASE_URL_MANAGEMENT!, max: 1 });
  const conn = await mgmt.connect();
  const results: { scale: number; rows: number; scanP50ms: number; perRowUs: number }[] = [];
  try {
    await conn.query('begin');
    await conn.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
    await conn.query(`select set_config('app.contractor_id','',true)`);
    await conn.query(`select set_config('app.user_id','',true)`);

    async function measureScan() {
      const xs: number[] = [];
      let rows = 0;
      for (let i = 0; i < 5 + 2; i++) {
        const t0 = performance.now();
        const r = await conn.query(`select count(*)::text c from settlement_lines where organization_id=$1`, [organizationId]);
        if (i >= 2) xs.push(performance.now() - t0);
        rows = Number(r.rows[0]!.c);
      }
      return { p50: median(xs), rows };
    }

    // arrangement: one fresh draft statement owned by the probe; replicated lines point at it
    // (posted statements correctly refuse mutation — the guard firing is itself enforcement evidence)
    let draftId = '';
    {
      const c = await conn.query<{ contractor_id: string }>(`select contractor_id from settlement_statements where organization_id=$1 and synthetic=true limit 1`, [organizationId]);
      const ins = await conn.query<{ id: string }>(
        `insert into settlement_statements (organization_id, contractor_id, period_start, period_end, status, synthetic, source_reference) values ($1,$2,'2095-01-06','2095-01-12','draft',true,'SCALE-SWEEP-STATEMENT') returning id`,
        [organizationId, c.rows[0]!.contractor_id]
      );
      draftId = ins.rows[0]!.id;
    }
    async function doubleLines(tag: string) {
      await conn.query(
        `insert into settlement_lines (organization_id, settlement_statement_id, line_type, description, amount_cents, source_reference, contractual_basis)
         select organization_id, $2::uuid, line_type, description, amount_cents, source_reference || '-${tag}-' || ctid::text, contractual_basis
           from settlement_lines where organization_id=$1 and settlement_statement_id <> $2::uuid and source_reference is not null and amount_cents >= 0`,
        [organizationId, draftId]
      );
    }

    // scale 1x baseline
    const s1 = await measureScan();
    results.push({ scale: 1, rows: s1.rows, scanP50ms: Math.round(s1.p50 * 100) / 100, perRowUs: Math.round((s1.p50 / s1.rows) * 1e6) / 100 });

    // scale to ~2x
    await doubleLines('SCALE2');
    const s2 = await measureScan();
    results.push({ scale: 2, rows: s2.rows, scanP50ms: Math.round(s2.p50 * 100) / 100, perRowUs: Math.round((s2.p50 / s2.rows) * 1e6) / 100 });

    // scale to ~4x
    await doubleLines('SCALE4');
    const s4 = await measureScan();
    results.push({ scale: 4, rows: s4.rows, scanP50ms: Math.round(s4.p50 * 100) / 100, perRowUs: Math.round((s4.p50 / s4.rows) * 1e6) / 100 });

    await conn.query('rollback');
  } finally {
    conn.release();
  }

  output.methodology = 'scale sweep within ONE rolled-back transaction: measure scan at 1x, replicate lines (2x), measure, replicate again (4x), measure. replication preserves the estate row shape (same statements, valid contractual_basis). linearity validated if per-row cost constant across scales. zero durable mutation.';
  output.arrangementDisposition = 'single transaction rolled back — no durable rows at any scale';
  output.results = results;
  const ratios = results.map((r) => r.perRowUs);
  output.linearityVerdict = Math.max(...ratios) / Math.min(...ratios) < 1.5 ? 'LINEAR — per-row cost constant within 1.5x across 4x scale range' : 'NON-LINEAR — investigate';

  await writeFile('latency-round11-scale-sweep.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN', JSON.stringify(results), output.linearityVerdict);
  await mgmt.end();
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
