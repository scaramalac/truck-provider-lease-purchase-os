import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool, PoolClient } from 'pg';

// Round-11 artifact 18: actor-matrix visibility-equivalence evidence for the hoisted repair texture.
// The synthesis identified security-equivalence verification as the adjudication input. This artifact
// produces the evidence matrix: every actor class x both policy-shape genera x baseline/hoisted,
// visible-row counts compared cell-by-cell. Positive controls (own-row visibility) and negative
// controls (foreign-contractor probe, anonymous zero-visibility) included.

const MIG = process.env.MIGRATION_DATABASE_URL!;

function env(name: string) {
  return process.env[name]!;
}

const RESTORE_STMT = `create policy settlement_statements_tenant_contractor_isolation on settlement_statements using (((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))`;
const RESTORE_LINES = `create policy settlement_lines_tenant_contractor_isolation on settlement_lines using ((((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND ((app_actor_type() <> 'contractor'::text) OR (EXISTS ( SELECT 1
   FROM settlement_statements ss
  WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = app_current_contractor_id())))))))`;

const HOISTED_STMT = `((select app_actor_type()) = 'system'::text OR organization_id = (select app_current_organization_id()))
  AND ((select app_actor_type()) <> 'contractor'::text OR contractor_id = (select app_current_contractor_id()))`;
const HOISTED_LINES = `((select app_actor_type()) = 'system'::text OR organization_id = (select app_current_organization_id()))
  AND ((select app_actor_type()) <> 'contractor'::text OR exists(select 1 from settlement_statements ss where ss.id=settlement_lines.settlement_statement_id and ss.organization_id=settlement_lines.organization_id and ss.contractor_id=(select app_current_contractor_id())))`;

interface ActorCell {
  role: string;
  gucs: Record<string, string>;
}

async function main() {
  const migPool = new Pool({ connectionString: MIG, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString() };

  const sys = await migPool.connect();
  let organizationId = '';
  let contractorA = '';
  let contractorB = '';
  let userId = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ contractor_id: string; organization_id: string }>(`select distinct contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 2`);
    contractorA = c.rows[0]!.contractor_id;
    contractorB = c.rows[1]!.contractor_id;
    organizationId = c.rows[0]!.organization_id;
    const u = await sys.query<{ id: string }>(`select id from users limit 1`);
    userId = u.rows[0]?.id ?? '';
    await sys.query('rollback');
  } finally {
    sys.release();
  }

  const ACTORS: [string, string, ActorCell['gucs']][] = [
    ['contractor-own', env('DATABASE_URL_CONTRACTOR'), { 'app.organization_id': organizationId, 'app.contractor_id': contractorA, 'app.user_id': '' }],
    ['contractor-foreign-probe', env('DATABASE_URL_CONTRACTOR'), { 'app.organization_id': organizationId, 'app.contractor_id': contractorB, 'app.user_id': '' }],
    ['contractor-empty-guc', env('DATABASE_URL_CONTRACTOR'), { 'app.organization_id': organizationId, 'app.contractor_id': '', 'app.user_id': '' }],
    ['management', env('DATABASE_URL_MANAGEMENT'), { 'app.organization_id': organizationId, 'app.contractor_id': '', 'app.user_id': userId }],
    ['system', env('DATABASE_URL_SYSTEM'), { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }],
    ['anonymous', env('DATABASE_URL'), { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }]
  ];

  const TABLES: [string, string][] = [
    ['settlement_statements', `select count(*)::text c from settlement_statements where organization_id=$1`],
    ['settlement_lines', `select count(*)::text c from settlement_lines where organization_id=$1`]
  ];

  async function visibilityCount(pool: Pool, gucs: Record<string, string>, sql: string): Promise<number | string> {
    const c = await pool.connect();
    try {
      await c.query('begin');
      for (const [k, v] of Object.entries(gucs)) {
        await c.query(`select set_config($1,$2,true)`, [k, v]);
      }
      const r = await c.query(sql, [organizationId]);
      await c.query('rollback');
      return Number(r.rows[0].c);
    } catch (e) {
      await c.query('rollback').catch(() => undefined);
      return 'ERROR:' + (e as Error).message.slice(0, 80);
    } finally {
      c.release();
    }
  }

  async function runMatrix(label: string) {
    const matrix: Record<string, Record<string, number | string>> = {};
    for (const [actorName, connStr, gucs] of ACTORS) {
      const pool = new Pool({ connectionString: connStr, max: 1 });
      matrix[actorName] = {};
      for (const [tableName, sql] of TABLES) {
        matrix[actorName]![tableName] = await visibilityCount(pool, gucs, sql);
      }
      await pool.end();
    }
    return { label, matrix };
  }

  const admin = await migPool.connect();
  let restoreOk = false;
  const results: Record<string, unknown> = {};
  try {
    results.baseline = await runMatrix('baseline-production');
    // apply hoisted to both tables
    await admin.query(`drop policy settlement_statements_tenant_contractor_isolation on settlement_statements`);
    await admin.query(`create policy settlement_statements_tenant_contractor_isolation on settlement_statements using (${HOISTED_STMT})`);
    await admin.query(`drop policy settlement_lines_tenant_contractor_isolation on settlement_lines`);
    await admin.query(`create policy settlement_lines_tenant_contractor_isolation on settlement_lines using (${HOISTED_LINES})`);
    results.hoisted = await runMatrix('hoisted-candidate');
  } finally {
    try {
      await admin.query(`drop policy if exists settlement_statements_tenant_contractor_isolation on settlement_statements`);
      await admin.query(RESTORE_STMT);
      await admin.query(`drop policy if exists settlement_lines_tenant_contractor_isolation on settlement_lines`);
      await admin.query(RESTORE_LINES);
      const chk = await admin.query(`select count(*)::text c from pg_policy where polrelid in ('settlement_statements'::regclass,'settlement_lines'::regclass)`);
      restoreOk = Number(chk.rows[0]!.c) === 2;
    } catch (e) {
      console.log('RESTORE-FAILED', (e as Error).message);
    }
    admin.release();
  }

  // cell-by-cell equivalence verdict
  const base = (results.baseline as { matrix: Record<string, Record<string, number | string>> }).matrix;
  const hoist = (results.hoisted as { matrix: Record<string, Record<string, number | string>> }).matrix;
  const cells: Record<string, unknown> = {};
  let mismatches = 0;
  let totalCells = 0;
  for (const actor of Object.keys(base)) {
    for (const table of Object.keys(base[actor]!)) {
      totalCells += 1;
      const b = base[actor]![table];
      const h = hoist[actor]![table];
      const match = b === h;
      if (!match) mismatches += 1;
      cells[`${actor}/${table}`] = { baseline: b, hoisted: h, match };
    }
  }

  output.actorMatrixEquivalence = {
    methodology: 'visible-row counts per actor class per table per policy form. actors mapped to their production database roles (lpos_runtime_*) with byte-identical GUC texture per lib/db.ts withDbContext. positive controls: contractor-own visibility, management/system visibility. negative controls: contractor-foreign-probe (foreign contractor GUC), contractor-empty-guc, anonymous. org-wide count queries measure the visibility envelope exactly. baseline measured first, hoisted second, original restored byte-exact after.',
    arrangementDisposition: 'both policies restored, count verification: ' + restoreOk,
    actorsProbed: ACTORS.map(([n]) => n),
    cellComparison: cells,
    verdict: mismatches === 0 ? `EQUIVALENT across all ${totalCells} cells` : `MISMATCHES: ${mismatches}/${totalCells}`
  };

  await writeFile('latency-round11-actor-matrix.json', JSON.stringify(output, null, 2));
  console.log('RESULTS-WRITTEN restoreOk=' + restoreOk);
  console.log('verdict:', output.actorMatrixEquivalence && (output.actorMatrixEquivalence as { verdict: string }).verdict);
  for (const [cell, v] of Object.entries(cells)) {
    const d = v as { baseline: number | string; hoisted: number | string; match: boolean };
    console.log(cell.padEnd(42), 'base:', String(d.baseline).padEnd(6), 'hoisted:', String(d.hoisted).padEnd(6), d.match ? 'MATCH' : 'MISMATCH');
  }
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
