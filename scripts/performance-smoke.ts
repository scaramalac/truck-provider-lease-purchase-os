import './load-env';
import { mkdir, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { Client } from 'pg';
import { systemDb } from '@/lib/db';
import { getEnv } from '@/lib/env';

type QueryCase = {
  name: string;
  sql: string;
  params?: unknown[];
};

type TimingEvidence = {
  iterations: number;
  minMs: number;
  p50Ms: number;
  p95Ms: number;
  maxMs: number;
};

type ConcurrentTimingEvidence = TimingEvidence & {
  concurrency: number;
  iterationsPerWorker: number;
};

type QueryResultEvidence = TimingEvidence & {
  name: string;
  rows: number;
  concurrent: ConcurrentTimingEvidence;
};

function percentile(values: number[], ratio: number) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)] ?? 0;
}

function summarize(timings: number[]): TimingEvidence {
  return {
    iterations: timings.length,
    minMs: Number(Math.min(...timings).toFixed(2)),
    p50Ms: Number(percentile(timings, 0.5).toFixed(2)),
    p95Ms: Number(percentile(timings, 0.95).toFixed(2)),
    maxMs: Number(Math.max(...timings).toFixed(2))
  };
}

function integerEnv(name: string, defaultValue: number, minimum: number, maximum: number) {
  const raw = process.env[name];
  const value = raw === undefined ? defaultValue : Number(raw);
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${name} must be an integer from ${minimum} through ${maximum}`);
  }
  return value;
}

function positiveNumberEnv(name: string, defaultValue: number) {
  const raw = process.env[name];
  const value = raw === undefined ? defaultValue : Number(raw);
  if (!Number.isFinite(value) || value <= 0) throw new Error(`${name} must be a positive number`);
  return value;
}

async function measureConcurrent(queryCase: QueryCase, iterations: number, concurrency: number): Promise<ConcurrentTimingEvidence & { rows: number }> {
  const workerCount = Math.min(iterations, concurrency);
  const baseIterations = Math.floor(iterations / workerCount);
  const workersWithExtraIteration = iterations % workerCount;
  const iterationsPerWorker = Math.ceil(iterations / workerCount);
  const workers = Array.from({ length: workerCount }, (_, workerIndex) => systemDb(async (db) => {
    const timings: number[] = [];
    let rows = 0;
    const workerIterations = baseIterations + (workerIndex < workersWithExtraIteration ? 1 : 0);
    for (let index = 0; index < workerIterations; index += 1) {
      const start = performance.now();
      const result = await db.query(queryCase.sql, queryCase.params ?? []);
      timings.push(performance.now() - start);
      rows = result.rowCount ?? result.rows.length;
    }
    return { timings, rows };
  }));
  const results = await Promise.all(workers);
  const rowCounts = new Set(results.map((result) => result.rows));
  if (rowCounts.size !== 1) {
    throw new Error(`concurrent ${queryCase.name} workers returned inconsistent row counts`);
  }
  const timings = results.flatMap((result) => result.timings);
  return {
    ...summarize(timings),
    concurrency: workerCount,
    iterationsPerWorker,
    rows: results[0]?.rows ?? 0
  };
}

async function analyzePerformanceTables() {
  const migrationDatabaseUrl = getEnv().MIGRATION_DATABASE_URL;
  if (!migrationDatabaseUrl) {
    throw new Error('MIGRATION_DATABASE_URL is required for performance planner-statistics maintenance');
  }
  const client = new Client({ connectionString: migrationDatabaseUrl });
  await client.connect();
  try {
    for (const table of ['contractors', 'settlement_statements', 'journal_lines', 'escrow_transactions', 'purchase_schedule_installments', 'audit_events', 'kpi_snapshots', 'contractor_service_elections']) {
      await client.query(`analyze ${table}`);
    }
  } finally {
    await client.end();
  }
}

async function main() {
  const iterations = integerEnv('PERFORMANCE_ITERATIONS', 20, 1, 1000);
  const concurrency = integerEnv('PERFORMANCE_CONCURRENCY', 4, 1, 8);
  const maxSerialP95Ms = positiveNumberEnv('PERFORMANCE_MAX_P95_MS', 1000);
  const maxConcurrentP95Ms = positiveNumberEnv('PERFORMANCE_MAX_CONCURRENT_P95_MS', 2000);

  await analyzePerformanceTables();

  const setup = await systemDb(async (db) => {
    const organization = await db.query<{ id: string; legal_name: string }>('select id::text,legal_name from organizations order by created_at limit 1');
    const organizationId = organization.rows[0]?.id;
    if (!organizationId) throw new Error('no organization available for performance smoke test');
    const scaleRows = await db.query<{ table_name: string; row_count: string }>(
      `select 'contractors' table_name,count(*)::text row_count from contractors where organization_id=$1
       union all select 'settlement_statements',count(*)::text from settlement_statements where organization_id=$1
       union all select 'journal_lines',count(*)::text from journal_lines where organization_id=$1
       union all select 'escrow_transactions',count(*)::text from escrow_transactions where organization_id=$1
       union all select 'purchase_schedule_installments',count(*)::text from purchase_schedule_installments where organization_id=$1
       union all select 'audit_events',count(*)::text from audit_events where organization_id=$1
       union all select 'kpi_snapshots',count(*)::text from kpi_snapshots where organization_id=$1
       union all select 'contractor_service_elections',count(*)::text from contractor_service_elections where organization_id=$1`,
      [organizationId]
    );
    return {
      organizationId,
      organizationName: organization.rows[0]!.legal_name,
      scale: Object.fromEntries(scaleRows.rows.map((row) => [row.table_name, Number(row.row_count)]))
    };
  });

  const cases: QueryCase[] = [
    {
      name: 'dashboard synthetic master counts',
      sql: `select
        (select count(*)::int from contractors where organization_id=$1) contractors,
        (select count(*)::int from equipment_units where organization_id=$1) equipment,
        (select count(*)::int from contract_instances where organization_id=$1) contracts`,
      params: [setup.organizationId]
    },
    {
      name: 'settlement index list',
      sql: `select s.id,c.legal_name,s.period_start,s.status,s.net_settlement_cents
        from settlement_statements s join contractors c on c.id=s.contractor_id and c.organization_id=s.organization_id
        where s.organization_id=$1 order by s.period_start desc limit 50`,
      params: [setup.organizationId]
    },
    {
      name: 'journal balance aggregation',
      sql: `select coa.code,sum(jl.debit_cents)::text debits,sum(jl.credit_cents)::text credits
        from journal_lines jl
        join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id
        join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
        join chart_of_accounts coa on coa.id=la.chart_account_id and coa.organization_id=la.organization_id
        where jl.organization_id=$1 group by coa.code order by coa.code`,
      params: [setup.organizationId]
    },
    {
      name: 'escrow reserve balances',
      sql: `select escrow_account_id::text,sum(principal_effect_cents)::text principal_cents,sum(interest_effect_cents)::text interest_cents
        from escrow_transactions where organization_id=$1 group by escrow_account_id`,
      params: [setup.organizationId]
    },
    {
      name: 'ownership installment portfolio',
      sql: `select ps.id::text,count(*)::int installments,sum(pi.scheduled_amount_cents)::text scheduled_cents
        from purchase_schedules ps join purchase_schedule_installments pi on pi.purchase_schedule_id=ps.id and pi.organization_id=ps.organization_id
        where ps.organization_id=$1 group by ps.id`,
      params: [setup.organizationId]
    },
    {
      name: 'audit search recent events',
      sql: `select id::text,action,entity_type,created_at from audit_events
        where organization_id=$1 order by created_at desc limit 100`,
      params: [setup.organizationId]
    },
    {
      name: 'kpi snapshot retrieval',
      sql: `select ks.period_start,md.metric_key,ks.value_numeric::text
        from kpi_snapshots ks join kpi_metric_definitions md on md.id=ks.metric_definition_id and md.organization_id=ks.organization_id
        where ks.organization_id=$1 order by ks.period_start desc,md.metric_key limit 200`,
      params: [setup.organizationId]
    },
    {
      name: 'ancillary service profitability',
      sql: `select sc.service_key,count(*)::int elections,sum(pv.contractor_price_cents)::text list_price_cents
        from contractor_service_elections cse
        join ancillary_service_catalog sc on sc.id=cse.service_catalog_id and sc.organization_id=cse.organization_id
        join ancillary_service_price_versions pv on pv.id=cse.price_version_id and pv.organization_id=cse.organization_id
        where cse.organization_id=$1 group by sc.service_key order by sc.service_key`,
      params: [setup.organizationId]
    }
  ];

  const serialEvidence = await systemDb(async (db) => {
    const results: Omit<QueryResultEvidence, 'concurrent'>[] = [];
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
        rows,
        ...summarize(timings)
      });
    }
    return results;
  });

  const results: QueryResultEvidence[] = [];
  for (const [index, queryCase] of cases.entries()) {
    const serial = serialEvidence[index]!;
    const concurrent = await measureConcurrent(queryCase, iterations, concurrency);
    if (concurrent.rows !== serial.rows) {
      throw new Error(`concurrent ${queryCase.name} row count ${concurrent.rows} does not match serial row count ${serial.rows}`);
    }
    results.push({ ...serial, rows: serial.rows, concurrent });
  }

  const evidence = {
    generatedAt: new Date().toISOString(),
    syntheticOnly: true,
    databaseHost: 'local PostgreSQL',
    organization: setup.organizationName,
    iterations,
    concurrency,
    plannerStatisticsRefreshed: true,
    thresholds: {
      serialP95Ms: maxSerialP95Ms,
      concurrentP95Ms: maxConcurrentP95Ms
    },
    scale: setup.scale,
    scope: 'database query smoke performance using lifecycle-scale synthetic data with per-query concurrent connection probes; not production load certification',
    results
  };

  await mkdir('.performance-evidence', { recursive: true });
  await writeFile('.performance-evidence/performance-smoke.json', `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');

  const thresholdFailures = results.flatMap((result) => [
    result.p95Ms > maxSerialP95Ms ? `${result.name} serial p95 ${result.p95Ms}ms exceeds ${maxSerialP95Ms}ms` : null,
    result.concurrent.p95Ms > maxConcurrentP95Ms ? `${result.name} concurrent p95 ${result.concurrent.p95Ms}ms exceeds ${maxConcurrentP95Ms}ms` : null
  ]).filter(Boolean);
  const slowest = evidence.results.reduce((a, b) => (a.p95Ms > b.p95Ms ? a : b));
  const slowestConcurrent = evidence.results.reduce((a, b) => (a.concurrent.p95Ms > b.concurrent.p95Ms ? a : b));
  if (thresholdFailures.length > 0) {
    throw new Error(`performance smoke threshold failure: ${thresholdFailures.join('; ')}`);
  }
  console.log(`performance smoke passed: ${evidence.results.length} query groups, concurrency ${concurrency}, slowest serial p95 ${slowest.p95Ms}ms (${slowest.name}), slowest concurrent p95 ${slowestConcurrent.concurrent.p95Ms}ms (${slowestConcurrent.name})`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
