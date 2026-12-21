// Viktor PF-RES closure-pass probes — Alva residual findings F-1/F-2/F-3 (CTO adjudication ef7ac3f).
// Run against tip AFTER Arsen's additive closure pass lands (expected migration 0247).
//
//   F-1  deferral-origin gate: settlement_floor_deferrals facts must be rejected when the
//        origin statement is posted/corrected/void (draft-only fact window). Bypass allowed
//        manufacturing recoupable balances on already-settled origins.
//   F-2  null-lineage recoupment_reversal: trigger must reject reversals whose
//        reverses_event_id IS NULL (currently skips all pairing checks; erodes outstanding
//        balance views without pairing the original for capacity/lineage purposes).
//   F-3  orphan_events paired-exclusion: assert_settlement_floor_posting_integrity must not
//        count reversal-paired (economically inert) recoupment events as orphans.
//        Verified behaviorally (paired orphan -> assert passes; unpaired orphan -> assert
//        still raises) plus a static source corroboration.
//
// Usage: npx tsx lane-evidence/viktor/pf-res-closure-probes/closure-probes.tmp.mts
import '../../../tests/load-env-helper';
import { systemDb } from '@/lib/db';
import { randomBytes } from 'node:crypto';

const tag = randomBytes(4).toString('hex');
const results: { probe: string; pass: boolean; detail: string }[] = [];
function record(probe: string, pass: boolean, detail: string) { results.push({ probe, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${probe}: ${detail}`); }
function note(probe: string, detail: string) { results.push({ probe, pass: true, detail }); console.log(`NOTE ${probe}: ${detail}`); }

async function mkContractor(org: string) {
  return systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
    [org, `Viktor Closure ${tag}`])).rows[0]!.id);
}
async function mkStatement(org: string, cid: string, week: number, status: string) {
  return systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
     values($1,$2,date '2026-03-01'+($3::int*interval '7 days'),date '2026-03-07'+($3::int*interval '7 days'),$4,100000,0,77000,0,77000,'synthetic_test',$5,true,10000,26000,0,'[]'::jsonb,true) returning id`,
    [org, cid, week, status, `${tag}-stmt-${week}-${status}`])).rows[0]!.id);
}
async function postStatement(org: string, sid: string) {
  await systemDb(async (db) => db.query(
    `update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [org, sid]));
}
async function tryDeferral(org: string, cid: string, originId: string, amount = 5000) {
  const uniq = randomBytes(3).toString('hex');
  try {
    await systemDb(async (db) => {
      const line = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
         values($1,$2,'trailer_rental','partial',-2000,'synthetic',$3,'trailer_program_rent') returning id`,
        [org, originId, `${tag}-defline-${uniq}`]);
      await db.query(
        `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','deferral','synthetic',$5,$6,true)`,
        [org, cid, originId, line.rows[0]!.id, amount, `${tag}-deferral-${uniq}`]);
    });
    return 'INSERTED';
  } catch (e) { return `REJECTED: ${(e as Error).message.slice(0, 140)}`; }
}
// draft origin -> deferral -> post: the only F-1-compatible way to obtain an active deferral.
async function mkActiveDeferral(org: string, cid: string, originWeek: number, amount = 5000) {
  const origin = await mkStatement(org, cid, originWeek, 'draft');
  const r = await tryDeferral(org, cid, origin, amount);
  if (r !== 'INSERTED') throw new Error(`fixture deferral rejected on draft origin: ${r}`);
  await postStatement(org, origin);
  const defId = await systemDb(async (db) => (await db.query<{ id: string }>(
    `select id from settlement_floor_deferrals where organization_id=$1 and origin_settlement_statement_id=$2 order by created_at desc limit 1`,
    [org, origin])).rows[0]!.id);
  return { originId: origin, defId };
}
async function mkRecoupFixture(org: string, cid: string, recWeek: number, defId: string, amount: number) {
  const sid = await mkStatement(org, cid, recWeek, 'posted');
  const line = await systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
     values($1,$2,'protected_floor_recoupment','probe',$3,'protected-floor deferral ledger',$4,$5,'protected_floor_recoupment') returning id`,
    [org, sid, -amount, `${tag}-rline-${randomBytes(3).toString('hex')}`, defId])).rows[0]!.id);
  return { sid, line };
}
async function mkRecoupEvent(org: string, cid: string, defId: string, sid: string, lineId: string, amount: number) {
  return systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
     values($1,$2,$3,$4,$5,'recoupment',$6,$7,true) returning id`,
    [org, cid, defId, sid, lineId, amount, `${tag}-evt-${randomBytes(3).toString('hex')}`])).rows[0]!.id);
}
async function tryReversal(org: string, cid: string, defId: string, amount: number, ref: string, reversesEventId: string | null) {
  try {
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
       values($1,$2,$3,'recoupment_reversal',$4,'closure probe',$5,$6,true)`,
      [org, cid, defId, amount, ref, reversesEventId]));
    return 'INSERTED';
  } catch (e) { return `REJECTED: ${(e as Error).message.slice(0, 140)}`; }
}
async function tryAssert(org: string, sid: string) {
  try {
    await systemDb(async (db) => db.query(
      `select assert_settlement_floor_posting_integrity($1)`, [sid]));
    return 'PASSED';
  } catch (e) { return `REJECTED: ${(e as Error).message.slice(0, 140)}`; }
}

async function main() {
  const org = await systemDb(async (db) => (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id);
  const cid = await mkContractor(org);

  // ---------- F-1: deferral-origin gate ----------
  for (const [status, week] of [['posted', 40], ['corrected', 41], ['void', 42]] as const) {
    const s = await mkStatement(org, cid, week, status);
    const r = await tryDeferral(org, cid, s);
    record(`F1 deferral on ${status} origin rejected`, r.startsWith('REJECTED'), r);
  }
  // informational: pre-posting non-draft states — recorded, not gated (scope adjudication)
  for (const [status, week] of [['pending_review', 43], ['approved', 44]] as const) {
    const s = await mkStatement(org, cid, week, status);
    const r = await tryDeferral(org, cid, s);
    note(`F1 deferral on ${status} origin (informational)`, r);
  }
  // positive control: draft origin accepts
  const draftOrigin = await mkStatement(org, cid, 45, 'draft');
  const rDraft = await tryDeferral(org, cid, draftOrigin);
  record('F1 deferral on draft origin accepted', rDraft === 'INSERTED', rDraft);

  // ---------- F-2: null-lineage recoupment_reversal ----------
  // F2a: unpaired reversal must be rejected post-fix (pre-fix it inserts, eroding balances)
  const f2a = await mkActiveDeferral(org, cid, 46);
  const f2aRec = await mkRecoupFixture(org, cid, 60, f2a.defId, 1000);
  const eA = await mkRecoupEvent(org, cid, f2a.defId, f2aRec.sid, f2aRec.line, 1000);
  const rNull = await tryReversal(org, cid, f2a.defId, 1000, `${tag}-rev-null`, null);
  record('F2 null-lineage reversal rejected', rNull.startsWith('REJECTED'), rNull);

  // F2b positive control: properly paired reversal still accepted
  const f2b = await mkActiveDeferral(org, cid, 47);
  const f2bRec = await mkRecoupFixture(org, cid, 61, f2b.defId, 1000);
  const eB = await mkRecoupEvent(org, cid, f2b.defId, f2bRec.sid, f2bRec.line, 1000);
  const rPaired = await tryReversal(org, cid, f2b.defId, 1000, `${tag}-rev-paired`, eB);
  record('F2 paired reversal accepted', rPaired === 'INSERTED', rPaired);

  // F2c regression: paired reversal with wrong amount still rejected (exact-amount check intact)
  const f2c = await mkActiveDeferral(org, cid, 48);
  const f2cRec = await mkRecoupFixture(org, cid, 62, f2c.defId, 1000);
  const eC = await mkRecoupEvent(org, cid, f2c.defId, f2cRec.sid, f2cRec.line, 1000);
  const rWrongAmt = await tryReversal(org, cid, f2c.defId, 999, `${tag}-rev-wrongamt`, eC);
  record('F2 wrong-amount reversal rejected', rWrongAmt.startsWith('REJECTED'), rWrongAmt);

  // ---------- F-3: orphan_events reversal-paired exclusion ----------
  // F3a: paired recoupment event whose line is moved off the statement is economically inert —
  // the posting-integrity assert must NOT count it as an orphan.
  const f3a = await mkActiveDeferral(org, cid, 49);
  const f3aRec = await mkRecoupFixture(org, cid, 63, f3a.defId, 1000);
  const e3a = await mkRecoupEvent(org, cid, f3a.defId, f3aRec.sid, f3aRec.line, 1000);
  const r3a = await tryReversal(org, cid, f3a.defId, 1000, `${tag}-rev-f3a`, e3a);
  if (r3a !== 'INSERTED') throw new Error(`F3a fixture reversal rejected: ${r3a}`);
  const s2 = await mkStatement(org, cid, 64, 'posted');
  await systemDb(async (db) => db.query(
    `update settlement_lines set settlement_statement_id=$1 where organization_id=$2 and id=$3`,
    [s2, org, f3aRec.line]));
  const a3a = await tryAssert(org, f3aRec.sid);
  record('F3 paired orphan event excluded from assert', a3a === 'PASSED', a3a);

  // F3b non-vacuity control: UNPAIRED orphan event must still be flagged post-fix.
  const f3b = await mkActiveDeferral(org, cid, 50);
  const f3bRec = await mkRecoupFixture(org, cid, 65, f3b.defId, 1000);
  await mkRecoupEvent(org, cid, f3b.defId, f3bRec.sid, f3bRec.line, 1000);
  const s3 = await mkStatement(org, cid, 66, 'posted');
  await systemDb(async (db) => db.query(
    `update settlement_lines set settlement_statement_id=$1 where organization_id=$2 and id=$3`,
    [s3, org, f3bRec.line]));
  const a3b = await tryAssert(org, f3bRec.sid);
  record('F3 unpaired orphan event still flagged', a3b.startsWith('REJECTED'), a3b);

  // F3c static corroboration: orphan_events block references reverses_event_id (paired exclusion)
  const fnSrc = await systemDb(async (db) => db.query<{ def: string }>(
    `select pg_get_functiondef('assert_settlement_floor_posting_integrity(uuid)'::regprocedure) def`));
  const def = fnSrc.rows[0]!.def;
  const orphanBlock = def.match(/select count\(\*\) into orphan_events[\s\S]*?if orphan_events > 0/);
  const hasPairedExclusion = !!orphanBlock && /reverses_event_id\s*=\s*e\.id/.test(orphanBlock[0]);
  record('F3 orphan_events source has paired exclusion', hasPairedExclusion,
    orphanBlock ? `block=${orphanBlock[0].slice(0, 200).replace(/\s+/g, ' ')}` : 'orphan_events block not found');

  const fails = results.filter((r) => !r.pass);
  const notes = results.filter((r) => r.probe.includes('informational')).length;
  console.log(`\n=== ${results.length - fails.length}/${results.length} probes passed (${notes} informational) ===`);
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error('FATAL', e); process.exit(2); });
