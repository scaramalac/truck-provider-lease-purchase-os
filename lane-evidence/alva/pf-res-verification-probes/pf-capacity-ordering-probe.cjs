// Simulates the exact postSettlementAction ordering: insert recoupment events while
// the recouping statement is still 'approved', then flip to 'posted'. If two lines
// each within the cap are both accepted (exceeding cap in aggregate), the DB-layer
// capacity enforcement is broken by the event-before-status ordering.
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
    const org = (await c.query(`insert into organizations(legal_name) values('PF CapOrd Org2') returning id`)).rows[0].id;
    const contractor = (await c.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,'PF CapOrd Contractor2',true) returning id`, [org])).rows[0].id;
    // posted origin week1 with two deferrals
    const origin = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-02','2026-11-08','draft','co2-origin',true,10000,50000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    async function mkDeferral(ref) {
      return (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','co deferral','basis',20000,$4,true) returning id`, [org, contractor, origin, ref])).rows[0].id;
    }
    const def1 = await mkDeferral('co2-def-1');
    const def2 = await mkDeferral('co2-def-2');
    await c.query(`update settlement_statements set status='posted' where id=$1`, [origin]);
    // week2 recouping statement: cash_before=50000, floor=10000 -> positive_above=40000 -> cap=10000
    // two lines of 7000 each = 14000 total > 10000 cap; each individually <= 10000
    const week2 = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-09','2026-11-15','approved','co2-week2',true,10000,50000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    async function mkLine(amount, ref, def) {
      return (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','co recoupment',$3,'basis','protected_floor_recoupment',$4,'protected_floor_recoupment',$5) returning id`, [org, week2, -amount, def, ref])).rows[0].id;
    }
    const line1 = await mkLine(7000, 'co2-line-1', def1);
    const line2 = await mkLine(7000, 'co2-line-2', def2);
    // simulate the app posting order inside one transaction: events first, status flip after
    await c.query('begin');
    let first = 'n/a', second = 'n/a';
    try {
      try {
        await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'co2-event-1:posting-activation',true)`, [org, contractor, def1, week2, line1]);
        first = 'ACCEPTED';
      } catch (e) { first = 'rejected: ' + e.message.slice(0, 90); throw e; }
      try {
        await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'co2-event-2:posting-activation',true)`, [org, contractor, def2, week2, line2]);
        second = 'ACCEPTED';
      } catch (e) { second = 'rejected: ' + e.message.slice(0, 90); }
      await c.query('rollback');
    } catch (e) {
      await c.query('rollback').catch(() => {});
      if (first === 'n/a') first = 'rejected: ' + e.message.slice(0, 90);
    }
    console.log('first-7000-event (statement still approved): ' + first);
    console.log('second-7000-event (aggregate 14000 vs cap 10000): ' + second);
    const hole = first === 'ACCEPTED' && second === 'ACCEPTED';
    console.log((hole ? 'FAIL' : 'PASS') + ' CAPORDER-multi-line-posting-capacity-enforced ' + (hole ? 'both accepted — aggregate 14000 exceeds cap 10000; capacity unenforced within posting transaction' : 'capacity rejected the over-cap aggregate'));
    // control: same shape on an already-posted statement must reject the second
    const week2p = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-16','2026-11-22','posted','co2-week2p',true,10000,50000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    const line1p = await mkLine(7000, 'co2-line-1p', def1).catch(async () => {
      return (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','co recoupment',-7000,'basis','protected_floor_recoupment',$3,'protected_floor_recoupment','co2-line-1p') returning id`, [org, week2p, def1])).rows[0].id;
    });
    const line2p = (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','co recoupment',-7000,'basis','protected_floor_recoupment',$3,'protected_floor_recoupment','co2-line-2p') returning id`, [org, week2p, def2])).rows[0].id;
    const line1pId = typeof line1p === 'string' ? line1p : (await c.query(`select id from settlement_lines where source_reference='co2-line-1p'`)).rows[0].id;
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'co2-event-1p',true)`, [org, contractor, def1, week2p, line1pId]);
      console.log('control first on posted statement: ACCEPTED');
    } catch (e) { console.log('control first on posted statement: rejected ' + e.message.slice(0, 80)); }
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'co2-event-2p',true)`, [org, contractor, def2, week2p, line2p]);
      console.log('FAIL CAPORDER-CONTROL second on posted statement ACCEPTED (capacity broken even post-status)');
    } catch (e) { console.log('PASS CAPORDER-CONTROL second on posted statement rejected: ' + e.message.slice(0, 80)); }
  } finally { await c.end(); }
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
