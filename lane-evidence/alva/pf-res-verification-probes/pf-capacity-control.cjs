const fs = require('fs');
const { Client } = require('pg');
for (const file of ['.env', '.env.operations']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
(async () => {
  const url = new URL(process.env.MIGRATION_DATABASE_URL);
  url.pathname = '/lpos_alva_pfpositive';
  const c = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 8000 });
  await c.connect();
  try {
    // reuse the existing capacity-ordering org fixtures
    const org = (await c.query(`select id from organizations where legal_name='PF Capacity Ordering Org'`)).rows[0].id;
    const contractor = (await c.query(`select id from contractors where organization_id=$1 and legal_name='PF CapOrd Contractor'`, [org])).rows[0].id;
    const def1 = (await c.query(`select id from settlement_floor_deferrals where organization_id=$1 and source_reference='co-def-1'`, [org])).rows[0].id;
    const def2 = (await c.query(`select id from settlement_floor_deferrals where organization_id=$1 and source_reference='co-def-2'`, [org])).rows[0].id;
    // fresh POSTED week3 statement, same capacity shape: cap 10000
    const week3 = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-23','2026-11-29','posted','co-week3',true,10000,50000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    const line1 = (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','co recoupment',-7000,'basis','protected_floor_recoupment',$3,'protected_floor_recoupment','co-w3-line-1') returning id`, [org, week3, def1])).rows[0].id;
    const line2 = (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','co recoupment',-7000,'basis','protected_floor_recoupment',$3,'protected_floor_recoupment','co-w3-line-2') returning id`, [org, week3, def2])).rows[0].id;
    let r1, r2;
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'co-w3-event-1',true)`, [org, contractor, def1, week3, line1]);
      r1 = 'ACCEPTED';
    } catch (e) { r1 = 'rejected: ' + e.message.slice(0, 80); }
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'co-w3-event-2',true)`, [org, contractor, def2, week3, line2]);
      r2 = 'ACCEPTED';
    } catch (e) { r2 = 'rejected: ' + e.message.slice(0, 80); }
    console.log('control first-7000 on POSTED statement: ' + r1);
    console.log('control second-7000 on POSTED statement: ' + r2);
    console.log((r1 === 'ACCEPTED' && r2.startsWith('rejected') ? 'PASS' : 'FAIL') + ' CAPORDER-CONTROL posted-statement accumulation enforced');
  } finally { await c.end(); }
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
