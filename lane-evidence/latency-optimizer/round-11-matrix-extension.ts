import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 34: actor-matrix extension across the remaining three genera. Artifact 18's
// 12/12 matrix covered direct-equality-fn and exists-inheritance; this completes the security
// evidence at full genus coverage: direct-equality-inline (freight), org-only (performance_metric_results),
// contractor-invisible (journal_lines) x 6 actor cells x baseline/hoisted.

const MIG = process.env.MIGRATION_DATABASE_URL!;

const RESTORES: Record<string, string> = {
  freight_transactions: `create policy freight_transactions_tenant_contractor_isolation on freight_transactions using (((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id())))))`,
  performance_metric_results: `create policy performance_contractor_read on performance_metric_results for select using (((app_actor_type() = 'system'::text) OR ((app_actor_type() = 'management'::text) AND (organization_id = app_current_organization_id())) OR ((app_actor_type() = 'contractor'::text) AND (organization_id = app_current_organization_id()) AND (contractor_id = app_current_contractor_id()))))`,
  journal_lines: `create policy tenant_internal_contractor_deny on journal_lines using ((((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND (app_actor_type() <> 'contractor'::text)))`
};
const HOISTED: Record<string, { name: string; cmd: string; qual: string }> = {
  freight_transactions: { name: 'freight_transactions_tenant_contractor_isolation', cmd: '', qual: `((select app_actor_type()) = 'system'::text) OR ((organization_id = (select app_current_organization_id())) AND (((select app_actor_type()) <> 'contractor'::text) OR (contractor_id = (select app_current_contractor_id()))))` },
  performance_metric_results: { name: 'performance_contractor_read', cmd: 'for select', qual: `((select app_actor_type()) = 'system'::text) OR (((select app_actor_type()) = 'management'::text) AND (organization_id = (select app_current_organization_id()))) OR (((select app_actor_type()) = 'contractor'::text) AND (organization_id = (select app_current_organization_id())) AND (contractor_id = (select app_current_contractor_id())))` },
  journal_lines: { name: 'tenant_internal_contractor_deny', cmd: '', qual: `(((select app_actor_type()) = 'system'::text) OR (organization_id = (select app_current_organization_id()))) AND ((select app_actor_type()) <> 'contractor'::text)` }
};

async function main() {
  const migPool = new Pool({ connectionString: MIG, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '', contractorA = '', contractorB = '', userId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ contractor_id: string; organization_id: string }>(`select distinct contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 2`);
    contractorA = c.rows[0]!.contractor_id; contractorB = c.rows[1]!.contractor_id; organizationId = c.rows[0]!.organization_id;
    const u = await sys.query<{ id: string }>(`select id from users limit 1`);
    userId = u.rows[0]?.id ?? '';
    await sys.query('rollback');
  } finally { sys.release(); }

  const ACTORS: [string, string, Record<string, string>][] = [
    ['contractor-own', process.env.DATABASE_URL_CONTRACTOR!, { 'app.organization_id': organizationId, 'app.contractor_id': contractorA, 'app.user_id': '' }],
    ['contractor-foreign-probe', process.env.DATABASE_URL_CONTRACTOR!, { 'app.organization_id': organizationId, 'app.contractor_id': contractorB, 'app.user_id': '' }],
    ['contractor-empty-guc', process.env.DATABASE_URL_CONTRACTOR!, { 'app.organization_id': organizationId, 'app.contractor_id': '', 'app.user_id': '' }],
    ['management', process.env.DATABASE_URL_MANAGEMENT!, { 'app.organization_id': organizationId, 'app.contractor_id': '', 'app.user_id': userId }],
    ['system', process.env.DATABASE_URL_SYSTEM!, { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }],
    ['anonymous', process.env.DATABASE_URL!, { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }]
  ];

  async function visibilityCount(pool: Pool, gucs: Record<string, string>, table: string): Promise<number | string> {
    const c = await pool.connect();
    try {
      await c.query('begin');
      for (const [k, v] of Object.entries(gucs)) await c.query(`select set_config($1,$2,true)`, [k, v]);
      const r = await c.query(`select count(*)::text c from ${table} where organization_id=$1`, [organizationId]);
      await c.query('rollback');
      return Number(r.rows[0].c);
    } catch (e) {
      await c.query('rollback').catch(() => undefined);
      return 'ERROR:' + (e as Error).message.slice(0, 60);
    } finally { c.release(); }
  }

  const admin = await migPool.connect();
  const results: Record<string, unknown> = {};
  try {
    for (const table of ['freight_transactions', 'performance_metric_results', 'journal_lines']) {
      const baseline: Record<string, number | string> = {};
      const hoisted: Record<string, number | string> = {};
      for (const [actorName, connStr, gucs] of ACTORS) {
        const pool = new Pool({ connectionString: connStr, max: 1 });
        baseline[actorName] = await visibilityCount(pool, gucs, table);
        await pool.end();
      }
      const spec = HOISTED[table]!;
      await admin.query(`drop policy ${spec.name} on ${table}`);
      await admin.query(`create policy ${spec.name} on ${table} ${spec.cmd} using (${spec.qual})`);
      for (const [actorName, connStr, gucs] of ACTORS) {
        const pool = new Pool({ connectionString: connStr, max: 1 });
        hoisted[actorName] = await visibilityCount(pool, gucs, table);
        await pool.end();
      }
      await admin.query(`drop policy ${spec.name} on ${table}`);
      await admin.query(RESTORES[table]!);
      const cells: Record<string, unknown> = {};
      let mismatch = 0;
      for (const a of Object.keys(baseline)) {
        const match = baseline[a] === hoisted[a];
        if (!match) mismatch += 1;
        cells[a] = { baseline: baseline[a], hoisted: hoisted[a], match };
      }
      results[table] = { cells, verdict: mismatch === 0 ? 'EQUIVALENT 6/6' : `MISMATCH ${mismatch}/6`, restored: true };
      console.log(table, results[table] && (results[table] as { verdict: string }).verdict, JSON.stringify(Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, (v as { baseline: unknown }).baseline]))));
    }
  } finally {
    admin.release();
  }

  output.methodology = 'artifact-18 matrix machinery extended to the three remaining genera. visible-row counts per actor per table per policy form. positive + negative controls. restore byte-exact per table immediately after measurement.';
  output.results = results;
  await writeFile('latency-round11-matrix-extension.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN');
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
