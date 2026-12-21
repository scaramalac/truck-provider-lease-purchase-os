// F-3 BEHAVIORAL verification: orphan_events reversal-paired exclusion in
// assert_settlement_floor_posting_integrity.
//   A: unpaired orphan recoupment event -> assert must RAISE (negative control)
//   B: same orphan once reversal-paired   -> assert must PASS (inert exclusion)
// Orphan events cannot be inserted with triggers active (exact-match validation),
// so the orphan itself is injected with session_replication_role='replica' —
// simulating the corruption/repair lane the assert function exists to catch.
// Usage: node .tmp-validation/pf-f3-behavioral.cjs <db>
const fs = require('fs');
const { Client } = require('pg');
for (const file of ['.env', '.env.operations']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const tag = Date.now().toString(36);
const out = {};
function rec(name, pass, detail) {
  out[name] = { pass, detail };
  console.log((pass ? 'PASS' : 'FAIL') + ' ' + name + ' ' + detail);
}
(async () => {
  const url = new URL(process.env.MIGRATION_DATABASE_URL);
  url.pathname = '/' + (process.argv[2] || 'lpos_alva_v2clean');
  const c = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 8000 });
  await c.connect();
  try {
    const org = (await c.query(`insert into organizations(legal_name) values($1) returning id`, ['PF F3 Org ' + tag])).rows[0].id;
    const contractor = (await c.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,'PF F3 Contractor',true) returning id`, [org])).rows[0].id;
    // draft origin + line + deferral through lawful path (triggers active)
    const origin = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-01','2026-11-07','draft',$3,true,1000,5000,'[]'::jsonb,true) returning id`, [org, contractor, 'f3-origin-' + tag])).rows[0].id;
    const line = (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier) values($1,$2,'authorized_deduction','f3 line',-2000,'basis',$3,'chargebacks_and_other_debits') returning id`, [org, origin, 'f3-oline-' + tag])).rows[0].id;
    const deferral = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,'authorized_deduction','chargebacks_and_other_debits','f3 deferral','basis',2000,$5,true) returning id`, [org, contractor, origin, line, 'f3-def-' + tag])).rows[0].id;
    // target statement posted directly (fixture lane)
    const sid = (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,'2026-11-08','2026-11-14','posted',$3,true,1000,5000,'[]'::jsonb,true) returning id`, [org, contractor, 'f3-target-' + tag])).rows[0].id;
    // decoy line on the target statement — NOT a matching protected_floor_recoupment line
    const decoy = (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier) values($1,$2,'authorized_deduction','f3 decoy',-1500,'basis',$3,'chargebacks_and_other_debits') returning id`, [org, sid, 'f3-decoy-' + tag])).rows[0].id;
    // inject orphan recoupment event with triggers disabled (corruption lane):
    // schema-valid (line reference non-null per CHECK) but economically orphan —
    // the referenced line is not a matching protected_floor_recoupment line.
    await c.query(`set session_replication_role='replica'`);
    const orphan = (await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',1500,$6,true) returning id`, [org, contractor, deferral, sid, decoy, 'f3-orphan-' + tag])).rows[0].id;
    await c.query(`set session_replication_role='origin'`);
    // A: unpaired orphan — assert must RAISE
    let raisedA = null;
    try { await c.query(`select assert_settlement_floor_posting_integrity($1)`, [sid]); }
    catch (e) { raisedA = e.message; }
    rec('F3A-unpaired-orphan-assert-raises', !!raisedA && /lack a matching settlement line/i.test(raisedA), raisedA ? raisedA.slice(0, 110) : 'assert PASSED with unpaired orphan — F-3 negative control broken');
    // pair the orphan with a lawful exact-amount reversal (triggers active — exercises F-2 acceptance)
    let revErr = null;
    try {
      await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic) values($1,$2,$3,'recoupment_reversal',1500,'f3 pairing',$4,$5,true)`, [org, contractor, deferral, 'f3-rev-' + tag, orphan]);
    } catch (e) { revErr = e.message; }
    rec('F3B-pairing-reversal-accepted', !revErr, revErr ? 'reversal rejected: ' + revErr.slice(0, 100) : 'exact-amount paired reversal accepted with triggers active');
    // B: paired orphan — assert must now PASS
    let raisedB = null;
    try { await c.query(`select assert_settlement_floor_posting_integrity($1)`, [sid]); }
    catch (e) { raisedB = e.message; }
    rec('F3C-paired-orphan-assert-passes', !raisedB, raisedB ? 'assert still raises: ' + raisedB.slice(0, 110) : 'paired orphan inert — assert passes');
  } finally { await c.end(); }
  const failed = Object.keys(out).filter((k) => !out[k].pass);
  console.log('F3_ROLLUP ' + JSON.stringify({ total: Object.keys(out).length, failed }));
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
