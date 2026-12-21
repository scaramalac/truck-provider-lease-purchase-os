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
async function postStatement(org: string, sid: string) {
  await systemDb(async (db) => db.query(
    `update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [org, sid]));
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
  // Fixture B: origin draft -> deferral -> posted (F-1-compatible: deferral facts only on draft origins)
  const originB = await mkStatement(org, cid, 10, 'draft');
  const defB = await mkDeferral(org, cid, originB);
  await postStatement(org, originB);

  // P1 view inertness: draft-origin deferral must NOT appear as open balance (or outstanding must be 0/inert)
  const v1 = await systemDb(async (db) => db.query(
    `select amount_outstanding_cents::text out_cents, dispute_status from settlement_floor_deferral_open_balances where settlement_floor_deferral_id=$1`, [defA]));
  record('P1 draft-origin view inertness', v1.rows.length === 0 || Number(v1.rows[0]!.out_cents) === 0,
    `rows=${JSON.stringify(v1.rows)}`);

  // P2 draft-origin recoupment event must be REJECTED (origin not posted) — later-week POSTED recouping stmt
  const recPosted = await mkStatement(org, cid, 20, 'posted');
  const l2 = await mkRecoupLine(org, recPosted, defA, 1000, `${tag}-l2`);
  const e2 = await tryEvent(org, cid, defA, recPosted, l2, 1000, `${tag}-e2`);
  record('P2 origin-posted gate', e2.startsWith('REJECTED'), e2);

  // P3 draft recouping statement must be REJECTED (recouping not posted)
  const recDraft = await mkStatement(org, cid, 21, 'draft');
  const l3 = await mkRecoupLine(org, recDraft, defB, 1000, `${tag}-l3`);
  const e3 = await tryEvent(org, cid, defB, recDraft, l3, 1000, `${tag}-e3`);
  record('P3 recouping-posted gate', e3.startsWith('REJECTED'), e3);

  // P4 positive control: posted origin + posted later-week recouping + valid line → accepted
  const l4 = await mkRecoupLine(org, recPosted, defB, 1000, `${tag}-l4`);
  const e4 = await tryEvent(org, cid, defB, recPosted, l4, 1000, `${tag}-e4`);
  record('P4 posted/posted positive', e4 === 'INSERTED', e4);

  // P5 C-1: ncc determination then direct-SQL recoupment must be REJECTED at trigger
  const originC = await mkStatement(org, cid, 11, 'draft');
  const defC = await mkDeferral(org, cid, originC);
  await postStatement(org, originC);
  await disputeEvent(org, cid, defC, 'disputed_frozen', null, `${tag}-d1`);
  await disputeEvent(org, cid, defC, 'finally_determined', 'not_contractor_caused', `${tag}-d2`);
  const recC = await mkStatement(org, cid, 22, 'posted');
  const l5 = await mkRecoupLine(org, recC, defC, 1000, `${tag}-l5`);
  const e5 = await tryEvent(org, cid, defC, recC, l5, 1000, `${tag}-e5`);
  record('P5 C-1 ncc trigger rejection', e5.startsWith('REJECTED'), e5);

  // P6 capacity posted-only: static scan of trigger source for status='posted' filter
  const src = await systemDb(async (db) => db.query<{ def: string }>(
    `select pg_get_functiondef('validate_settlement_floor_deferral_event()'::regprocedure) def`));
  const hasPostedFilter = /status\s*=\s*'posted'|status\s+in\s*\([^)]*posted/s.test(src.rows[0]!.def);
  record('P6 capacity posted-only (static)', hasPostedFilter, 'function source scan');

  // P7 CAPORDER (alva V-4 / pluto / angel item 7): posting-shaped tx — recoupment events
  // reconstructed while statement still 'approved' (pre-flip). Two 3000c lines vs 4000c
  // weekly cap (cash 26000 - floor 10000 = 16000 / 4). Contract: over-cap activation must
  // reject; on the broken ordering both insert because the numerator sees only 'posted'.
  const origin7 = await mkStatement(org, cid, 12, 'draft');
  const def7 = await mkDeferral(org, cid, origin7, 20000);
  await postStatement(org, origin7);
  const rec7 = await mkStatement(org, cid, 23, 'approved');
  const l7a = await mkRecoupLine(org, rec7, def7, 3000, `${tag}-l7a-${randomBytes(2).toString('hex')}`);
  const l7b = await mkRecoupLine(org, rec7, def7, 3000, `${tag}-l7b-${randomBytes(2).toString('hex')}`);
  const r7 = await systemDb(async (db) => {
    await db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,$5,'recoupment',3000,$6,true)`,
      [org, cid, def7, rec7, l7a, `${tag}-e7a`]);
    await db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,$5,'recoupment',3000,$6,true)`,
      [org, cid, def7, rec7, l7b, `${tag}-e7b`]);
    return 'BOTH-INSERTED';
  }).catch((e) => `REJECTED: ${(e as Error).message.slice(0, 140)}`);
  record('P7 CAPORDER over-cap posting rejection', r7.startsWith('REJECTED'), r7);

  // P8 non-vacuity control: identical over-cap pair against an already-'posted' statement —
  // the second insert MUST reject (numerator counts posted statements). Isolates the
  // ordering defect from cap logic itself.
  const origin8 = await mkStatement(org, cid, 13, 'draft');
  const def8 = await mkDeferral(org, cid, origin8, 20000);
  await postStatement(org, origin8);
  const rec8 = await mkStatement(org, cid, 24, 'posted');
  const l8a = await mkRecoupLine(org, rec8, def8, 3000, `${tag}-l8a-${randomBytes(2).toString('hex')}`);
  const l8b = await mkRecoupLine(org, rec8, def8, 3000, `${tag}-l8b-${randomBytes(2).toString('hex')}`);
  const r8 = await systemDb(async (db) => {
    await db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,$5,'recoupment',3000,$6,true)`,
      [org, cid, def8, rec8, l8a, `${tag}-e8a`]);
    await db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,$5,'recoupment',3000,$6,true)`,
      [org, cid, def8, rec8, l8b, `${tag}-e8b`]);
    return 'BOTH-INSERTED';
  }).catch((e) => `REJECTED: ${(e as Error).message.slice(0, 140)}`);
  record('P8 posted-statement cap control', r8.startsWith('REJECTED'), r8);

  const fails = results.filter((r) => !r.pass);
  console.log(`\n=== ${results.length - fails.length}/${results.length} probes passed ===`);
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error('FATAL', e); process.exit(2); });
