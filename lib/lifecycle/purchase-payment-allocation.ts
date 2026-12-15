import type { PoolClient } from 'pg';

export class PurchasePaymentAllocationConflictError extends Error {
  readonly code = 'purchase_payment_allocation_conflict';

  constructor(message: string) {
    super(message);
    this.name = 'PurchasePaymentAllocationConflictError';
  }
}

export type ExactInstallmentConsumption = {
  purchaseScheduleInstallmentId: string;
  amountCents: number;
  principalCents: number;
  financingChargeCents: number;
  feeCents: number;
};

type InstallmentState = {
  id: string;
  installmentNumber: number;
  status: string;
  scheduledAmountCents: number;
  principalCents: number;
  financingChargeCents: number;
  feeCents: number;
  netAmountCents: number;
  netPrincipalCents: number;
  netFinancingChargeCents: number;
  netFeeCents: number;
};

function numericState(row: {
  id: string;
  installment_number: string;
  status: string;
  scheduled_amount_cents: string;
  principal_cents: string;
  financing_charge_cents: string;
  fee_cents: string;
  net_amount_cents: string;
  net_principal_cents: string;
  net_financing_charge_cents: string;
  net_fee_cents: string;
}): InstallmentState {
  return {
    id: row.id,
    installmentNumber: Number(row.installment_number),
    status: row.status,
    scheduledAmountCents: Number(row.scheduled_amount_cents),
    principalCents: Number(row.principal_cents),
    financingChargeCents: Number(row.financing_charge_cents),
    feeCents: Number(row.fee_cents),
    netAmountCents: Number(row.net_amount_cents),
    netPrincipalCents: Number(row.net_principal_cents),
    netFinancingChargeCents: Number(row.net_financing_charge_cents),
    netFeeCents: Number(row.net_fee_cents)
  };
}

export async function loadPurchaseInstallmentState(db: PoolClient, input: { organizationId: string; purchaseScheduleId: string }) {
  const rows = await db.query<{
    id: string;
    installment_number: string;
    status: string;
    scheduled_amount_cents: string;
    principal_cents: string;
    financing_charge_cents: string;
    fee_cents: string;
  }>(
    `select id,installment_number::text,status,scheduled_amount_cents::text,principal_cents::text,financing_charge_cents::text,fee_cents::text
       from purchase_schedule_installments
      where organization_id=$1
        and purchase_schedule_id=$2
      order by purchase_schedule_installments.installment_number
      for update`,
    [input.organizationId, input.purchaseScheduleId]
  );
  const applications = await db.query<{
    purchase_schedule_installment_id: string;
    net_amount_cents: string;
    net_principal_cents: string;
    net_financing_charge_cents: string;
    net_fee_cents: string;
  }>(
    `select application.purchase_schedule_installment_id,
            coalesce(sum(case when pe.payment_event_type='reversal' then -application.amount_cents else application.amount_cents end),0)::text net_amount_cents,
            coalesce(sum(case when pe.payment_event_type='reversal' then -application.principal_cents else application.principal_cents end),0)::text net_principal_cents,
            coalesce(sum(case when pe.payment_event_type='reversal' then -application.financing_charge_cents else application.financing_charge_cents end),0)::text net_financing_charge_cents,
            coalesce(sum(case when pe.payment_event_type='reversal' then -application.fee_cents else application.fee_cents end),0)::text net_fee_cents
       from purchase_payment_applications application
       join purchase_payment_events pe
         on pe.organization_id=application.organization_id
        and pe.id=application.payment_event_id
      where application.organization_id=$1
        and pe.purchase_schedule_id=$2
      group by application.purchase_schedule_installment_id`,
    [input.organizationId, input.purchaseScheduleId]
  );
  const applicationByInstallment = new Map(applications.rows.map((row) => [row.purchase_schedule_installment_id, row]));
  return rows.rows.map((row) => {
    const application = applicationByInstallment.get(row.id);
    return numericState({
      ...row,
      net_amount_cents: application?.net_amount_cents ?? '0',
      net_principal_cents: application?.net_principal_cents ?? '0',
      net_financing_charge_cents: application?.net_financing_charge_cents ?? '0',
      net_fee_cents: application?.net_fee_cents ?? '0'
    });
  });
}

function nextStatus(installment: InstallmentState) {
  if (installment.status === 'void' || installment.status === 'waived_approved') return installment.status;
  if (installment.netAmountCents >= installment.scheduledAmountCents) return 'paid';
  if (installment.netAmountCents > 0) return 'partially_paid';
  return installment.status === 'deferred' ? 'deferred' : 'scheduled';
}

export async function assertNoUnreconciledPurchasePaymentEvents(db: PoolClient, input: { organizationId: string; purchaseScheduleId: string; excludePaymentEventId?: string }) {
  const unreconciled = await db.query<{ id: string }>(
    `select pe.id
       from purchase_payment_events pe
      where pe.organization_id=$1
        and pe.purchase_schedule_id=$2
        and pe.id is distinct from $3::uuid
        and not exists (
          select 1
            from purchase_payment_applications application
           where application.organization_id=pe.organization_id
             and application.payment_event_id=pe.id
        )
      order by pe.payment_date,pe.created_at,pe.id
      limit 1`,
    [input.organizationId, input.purchaseScheduleId, input.excludePaymentEventId ?? null]
  );
  if (unreconciled.rows[0]) throw new Error('purchase schedule has legacy payment evidence requiring explicit reconciliation before new payment allocation');
}

async function insertApplication(db: PoolClient, input: {
  organizationId: string;
  paymentEventId: string;
  settlementLineId: string | null;
  installment: InstallmentState;
  amountCents: number;
  principalCents: number;
  financingChargeCents: number;
  feeCents: number;
  direction: 1 | -1;
  restoredStatus?: string | undefined;
}) {
  const { installment } = input;
  const signedAmount = input.direction * input.amountCents;
  const nextAmount = installment.netAmountCents + signedAmount;
  if (nextAmount < 0 || nextAmount > installment.scheduledAmountCents) {
    throw new Error('purchase payment allocation would exceed exact scheduled installment amount');
  }
  if (input.amountCents !== input.principalCents + input.financingChargeCents + input.feeCents) {
    throw new Error('purchase payment application components must equal application amount');
  }
  const priorInstallmentStatus = installment.status;
  const insertedApplication = await db.query<{ id: string }>(
    `insert into purchase_payment_applications(organization_id,payment_event_id,purchase_schedule_installment_id,settlement_line_id,amount_cents,principal_cents,financing_charge_cents,fee_cents,prior_installment_status)
     values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [input.organizationId, input.paymentEventId, installment.id, input.settlementLineId, input.amountCents, input.principalCents, input.financingChargeCents, input.feeCents, priorInstallmentStatus]
  );
  if (input.principalCents > 0) {
    await db.query(
      `insert into purchase_credit_accruals(organization_id,contractor_id,equipment_unit_id,purchase_schedule_id,purchase_schedule_installment_id,payment_event_id,payment_application_id,settlement_line_id,accrual_event_type,amount_cents)
       select pe.organization_id,ci.contractor_id,ps.equipment_unit_id,ps.id,$2,pe.id,$3,$4,$5,$6
         from purchase_payment_events pe
         join purchase_schedules ps on ps.organization_id=pe.organization_id and ps.id=pe.purchase_schedule_id
         join contract_instances ci on ci.organization_id=ps.organization_id and ci.id=ps.contract_instance_id
        where pe.organization_id=$1 and pe.id=$7 and ps.in_house_financing=true`,
      [input.organizationId, installment.id, insertedApplication.rows[0]!.id, input.settlementLineId, input.direction === 1 ? 'accrual' : 'accrual_reversal', input.principalCents, input.paymentEventId]
    );
  }
  installment.netAmountCents += signedAmount;
  installment.netPrincipalCents += input.direction * input.principalCents;
  installment.netFinancingChargeCents += input.direction * input.financingChargeCents;
  installment.netFeeCents += input.direction * input.feeCents;
  installment.status = input.restoredStatus ?? nextStatus(installment);
  await db.query(
    `update purchase_schedule_installments
        set status=$3
      where organization_id=$1 and id=$2`,
    [input.organizationId, installment.id, installment.status]
  );
}

export async function consumeExactScheduledInstallments(db: PoolClient, input: {
  organizationId: string;
  purchaseScheduleId: string;
  paymentEventId: string;
  settlementLineId: string;
  applications: ExactInstallmentConsumption[];
}) {
  if (!input.applications.length) throw new Error('settlement pass-through payment requires at least one exact installment application');
  const installments = await loadPurchaseInstallmentState(db, { organizationId: input.organizationId, purchaseScheduleId: input.purchaseScheduleId });
  const byId = new Map(installments.map((installment) => [installment.id, installment]));
  let lastInstallmentNumber = 0;
  let totalCents = 0;
  const seen = new Set<string>();
  for (const application of input.applications) {
    if (seen.has(application.purchaseScheduleInstallmentId)) throw new Error('settlement pass-through payment cannot consume the same installment twice');
    seen.add(application.purchaseScheduleInstallmentId);
    const installment = byId.get(application.purchaseScheduleInstallmentId);
    if (!installment) throw new Error('settlement pass-through installment does not belong to the purchase schedule');
    if (installment.installmentNumber <= lastInstallmentNumber) throw new Error('settlement pass-through installments must be consumed in due order');
    lastInstallmentNumber = installment.installmentNumber;
    if (!['scheduled','deferred','partially_paid'].includes(installment.status) || installment.netAmountCents !== 0) {
      throw new PurchasePaymentAllocationConflictError('purchase installment funding channel conflict: installment has already been consumed');
    }
    if (application.amountCents !== installment.scheduledAmountCents
      || application.principalCents !== installment.principalCents
      || application.financingChargeCents !== installment.financingChargeCents
      || application.feeCents !== installment.feeCents) {
      throw new Error('settlement pass-through payment must consume exact scheduled installment components');
    }
    totalCents += application.amountCents;
    await insertApplication(db, {
      organizationId: input.organizationId,
      paymentEventId: input.paymentEventId,
      settlementLineId: input.settlementLineId,
      installment,
      amountCents: application.amountCents,
      principalCents: application.principalCents,
      financingChargeCents: application.financingChargeCents,
      feeCents: application.feeCents,
      direction: 1
    });
  }
  return { totalCents };
}

export async function allocateDirectPaymentToInstallments(db: PoolClient, input: {
  organizationId: string;
  purchaseScheduleId: string;
  paymentEventId: string;
  amountCents: number;
}) {
  await assertNoUnreconciledPurchasePaymentEvents(db, { organizationId: input.organizationId, purchaseScheduleId: input.purchaseScheduleId, excludePaymentEventId: input.paymentEventId });
  const installments = await loadPurchaseInstallmentState(db, { organizationId: input.organizationId, purchaseScheduleId: input.purchaseScheduleId });
  let remainingPaymentCents = input.amountCents;
  let appliedCents = 0;
  let totalPrincipalCents = 0;
  let totalFinancingChargeCents = 0;
  let totalFeeCents = 0;
  for (const installment of installments) {
    if (!['scheduled','deferred','partially_paid'].includes(installment.status)) continue;
    const remainingInstallmentCents = installment.scheduledAmountCents - installment.netAmountCents;
    if (remainingInstallmentCents <= 0) continue;
    const applicationAmountCents = Math.min(remainingPaymentCents, remainingInstallmentCents);
    if (applicationAmountCents <= 0) break;
    let remainingComponentCents = applicationAmountCents;
    const principalCents = Math.min(remainingComponentCents, Math.max(0, installment.principalCents - installment.netPrincipalCents));
    remainingComponentCents -= principalCents;
    const financingChargeCents = Math.min(remainingComponentCents, Math.max(0, installment.financingChargeCents - installment.netFinancingChargeCents));
    remainingComponentCents -= financingChargeCents;
    const feeCents = Math.min(remainingComponentCents, Math.max(0, installment.feeCents - installment.netFeeCents));
    remainingComponentCents -= feeCents;
    if (remainingComponentCents !== 0) throw new Error('direct payment application does not fit exact installment components');
    await insertApplication(db, {
      organizationId: input.organizationId,
      paymentEventId: input.paymentEventId,
      settlementLineId: null,
      installment,
      amountCents: applicationAmountCents,
      principalCents,
      financingChargeCents,
      feeCents,
      direction: 1
    });
    remainingPaymentCents -= applicationAmountCents;
    appliedCents += applicationAmountCents;
    totalPrincipalCents += principalCents;
    totalFinancingChargeCents += financingChargeCents;
    totalFeeCents += feeCents;
    if (remainingPaymentCents === 0) break;
  }
  if (remainingPaymentCents !== 0) throw new Error('direct payment exceeds remaining scheduled installment obligation');
  return { appliedCents, principalCents: totalPrincipalCents, financingChargeCents: totalFinancingChargeCents, feeCents: totalFeeCents };
}

export async function reversePurchasePaymentApplications(db: PoolClient, input: {
  organizationId: string;
  purchaseScheduleId: string;
  originalPaymentEventId: string;
  reversalPaymentEventId: string;
  settlementLineId: string | null;
}) {
  const installments = await loadPurchaseInstallmentState(db, { organizationId: input.organizationId, purchaseScheduleId: input.purchaseScheduleId });
  const byId = new Map(installments.map((installment) => [installment.id, installment]));
  const originalApplications = await db.query<{
    purchase_schedule_installment_id: string;
    amount_cents: string;
    principal_cents: string;
    financing_charge_cents: string;
    fee_cents: string;
    prior_installment_status: string;
  }>(
    `select purchase_schedule_installment_id,amount_cents::text,principal_cents::text,financing_charge_cents::text,fee_cents::text,prior_installment_status
       from purchase_payment_applications
      where organization_id=$1 and payment_event_id=$2
      order by created_at,id`,
    [input.organizationId, input.originalPaymentEventId]
  );
  if (!originalApplications.rows.length) throw new Error('purchase payment reversal requires original installment applications');
  for (const row of originalApplications.rows) {
    const installment = byId.get(row.purchase_schedule_installment_id);
    if (!installment) throw new Error('purchase payment reversal installment does not belong to the purchase schedule');
    const amountCents = Number(row.amount_cents);
    const restoredStatus = installment.netAmountCents - amountCents === 0 && ['scheduled','deferred'].includes(row.prior_installment_status)
      ? row.prior_installment_status
      : undefined;
    await insertApplication(db, {
      organizationId: input.organizationId,
      paymentEventId: input.reversalPaymentEventId,
      settlementLineId: input.settlementLineId,
      installment,
      amountCents,
      principalCents: Number(row.principal_cents),
      financingChargeCents: Number(row.financing_charge_cents),
      feeCents: Number(row.fee_cents),
      direction: -1,
      restoredStatus
    });
  }
}
