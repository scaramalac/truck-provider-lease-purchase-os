// PF-RES repair-pass verification probe suite (Alva continuous verification).
// DB-machine-level points of the converged repair list:
//   R1 facts-at-post: recoupment event on non-posted recouping statement must be REJECTED
//   R2 activation: recoupment against unposted origin must be REJECTED
//   R3 view inertness: draft-origin deferral invisible in open balances
//   R4 capacity: corrected-statement consumption excluded, full cap reusable
//   R5 outcome enforcement: not_contractor_caused rejects recoupment even without cancellation
//   R8/R9 OBS-V-51-1/4: reconciliation two-hop triage + attribution bounds
const fs = require('fs');
const { Client } = require('pg');
for (const file of ['.env', '.env.operations']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
const db = process.argv[2] || 'lpos_alva_pfupgrade_a';
const url = new URL(process.env.MIGRATION_DATABASE_URL);
url.pathname = '/' + db;
const tag = Date.now().toString(36);
const out = {};
function behaviorRejected(r) {
  if (r.ok) return { rejected: false, schemaMissing: false };
  const schemaMissing = /column .* does not exist|does not exist/i.test(r.message);
  return { rejected: true, schemaMissing };
}
function rec(name, pass, detail) {
  out[name] = { pass, detail };
  console.log((pass ? 'PASS' : 'FAIL') + ' ' + name + ' ' + detail);
}
async function tryQ(c, sql, params) {
  try { const r = await c.query(sql, params); return { ok: true, rowCount: r.rowCount, rows: r.rows }; }
  catch (e) { return { ok: false, code: e.code, message: e.message }; }
}
const EVENT_SQL = `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic) values($1,$2,$3,$4,$5,'recoupment',$6,$7,true)`;
(async () => {
  const c = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 8000 });
  await c.connect();
  try {
    const org = (await c.query(`insert into organizations(legal_name) values('PFVerifyOrg${tag}') returning id`)).rows[0].id;
    const contractor = (await c.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,'PFVerifyContractor${tag}',true) returning id`, [org])).rows[0].id;
    async function stmt(start, end, status, ref, cash = 5000, floor = 1000) {
      return (await c.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_waterfall_proof,synthetic) values($1,$2,$3,$4,$5,$6,true,$7,$8,'[]'::jsonb,true) returning id`, [org, contractor, start, end, status, ref, floor, cash])).rows[0].id;
    }
    async function recoupLine(statement, amount, ref, deferral) {
      return (await c.query(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,deduction_category,floor_deferral_id,waterfall_tier,source_reference) values($1,$2,'protected_floor_recoupment','verify recoupment',$3,'basis','protected_floor_recoupment',$4,'protected_floor_recoupment',$5) returning id`, [org, statement, -amount, deferral, ref])).rows[0].id;
    }
    const origin = await stmt('2026-06-01', '2026-06-07', 'draft', 'v-origin');
    const deferralA = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','verify deferral A','basis',10000,'v-deferral-a',true) returning id`, [org, contractor, origin])).rows[0].id;

    // --- Negative-probe group: origin A never posts ---
    // R2: before posting origin, recoupment must be rejected (activation).
    const week2 = await stmt('2026-06-08', '2026-06-14', 'posted', 'v-week2');
    const linePre = await recoupLine(week2, 500, 'v-line-pre', deferralA);
    const preEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralA, week2, linePre, 500, 'v-event-pre']);
    rec('R2-unposted-origin-recoupment-rejected', !preEvent.ok, preEvent.ok ? 'ACCEPTED (activation hole)' : 'rejected: ' + preEvent.message.slice(0, 120));

    // R3a: draft-origin deferral must be invisible in open balances.
    const v1 = await c.query(`select count(*)::int n from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`, [org, deferralA]);
    rec('R3a-draft-origin-invisible-in-view', v1.rows[0].n === 0, 'visible rows=' + v1.rows[0].n);

    // --- Positive-probe group: origin B posts before any recoupment ---
    const originB = await stmt('2026-07-06', '2026-07-12', 'draft', 'v-origin-b');
    const deferralB = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','verify deferral B','basis',10000,'v-deferral-b',true) returning id`, [org, contractor, originB])).rows[0].id;
    await c.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [org, originB]);
    const v2 = await c.query(`select amount_outstanding_cents::text o from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`, [org, deferralB]);
    rec('R3b-posted-origin-visible', !!(v2.rows[0] && v2.rows[0].o === '10000'), JSON.stringify(v2.rows));
    const weekB = await stmt('2026-07-13', '2026-07-19', 'posted', 'v-week-b');
    const lineB = await recoupLine(weekB, 500, 'v-line-b', deferralB);
    const postEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralB, weekB, lineB, 500, 'v-event-b']);
    rec('R2b-posted-origin-recoupment-accepted', postEvent.ok, postEvent.ok ? 'accepted' : 'rejected: ' + postEvent.message.slice(0, 140));

    // R1: event on a DRAFT recouping statement must be rejected even when the origin is
    // posted — isolates the recouping-statement facts-at-post gate.
    const draftWeek = await stmt('2026-07-20', '2026-07-26', 'draft', 'v-draft-week');
    const lineDraft = await recoupLine(draftWeek, 300, 'v-line-draft', deferralB);
    const draftEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralB, draftWeek, lineDraft, 300, 'v-event-draft']);
    rec('R1-draft-statement-event-rejected', !draftEvent.ok, draftEvent.ok ? 'ACCEPTED (draft-era activation persists)' : 'rejected: ' + draftEvent.message.slice(0, 120));

    // R4: corrected-statement consumption excluded; full cap reusable by replacement.
    await c.query(`update settlement_statements set status='corrected' where organization_id=$1 and id=$2`, [org, weekB]);
    const replacement = await stmt('2026-07-13', '2026-07-19', 'posted', 'v-week-b-replacement');
    const lineR = await recoupLine(replacement, 1000, 'v-line-repl', deferralB);
    const capEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralB, replacement, lineR, 1000, 'v-event-repl']);
    rec('R4-corrected-consumption-excluded-full-cap-reusable', capEvent.ok, capEvent.ok ? 'full cap reusable post-correction' : 'rejected: ' + capEvent.message.slice(0, 140));

    // R5: not_contractor_caused blocks recoupment even with NO cancellation written.
    await tryQ(c, `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,reason,source_reference,synthetic) values($1,$2,$3,'disputed_frozen','v raise','v-raise',true)`, [org, contractor, deferralB]);
    await tryQ(c, `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic) values($1,$2,$3,'finally_determined','not_contractor_caused','v final','v-final',true)`, [org, contractor, deferralB]);
    const week3 = await stmt('2026-07-27', '2026-08-02', 'posted', 'v-week3');
    const lineNcc = await recoupLine(week3, 100, 'v-line-ncc', deferralB);
    const nccEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralB, week3, lineNcc, 100, 'v-event-ncc']);
    rec('R5-not-contractor-caused-recoupment-rejected', !nccEvent.ok, nccEvent.ok ? 'ACCEPTED (outcome not machine-enforced)' : 'rejected: ' + nccEvent.message.slice(0, 120));

    // R6: over-cap rejection — replacement week cap 1000 fully consumed by R4 event; one more cent must reject.
    const lineOver = await recoupLine(replacement, 1, 'v-line-over', deferralB);
    const overEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralB, replacement, lineOver, 1, 'v-event-over']);
    { const b = behaviorRejected(overEvent); rec('R6-over-cap-recoupment-rejected', !overEvent.ok && !b.schemaMissing, overEvent.ok ? 'ACCEPTED (cap broken)' : (b.schemaMissing ? 'SCHEMA-MISSING: ' : 'rejected: ') + overEvent.message.slice(0, 110)); }

    // R7: disputed_frozen blocks recoupment; contractor_caused resolution restores eligibility.
    const originC = await stmt('2026-08-03', '2026-08-09', 'draft', 'v-origin-c');
    const deferralC = (await c.query(`insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic) values($1,$2,$3,'authorized_deduction','chargebacks_and_other_debits','verify deferral C','basis',6000,'v-deferral-c',true) returning id`, [org, contractor, originC])).rows[0].id;
    await c.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [org, originC]);
    await tryQ(c, `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,reason,source_reference,synthetic) values($1,$2,$3,'disputed_frozen','v raise c','v-raise-c',true)`, [org, contractor, deferralC]);
    const weekC = await stmt('2026-08-10', '2026-08-16', 'posted', 'v-week-c');
    const lineC1 = await recoupLine(weekC, 200, 'v-line-c1', deferralC);
    const frozenEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralC, weekC, lineC1, 200, 'v-event-c1']);
    { const b = behaviorRejected(frozenEvent); rec('R7a-disputed-frozen-recoupment-rejected', !frozenEvent.ok && !b.schemaMissing, frozenEvent.ok ? 'ACCEPTED (freeze broken)' : (b.schemaMissing ? 'SCHEMA-MISSING: ' : 'rejected: ') + frozenEvent.message.slice(0, 110)); }
    await tryQ(c, `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic) values($1,$2,$3,'finally_determined','contractor_caused','v final c','v-final-c',true)`, [org, contractor, deferralC]);
    const ccEvent = await tryQ(c, EVENT_SQL, [org, contractor, deferralC, weekC, lineC1, 200, 'v-event-c1']);
    rec('R7b-contractor-caused-recoupment-restored', ccEvent.ok, ccEvent.ok ? 'accepted' : 'rejected: ' + ccEvent.message.slice(0, 130));

    // R13: exact-amount / exactly-one reversal pairing (erratum item 3).
    if (ccEvent.ok) {
      const evC = (await c.query(`select id from settlement_floor_deferral_events where organization_id=$1 and source_reference='v-event-c1'`, [org])).rows[0];
      if (evC) {
        const mismatch = await tryQ(c, `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic) values($1,$2,$3,'recoupment_reversal',199,'mismatch probe','v-rev-mismatch',$4,true)`, [org, contractor, deferralC, evC.id]);
        { const b = behaviorRejected(mismatch); rec('R13a-partial-reversal-rejected', !mismatch.ok && !b.schemaMissing, mismatch.ok ? 'ACCEPTED 199 reversal of 200 event (capacity corruption vector)' : (b.schemaMissing ? 'SCHEMA-MISSING: ' : 'rejected: ') + mismatch.message.slice(0, 110)); }
        const over = await tryQ(c, `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic) values($1,$2,$3,'recoupment_reversal',201,'over probe','v-rev-over',$4,true)`, [org, contractor, deferralC, evC.id]);
        { const b = behaviorRejected(over); rec('R13b-over-reversal-rejected', !over.ok && !b.schemaMissing, over.ok ? 'ACCEPTED 201 reversal of 200 event' : (b.schemaMissing ? 'SCHEMA-MISSING: ' : 'rejected: ') + over.message.slice(0, 110)); }
        const exact = await tryQ(c, `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic) values($1,$2,$3,'recoupment_reversal',200,'exact probe','v-rev-exact',$4,true)`, [org, contractor, deferralC, evC.id]);
        rec('R13c-exact-reversal-accepted', exact.ok, exact.ok ? 'accepted' : 'rejected: ' + exact.message.slice(0, 130));
        if (exact.ok) {
          const second = await tryQ(c, `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic) values($1,$2,$3,'recoupment_reversal',200,'second probe','v-rev-second',$4,true)`, [org, contractor, deferralC, evC.id]);
          { const b = behaviorRejected(second); rec('R13d-second-reversal-rejected', !second.ok && !b.schemaMissing, second.ok ? 'ACCEPTED second reversal of same event' : (b.schemaMissing ? 'SCHEMA-MISSING: ' : 'rejected: ') + second.message.slice(0, 110)); }
        }
      } else {
        rec('R13-event-lookup', false, 'accepted recoupment event not found by source reference');
      }
    } else {
      rec('R13-reversal-pairing-skipped', true, 'skipped: no accepted recoupment event (broken implementation)');
    }

    // R8/R9: reconciliation two-hop.
    const le = (await c.query(`insert into legal_entities(organization_id,legal_name,entity_type) values($1,'PFVerifyLE${tag}','carrier') returning id`, [org])).rows[0].id;
    const rr = (await c.query(`insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status) values($1,$2,'fuel_card','2026-06-01','2026-06-07',1000,900,'open') returning id`, [org, le])).rows[0].id;
    const triage = await tryQ(c, `update reconciliation_records set status='exception' where organization_id=$1 and id=$2`, [org, rr]);
    rec('R8-open-to-exception-triage-allowed', triage.ok, triage.ok ? 'triage accepted' : 'rejected: ' + triage.message.slice(0, 130));
    const rr2 = (await c.query(`insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,status) values($1,$2,'fuel_card','2026-06-08','2026-06-14','open') returning id`, [org, le])).rows[0].id;
    const jump = await tryQ(c, `update reconciliation_records set status='approved_exception' where organization_id=$1 and id=$2`, [org, rr2]);
    rec('R8b-open-to-approved-jump-rejected', !jump.ok, jump.ok ? 'ACCEPTED (deadlock or smuggle)' : 'rejected: ' + jump.message.slice(0, 120));

    const failed = Object.entries(out).filter(([, x]) => !x.pass).map(([k]) => k);
    console.log('VERIFY_ROLLUP ' + JSON.stringify({ total: Object.keys(out).length, failed }));
  } finally { await c.end(); }
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
