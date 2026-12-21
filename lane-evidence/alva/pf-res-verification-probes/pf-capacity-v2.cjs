// Clean capacity enforcement test on v2 machine: posted statement cap 10000,
// first 7000 accepted, second 7000 rejected. Also verifies within-cap positive.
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
  url.pathname = '/lpos_alva_v2clean';
  const c = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 8000 });
  await c.connect();
  try {
    const org = (await c.query(`insert into organizations(legal_name) values('PF CapV2 Org') returning id`)).rows[0].id;
    const contractor = (await c.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,'PF CapV2 Contractor',true) returning id`, [org])).rows[0].id;
    const origin = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-02','2026-11-08','draft','cv2-origin',true,10000,50000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    const mkDef = async (ref) => (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','cv2 deferral','basis',20000,$4,true) returning id`, [org, contractor, origin, ref])).rows[0].id;
    const def1 = await mkDef('cv2-def-1');
    const def2 = await mkDef('cv2-def-2');
    await c.query(`update settlement_statements set status='posted' where id=$1`, [origin]);
    const week = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-09','2026-11-15','posted','cv2-week',true,10000,50000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    const mkLine = async (amount, ref, def) => (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','cv2 recoupment',$3,'basis','protected_floor_recoupment',$4,'protected_floor_recoupment',$5) returning id`, [org, week, -amount, def, ref])).rows[0].id;
    const results = [];
    // first 7000 within cap 10000 -> accept
    const l1 = await mkLine(7000, 'cv2-line-1', def1);
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'cv2-event-1',true)`, [org, contractor, def1, week, l1]);
      results.push('first-7000: ACCEPTED');
    } catch (e) { results.push('first-7000: rejected ' + e.message.slice(0, 70)); }
    // second 7000 -> aggregate 14000 > 10000 -> reject
    const l2 = await mkLine(7000, 'cv2-line-2', def2);
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'cv2-event-2',true)`, [org, contractor, def2, week, l2]);
      results.push('second-7000: ACCEPTED (capacity BROKEN)');
    } catch (e) { results.push('second-7000: rejected ' + e.message.slice(0, 70)); }
    // exact-cap fill: remaining 3000 on def2 should be accepted (7000+3000=10000 exactly)
    const l3 = await mkLine(3000, 'cv2-line-3', def2);
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',3000,'cv2-event-3',true)`, [org, contractor, def2, week, l3]);
      results.push('fill-3000-to-exact-cap: ACCEPTED');
    } catch (e) { results.push('fill-3000-to-exact-cap: rejected ' + e.message.slice(0, 70)); }
    // one cent beyond cap must reject
    const l4 = await mkLine(1, 'cv2-line-4', def2);
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',1,'cv2-event-4',true)`, [org, contractor, def2, week, l4]);
      results.push('one-cent-over: ACCEPTED (capacity BROKEN)');
    } catch (e) { results.push('one-cent-over: rejected ' + e.message.slice(0, 70)); }
    // reversal pairing restores capacity: reverse event-1 exactly, then a new 7000 should fit
    const ev1 = (await c.query(`select id from settlement_floor_deferral_events where organization_id=$1 and source_reference='cv2-event-1'`, [org])).rows[0].id;
    await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic) values($1,$2,$3,'recoupment_reversal',7000,'correction probe','cv2-rev-1',$4,true)`, [org, contractor, def1, ev1]);
    const l5 = await mkLine(7000, 'cv2-line-5', def1);
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',7000,'cv2-event-5',true)`, [org, contractor, def1, week, l5]);
      results.push('post-reversal-7000: ACCEPTED (capacity restored by pairing)');
    } catch (e) { results.push('post-reversal-7000: rejected ' + e.message.slice(0, 70)); }
    for (const r of results) console.log(r);
    const pass = results[0].includes('ACCEPTED') && results[1].startsWith('second-7000: rejected') && results[2].includes('ACCEPTED') && results[3].startsWith('one-cent-over: rejected') && results[4].includes('ACCEPTED');
    console.log((pass ? 'PASS' : 'FAIL') + ' CAPV2-weekly-capacity-machine-enforced-with-pairing-semantics');
  } finally { await c.end(); }
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
