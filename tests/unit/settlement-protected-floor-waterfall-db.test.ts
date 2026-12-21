import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

async function insertContractor(db: PoolClient, organizationId: string, tag: string) {
  const contractor = await db.query<{ id: string }>(
    `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
    [organizationId, `Synthetic Protected Floor ${tag}`]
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
}) {
  const statement = await db.query<{ id: string }>(
    `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
     values($1,$2,date '2026-03-01' + ($3::int * interval '7 days'),date '2026-03-07' + ($3::int * interval '7 days'),$7,100000,0,77000,0,77000,'synthetic_test',$4,true,10000,$5,$6,'[]'::jsonb,true) returning id`,
    [input.organizationId, input.contractorId, input.week, `${input.tag}-statement-${input.week}`, input.cashBeforeRecoupmentCents, input.recoupmentCapCents, input.status ?? 'posted']
  );
  return statement.rows[0]!.id;
}

async function createDeferralFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractorId = await insertContractor(db, organizationId, tag);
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

describe('protected-floor waterfall database controls', () => {
  it('rejects prohibited security-escrow account and deduction typing fail-closed', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const statementId = await insertStatement(db, { organizationId, contractorId, tag, week: 1, cashBeforeRecoupmentCents: 10_000, recoupmentCapCents: 0 });
      return { contractorId, statementId };
    });

    await expect(systemDb(async (db) => db.query(
      `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'security_escrow',true)`,
      [organizationId, fixture.contractorId]
    ))).rejects.toThrow(/security escrow accounts are prohibited/);

    await expect(systemDb(async (db) => db.query(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference)
       values($1,$2,'escrow_contribution','prohibited escrow deduction',-100,'prohibited basis',$3)`,
      [organizationId, fixture.statementId, `${tag}-prohibited-escrow`]
    ))).rejects.toThrow(/settlement_lines_type_check|security escrow deductions are prohibited/);

    await expect(systemDb(async (db) => db.query(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference)
       values($1,$2,'legacy_security_escrow_contribution','legacy escrow deduction',-100,'legacy basis',$3)`,
      [organizationId, fixture.statementId, `${tag}-legacy-escrow`]
    ))).rejects.toThrow(/security escrow deductions are prohibited/);

    await expect(systemDb(async (db) => db.query(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
       values($1,$2,'maintenance_reserve_contribution','misordered reserve deduction',-100,'reserve authorization',$3,'variable_operating_usage')`,
      [organizationId, fixture.statementId, `${tag}-misordered-reserve`]
    ))).rejects.toThrow(/canonical P0-6 deduction ordering/);

    await expect(systemDb(async (db) => db.query(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference)
       values($1,$2,'maintenance_reserve_contribution','tierless reserve deduction',-100,'reserve authorization',$3)`,
      [organizationId, fixture.statementId, `${tag}-tierless-reserve`]
    ))).rejects.toThrow(/require exact waterfall tier lineage/);

    const counts = await systemDb(async (db) => db.query<{ accounts: string; lines: string }>(
      `select (select count(*)::text from escrow_accounts where organization_id=$1 and contractor_id=$2 and account_type in ('security_escrow','legacy_security_escrow_not_used')) accounts,
              (select count(*)::text from settlement_lines where organization_id=$1 and settlement_statement_id=$3 and line_type in ('escrow_contribution','legacy_security_escrow_contribution')) lines`,
      [organizationId, fixture.contractorId, fixture.statementId]
    ));
    expect(counts.rows[0]).toEqual({ accounts: '0', lines: '0' });
  });

  it('persists exact deferral lineage and enforces the weekly 25 percent recoupment cap', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);

    const initial = await systemDb(async (db) => db.query<{ outstanding: string }>(
      `select amount_outstanding_cents::text outstanding from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(initial.rows[0]?.outstanding).toBe('5000');

    const recoupmentStatementId = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 2,
      cashBeforeRecoupmentCents: 26_000,
      recoupmentCapCents: 4_000
    }));
    await systemDb(async (db) => {
      const recoupmentLine = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
         values($1,$2,'protected_floor_recoupment','Protected-floor deferral recoupment',-4000,'protected-floor deferral ledger',$3,$4,'protected_floor_recoupment') returning id`,
        [fixture.organizationId, recoupmentStatementId, `${tag}-recoupment-line`, fixture.deferralId]
      );
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,$5,'recoupment',4000,$6,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, recoupmentStatementId, recoupmentLine.rows[0]!.id, `${tag}-recoupment-event`]
      );
    });

    const afterRecoupment = await systemDb(async (db) => db.query<{ outstanding: string; recouped: string }>(
      `select amount_outstanding_cents::text outstanding,recouped_cents::text recouped from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(afterRecoupment.rows[0]).toEqual({ outstanding: '1000', recouped: '4000' });

    await expect(systemDb(async (db) => {
      const excessLine = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
         values($1,$2,'protected_floor_recoupment','excess recoupment',-1,'protected-floor deferral ledger',$3,$4,'protected_floor_recoupment') returning id`,
        [fixture.organizationId, recoupmentStatementId, `${tag}-excess-line`, fixture.deferralId]
      );
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,$5,'recoupment',1,$6,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, recoupmentStatementId, excessLine.rows[0]!.id, `${tag}-excess-event`]
      );
    })).rejects.toThrow(/exceeds 25 percent/);

    await expect(systemDb(async (db) => {
      const sameWeekLine = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
         values($1,$2,'protected_floor_recoupment','same-week recoupment',-100,'protected-floor deferral ledger',$3,$4,'protected_floor_recoupment') returning id`,
        [fixture.organizationId, fixture.originStatementId, `${tag}-same-week-line`, fixture.deferralId]
      );
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,$5,'recoupment',100,$6,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, fixture.originStatementId, sameWeekLine.rows[0]!.id, `${tag}-same-week-event`]
      );
    })).rejects.toThrow(/strictly later than its origin week/);

    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
       values($1,$2,$3,'recoupment_reversal',4001,'excess reversal probe',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-excess-reversal`]
    ))).rejects.toThrow(/structured reverses_event_id lineage/);

    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,'maintenance_reserve_contribution','mileage_based_reserves','prohibited reserve deferral','reserve authorization',100,$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.originStatementId, `${tag}-reserve-deferral`]
    ))).rejects.toThrow(/must not become protected-floor carryforward debt/);

    await expect(systemDb(async (db) => db.query(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,'trailer_rental','variable_operating_usage','misordered trailer deferral','synthetic trailer rental authorization',100,$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.originStatementId, `${tag}-misordered-deferral`]
    ))).rejects.toThrow(/deferral waterfall tier does not match canonical P0-6 deduction ordering/);

    // F-1 closure ordering: deferral facts attach while the origin is still a draft;
    // the disputed-deferral probe uses its own non-overlapping earlier-week origin.
    const disputedOriginId = await systemDb(async (db) => insertStatement(db, {
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      tag,
      week: 0,
      cashBeforeRecoupmentCents: 10_000,
      recoupmentCapCents: 0,
      status: 'draft'
    }));
    const disputedDeferralId = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,dispute_status,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,'trailer_rental','trailer_program_rent','disputed_frozen','disputed trailer rental deferral','synthetic trailer rental authorization',1000,$4,true) returning id`,
      [fixture.organizationId, fixture.contractorId, disputedOriginId, `${tag}-disputed-deferral`]
    )).then((result) => result.rows[0]!.id);
    await systemDb(async (db) => db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [fixture.organizationId, disputedOriginId]));
    await expect(systemDb(async (db) => {
      const disputedLine = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
         values($1,$2,'protected_floor_recoupment','disputed deferral recoupment probe',-100,'protected-floor deferral ledger',$3,$4,'protected_floor_recoupment') returning id`,
        [fixture.organizationId, recoupmentStatementId, `${tag}-disputed-recoupment-line`, disputedDeferralId]
      );
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,$5,'recoupment',100,$6,true)`,
        [fixture.organizationId, fixture.contractorId, disputedDeferralId, recoupmentStatementId, disputedLine.rows[0]!.id, `${tag}-disputed-recoupment-event`]
      );
    })).rejects.toThrow(/remain frozen/);

    const finalBalance = await systemDb(async (db) => db.query<{ outstanding: string; events: string }>(
      `select (select amount_outstanding_cents::text from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2) outstanding,
              (select count(*)::text from settlement_floor_deferral_events where organization_id=$1 and settlement_floor_deferral_id=$2) events`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(finalBalance.rows[0]).toEqual({ outstanding: '1000', events: '1' });
  });

  it('keeps deferral facts append-only and contractor-visible only within exact tenant scope', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
       values($1,$2,$3,'waiver',1,'synthetic good-standing walk-away waiver evidence',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-append-probe-waiver`]
    ));

    await expect(migrationFixtureDb(async (db) => db.query(
      `update settlement_floor_deferrals set amount_cents=amount_cents+1 where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ))).rejects.toThrow(/append-only/);
    await expect(migrationFixtureDb(async (db) => db.query(
      `delete from settlement_floor_deferral_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ))).rejects.toThrow(/append-only/);

    const contractorRows = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId }, async (db) => db.query<{ id: string }>(
      `select settlement_floor_deferral_id::text id from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(contractorRows.rows).toEqual([{ id: fixture.deferralId }]);

    const otherContractorRows = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: randomUUID() }, async (db) => db.query<{ id: string }>(
      `select settlement_floor_deferral_id::text id from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(otherContractorRows.rows).toEqual([]);
  });
});
