import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

async function insertContractor(db: PoolClient, organizationId: string, tag: string) {
  const contractor = await db.query<{ id: string }>(
    `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
    [organizationId, `Synthetic Lifecycle Repair ${tag}`]
  );
  return contractor.rows[0]!.id;
}

async function insertStatement(db: PoolClient, input: {
  organizationId: string;
  contractorId: string;
  tag: string;
  week: number;
  cashBeforeRecoupmentCents: number;
  recoupmentCapCents: number;
  status?: string;
  referenceSuffix?: string;
}) {
  // Gate-C test-structure repair: dates are computed in TypeScript and passed as
  // parameters; no SQL fragment interpolation anywhere in the fixture surface.
  const startDate = new Date(Date.UTC(2026, 2, 1 + input.week * 7)).toISOString().slice(0, 10);
  const endDate = new Date(Date.UTC(2026, 2, 7 + input.week * 7)).toISOString().slice(0, 10);
  const statement = await db.query<{ id: string }>(
    `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
     values($1,$2,$3::date,$4::date,$8,100000,0,77000,0,77000,'synthetic_test',$5,true,10000,$6,$7,'[]'::jsonb,true) returning id`,
    [input.organizationId, input.contractorId, startDate, endDate, `${input.tag}-statement-${input.week}${input.referenceSuffix ?? ''}`, input.cashBeforeRecoupmentCents, input.recoupmentCapCents, input.status ?? 'posted']
  );
  return statement.rows[0]!.id;
}

async function createDeferralFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractorId = await insertContractor(db, organizationId, tag);
    // F-1 closure ordering: the deferral fact is created while the origin is still
    // a draft (the lawful waterfall ordering), then the origin is finalized to posted.
    const originStatementId = await insertStatement(db, { organizationId, contractorId, tag, week: 1, cashBeforeRecoupmentCents: 10_000, recoupmentCapCents: 0, status: 'draft' });
    const originLine = await db.query<{ id: string }>(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
       values($1,$2,'trailer_rental','Trailer rental partial collection before protected-floor deferral',-2000,'synthetic trailer rental authorization',$3,'trailer_program_rent') returning id`,
      [organizationId, originStatementId, `${tag}-trailer-partial`]
    );
    const deferral = await db.query<{ id: string }>(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','Trailer rental protected-floor deferral','synthetic trailer rental authorization',5000,$5,true) returning id`,
      [organizationId, contractorId, originStatementId, originLine.rows[0]!.id, `${tag}-deferral`]
    );
    await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [organizationId, originStatementId]);
    return { organizationId, contractorId, originStatementId, originLineId: originLine.rows[0]!.id, deferralId: deferral.rows[0]!.id };
  });
}

async function insertRecoupment(db: PoolClient, input: {
  organizationId: string;
  contractorId: string;
  deferralId: string;
  statementId: string;
  amountCents: number;
  tag: string;
  referenceSuffix: string;
}) {
  const line = await db.query<{ id: string }>(
    `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
     values($1,$2,'protected_floor_recoupment','Protected-floor deferral recoupment',$3,'protected-floor deferral ledger',$4,$5,'protected_floor_recoupment') returning id`,
    [input.organizationId, input.statementId, -input.amountCents, `${input.tag}-${input.referenceSuffix}`, input.deferralId]
  );
  const event = await db.query<{ id: string }>(
    `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
     values($1,$2,$3,$4,$5,'recoupment',$6,$7,true) returning id`,
    [input.organizationId, input.contractorId, input.deferralId, input.statementId, line.rows[0]!.id, input.amountCents, `${input.tag}-${input.referenceSuffix}`]
  );
  return event.rows[0]!.id;
}

describe('PF-RES-2 strict temporal ordering and canonical week-key capacity', () => {
  it('rejects backdated recoupment whose recouping week precedes the origin week', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    // week 0 precedes the origin week 1: strictly-later ordering must reject even
    // though the statement is a distinct row.
    const earlierStatementId = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 0,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000,
      referenceSuffix: '-earlier'
    }));
    await expect(systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: earlierStatementId,
      amountCents: 1000,
      tag,
      referenceSuffix: 'backdated-recoupment'
    }))).rejects.toThrow(/strictly later than its origin week/);
  });

  it('rejects overlapping active settlement periods per contractor and allows overlap after void', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const firstStatementId = await insertStatement(db, { organizationId, contractorId, tag, week: 1, cashBeforeRecoupmentCents: 10_000, recoupmentCapCents: 0 });
      return { contractorId, firstStatementId };
    });
    // partial overlap inside the same week
    await expect(systemDb(async (db) => db.query(
      `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
       values($1,$2,date '2026-03-11',date '2026-03-17','draft',100000,0,77000,0,77000,'synthetic_test',$3,true,10000,10000,0,'[]'::jsonb,true)`,
      [organizationId, fixture.contractorId, `${tag}-overlap-probe`]
    ))).rejects.toThrow(/settlement_statements_no_overlap_per_contractor/);
    // after voiding the first statement, an overlapping reissue is lawful
    await systemDb(async (db) => db.query(
      `update settlement_statements set status='void' where id=$1 and organization_id=$2`,
      [fixture.firstStatementId, organizationId]
    ));
    const reissueId = await systemDb(async (db) => insertStatement(db, {
      organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 1,
      cashBeforeRecoupmentCents: 10_000,
      recoupmentCapCents: 0,
      referenceSuffix: '-reissue'
    }));
    expect(reissueId).toBeTruthy();
  });

  it('rejects same-week recoupment on a voided-then-reissued origin week', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const originStatementId = await insertStatement(db, { organizationId, contractorId, tag, week: 1, cashBeforeRecoupmentCents: 10_000, recoupmentCapCents: 0, status: 'draft' });
      const originLine = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
         values($1,$2,'trailer_rental','trailer partial',-2000,'trailer authorization',$3,'trailer_program_rent') returning id`,
        [organizationId, originStatementId, `${tag}-trailer-partial`]
      );
      const deferral = await db.query<{ id: string }>(
        `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','trailer deferral','trailer authorization',5000,$5,true) returning id`,
        [organizationId, contractorId, originStatementId, originLine.rows[0]!.id, `${tag}-deferral`]
      );
      await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [organizationId, originStatementId]);
      return { contractorId, originStatementId, deferralId: deferral.rows[0]!.id };
    });
    // void the origin and reissue the identical week; the reissue shares the origin
    // week key, so recoupment on it is same-week and must be rejected.
    await systemDb(async (db) => db.query(`update settlement_statements set status='void' where id=$1 and organization_id=$2`, [fixture.originStatementId, organizationId]));
    const reissueId = await systemDb(async (db) => insertStatement(db, {
      organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 1,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000,
      referenceSuffix: '-reissue'
    }));
    await expect(systemDb(async (db) => insertRecoupment(db, {
      organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: reissueId,
      amountCents: 1000,
      tag,
      referenceSuffix: 'same-week-reissue-recoupment'
      // doctrinal control ordering: voiding the origin retires the deferral's economic
      // life permanently (void origins never activated or stopped collecting), so the
      // activation gate fires before the temporal gate in this scenario. The temporal
      // rejection is defense-in-depth for constraint-defying direct writes only — the
      // overlap exclusion makes a same-week recouping statement impossible while the
      // origin remains posted, so no lawful path ever reaches the temporal check first.
    }))).rejects.toThrow(/not economically active/);
  });

  it('aggregates recoupment capacity per canonical week across voided and reissued statements', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    // week-2 draft recoups 4000 against the 25% cap of 4000 exactly
    const week2Original = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    const week2OriginalEventId = await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2Original,
      amountCents: 4000,
      tag,
      referenceSuffix: 'week2-original-recoupment'
    }));
    // void the original week-2 statement and compensate its recoupment (what the
    // void action writes); capacity for the week must be freed for the reissue.
    await systemDb(async (db) => {
      await db.query(`update settlement_statements set status='void' where id=$1 and organization_id=$2`, [week2Original, fixture.organizationId]);
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
         values($1,$2,$3,'recoupment_reversal',4000,'void compensation',$4,$5,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-week2-original-recoupment:void-reversal`, week2OriginalEventId]
      );
    });
    const week2Reissue = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000,
      referenceSuffix: '-reissue'
    }));
    // positive control: the full weekly capacity is available to the reissue because
    // void statements no longer aggregate into the week.
    const week2ReissueEventId = await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2Reissue,
      amountCents: 1000,
      tag,
      referenceSuffix: 'week2-reissue-recoupment'
    }));
    const balance = await systemDb(async (db) => db.query<{ outstanding: string; recouped: string }>(
      `select amount_outstanding_cents::text outstanding,recouped_cents::text recouped from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(balance.rows[0]).toEqual({ outstanding: '4000', recouped: '1000' });

    // negative control: while the active reissue consumes 1000 of the 4000 weekly
    // capacity, a further recoupment beyond the remaining 3000 is rejected.
    await expect(systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2Reissue,
      amountCents: 3001,
      tag,
      referenceSuffix: 'week2-over-capacity-probe'
    }))).rejects.toThrow(/exceeds 25 percent/);

    // correction frees capacity equivalently: once the reissue is corrected and its
    // recoupment compensated, a replacement statement recoups against the full cap.
    await systemDb(async (db) => {
      await db.query(`update settlement_statements set status='corrected' where id=$1 and organization_id=$2`, [week2Reissue, fixture.organizationId]);
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
         values($1,$2,$3,'recoupment_reversal',1000,'correction compensation',$4,$5,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `settlement-reversal-${tag}:floor-recoupment-${week2ReissueEventId}`, week2ReissueEventId]
      );
    });
    const week2Replacement = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000,
      referenceSuffix: '-replacement'
    }));
    await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2Replacement,
      amountCents: 4000,
      tag,
      referenceSuffix: 'week2-replacement-recoupment'
    }));
    const finalBalance = await systemDb(async (db) => db.query<{ outstanding: string; recouped: string }>(
      `select amount_outstanding_cents::text outstanding,recouped_cents::text recouped from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(finalBalance.rows[0]).toEqual({ outstanding: '1000', recouped: '4000' });
  });
});

describe('PF-RES-3 append-only dispute lifecycle', () => {
  it('freezes recoupment after dispute evidence and unfreezes after final determination', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const week2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    // positive control: recoupment is lawful before any dispute
    await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      amountCents: 1000,
      tag,
      referenceSuffix: 'pre-dispute-recoupment'
    }));
    // record dispute evidence: recoupment must now fail closed
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,'disputed_frozen',null,'contractor good-faith dispute evidence received',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `dispute-transition-${fixture.deferralId}-disputed_frozen`]
    ));
    const derivedState = await systemDb(async (db) => db.query<{ dispute_status: string }>(
      `select dispute_status from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(derivedState.rows[0]?.dispute_status).toBe('disputed_frozen');
    await expect(systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      amountCents: 500,
      tag,
      referenceSuffix: 'frozen-recoupment'
    }))).rejects.toThrow(/remain frozen and must not be collected/);
    // final determination unfreezes: recoupment lawful again
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,'finally_determined','contractor_caused','dispute finally determined in favor of the carrier',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `dispute-transition-${fixture.deferralId}-finally_determined`]
    ));
    const finalState = await systemDb(async (db) => db.query<{ dispute_status: string }>(
      `select dispute_status from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(finalState.rows[0]?.dispute_status).toBe('finally_determined');
    await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      amountCents: 500,
      tag,
      referenceSuffix: 'post-determination-recoupment'
    }));
  });

  it('rejects invalid dispute transitions fail-closed', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    // finally_determined directly from not_disputed is not a dispute lifecycle
    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,'finally_determined','contractor_caused','skip-the-dispute probe',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-skip-probe`]
    ))).rejects.toThrow(/requires an existing good-faith dispute lifecycle/);
    // freeze then re-freeze is not a lawful transition
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,'disputed_frozen',null,'first dispute evidence',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-first-freeze`]
    ));
    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,'disputed_frozen',null,'second freeze probe',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-second-freeze`]
    ))).rejects.toThrow(/may transition only to final determination/);
    // terminal state rejects further transitions
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,'finally_determined','contractor_caused','determination evidence',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-determination`]
    ));
    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
       values($1,$2,$3,'disputed_frozen',null,'post-terminal probe',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-post-terminal`]
    ))).rejects.toThrow(/terminal/);
    // append-only: update and delete are prohibited — migration owner has the
    // privilege, so the append-only trigger itself is the wall under test here
    await expect(migrationFixtureDb(async (db) => db.query(
      `update settlement_floor_deferral_dispute_events set reason='tamper' where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ))).rejects.toThrow(/append-only|prohibited/i);
    await expect(migrationFixtureDb(async (db) => db.query(
      `delete from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ))).rejects.toThrow(/append-only|prohibited/i);
    // runtime/system lanes are additionally privilege-walled fail-closed
    await expect(systemDb(async (db) => db.query(
      `update settlement_floor_deferral_dispute_events set reason='tamper' where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ))).rejects.toThrow(/append-only|prohibited|permission denied/i);
  });
});

describe('PF-RES-1 cancellation compensation machinery', () => {
  it('recoupment reversal and deferral cancellation restore exact open balances', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const week2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    const reversalTargetId = await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      amountCents: 3000,
      tag,
      referenceSuffix: 'recoupment-to-reverse'
    }));
    const middle = await systemDb(async (db) => db.query<{ outstanding: string }>(
      `select amount_outstanding_cents::text outstanding from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(middle.rows[0]?.outstanding).toBe('2000');
    // compensation exactly as the void/reversal paths write it
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
       values($1,$2,$3,'recoupment_reversal',3000,'draft void compensation',$4,$5,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-recoupment-to-reverse:void-reversal`, reversalTargetId]
    ));
    const restored = await systemDb(async (db) => db.query<{ outstanding: string; recouped: string }>(
      `select amount_outstanding_cents::text outstanding,recouped_cents::text recouped from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(restored.rows[0]).toEqual({ outstanding: '5000', recouped: '0' });
    // cancellation of the remaining balance zeroes the deferral exactly
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
       values($1,$2,$3,'deferral_cancellation',5000,'origin draft voided',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `deferral-cancellation-${fixture.deferralId}:void`]
    ));
    const cancelled = await systemDb(async (db) => db.query<{ outstanding: string }>(
      `select amount_outstanding_cents::text outstanding from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(cancelled.rows[0]?.outstanding).toBe('0');
    // negative control: further reduction beyond the documented balance fails closed
    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
       values($1,$2,$3,'waiver',1,'over-reduction probe',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-over-reduction`]
    ))).rejects.toThrow(/exceed the documented deferral balance/);
  });
});


describe('PF-RES-1 activation validation (posting-actived economic effects)', () => {
  it('rejects recoupment against a deferral whose origin settlement has not posted', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    // arrange the pre-activation state: the deferral fact exists as an intent record
    // but its origin settlement has not posted — recoupment must be impossible.
    await systemDb(async (db) => db.query(
      `update settlement_statements set status='draft' where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.originStatementId]
    ));
    const week2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    await expect(systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      tag,
      amountCents: 1_000,
      referenceSuffix: 'activation-probe'
    }))).rejects.toThrow(/not economically active/);
  });
});


describe('PF-RES erratum machine enforcement (0246)', () => {
  it('rejects direct-SQL recoupment against an unposted recouping statement', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const draftWeek2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000,
      status: 'draft'
    }));
    await expect(systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: draftWeek2,
      tag,
      amountCents: 1_000,
      referenceSuffix: 'unposted-recouping-probe'
    }))).rejects.toThrow(/activate only at settlement posting/);
  });

  it('rejects recoupment after a final not-contractor-caused determination even without a cancellation row (C-1)', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,reason,source_reference,synthetic)
         values($1,$2,$3,'disputed_frozen','good-faith dispute evidence',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-c1-dispute`]
      );
      await db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'finally_determined','not_contractor_caused','final determination: not contractor-caused',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-c1-final`]
      );
    });
    const week2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    await expect(systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      tag,
      amountCents: 1_000,
      referenceSuffix: 'c1-recoupment-probe'
    }))).rejects.toThrow(/not contractor-caused/);
  });

  it('rejects reversal amount mismatch, over-reversal, and double reversal pairing', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const week2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    const recoupmentEventId = await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      tag,
      amountCents: 1_000,
      referenceSuffix: 'pairing-base'
    }));
    // amount mismatch: 999 != 1000 must reject even though net bounds would allow it
    await expect(migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
       values($1,$2,$3,'recoupment_reversal',999,'probe mismatch',$4,$5,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-mismatch-reversal`, recoupmentEventId]
    ))).rejects.toThrow(/must exactly equal/);
    // lawful exact reversal lands
    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
       values($1,$2,$3,'recoupment_reversal',1000,'probe exact',$4,$5,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-exact-reversal`, recoupmentEventId]
    ));
    // a second reversal against the same original is exactly-one-pairing rejected
    await expect(migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
       values($1,$2,$3,'recoupment_reversal',1000,'probe double',$4,$5,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-double-reversal`, recoupmentEventId]
    ))).rejects.toThrow(/already has a reversal/);
  });

  it('F-1 closure: rejects new deferral facts against a finalized origin statement', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','retro-injected deferral','synthetic authorization',1000,$5,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.originStatementId, fixture.originLineId, `${tag}-retro-deferral`]
    ))).rejects.toThrow(/finalized origin statement/);
    const draftId = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 4,
      cashBeforeRecoupmentCents: 10_000,
      recoupmentCapCents: 0,
      status: 'draft'
    }));
    const draftLine = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
       values($1,$2,'trailer_rental','draft partial',-1000,'synthetic authorization',$3,'trailer_program_rent') returning id`,
      [fixture.organizationId, draftId, `${tag}-draft-partial`]
    ));
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','draft-era deferral','synthetic authorization',1000,$5,true)`,
      [fixture.organizationId, fixture.contractorId, draftId, draftLine.rows[0]!.id, `${tag}-draft-deferral`]
    ));
  });

  it('F-2 closure: rejects reversal rows without structured lineage and accepts lawful paired reversals', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const week2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    const recoupmentEventId = await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      tag,
      amountCents: 1_000,
      referenceSuffix: 'lineage-base'
    }));
    await expect(migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
       values($1,$2,$3,'recoupment_reversal',1000,'unlineaged probe',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-null-lineage-reversal`]
    ))).rejects.toThrow(/structured reverses_event_id lineage/);
    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
       values($1,$2,$3,'recoupment_reversal',1000,'lineaged probe',$4,$5,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-lineaged-reversal`, recoupmentEventId]
    ));
  });

  it('F-3 closure: reversal-paired recoupment events are inert in posting-integrity orphan counting', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const week2 = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    const recoupmentEventId = await systemDb(async (db) => insertRecoupment(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      deferralId: fixture.deferralId,
      statementId: week2,
      tag,
      amountCents: 1_000,
      referenceSuffix: 'orphan-base'
    }));
    await systemDb(async (db) => db.query(
      `update settlement_lines set amount_cents=-999 where organization_id=$1 and settlement_statement_id=$2 and line_type='protected_floor_recoupment'`,
      [fixture.organizationId, week2]
    ));
    await expect(systemDb(async (db) => db.query(
      `select assert_settlement_floor_posting_integrity($1)`, [week2]
    ))).rejects.toThrow(/posting blocked/);
    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
       values($1,$2,$3,'recoupment_reversal',1000,'orphan probe reversal',$4,$5,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-orphan-reversal`, recoupmentEventId]
    ));
    await expect(systemDb(async (db) => db.query(
      `select assert_settlement_floor_posting_integrity($1)`, [week2]
    ))).rejects.toThrow(/posting blocked/);
    await systemDb(async (db) => db.query(
      `update settlement_lines set amount_cents=-1000 where organization_id=$1 and settlement_statement_id=$2 and line_type='protected_floor_recoupment'`,
      [fixture.organizationId, week2]
    ));
    await expect(systemDb(async (db) => db.query(
      `select assert_settlement_floor_posting_integrity($1)`, [week2]
    ))).rejects.toThrow(/posting blocked/);
  });
});
