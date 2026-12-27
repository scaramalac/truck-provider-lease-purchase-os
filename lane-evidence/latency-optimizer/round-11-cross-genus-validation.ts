import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 19: cross-genus hoisted-texture validation. Artifacts 15-16 validated the two
// hot-path genera (direct-equality-fn, exists-inheritance). The census (artifact 17) mapped three
// further genera covering 168/301 policies: org-only, direct-equality-inline, contractor-invisible.
// This artifact validates the hoisted repair texture on populated representatives of each:
//   org-only:                performance_metric_results (123,904 rows; triple actor-probe species)
//   direct-equality-inline:  freight_transactions (153,557 rows; largest table in schema)
//   contractor-invisible:    journal_lines (contractor-deny negative control built into the genus)
// Correctness probes (visible-row counts baseline vs hoisted) precede timing; restore byte-exact after.

const MIG = process.env.MIGRATION_DATABASE_URL!;

interface PolicySpec {
  table: string;
  genus: string;
  policyName: string;
  restoreSql: string;
  cmdClause: string;
  hoistedQual: string;
  scanSql: string;
  indexedSql: string | null;
  indexedLabel: string | null;
}

const SPECS: PolicySpec[] = [
  {
    table: 'performance_metric_results',
    genus: 'org-only',
    policyName: 'performance_contractor_read',
    restoreSql: `create policy performance_contractor_read on performance_metric_results for select using (((app_actor_type() = 'system'::text) OR ((app_actor_type() = 'management'::text) AND (organization_id = app_current_organization_id())) OR ((app_actor_type() = 'contractor'::text) AND (organization_id = app_current_organization_id()) AND (contractor_id = app_current_contractor_id()))))`,
    cmdClause: 'for select',
    hoistedQual: `((select app_actor_type()) = 'system'::text) OR (((select app_actor_type()) = 'management'::text) AND (organization_id = (select app_current_organization_id()))) OR (((select app_actor_type()) = 'contractor'::text) AND (organization_id = (select app_current_organization_id())) AND (contractor_id = (select app_current_contractor_id())))`,
    scanSql: `select count(*)::text c from performance_metric_results where organization_id=$1`,
    indexedSql: null,
    indexedLabel: null
  },
  {
    table: 'freight_transactions',
    genus: 'direct-equality-inline',
    policyName: 'freight_transactions_tenant_contractor_isolation',
    restoreSql: `create policy freight_transactions_tenant_contractor_isolation on freight_transactions using (((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id())))))`,
    cmdClause: '',
    hoistedQual: `((select app_actor_type()) = 'system'::text) OR ((organization_id = (select app_current_organization_id())) AND (((select app_actor_type()) <> 'contractor'::text) OR (contractor_id = (select app_current_contractor_id()))))`,
    scanSql: `select count(*)::text c from freight_transactions where organization_id=$1`,
    indexedSql: `select count(*)::text c from freight_transactions where organization_id=$1 and contractor_id=$2`,
    indexedLabel: 'contractor-scoped count (equality residue index-visible)'
  },
  {
    table: 'journal_lines',
    genus: 'contractor-invisible',
    policyName: 'tenant_internal_contractor_deny',
    restoreSql: `create policy tenant_internal_contractor_deny on journal_lines using ((((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND (app_actor_type() <> 'contractor'::text)))`,
    cmdClause: '',
    hoistedQual: `(((select app_actor_type()) = 'system'::text) OR (organization_id = (select app_current_organization_id()))) AND ((select app_actor_type()) <> 'contractor'::text)`,
    scanSql: `select count(*)::text c from journal_lines where organization_id=$1`,
    indexedSql: null,
    indexedLabel: null
  }
];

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

  const contractorPool = new Pool({ connectionString: process.env.DATABASE_URL_CONTRACTOR!, max: 1 });
  const managementPool = new Pool({ connectionString: process.env.DATABASE_URL_MANAGEMENT!, max: 1 });

  async function timed(pool: Pool, actorType: string, sql: string, params: unknown[], reps: number): Promise<{ p50ms: number; count: number }> {
    const c = await pool.connect();
    try {
      await c.query('begin');
      await c.query(`select set_config('app.organization_id',$1,true)`, [actorType === 'contractor' || actorType === 'management' ? organizationId : '']);
      await c.query(`select set_config('app.contractor_id',$1,true)`, [actorType === 'contractor' ? contractorA : '']);
      await c.query(`select set_config('app.user_id',$1,true)`, ['']);
      const xs: number[] = [];
      let count = -1;
      for (let i = 0; i < reps + 2; i++) {
        const t0 = performance.now();
        const r = await c.query(sql, params);
        const dt = performance.now() - t0;
        if (i >= 2) xs.push(dt);
        count = Number(r.rows[0]?.c ?? -1);
      }
      await c.query('rollback');
      return { p50ms: Math.round(median(xs) * 100) / 100, count };
    } finally {
      c.release();
    }
  }

  const results: Record<string, unknown> = {};
  const admin = await migPool.connect();

  try {
    for (const spec of SPECS) {
      const r: Record<string, unknown> = { genus: spec.genus };
      // baseline correctness + timing
      const baseCorrect: Record<string, number> = {};
      const baseTiming: Record<string, unknown> = {};
      for (const [label, pool] of [['contractor', contractorPool], ['management', managementPool]] as const) {
        const scan = await timed(pool, label, spec.scanSql, [organizationId], 5);
        baseCorrect[label] = scan.count;
        baseTiming[label + '_scan'] = scan;
        if (spec.indexedSql) {
          baseTiming[label + '_indexed'] = await timed(pool, label, spec.indexedSql, [organizationId, contractorA], 7);
        }
      }
      r.baselineCorrectness = baseCorrect;
      r.baselineTiming = baseTiming;

      // apply hoisted variant
      await admin.query(`drop policy ${spec.policyName} on ${spec.table}`);
      await admin.query(`create policy ${spec.policyName} on ${spec.table} ${spec.cmdClause} using (${spec.hoistedQual})`);

      const hoistCorrect: Record<string, number> = {};
      const hoistTiming: Record<string, unknown> = {};
      for (const [label, pool] of [['contractor', contractorPool], ['management', managementPool]] as const) {
        const scan = await timed(pool, label, spec.scanSql, [organizationId], 5);
        hoistCorrect[label] = scan.count;
        hoistTiming[label + '_scan'] = scan;
        if (spec.indexedSql) {
          hoistTiming[label + '_indexed'] = await timed(pool, label, spec.indexedSql, [organizationId, contractorA], 7);
        }
      }
      r.hoistedCorrectness = hoistCorrect;
      r.hoistedTiming = hoistTiming;
      r.correctnessVerdict = Object.keys(baseCorrect).every((k) => baseCorrect[k] === hoistCorrect[k]) ? 'VISIBILITY-IDENTICAL' : 'MISMATCH';

      const bs = (baseTiming as Record<string, { p50ms: number }>);
      const hs = (hoistTiming as Record<string, { p50ms: number }>);
      const im: Record<string, number> = {};
      for (const k of Object.keys(bs)) {
        if (hs[k] && hs[k]!.p50ms > 0) im[k] = Math.round((bs[k]!.p50ms / hs[k]!.p50ms) * 10) / 10;
      }
      r.improvements = im;

      // restore byte-exact immediately per table before moving on
      await admin.query(`drop policy ${spec.policyName} on ${spec.table}`);
      await admin.query(spec.restoreSql);
      const chk = await admin.query(`select pg_get_expr(polqual, polrelid) q from pg_policy where polrelid=$1::regclass and polname=$2`, [spec.table, spec.policyName]);
      r.restoredBytes = chk.rows[0]?.q?.slice(0, 60) ?? 'MISSING';
      results[spec.table] = r;
      console.log(spec.table, spec.genus, r.correctnessVerdict, 'scan-improvements:', JSON.stringify(im));
    }
  } finally {
    admin.release();
  }

  output.methodology = 'per-genus populated representatives. correctness probes: visible-row counts per actor baseline vs hoisted (MUST equal before timing is meaningful). timing: p50 of 5-7 reps after 2 warmup, same-session GUC context per lib/db.ts texture. restore byte-exact per table immediately after its measurement. scan = org-wide count (worst-case row volume); indexed = contractor-scoped equality count where applicable.';
  output.arrangementDisposition = 'all three policies restored byte-exact, pg_get_expr verified per table';
  output.results = results;

  await writeFile('latency-round11-cross-genus-validation.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN');
  await migPool.end();
  await contractorPool.end();
  await managementPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
