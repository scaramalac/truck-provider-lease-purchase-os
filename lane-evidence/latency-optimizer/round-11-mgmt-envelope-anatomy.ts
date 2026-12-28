import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 24: MANAGEMENT executive-dashboard envelope anatomy — the parallel of artifact 23
// for the management plane. Artifact 14 measured management exposure on scans in isolation; the
// executive dashboard is the actual management user-experience surface: ~22 queries, mostly org-wide
// scans with zero index-visibility escape. Queries byte-copied from app/(authenticated)/dashboard/page.tsx.

const MIG = process.env.MIGRATION_DATABASE_URL!;

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

const QUERIES: [string, string][] = [
  ['contractors_count', `select count(*)::text total,count(*) filter(where status='active')::text active from contractors where synthetic=true`],
  ['equipment_count', `select count(*)::text total,count(*) filter(where status='assigned')::text assigned,count(*) filter(where status='available')::text available from equipment_units where synthetic=true`],
  ['config_version', 'select version,status,config_hash,terms from business_config_versions order by created_at desc limit 1'],
  ['integrations', 'select provider,status,environment from integration_connections order by created_at desc limit 1'],
  ['gates_grouped', 'select status,count(*)::text count from launch_gates group by status order by status'],
  ['gates_operational', 'select code,status,required,launch_gate_approved(organization_id,code) operationally_approved from launch_gates'],
  ['documents_count', 'select count(*)::text count from document_objects'],
  ['open_workflows', `select count(*)::text count from workflow_instances where status in ('open','in_progress','blocked')`],
  ['equipment_schedules', `select ps.id,ps.agreed_equipment_value_cents,ps.initial_payment_cents,a.total_landed_cost_cents from purchase_schedules ps left join equipment_acquisition_records a on a.id=ps.equipment_acquisition_record_id and a.organization_id=ps.organization_id where ps.in_house_financing=true`],
  ['equipment_payments', `select purchase_schedule_id,coalesce(sum(amount_cents),0)::text amount,coalesce(sum(principal_cents),0)::text principal,coalesce(sum(interest_cents+fee_cents),0)::text financing_income from purchase_payment_events group by purchase_schedule_id`],
  ['acquisition_totals', `select count(*)::text count,coalesce(sum(total_landed_cost_cents),0)::text landed,coalesce(sum(fair_market_value_cents),0)::text sale_value,coalesce(sum(auction_purchase_price_cents),0)::text auction from equipment_acquisition_records`],
  ['credit_exposure', `select (with ranked_ecl as (select expected_credit_loss_cents,row_number() over (partition by coalesce(purchase_schedule_id::text,'portfolio') order by assessment_date desc,created_at desc) rn from equipment_credit_loss_assessments) select coalesce(sum(expected_credit_loss_cents),0) from ranked_ecl where rn=1)::text ecl,(select coalesce(sum(amount_due_cents),0) from equipment_financing_delinquency_events where status in ('open','defaulted'))::text delinquent,(select coalesce(sum(cost_cents),0) from equipment_repossession_recovery_events)::text recovery_costs`],
  ['settlement_totals', `select count(*)::text statements,coalesce(sum(gross_linehaul_cents),0)::text freight,coalesce(sum(contractor_compensation_cents),0)::text compensation,coalesce(sum(net_settlement_cents),0)::text net,count(*) filter(where net_settlement_cents < 0)::text negative,coalesce(sum(gross_linehaul_cents) filter(where date_part('year',period_end)=date_part('year',current_date)),0)::text ytd_freight,coalesce(sum(gross_linehaul_cents) filter(where date_trunc('month',period_end)=date_trunc('month',current_date)),0)::text month_freight from settlement_statements where status='posted'`],
  ['monthly_settlements', `with monthly as (select date_trunc('month',period_end)::date month_start,coalesce(sum(gross_linehaul_cents),0)::numeric freight_revenue,coalesce(sum(contractor_compensation_cents),0)::numeric contractor_compensation,coalesce(sum(net_settlement_cents),0)::numeric net_settlement,count(*) filter(where net_settlement_cents < 0)::numeric negative_settlements from settlement_statements where status='posted' group by 1 order by 1 desc limit 12) select to_char(month_start,'Mon YY') month_label,freight_revenue::text,contractor_compensation::text,net_settlement::text,negative_settlements::text from monthly order by month_start asc`],
  ['escrow_rows', `select a.account_type,coalesce(sum(coalesce(t.principal_effect_cents,0)+coalesce(t.interest_effect_cents,0)),0)::text balance from escrow_accounts a left join escrow_transactions t on t.escrow_account_id=a.id and t.organization_id=a.organization_id group by a.account_type order by a.account_type`],
  ['ancillary_rows', `select c.category,coalesce(sum(e.commercial_revenue_cents+e.commission_revenue_cents+e.referral_revenue_cents),0)::text revenue,coalesce(sum(e.direct_cost_cents+e.incremental_administration_cost_cents),0)::text cost,coalesce(sum(e.net_contribution_cents),0)::text contribution from ancillary_service_charge_events e join ancillary_service_catalog c on c.id=e.service_catalog_id and c.organization_id=e.organization_id where e.status in ('authorized','invoiced','settled','paid','refunded','disputed') group by c.category order by contribution desc`],
  ['ancillary_totals', `select coalesce(sum(commercial_revenue_cents+commission_revenue_cents+referral_revenue_cents),0)::text revenue,coalesce(sum(net_contribution_cents),0)::text contribution,count(*)::text events from ancillary_service_charge_events where status in ('authorized','invoiced','settled','paid','refunded','disputed')`],
  ['maintenance_due', `select count(*)::text count,coalesce(sum(projected_amount_cents),0)::text amount from maintenance_projected_obligations where status='projected' and projected_date between current_date and current_date + interval '30 days'`],
  ['open_disputes', `select count(*)::text count,count(*) filter(where priority='urgent')::text urgent from contractor_disputes where status in ('open','under_review','resolution_proposed')`],
  ['ownership', `select count(*)::text schedules,count(*) filter(where status='active')::text active,count(*) filter(where status='completed')::text completed from purchase_schedules`],
  ['latest_kpis', `select d.metric_key,d.name,d.target_text,s.value_text,s.data_quality_status,s.period_end::text from kpi_metric_definitions d left join lateral (select value_text,data_quality_status,period_end from kpi_snapshots snap where snap.metric_definition_id=d.id and snap.organization_id=d.organization_id order by period_end desc,computed_at desc limit 1) s on true where d.active=true order by d.category,d.name limit 12`]
];

async function main() {
  const migPool = new Pool({ connectionString: MIG, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ organization_id: string }>(`select distinct organization_id from settlement_statements where synthetic=true limit 1`);
    organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally {
    sys.release();
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL_MANAGEMENT!, max: 1 });
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
    await client.query(`select set_config('app.contractor_id','',true)`);
    await client.query(`select set_config('app.user_id','',true)`);

    const results: Record<string, { p50ms: number; rows: number; share?: number }> = {};
    const REPS = 7;
    for (const [name, sql] of QUERIES) {
      const xs: number[] = [];
      let rows = -1;
      for (let i = 0; i < REPS + 2; i++) {
        const t0 = performance.now();
        try {
          const r = await client.query(sql);
          rows = r.rowCount ?? 0;
        } catch {
          rows = -2;
        }
        if (i >= 2) xs.push(performance.now() - t0);
      }
      results[name] = { p50ms: Math.round(median(xs) * 100) / 100, rows };
    }

    const envXs: number[] = [];
    for (let i = 0; i < 5; i++) {
      const t0 = performance.now();
      for (const [, sql] of QUERIES) {
        await client.query(sql).catch(() => undefined);
      }
      if (i >= 1) envXs.push(performance.now() - t0);
    }
    await client.query('rollback');

    const total = Object.values(results).reduce((a, b) => a + b.p50ms, 0);
    for (const k of Object.keys(results)) results[k]!.share = Math.round((results[k]!.p50ms / total) * 1000) / 10;
    const ranked = Object.entries(results).sort((a, b) => b[1].p50ms - a[1].p50ms);

    output.methodology = 'byte-copied production executive-dashboard queries from app/(authenticated)/dashboard/page.tsx, management runtime role, production RLS, 7 reps + 2 warmup. users/notifications queries omitted (session-token dependency) — registered omission. envelope composite = serial iteration as production renders within withDbContext.';
    output.arrangementDisposition = 'read-only, rolled back; no variants';
    output.perQuery = Object.fromEntries(ranked);
    output.sumOfParts = Math.round(total * 100) / 100;
    output.envelopeCompositeP50ms = Math.round(median(envXs) * 100) / 100;
    output.envelopeSamplesMs = envXs.map((x) => Math.round(x * 10) / 10);

    await writeFile('latency-round11-mgmt-envelope.json', JSON.stringify(output, null, 2));
    console.log('WRITTEN composite-p50', output.envelopeCompositeP50ms, 'sum-of-parts', output.sumOfParts);
    for (const [k, v] of ranked.slice(0, 8)) {
      console.log(k.padEnd(26), String(v.p50ms).padEnd(9), 'rows', String(v.rows).padEnd(5), 'share', v.share + '%');
    }
  } finally {
    client.release();
    await pool.end();
    await migPool.end();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
