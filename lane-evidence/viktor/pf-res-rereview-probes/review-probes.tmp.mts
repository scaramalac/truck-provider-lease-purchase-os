// Viktor PF-RES repair re-review probe suite — run against tip AFTER Arsen's repair commit.
// Each probe maps to a binding requirement; expected results noted per probe.
// Usage: npx tsx lane-evidence/viktor/pf-res-rereview-probes/review-probes.tmp.mts
import '../../../tests/load-env-helper';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { randomBytes } from 'node:crypto';

const tag = randomBytes(4).toString('hex');
const results: { probe: string; pass: boolean; detail: string }[] = [];
function record(probe: string, pass: boolean, detail: string) { results.push({ probe, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${probe}: ${detail}`); }

async function mkContractor(org: string) {
  return systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
    [org, `Viktor ReReview ${tag}`])).rows[0]!.id);
}
async function mkStatement(org: string, cid: string, week: number, status: string, cash = 26000, floor = 10000) {
  return systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
     values($1,$2,date '2026-03-01'+($3::int*interval '7 days'),date '2026-03-07'+($3::int*interval '7 days'),$4,100000,0,77000,0,77000,'synthetic_test',$5,true,$6,$7,0,'[]'::jsonb,true) returning id`,
    [org, cid, week, status, `${tag}-stmt-${week}-${status}`, floor, cash])).rows[0]!.id);
}
async function mkDeferral(org: string, cid: string, originId: string, amount = 5000) {
  const uniq = randomBytes(3).toString('hex');
  return systemDb(async (db) => {
    const line = await db.query<{ id: string }>(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
       values($1,$2,'trailer_rental','partial',-2000,'synthetic',$3,'trailer_program_rent') returning id`,
      [org, originId, `${tag}-defline-${uniq}`]);
    const d = await db.query<{ id: string }>(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','deferral','synthetic',$5,$6,true) returning id`,
      [org, cid, originId, line.rows[0]!.id, amount, `${tag}-deferral-${uniq}`]);
    return d.rows[0]!.id;
  });
}
async function mkRecoupLine(org: string, sid: string, defId: string, amount: number, ref: string) {
  return systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
     values($1,$2,'protected_floor_recoupment','probe',$3,'protected-floor deferral ledger',$4,$5,'protected_floor_recoupment') returning id`,
    [org, sid, -amount, ref, defId])).rows[0]!.id);
}
async function tryEvent(org: string, cid: string, defId: string, sid: string, lineId: string, amount: number, ref: string, type = 'recoupment') {
  try {
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,$5,$6,$7,$8,true)`,
      [org, cid, defId, sid, lineId, type, amount, ref]));
    return 'INSERTED';
  } catch (e) { return `REJECTED: ${(e as Error).message.slice(0, 120)}`; }
}
async function disputeEvent(org: string, cid: string, defId: string, status: string, outcome: string | null, ref: string) {
  try {
    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,$4,$5,'probe',$6,true)`,
      [org, cid, defId, status, outcome, ref]));
    return 'INSERTED';
  } catch (e) { return `REJECTED: ${(e as Error).message.slice(0, 120)}`; }
}

async function main() {
  const org = await systemDb(async (db) => (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id);
  const cid = await mkContractor(org);

  // Fixture A: origin stays DRAFT forever; deferral fact exists (intent record)
  const originDraft = await mkStatement(org, cid, 1, 'draft');
  const defA = await mkDeferral(org, cid, originDraft);
  // Fixture B: origin POSTED week10; deferral B
  const originPosted = await mkStatement(org, cid, 10, 'posted');
  const defB = await mkDeferral(org, cid, originPosted);

  // P1 view inertness: draft-origin deferral must NOT appear as open balance (or outstanding must be 0/inert)
  const v1 = await systemDb(async (db) => db.query(
    `select amount_outstanding_cents::text out_cents, dispute_status from settlement_floor_deferral_open_balances where settlement_floor_deferral_id=$1`, [defA]));
  record('P1 draft-origin view inertness', v1.rows.length === 0 || Number(v1.rows[0]!.out_cents) === 0,
    `rows=${JSON.stringify(v1.rows)}`);

  // P2 draft-origin recoupment event must be REJECTED (origin not posted) — later-week POSTED recouping stmt
  const recPosted = await mkStatement(org, cid, 11, 'posted');
  const l2 = await mkRecoupLine(org, recPosted, defA, 1000, `${tag}-l2`);
  const e2 = await tryEvent(org, cid, defA, recPosted, l2, 1000, `${tag}-e2`);
  record('P2 origin-posted gate', e2.startsWith('REJECTED'), e2);

  // P3 draft recouping statement must be REJECTED (recouping not posted)
  const recDraft = await mkStatement(org, cid, 12, 'draft');
  const l3 = await mkRecoupLine(org, recDraft, defB, 1000, `${tag}-l3`);
  const e3 = await tryEvent(org, cid, defB, recDraft, l3, 1000, `${tag}-e3`);
  record('P3 recouping-posted gate', e3.startsWith('REJECTED'), e3);

  // P4 positive control: posted origin + posted later-week recouping + valid line → accepted
  const l4 = await mkRecoupLine(org, recPosted, defB, 1000, `${tag}-l4`);
  const e4 = await tryEvent(org, cid, defB, recPosted, l4, 1000, `${tag}-e4`);
  record('P4 posted/posted positive', e4 === 'INSERTED', e4);

  // P5 C-1: ncc determination then direct-SQL recoupment must be REJECTED at trigger
  const defC = await mkDeferral(org, cid, originPosted);
  await disputeEvent(org, cid, defC, 'disputed_frozen', null, `${tag}-d1`);
  await disputeEvent(org, cid, defC, 'finally_determined', 'not_contractor_caused', `${tag}-d2`);
  const recC = await mkStatement(org, cid, 13, 'posted');
  const l5 = await mkRecoupLine(org, recC, defC, 1000, `${tag}-l5`);
  const e5 = await tryEvent(org, cid, defC, recC, l5, 1000, `${tag}-e5`);
  record('P5 C-1 ncc trigger rejection', e5.startsWith('REJECTED'), e5);

  // P6 capacity posted-only: static scan of trigger source for status='posted' filter
  const src = await systemDb(async (db) => db.query<{ def: string }>(
    `select pg_get_functiondef('validate_settlement_floor_deferral_event()'::regprocedure) def`));
  const hasPostedFilter = /status\s*=\s*'posted'|status\s+in\s*\([^)]*posted/s.test(src.rows[0]!.def);
  record('P6 capacity posted-only (static)', hasPostedFilter, 'function source scan');

  const fails = results.filter((r) => !r.pass);
  console.log(`\n=== ${results.length - fails.length}/${results.length} probes passed ===`);
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error('FATAL', e); process.exit(2); });
