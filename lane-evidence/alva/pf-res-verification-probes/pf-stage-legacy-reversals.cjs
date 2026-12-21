const fs = require('fs');
const { Client } = require('pg');
for (const file of ['.env', '.env.operations']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
const url = new URL(process.env.MIGRATION_DATABASE_URL);
url.pathname = '/' + (process.argv[2] || 'lpos_alva_pfupgrade_a');
// Stage legacy-shaped reversal rows for 0245 backfill verification:
//  1) correction-style reversal keyed 'settlement-reversal-<sid>:floor-recoupment-<event-uuid>' (parseable)
//  2) void-style reversal keyed '<original-source-reference>:void-reversal' (matchable by stripping)
// Both against recoupment events on POSTED statements (so they are not neutralization targets;
// the backfill pairs lineage without touching their economic effect).
(async () => {
  const c = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 8000 });
  await c.connect();
  try {
    const org = (await c.query(`insert into organizations(legal_name) values('PF Backfill Org') returning id`)).rows[0].id;
    const contractor = (await c.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,'PF Backfill Contractor',true) returning id`, [org])).rows[0].id;
    const origin = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-09-07','2026-09-13','draft','bf-origin',true,1000,5000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    const deferral = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','bf deferral','basis',10000,'bf-deferral',true) returning id`, [org, contractor, origin])).rows[0].id;
    await c.query(`update settlement_statements set status='posted' where id=$1`, [origin]);
    const week = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-09-14','2026-09-20','posted','bf-week',true,1000,5000,'[]'::jsonb,true) returning id`, [org, contractor])).rows[0].id;
    async function mkLine(amount, ref) {
      return (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','bf recoupment',$3,'basis','protected_floor_recoupment',$4,'protected_floor_recoupment',$5) returning id`, [org, week, -amount, deferral, ref])).rows[0].id;
    }
    // event 1: will receive correction-style keyed reversal
    const line1 = await mkLine(400, 'bf-line-1');
    const ev1 = (await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',400,'bf-event-1',true) returning id`, [org, contractor, deferral, week, line1])).rows[0].id;
    // event 2: will receive void-style keyed reversal
    const line2 = await mkLine(300, 'bf-line-2');
    const ev2 = (await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',300,'bf-event-2',true) returning id`, [org, contractor, deferral, week, line2])).rows[0].id;
    // correction-style reversal (keyed by event uuid suffix — reverseSettlementAction shape)
    const corrRef = `settlement-reversal-legacy:floor-recoupment-${ev1}`;
    const insR1 = await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic) values($1,$2,$3,'recoupment_reversal',400,'correction reversal',$4,true) returning id`, [org, contractor, deferral, corrRef]).then((r) => ({ ok: true, id: r.rows[0].id })).catch((e) => ({ ok: false, message: e.message }));
    console.log('correction-style reversal: ' + (insR1.ok ? 'inserted id=' + insR1.id : 'FAILED ' + insR1.message.slice(0, 120)));
    const voidRef = `bf-event-2:void-reversal`;
    const insR2 = await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic) values($1,$2,$3,'recoupment_reversal',300,'void reversal',$4,true) returning id`, [org, contractor, deferral, voidRef]).then((r) => ({ ok: true, id: r.rows[0].id })).catch((e) => ({ ok: false, message: e.message }));
    console.log('void-style reversal: ' + (insR2.ok ? 'inserted id=' + insR2.id : 'FAILED ' + insR2.message.slice(0, 120)));
    console.log('BACKFILL_FIXTURE ' + JSON.stringify({ org, contractor, deferral, ev1, ev2 }));
  } finally { await c.end(); }
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
