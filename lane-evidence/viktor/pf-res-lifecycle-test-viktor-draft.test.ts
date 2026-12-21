import '../../tests/load-env-helper';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, suffix } from '../../tests/unit/helpers';

async function insertContractor(db: PoolClient, organizationId: string, tag: string) {
  const contractor = await db.query<{ id: string }>(
    `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
    [organizationId, `Synthetic PF Lifecycle ${tag}`]
  );
  return contractor.rows[0]!.id;
}

async function insertStatement(db: PoolClient, input: {
  organizationId: string;
  contractorId: string;
  tag: string;
  week: number;
  status?: string;
  periodStart?: string;
  periodEnd?: string;
}) {
  const statement = await db.query<{ id: string }>(
    `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
     values($1,$2,coalesce($5::date,date '2026-03-01' + ($3::int * interval '7 days')),coalesce($6::date,date '2026-03-07' + ($3::int * interval '7 days')),$7,100000,0,77000,0,77000,'synthetic_test',$4,true,10000,20000,0,'[]'::jsonb,true) returning id`,
    [input.organizationId, input.contractorId, input.week, `${input.tag}-statement-${input.week}-${input.status ?? 'x'}`, input.periodStart ?? null, input.periodEnd ?? null, input.status ?? 'draft']
  );
  return statement.rows[0]!.id;
}

async function insertDeferral(db: PoolClient, input: {
  organizationId: string;
  contractorId: string;
  originStatementId: string;
  tag: string;
  amountCents?: number;
}) {
  const deferral = await db.query<{ id: string }>(
    `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
     values($1,$2,$3,'trailer_rental','trailer_program_rent','Trailer rental protected-floor deferral','synthetic trailer rental authorization',$4,$5,true) returning id`,
    [input.organizationId, input.contractorId, input.originStatementId, input.amountCents ?? 5000, `${input.tag}-deferral`]
  );
  return deferral.rows[0]!.id;
}

async function insertRecoupmentLineAndEvent(db: PoolClient, input: {
  organizationId: string;
  contractorId: string;
  statementId: string;
  deferralId: string;
  tag: string;
  amountCents?: number;
}) {
  const amount = input.amountCents ?? 1000;
  const line = await db.query<{ id: string }>(
    `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
     values($1,$2,'protected_floor_recoupment','Protected-floor deferral recoupment',$3,'protected-floor deferral ledger',$4,$5,'protected_floor_recoupment') returning id`,
    [input.organizationId, input.statementId, -amount, `${input.tag}-recoup-line`, input.deferralId]
  );
  const event = await db.query<{ id: string }>(
    `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
     values($1,$2,$3,$4,$5,'recoupment',$6,$7,true) returning id`,
    [input.organizationId, input.contractorId, input.deferralId, input.statementId, line.rows[0]!.id, amount, `${input.tag}-recoup-event`]
  );
  return { lineId: line.rows[0]!.id, eventId: event.rows[0]!.id };
}

describe('protected-floor lifecycle repair (0244)', () => {
  it('keeps draft-origin deferral facts inert and activates them only when the origin posts', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const originId = await insertStatement(db, { organizationId, contractorId, tag, week: 1, status: 'draft' });
      const deferralId = await insertDeferral(db, { organizationId, contractorId, originStatementId: originId, tag });
      return { contractorId, originId, deferralId };
    });

    const hidden = await systemDb(async (db) => db.query<{ n: string }>(
      `select count(*)::text n from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [organizationId, fixture.deferralId]
    ));
    expect(hidden.rows[0]!.n).toBe('0');

    await systemDb(async (db) => db.query(`update settlement_statements set status='posted' where id=$1 and organization_id=$2`, [fixture.originId, organizationId]));

    const visible = await systemDb(async (db) => db.query<{ outstanding: string; dispute_status: string }>(
      `select amount_outstanding_cents::text outstanding,dispute_status from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [organizationId, fixture.deferralId]
    ));
    expect(visible.rows[0]).toEqual({ outstanding: '5000', dispute_status: 'not_disputed' });
  });

  it('rejects deferral facts recorded against an already-posted origin', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const originId = await insertStatement(db, { organizationId, contractorId, tag, week: 1, status: 'posted' });
      return { contractorId, originId };
    });
    await expect(systemDb(async (db) => insertDeferral(db, {
      organizationId, contractorId: fixture.contractorId, originStatementId: fixture.originId, tag
    }))).rejects.toThrow(/before the origin settlement posts/);
  });

  it('rejects overlapping settlement periods for the same contractor at the database layer', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const first = await insertStatement(db, { organizationId, contractorId, tag, week: 1, status: 'posted' });
      return { contractorId, first };
    });
    await expect(systemDb(async (db) => insertStatement(db, {
      organizationId, contractorId: fixture.contractorId, tag, week: 2, status: 'draft',
      periodStart: '2026-03-10', periodEnd: '2026-03-20'
    }))).rejects.toThrow(/must not overlap/);
  });

  it('activates recoupment events only on posted statements and enforces exact-one integrity', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const originId = await insertStatement(db, { organizationId, contractorId, tag, week: 1 });
      const deferralId = await insertDeferral(db, { organizationId, contractorId, originStatementId: originId, tag });
      await db.query(`update settlement_statements set status='posted' where id=$1 and organization_id=$2`, [originId, organizationId]);
      const draftRecoupId = await insertStatement(db, { organizationId, contractorId, tag, week: 2, status: 'draft' });
      const postedRecoupId = await insertStatement(db, { organizationId, contractorId, tag, week: 3, status: 'posted' });
      return { contractorId, originId, deferralId, draftRecoupId, postedRecoupId };
    });

    await expect(systemDb(async (db) => insertRecoupmentLineAndEvent(db, {
      organizationId, contractorId: fixture.contractorId, statementId: fixture.draftRecoupId, deferralId: fixture.deferralId, tag
    }))).rejects.toThrow(/activate only at settlement posting/);

    const posted = await systemDb(async (db) => insertRecoupmentLineAndEvent(db, {
      organizationId, contractorId: fixture.contractorId, statementId: fixture.postedRecoupId, deferralId: fixture.deferralId, tag
    }));
    await expect(systemDb(async (db) => db.query(`select assert_settlement_floor_posting_integrity($1)`, [fixture.postedRecoupId]))).resolves.toBeDefined();

    // a recoupment line with no matching active event must fail the posting assert
    const lineOnlyStatementId = await systemDb(async (db) => {
      const id = await insertStatement(db, { organizationId, contractorId: fixture.contractorId, tag, week: 4, status: 'posted' });
      await db.query(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
         values($1,$2,'protected_floor_recoupment','orphaned recoupment line',-100,'protected-floor deferral ledger',$3,$4,'protected_floor_recoupment')`,
        [organizationId, id, `${tag}-orphan-line`, fixture.deferralId]
      );
      return id;
    });
    await expect(systemDb(async (db) => db.query(`select assert_settlement_floor_posting_integrity($1)`, [lineOnlyStatementId]))).rejects.toThrow(/lack an active matching recoupment event/);
    expect(posted.eventId).toBeTruthy();
  });

  it('walks the dispute lifecycle: raise freezes, contractor_caused restores, not_contractor_caused cancels', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const originId = await insertStatement(db, { organizationId, contractorId, tag, week: 1 });
      const deferralId = await insertDeferral(db, { organizationId, contractorId, originStatementId: originId, tag });
      await db.query(`update settlement_statements set status='posted' where id=$1 and organization_id=$2`, [originId, organizationId]);
      const recoupId = await insertStatement(db, { organizationId, contractorId, tag, week: 2, status: 'posted' });
      return { contractorId, originId, deferralId, recoupId };
    });

    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,resolution_outcome,reason,actor_user_id)
       values($1,$2,$3,'dispute_raised',null,$4,null)`,
      [organizationId, fixture.contractorId, fixture.deferralId, `${tag}-raise`]
    ));

    await expect(systemDb(async (db) => insertRecoupmentLineAndEvent(db, {
      organizationId, contractorId: fixture.contractorId, statementId: fixture.recoupId, deferralId: fixture.deferralId, tag: `${tag}-frozen`
    }))).rejects.toThrow(/remain frozen/);

    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,resolution_outcome,reason,actor_user_id)
       values($1,$2,$3,'finally_determined','contractor_caused',$4,null)`,
      [organizationId, fixture.contractorId, fixture.deferralId, `${tag}-resolve-cc`]
    ));
    await expect(systemDb(async (db) => insertRecoupmentLineAndEvent(db, {
      organizationId, contractorId: fixture.contractorId, statementId: fixture.recoupId, deferralId: fixture.deferralId, tag: `${tag}-restored`, amountCents: 500
    }))).resolves.toBeDefined();
  });

  it('blocks recoupment after a not_contractor_caused resolution and cancels via deferral_cancellation', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const contractorId = await insertContractor(db, organizationId, tag);
      const originId = await insertStatement(db, { organizationId, contractorId, tag, week: 1 });
      const deferralId = await insertDeferral(db, { organizationId, contractorId, originStatementId: originId, tag });
      await db.query(`update settlement_statements set status='posted' where id=$1 and organization_id=$2`, [originId, organizationId]);
      const recoupId = await insertStatement(db, { organizationId, contractorId, tag, week: 2, status: 'posted' });
      return { contractorId, originId, deferralId, recoupId };
    });

    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,resolution_outcome,reason,actor_user_id)
       values($1,$2,$3,'dispute_raised',null,$4,null)`,
      [organizationId, fixture.contractorId, fixture.deferralId, `${tag}-raise`]
    ));
    await migrationFixtureDb(async (db) => db.query(
      `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,resolution_outcome,reason,actor_user_id)
       values($1,$2,$3,'finally_determined','not_contractor_caused',$4,null)`,
      [organizationId, fixture.contractorId, fixture.deferralId, `${tag}-resolve-ncc`]
    ));
    await systemDb(async (db) => db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
       values($1,$2,$3,'deferral_cancellation',5000,$4,$5,true)`,
      [organizationId, fixture.contractorId, fixture.deferralId, `${tag}-cancel`, `${tag}-cancel-ref`]
    ));

    await expect(systemDb(async (db) => insertRecoupmentLineAndEvent(db, {
      organizationId, contractorId: fixture.contractorId, statementId: fixture.recoupId, deferralId: fixture.deferralId, tag: `${tag}-blocked`, amountCents: 100
    }))).rejects.toThrow(/cancelled and must not be collected|exceed the documented deferral balance/);
  });

  it('enforces the OBS-V-51-1 two-hop reconciliation disposition chain', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const actorUserId = await firstUser();
    const otherUserId = await firstUser();
    const legalEntity = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from legal_entities where organization_id=$1 limit 1`, [organizationId]
    )).then((r) => r.rows[0]);
    const record = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
       values($1,$2,'settlement_source_to_statement','2026-03-01','2026-03-07',100,100,'open') returning id`,
      [organizationId, legalEntity!.id]
    )).then((r) => r.rows[0]!.id);

    // open -> approved_exception one-hop must fail (two-hop is binding)
    await expect(systemDb(async (db) => db.query(
      `update reconciliation_records set status='approved_exception',approved_by=$2,approved_exception_reason=$3,approved_exception_at=now() where id=$1`,
      [record, actorUserId, `${tag}-forged`]
    ))).rejects.toThrow(/immutable except/);

    // open -> exception triage succeeds under management context with no attribution
    await withDbContext({ actorType: 'management', organizationId, userId: actorUserId }, async (db) => db.query(
      `update reconciliation_records set status='exception' where id=$1`, [record]
    ));
    const triaged = await systemDb(async (db) => db.query<{ status: string; approved_by: string | null }>(
      `select status,approved_by::text from reconciliation_records where id=$1`, [record]
    )).then((r) => r.rows[0]);
    expect(triaged).toEqual({ status: 'exception', approved_by: null });

    // exception -> approved_exception requires approved_by to match the session user
    await expect(withDbContext({ actorType: 'management', organizationId, userId: actorUserId }, async (db) => db.query(
      `update reconciliation_records set status='approved_exception',approved_by=$2,approved_exception_reason=$3,approved_exception_at=now() where id=$1`,
      [record, otherUserId, `${tag}-mismatch`]
    ))).rejects.toThrow(/actor must match authenticated user context/);
  });

  it('rejects attribution fields on non-approved reconciliation statuses (OBS-V-51-4)', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const actorUserId = await firstUser();
    const legalEntity = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from legal_entities where organization_id=$1 limit 1`, [organizationId]
    )).then((r) => r.rows[0]);
    await expect(systemDb(async (db) => db.query(
      `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status,approved_by)
       values($1,$2,'settlement_source_to_statement','2026-03-01','2026-03-07',100,100,'matched',$3)`,
      [organizationId, legalEntity!.id, actorUserId]
    ))).rejects.toThrow(/reconciliation_records_approved_exception_disposition_ck|check constraint/);
  });
});
