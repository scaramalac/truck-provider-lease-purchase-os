import './load-env';
import { mkdir, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { systemDb } from '@/lib/db';

type QueryCase = {
  name: string;
  sql: string;
  params?: unknown[];
};

type QueryResultEvidence = {
  name: string;
  iterations: number;
  rows: number;
  minMs: number;
  p50Ms: number;
  p95Ms: number;
  maxMs: number;
};

function percentile(values: number[], ratio: number) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)] ?? 0;
}

async function main() {
  const iterations = Number(process.env.PERFORMANCE_ITERATIONS ?? 20);
  const evidence = await systemDb(async (db) => {
    const organization = await db.query<{ id: string; legal_name: string }>('select id::text,legal_name from organizations order by created_at limit 1');
    const organizationId = organization.rows[0]?.id;
    if (!organizationId) throw new Error('no organization available for performance smoke test');
    for (const table of ['contractors', 'settlement_statements', 'journal_lines', 'escrow_transactions', 'purchase_schedule_installments', 'audit_events', 'kpi_snapshots', 'contractor_service_elections']) {
      await db.query(`analyze ${table}`);
    }
    const cases: QueryCase[] = [
      {
        name: 'dashboard synthetic master counts',
        sql: `select
          (select count(*)::int from contractors where organization_id=$1) contractors,
          (select count(*)::int from equipment_units where organization_id=$1) equipment,
          (select count(*)::int from contract_instances where organization_id=$1) contracts`,
        params: [organizationId]
      },
      {
        name: 'settlement index list',
        sql: `select s.id,c.legal_name,s.period_start,s.status,s.net_settlement_cents
          from settlement_statements s join contractors c on c.id=s.contractor_id and c.organization_id=s.organization_id
          where s.organization_id=$1 order by s.period_start desc limit 50`,
        params: [organizationId]
      },
      {
        name: 'journal balance aggregation',
        sql: `select coa.code,sum(jl.debit_cents)::text debits,sum(jl.credit_cents)::text credits
          from journal_lines jl
          join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id
          join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
          join chart_of_accounts coa on coa.id=la.chart_account_id and coa.organization_id=la.organization_id
          where jl.organization_id=$1 group by coa.code order by coa.code`,
        params: [organizationId]
      },
      {
        name: 'escrow reserve balances',
        sql: `select escrow_account_id::text,sum(principal_effect_cents)::text principal_cents,sum(interest_effect_cents)::text interest_cents
          from escrow_transactions where organization_id=$1 group by escrow_account_id`,
        params: [organizationId]
      },
      {
        name: 'ownership installment portfolio',
        sql: `select ps.id::text,count(*)::int installments,sum(pi.scheduled_amount_cents)::text scheduled_cents
          from purchase_schedules ps join purchase_schedule_installments pi on pi.purchase_schedule_id=ps.id and pi.organization_id=ps.organization_id
          where ps.organization_id=$1 group by ps.id`,
        params: [organizationId]
      },
      {
        name: 'audit search recent events',
        sql: `select id::text,action,entity_type,created_at from audit_events
          where organization_id=$1 order by created_at desc limit 100`,
        params: [organizationId]
      },
      {
        name: 'kpi snapshot retrieval',
        sql: `select ks.period_start,md.metric_key,ks.value_numeric::text
          from kpi_snapshots ks join kpi_metric_definitions md on md.id=ks.metric_definition_id and md.organization_id=ks.organization_id
          where ks.organization_id=$1 order by ks.period_start desc,md.metric_key limit 200`,
        params: [organizationId]
      },
      {
        name: 'ancillary service profitability',
        sql: `select sc.service_key,count(*)::int elections,sum(pv.contractor_price_cents)::text list_price_cents
          from contractor_service_elections cse
          join ancillary_service_catalog sc on sc.id=cse.service_catalog_id and sc.organization_id=cse.organization_id
          join ancillary_service_price_versions pv on pv.id=cse.price_version_id and pv.organization_id=cse.organization_id
          where cse.organization_id=$1 group by sc.service_key order by sc.service_key`,
        params: [organizationId]
      }
    ];
    const results: QueryResultEvidence[] = [];
    for (const queryCase of cases) {
      const timings: number[] = [];
      let rows = 0;
      for (let index = 0; index < iterations; index += 1) {
        const start = performance.now();
        const result = await db.query(queryCase.sql, queryCase.params ?? []);
        timings.push(performance.now() - start);
        rows = result.rowCount ?? result.rows.length;
      }
      results.push({
        name: queryCase.name,
        iterations,
        rows,
        minMs: Number(Math.min(...timings).toFixed(2)),
        p50Ms: Number(percentile(timings, 0.5).toFixed(2)),
        p95Ms: Number(percentile(timings, 0.95).toFixed(2)),
        maxMs: Number(Math.max(...timings).toFixed(2))
      });
    }
    return {
      generatedAt: new Date().toISOString(),
      syntheticOnly: true,
      databaseHost: 'local PostgreSQL',
      organization: organization.rows[0]!.legal_name,
      iterations,
      scope: 'database query smoke performance using lifecycle-scale synthetic data; not production load certification',
      results
    };
  });
  await mkdir('.performance-evidence', { recursive: true });
  await writeFile('.performance-evidence/performance-smoke.json', `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  const slowest = evidence.results.reduce((a, b) => (a.p95Ms > b.p95Ms ? a : b));
  console.log(`performance smoke passed: ${evidence.results.length} query groups, slowest p95 ${slowest.p95Ms}ms (${slowest.name})`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
