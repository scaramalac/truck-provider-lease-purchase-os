import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';

describe('purchase payment idempotency', () => {
  it('returns exact concurrent retries without duplicating financial or accounting effects', async () => {
    const fixture = await migrationFixtureDb(async (db) => {
      const schedule = await db.query<{ id: string; organization_id: string; in_house_financing: boolean }>(
        `select id,organization_id,in_house_financing from purchase_schedules where agreed_equipment_value_cents-initial_payment_cents>=100 order by in_house_financing desc,created_at limit 1`
      );
      expect(schedule.rows[0]).toBeTruthy();
      const user = await db.query<{ id: string }>(
        `select ur.user_id id
           from user_roles ur
           join role_permissions rp on rp.role_code=ur.role_code
           join organization_memberships om on om.organization_id=ur.organization_id and om.user_id=ur.user_id
           join users u on u.id=ur.user_id
          where ur.organization_id=$1 and ur.revoked_at is null and om.membership_status='active' and u.status='active'
            and rp.permission_code='ledger.approve'
          order by ur.user_id limit 1`,
        [schedule.rows[0]!.organization_id]
      );
      return { purchaseScheduleId: schedule.rows[0]!.id, organizationId: schedule.rows[0]!.organization_id, inHouseFinancing: schedule.rows[0]!.in_house_financing, actorUserId: user.rows[0]!.id };
    });
    const key = `purchase-payment-exact-${Date.now()}`;
    const input = {
      ...fixture,
      paymentDate: '2026-12-12',
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sessionTokenHash: null,
      sourceReference: `source-${key}`,
      idempotencyKey: key
    };
    const retries = await Promise.all([
      withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, input)),
      withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, input))
    ]);
    expect(retries.map((result) => result.status).sort()).toEqual(['created', 'duplicate']);
    const created = retries.find((result) => result.status === 'created');
    const duplicate = retries.find((result) => result.status === 'duplicate');
    expect(duplicate?.paymentId).toBe(created?.paymentId);
    const duplicateCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and idempotency_key=$3`,
      [fixture.organizationId, fixture.purchaseScheduleId, key]
    ));
    expect(Number(duplicateCount.rows[0]!.count)).toBe(1);
    const journalCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from posting_batches where organization_id=$1 and source_reference=$2`,
      [fixture.organizationId, `payment-${created?.paymentId}`]
    ));
    expect(Number(journalCount.rows[0]!.count)).toBe(fixture.inHouseFinancing ? 1 : 0);

    const conflict = await withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, amountCents: 2, principalCents: 2 }));
    expect(conflict.status).toBe('conflict');
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, idempotencyKey: `${key}-different` }))).rejects.toThrow(/duplicate key|already exists/);
    const afterConflicts = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and source_reference=$3`,
      [fixture.organizationId, fixture.purchaseScheduleId, input.sourceReference]
    ));
    expect(Number(afterConflicts.rows[0]!.count)).toBe(1);
  });

  it('rejects noncanonical dates and unsafe payment input before insert', async () => {
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from users order by created_at limit 1`));
    const fixture = await systemDb(async (db) => {
      const schedule = await db.query<{ id: string; organization_id: string }>(`select id,organization_id from purchase_schedules order by created_at limit 1`);
      return { purchaseScheduleId: schedule.rows[0]!.id, organizationId: schedule.rows[0]!.organization_id, actorUserId: user.rows[0]!.id };
    });
    const input = {
      ...fixture,
      paymentDate: '2026-12-12',
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sessionTokenHash: null,
      sourceReference: null,
      idempotencyKey: `purchase-payment-validation-${Date.now()}`
    };
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, paymentDate: '12/12/2026' }))).rejects.toThrow(/valid ISO/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, paymentDate: '2026-02-31' }))).rejects.toThrow(/valid ISO/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, amountCents: 2 }))).rejects.toThrow(/allocation must equal/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, amountCents: Number.MAX_SAFE_INTEGER + 1, principalCents: Number.MAX_SAFE_INTEGER + 1 }))).rejects.toThrow(/safe integer/);
  });

  it('enforces canonical source references and preserves migration evidence', async () => {
    const fixture = await systemDb(async (db) => {
      const schedule = await db.query<{ id: string; organization_id: string }>(`select id,organization_id from purchase_schedules order by created_at limit 1`);
      return { purchaseScheduleId: schedule.rows[0]!.id, organizationId: schedule.rows[0]!.organization_id };
    });
    const key = `purchase-payment-direct-${Date.now()}`;
    const insertWithReference = (sourceReference: string) => systemDb(async (db) => db.query(
      `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key)
       values($1,$2,date '2026-12-12',1,1,0,0,$3,$4)`,
      [fixture.organizationId, fixture.purchaseScheduleId, sourceReference, key]
    ));
    await expect(insertWithReference(` leading-${key}`)).rejects.toThrow(/source_reference_format|violates check constraint/);
    await expect(insertWithReference(`trailing-${key} `)).rejects.toThrow(/source_reference_format|violates check constraint/);
    await expect(insertWithReference(`control\n${key}`)).rejects.toThrow(/source_reference_format|violates check constraint/);

    const evidence = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from financial_migration_evidence where migration_name='0139_purchase_payment_idempotency' and table_name='purchase_payment_events'`
    ));
    expect(Number(evidence.rows[0]!.count)).toBeGreaterThanOrEqual(2);
    let deletionDenied = false;
    try {
      const deleted = await systemDb(async (db) => db.query(`delete from financial_migration_evidence where migration_name='0139_purchase_payment_idempotency'`));
      deletionDenied = deleted.rowCount === 0;
    } catch (error) {
      deletionDenied = /append-only|update or delete|violates row-level security|permission denied for table financial_migration_evidence/.test((error as Error).message);
    }
    expect(deletionDenied).toBe(true);
    const preserved = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from financial_migration_evidence where migration_name='0139_purchase_payment_idempotency' and table_name='purchase_payment_events'`
    ));
    expect(preserved.rows[0]!.count).toBe(evidence.rows[0]!.count);
  });
});
