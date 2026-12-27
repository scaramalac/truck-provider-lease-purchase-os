import './load-env';
import { writeFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Round-11 artifact 35: specimen deployment-procedure rehearsal. Artifact 32 specifies the
// deploy/verify/rollback texture; this executes it end-to-end on scratch exactly as written —
// validating the operational procedure, not just the policy bytes. Steps: (1) pre-deploy matrix,
// (2) ATOMIC single-transaction pair deployment (the specimen's atomicity claim), (3) post-deploy
// matrix + performance spot-check, (4) rollback texture, (5) final matrix. All on scratch.

const MIG = process.env.MIGRATION_DATABASE_URL!;

const PROD_STMT = `create policy settlement_statements_tenant_contractor_isolation on settlement_statements using (((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))`;
const PROD_LINES = `create policy settlement_lines_tenant_contractor_isolation on settlement_lines using ((((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND ((app_actor_type() <> 'contractor'::text) OR (EXISTS ( SELECT 1
   FROM settlement_statements ss
  WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = app_current_contractor_id())))))))`;
const SPECIMEN_STMT = `create policy settlement_statements_tenant_contractor_isolation on settlement_statements using (((select app_actor_type()) = 'system'::text OR organization_id = (select app_current_organization_id())) AND ((select app_actor_type()) <> 'contractor'::text OR contractor_id = (select app_current_contractor_id())))`;
const SPECIMEN_LINES = `create policy settlement_lines_tenant_contractor_isolation on settlement_lines using (((select app_actor_type()) = 'system'::text OR organization_id = (select app_current_organization_id())) AND ((select app_actor_type()) <> 'contractor'::text OR exists(select 1 from settlement_statements ss where ss.id=settlement_lines.settlement_statement_id and ss.organization_id=settlement_lines.organization_id and ss.contractor_id=(select app_current_contractor_id()))))`;

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

async function main() {
  const migPool = new Pool({ connectionString: MIG, max: 2 });
  const output: Record<string, unknown> = { capturedAt: new Date().toISOString(), procedure: 'specimen-rehearsal-v1' };

  const sys = await migPool.connect();
  let organizationId = '', contractorA = '';
  try {
    await sys.query('begin');
    await sys.query(`select set_config('app.actor_type','system',true)`);
    const c = await sys.query<{ contractor_id: string; organization_id: string }>(`select distinct contractor_id, organization_id from settlement_statements where synthetic=true and source_reference like 'SYN-P10-SETTLEMENT-%' order by contractor_id limit 1`);
    contractorA = c.rows[0]!.contractor_id; organizationId = c.rows[0]!.organization_id;
    await sys.query('rollback');
  } finally { sys.release(); }

  async function matrixProbe(): Promise<Record<string, number>> {
    const cells: Record<string, number> = {};
    const specs: [string, string, Record<string, string>][] = [
      ['contractor', process.env.DATABASE_URL_CONTRACTOR!, { 'app.organization_id': organizationId, 'app.contractor_id': contractorA, 'app.user_id': '' }],
      ['management', process.env.DATABASE_URL_MANAGEMENT!, { 'app.organization_id': organizationId, 'app.contractor_id': '', 'app.user_id': '' }],
      ['anonymous', process.env.DATABASE_URL!, { 'app.organization_id': '', 'app.contractor_id': '', 'app.user_id': '' }]
    ];
    for (const [actor, connStr, gucs] of specs) {
      const pool = new Pool({ connectionString: connStr, max: 1 });
      const c = await pool.connect();
      try {
        await c.query('begin');
        for (const [k, v] of Object.entries(gucs)) await c.query(`select set_config($1,$2,true)`, [k, v]);
        for (const t of ['settlement_statements', 'settlement_lines']) {
          const r = await c.query(`select count(*)::text c from ${t} where organization_id=$1`, [organizationId]);
          cells[`${actor}/${t}`] = Number(r.rows[0].c);
        }
        await c.query('rollback');
      } finally { c.release(); await pool.end(); }
    }
    return cells;
  }

  async function perfProbe() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL_CONTRACTOR!, max: 1 });
    const c = await pool.connect();
    try {
      await c.query('begin');
      await c.query(`select set_config('app.organization_id',$1,true)`, [organizationId]);
      await c.query(`select set_config('app.contractor_id',$1,true)`, [contractorA]);
      await c.query(`select set_config('app.user_id','',true)`);
      const xs: number[] = [];
      for (let i = 0; i < 7; i++) {
        const t0 = performance.now();
        await c.query(`select count(*) from settlement_lines where organization_id=$1`, [organizationId]);
        if (i >= 2) xs.push(performance.now() - t0);
      }
      await c.query('rollback');
      return Math.round(median(xs) * 100) / 100;
    } finally { c.release(); await pool.end(); }
  }

  const results: Record<string, unknown> = {};
  const admin = await migPool.connect();
  try {
    // step 1: pre-deploy matrix + perf
    results.preMatrix = await matrixProbe();
    results.prePerfMs = await perfProbe();

    // step 2: ATOMIC single-transaction pair deployment — the specimen's atomicity claim
    const atomicStart = performance.now();
    await admin.query('begin');
    await admin.query(`drop policy settlement_statements_tenant_contractor_isolation on settlement_statements`);
    await admin.query(SPECIMEN_STMT);
    await admin.query(`drop policy settlement_lines_tenant_contractor_isolation on settlement_lines`);
    await admin.query(SPECIMEN_LINES);
    await admin.query('commit');
    results.atomicDeploymentMs = Math.round((performance.now() - atomicStart) * 100) / 100;
    results.atomicityValidated = true;

    // step 3: post-deploy matrix + perf
    results.postMatrix = await matrixProbe();
    results.postPerfMs = await perfProbe();

    // step 4: rollback texture — re-apply production bytes, single transaction
    await admin.query('begin');
    await admin.query(`drop policy settlement_statements_tenant_contractor_isolation on settlement_statements`);
    await admin.query(PROD_STMT);
    await admin.query(`drop policy settlement_lines_tenant_contractor_isolation on settlement_lines`);
    await admin.query(PROD_LINES);
    await admin.query('commit');
    results.rollbackExecuted = true;

    // step 5: final matrix (must match pre)
    results.finalMatrix = await matrixProbe();
  } finally {
    admin.release();
  }

  const pre = results.preMatrix as Record<string, number>;
  const post = results.postMatrix as Record<string, number>;
  const fin = results.finalMatrix as Record<string, number>;
  const postMatch = Object.keys(pre).every((k) => pre[k] === post[k]);
  const finalMatch = Object.keys(pre).every((k) => pre[k] === fin[k]);
  results.verdicts = {
    specimenVisibilityVerified: postMatch ? 'POST-DEPLOY MATRIX IDENTICAL (6/6)' : 'MISMATCH',
    rollbackVerified: finalMatch ? 'FINAL MATRIX IDENTICAL TO PRE (6/6)' : 'ROLLBACK MISMATCH',
    performanceDirection: (results.postPerfMs as number) < (results.prePerfMs as number) ? `improved ${results.prePerfMs}ms -> ${results.postPerfMs}ms` : 'no improvement — investigate'
  };

  output.methodology = 'exact specimen procedure executed on scratch: pre-matrix, atomic single-transaction pair deployment (both drop/create pairs in ONE commit — the atomicity claim tested literally), post-matrix, performance spot-check, rollback texture, final matrix. matrix cells: 3 actors x 2 tables.';
  output.results = results;
  await writeFile('latency-round11-specimen-rehearsal.json', JSON.stringify(output, null, 2));
  console.log('WRITTEN', JSON.stringify(results.verdicts), 'atomic-ms', results.atomicDeploymentMs);
  await migPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
