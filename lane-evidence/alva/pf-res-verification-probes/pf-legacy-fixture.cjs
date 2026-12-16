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
// Build the pre-0244 legacy state: draft-era recoupment events, legacy dispute_status
// values, and a dirty overlapping active-period pair. Runs against 0243 semantics.
(async () => {
  const c = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
  await c.connect();
  try {
    const org = (await c.query(`insert into organizations(legal_name) values('PF Legacy Org') returning id`)).rows[0].id;
    const contractor = (await c.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,'PF Legacy Contractor',true) returning id`, [org])).rows[0].id;
    async function stmt(start, end, status, ref, cash = 5000, floor = 1000) {
      return (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,$3,$4,$5,$6,true,$7,$8,'[]'::jsonb,true) returning id`, [org, contractor, start, end, status, ref, floor, cash])).rows[0].id;
    }
    // week1 draft origin with deferral facts (never posted)
    const origin = await stmt('2026-01-05', '2026-01-11', 'draft', 'legacy-origin');
    const deferral = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','legacy deferral','basis',10000,'legacy-deferral',true) returning id`, [org, contractor, origin])).rows[0].id;
    // legacy dispute_status rows (mutable column era)
    const origin2 = await stmt('2026-02-02', '2026-02-08', 'draft', 'legacy-origin-2');
    const deferralFrozen = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic,dispute_status) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','legacy frozen','basis',4000,'legacy-deferral-frozen',true,'disputed_frozen') returning id`, [org, contractor, origin2])).rows[0].id;
    const deferralFinal = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic,dispute_status) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','legacy final','basis',3000,'legacy-deferral-final',true,'finally_determined') returning id`, [org, contractor, origin2])).rows[0].id;
    // week2 draft recouping statement with line + DRAFT-ERA recoupment event (legal pre-0244)
    const recoup = await stmt('2026-01-12', '2026-01-18', 'draft', 'legacy-recoup');
    const line = (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','legacy recoupment',-800,'basis','protected_floor_recoupment',$3,'protected_floor_recoupment','legacy-line') returning id`, [org, recoup, deferral])).rows[0].id;
    const evResult = await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',800,'legacy-draft-event',true) returning id`, [org, contractor, deferral, recoup, line]).then((r) => ({ ok: true, id: r.rows[0].id })).catch((e) => ({ ok: false, message: e.message }));
    console.log('LEGACY_DRAFT_ERA_EVENT_INSERT: ' + (evResult.ok ? 'ACCEPTED id=' + evResult.id + ' (pre-0244 defect state reproduced)' : 'rejected: ' + evResult.message.slice(0, 120)));
    // dirty overlapping active periods pair (separate weeks overlapping midweek)
    const ov1 = await stmt('2026-03-02', '2026-03-09', 'posted', 'legacy-overlap-a');
    const ov2Result = await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic) values($1,$2,'2026-03-05','2026-03-12','draft','legacy-overlap-b',true) returning id`, [org, contractor]).then((r) => ({ ok: true, id: r.rows[0].id })).catch((e) => ({ ok: false, message: e.message }));
    console.log('LEGACY_OVERLAP_INSERT: ' + (ov2Result.ok ? 'ACCEPTED id=' + ov2Result.id + ' (dirty pre-0244 state reproduced)' : 'rejected: ' + ov2Result.message.slice(0, 120)));
    console.log('FIXTURE_IDS ' + JSON.stringify({ org, contractor, origin, deferral, deferralFrozen, deferralFinal, recoup, line, ov1, ov2: ov2Result.id }));
  } finally { await c.end(); }
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
