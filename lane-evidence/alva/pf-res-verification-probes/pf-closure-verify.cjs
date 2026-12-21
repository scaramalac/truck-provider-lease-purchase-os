// Final closure verification: F-1 origin gate, F-2 null-lineage rejection, F-3 assert symmetry.
// Usage: node .tmp-validation/pf-closure-verify.cjs <db>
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
    const org = (await c.query(`insert into organizations(legal_name) values($1) returning id`, ['PF Closure Org ' + tag])).rows[0].id;
    const contractor = (await c.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,'PF Closure Contractor',true) returning id`, [org])).rows[0].id;
    const mkStmt = async (ps, pe, status, ref) => (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,$3,$4,$5,$6,true,1000,5000,'[]'::jsonb,true) returning id`, [org, contractor, ps, pe, status, ref])).rows[0].id;
    // F-1 negative: deferral fact on POSTED origin must be rejected
    const postedOrigin = await mkStmt('2026-12-07', '2026-12-13', 'posted', 'clo-origin-posted-' + tag);
    try {
      await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','retro','basis',9900,$4,true)`, [org, contractor, postedOrigin, 'clo-retro-' + tag]);
      rec('F1-posted-origin-deferral-rejected', false, 'ACCEPTED (retro-injection hole open)');
    } catch (e) {
      rec('F1-posted-origin-deferral-rejected', true, 'rejected: ' + e.message.slice(0, 100));
    }
    // F-1 positive control: deferral fact on DRAFT origin must remain accepted
    const draftOrigin = await mkStmt('2026-12-14', '2026-12-20', 'draft', 'clo-origin-draft-' + tag);
    try {
      await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','lawful draft intent','basis',5000,$4,true)`, [org, contractor, draftOrigin, 'clo-draft-' + tag]);
      rec('F1b-draft-origin-deferral-accepted', true, 'accepted');
    } catch (e) {
      rec('F1b-draft-origin-deferral-accepted', false, 'rejected: ' + e.message.slice(0, 100));
    }
    // F-1 negative: deferral fact on VOID origin must be rejected
    const voidOrigin = await mkStmt('2026-12-21', '2026-12-27', 'void', 'clo-origin-void-' + tag);
    try {
      await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','retro void','basis',1000,$4,true)`, [org, contractor, voidOrigin, 'clo-void-' + tag]);
      rec('F1c-void-origin-deferral-rejected', false, 'ACCEPTED (retro-injection hole open)');
    } catch (e) {
      rec('F1c-void-origin-deferral-rejected', true, 'rejected: ' + e.message.slice(0, 100));
    }
    // F-2: null-lineage reversal must be rejected. Fixture: posted origin + deferral + posted week + active recoupment
    const defId = (await c.query(`select id from settlement_floor_deferrals where organization_id=$1 and source_reference=$2`, [org, 'clo-draft-' + tag])).rows[0];
    if (defId) {
      await c.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [org, draftOrigin]);
      const week = await mkStmt('2026-12-28', '2027-01-03', 'posted', 'clo-week-' + tag);
      const line = (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','clo',-100,'basis','protected_floor_recoupment',$3,'protected_floor_recoupment',$4) returning id`, [org, week, defId.id, 'clo-line-' + tag])).rows[0].id;
      try {
        await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',100,$6,true)`, [org, contractor, defId.id, week, line, 'clo-ev-' + tag]);
        try {
          await c.query(`insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic) values($1,$2,$3,'recoupment_reversal',100,'null lineage',$4,true)`, [org, contractor, defId.id, 'clo-nullrev-' + tag]);
          rec('F2-null-lineage-reversal-rejected', false, 'ACCEPTED (unstructured reversal insertable)');
        } catch (e) {
          rec('F2-null-lineage-reversal-rejected', true, 'rejected: ' + e.message.slice(0, 100));
        }
      } catch (e) {
        rec('F2-fixture-recoupment', false, 'fixture recoupment rejected: ' + e.message.slice(0, 100));
      }
    } else {
      rec('F2-null-lineage-reversal-rejected', false, 'fixture unavailable (F1b control failed)');
    }
    // F-3: orphan_events query must exclude reversal-paired rows (static)
    const def = await c.query(`select pg_get_functiondef('assert_settlement_floor_posting_integrity(uuid)'::regprocedure) def`).catch(() => ({ rows: [{ def: '' }] }));
    const fnText = def.rows[0].def;
    const oeStart = fnText.indexOf('select count(*) into orphan_events');
    const oeEnd = fnText.indexOf('if orphan_events');
    const oeSection = oeStart >= 0 && oeEnd > oeStart ? fnText.slice(oeStart, oeEnd) : '';
    rec('F3-orphan-events-paired-exclusion', oeSection.length > 0 && oeSection.includes('reverses_event_id'), oeSection.length ? (oeSection.includes('reverses_event_id') ? 'paired exclusion present' : 'paired exclusion ABSENT') : 'function section not located');
  } finally { await c.end(); }
  const failed = Object.keys(out).filter((k) => !out[k].pass);
  console.log('CLOSURE_ROLLUP ' + JSON.stringify({ total: Object.keys(out).length, failed }));
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
