import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 25: settlement detail-page anatomy — the detail half of mission part 2
// (list/detail). 5-query serial envelope byte-copied from app/portal/settlements/[id]/page.tsx.

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

async function main() {
  const migPool = new Pool({ connectionString: process.env.MIGRATION_DATABASE_URL!, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '', contractorA = '', statementId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ id: string; contractor_id: string; organization_id: string }>(`select id, contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 1`);
    statementId = c.rows[0]!.id; contractorA = c.rows[0]!.contractor_id; organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally { sys.release(); }

  const QUERIES: [string, string, unknown[]][] = [
    ['statement_join', `select ss.*,c.legal_name,ss.period_start::text,ss.period_end::text,ss.payment_due_date::text,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id where ss.id=$1 and ss.organization_id=$2 and ss.contractor_id=$3`, []],
    ['lines_by_statement', `select id,line_type,description,amount_cents::text,contractual_basis,waterfall_tier,floor_deferral_id from settlement_lines where settlement_statement_id=$1 and organization_id=$2`, []],
    ['freight_by_statement', `select id,external_record_id,freight_date::text,linehaul_cents::text,accessorial_cents::text from freight_transactions where settlement_statement_id=$1 and organization_id=$2`, []],
    ['floor_deferral_balances', `select settlement_floor_deferral_id,source_line_type,waterfall_tier,dispute_status,description,contractual_basis,original_deferral_cents::text,recouped_cents::text,waived_or_cancelled_cents::text,amount_outstanding_cents::text,created_at::text from settlement_floor_deferral_open_balances where organization_id=$1 and origin_settlement_statement_id=$2 order by created_at,settlement_floor_deferral_id`, []],
    ['floor_recoupments', `select event_row.id,event_row.settlement_floor_deferral_id,event_row.amount_cents::text,event_row.source_reference,d.origin_settlement_statement_id,d.source_line_type,d.description deferral_description from settlement_floor_deferral_events event_row join settlement_floor_deferrals d on d.organization_id=event_row.organization_id and d.id=event_row.settlement_floor_deferral_id where event_row.organization_id=$1 and event_row.settlement_statement_id=$2 and event_row.event_type='recoupment' order by event_row.created_at,event_row.id`, []]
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
      const params = name === 'statement_join' ? [statementId, organizationId, contractorA]
        : (name === 'floor_deferral_balances' || name === 'floor_recoupments') ? [organizationId, statementId]
        : [statementId, organizationId];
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
        const params = name === 'statement_join' ? [statementId, organizationId, contractorA]
          : (name === 'floor_deferral_balances' || name === 'floor_recoupments') ? [organizationId, statementId]
          : [statementId, organizationId];
        await client.query(sql, params).catch(() => undefined);
      }
      if (i >= 2) envXs.push(performance.now() - t0);
    }
    await client.query('rollback');

    const total = Object.values(results).reduce((a, b) => a + b.p50ms, 0);
    for (const k of Object.keys(results)) results[k]!.share = Math.round((results[k]!.p50ms / total) * 1000) / 10;
    const ranked = Object.entries(results).sort((a, b) => b[1].p50ms - a[1].p50ms);

    output.methodology = 'byte-copied production detail-page queries from app/portal/settlements/[id]/page.tsx, contractor runtime role, production RLS, 9 reps + 2 warmup. ARRANGEMENT NOTE: scratch DB carries migration 0262 (the landed freight index repair) — measurements represent CURRENT post-repair production state, not pre-repair.';
    output.arrangementDisposition = 'read-only, rolled back; no variants';
    output.probeStatement = statementId;
    output.perQuery = Object.fromEntries(ranked);
    output.sumOfParts = Math.round(total * 100) / 100;
    output.envelopeCompositeP50ms = Math.round(median(envXs) * 100) / 100;
    output.envelopeSamplesMs = envXs.map((x) => Math.round(x * 10) / 10);

    await writeFile('latency-round11-detail-anatomy.json', JSON.stringify(output, null, 2));
    console.log('WRITTEN composite-p50', output.envelopeCompositeP50ms, 'sum-of-parts', output.sumOfParts);
    for (const [k, v] of ranked) console.log(k.padEnd(26), String(v.p50ms).padEnd(8), 'rows', String(v.rows).padEnd(5), 'share', v.share + '%');
  } finally {
    client.release();
    await pool.end();
    await migPool.end();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
