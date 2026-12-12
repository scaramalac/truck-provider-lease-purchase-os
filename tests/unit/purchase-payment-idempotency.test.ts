import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';

describe('purchase payment idempotency', () => {
  it('returns exact concurrent retries without duplicating financial or accounting effects', async () => {
    const fixture = await systemDb(async (db) => {
      const schedule = await db.query<{ id: string; organization_id: string; in_house_financing: boolean }>(
        `select id,organization_id,in_house_financing from purchase_schedules where agreed_equipment_value_cents-initial_payment_cents>=100 order by in_house_financing desc,created_at limit 1`
      );
      const user = await db.query<{ id: string }>(`select id from users order by created_at limit 1`);
      expect(schedule.rows[0]).toBeTruthy();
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
      sourceReference: `source-${key}`,
      idempotencyKey: key
    };
    const retries = await Promise.all([
      systemDb(async (db) => recordPurchasePayment(db, input)),
      systemDb(async (db) => recordPurchasePayment(db, input))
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

    const conflict = await systemDb(async (db) => recordPurchasePayment(db, { ...input, amountCents: 2, principalCents: 2 }));
    expect(conflict.status).toBe('conflict');
    await expect(systemDb(async (db) => recordPurchasePayment(db, { ...input, idempotencyKey: `${key}-different` }))).rejects.toThrow(/duplicate key|already exists/);
    const afterConflicts = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and source_reference=$3`,
      [fixture.organizationId, fixture.purchaseScheduleId, input.sourceReference]
    ));
    expect(Number(afterConflicts.rows[0]!.count)).toBe(1);
  });
});
