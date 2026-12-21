import type { PoolClient } from 'pg';
import { auditLog, objectHash } from '@/lib/audit';
import { postEquipmentFinancingPaymentJournal } from '@/lib/finance/equipment-group-accounting';
import { allocateDirectPaymentToInstallments, assertNoUnreconciledPurchasePaymentEvents } from '@/lib/lifecycle/purchase-payment-allocation';

export type PurchasePaymentInput = {
  organizationId: string;
  actorUserId: string;
  sessionTokenHash: string | null;
  purchaseScheduleId: string;
  paymentDate: string;
  amountCents: number;
  principalCents: number;
  interestCents: number;
  feeCents: number;
  sourceReference: string | null;
  idempotencyKey: string;
};

export type PurchasePaymentResult =
  | { status: 'created'; paymentId: string }
  | { status: 'duplicate'; paymentId: string }
  | { status: 'conflict'; paymentId: string };

export const MAX_PURCHASE_PAYMENT_CENTS = 100_000_000;

export function isIsoDateString(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parts = value.split('-').map(Number);
  const year = parts[0]!;
  const month = parts[1]!;
  const day = parts[2]!;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]!;
}

function canonicalPaymentInput(input: PurchasePaymentInput): PurchasePaymentInput {
  if (!isIsoDateString(input.paymentDate)) throw new Error('payment date must be a valid ISO YYYY-MM-DD date');
  const sourceReference = input.sourceReference?.trim() || null;
  if (sourceReference && (sourceReference.length > 120 || /[\u0000-\u001f\u007f]/.test(sourceReference))) throw new Error('payment source reference format is invalid');
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(input.idempotencyKey)) throw new Error('payment idempotency key format is invalid');
  for (const value of [input.amountCents, input.principalCents, input.interestCents, input.feeCents]) {
    if (!Number.isSafeInteger(value) || value < 0 || value > MAX_PURCHASE_PAYMENT_CENTS) throw new Error('payment amounts must be non-negative safe integer cents within the configured business maximum');
  }
  if (input.amountCents <= 0) throw new Error('payment amount must be positive integer cents');
  if (input.principalCents + input.interestCents + input.feeCents !== input.amountCents) throw new Error('payment allocation must equal payment amount');
  return { ...input, sourceReference };
}

function samePayment(row: {
  payment_date: string;
  amount_cents: string;
  principal_cents: string;
  interest_cents: string;
  fee_cents: string;
  source_reference: string | null;
}, input: PurchasePaymentInput) {
  return row.payment_date === input.paymentDate
    && Number(row.amount_cents) === input.amountCents
    && Number(row.principal_cents) === input.principalCents
    && Number(row.interest_cents) === input.interestCents
    && Number(row.fee_cents) === input.feeCents
    && row.source_reference === input.sourceReference;
}

export async function recordPurchasePayment(db: PoolClient, rawInput: PurchasePaymentInput): Promise<PurchasePaymentResult> {
  const input = canonicalPaymentInput(rawInput);
  const schedule = await db.query<{ in_house_financing: boolean; agreed_equipment_value_cents: string; initial_payment_cents: string; contractor_id: string }>(
    `select ps.in_house_financing,ps.agreed_equipment_value_cents::text,ps.initial_payment_cents::text,ci.contractor_id
       from purchase_schedules ps
       join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
      where ps.organization_id=$1 and ps.id=$2
      for update of ps`,
    [input.organizationId, input.purchaseScheduleId]
  );
  if (!schedule.rows[0]) throw new Error('purchase schedule not found in organization');

  const existing = await db.query<{ id: string; payment_date: string; amount_cents: string; principal_cents: string; interest_cents: string; fee_cents: string; source_reference: string | null }>(
    `select id,payment_date::text,amount_cents::text,principal_cents::text,interest_cents::text,fee_cents::text,source_reference
       from purchase_payment_events
      where organization_id=$1 and purchase_schedule_id=$2 and idempotency_key=$3`,
    [input.organizationId, input.purchaseScheduleId, input.idempotencyKey]
  );
  if (existing.rows[0]) {
    const exact = samePayment(existing.rows[0], input);
    await auditLog({
      organizationId: input.organizationId,
      actorUserId: input.actorUserId,
      actorType: 'management',
      action: exact ? 'purchase.payment_duplicate_retry' : 'purchase.payment_idempotency_conflict',
      entityType: 'purchase_payment_event',
      entityId: existing.rows[0].id,
      afterHash: objectHash({ idempotencyKey: input.idempotencyKey, exact })
    }, db);
    return { status: exact ? 'duplicate' : 'conflict', paymentId: existing.rows[0].id };
  }

  await assertNoUnreconciledPurchasePaymentEvents(db, { organizationId: input.organizationId, purchaseScheduleId: input.purchaseScheduleId });
  const priorPrincipal = await db.query<{ total: string }>(
    `select coalesce(sum(case when payment_event_type='reversal' then -principal_cents else principal_cents end),0)::text total
       from purchase_payment_events
      where organization_id=$1 and purchase_schedule_id=$2`,
    [input.organizationId, input.purchaseScheduleId]
  );
  const maximumPrincipal = Number(schedule.rows[0]!.agreed_equipment_value_cents) - Number(schedule.rows[0]!.initial_payment_cents);
  if (input.principalCents + Number(priorPrincipal.rows[0]!.total) > maximumPrincipal) throw new Error('principal payment exceeds outstanding financed principal');

  const inserted = await db.query<{ id: string }>(
    `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key)
     values($1,$2,$3::date,$4,$5,$6,$7,$8,$9) returning id`,
    [input.organizationId, input.purchaseScheduleId, input.paymentDate, input.amountCents, input.principalCents, input.interestCents, input.feeCents, input.sourceReference, input.idempotencyKey]
  );
  const paymentId = inserted.rows[0]!.id;
  const allocation = await allocateDirectPaymentToInstallments(db, {
    organizationId: input.organizationId,
    purchaseScheduleId: input.purchaseScheduleId,
    paymentEventId: paymentId,
    amountCents: input.amountCents
  });
  if (allocation.principalCents !== input.principalCents || allocation.financingChargeCents !== input.interestCents || allocation.feeCents !== input.feeCents) {
    throw new Error('direct payment component allocation does not match exact installment decomposition');
  }
  if (schedule.rows[0]!.in_house_financing) {
    await postEquipmentFinancingPaymentJournal(db, { organizationId: input.organizationId, actorUserId: input.actorUserId, sessionTokenHash: input.sessionTokenHash, paymentId, paymentDate: input.paymentDate, contractorId: schedule.rows[0]!.contractor_id, amountCents: input.amountCents, principalCents: input.principalCents, financingIncomeCents: input.interestCents + input.feeCents });
  }
  await auditLog({
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    actorType: 'management',
    action: 'purchase.payment_recorded',
    entityType: 'purchase_payment_event',
    entityId: paymentId,
    afterHash: objectHash(input)
  }, db);
  return { status: 'created', paymentId };
}
