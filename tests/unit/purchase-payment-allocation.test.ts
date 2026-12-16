import '../load-env-helper';
import { createHash, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import {
  allocateDirectPaymentToInstallments,
  consumeExactScheduledInstallments,
  PurchasePaymentAllocationConflictError,
  reversePurchasePaymentApplications,
  type ExactInstallmentConsumption
} from '@/lib/lifecycle/purchase-payment-allocation';
import { suffix } from './helpers';

type InstallmentStatus = 'scheduled' | 'deferred' | 'partially_paid' | 'paid' | 'waived_approved' | 'void';

type InstallmentSpec = {
  installmentNumber: number;
  dueDate: string;
  scheduledAmountCents: number;
  principalCents: number;
  financingChargeCents: number;
  feeCents: number;
  status?: InstallmentStatus;
};

type FixtureInstallment = InstallmentSpec & { id: string; status: InstallmentStatus };

type AllocationFixture = {
  organizationId: string;
  contractorId: string;
  contractInstanceId: string;
  purchaseScheduleId: string;
  tag: string;
  installments: FixtureInstallment[];
};

function assertInstallmentSpec(spec: InstallmentSpec) {
  if (spec.principalCents + spec.financingChargeCents + spec.feeCents !== spec.scheduledAmountCents) {
    throw new Error(`fixture installment ${spec.installmentNumber} components do not equal scheduled amount`);
  }
}

function fixtureHash(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

async function createAllocationFixture(tag: string, installmentSpecs: InstallmentSpec[], options: { inHouseFinancing?: boolean } = {}): Promise<AllocationFixture> {
  for (const spec of installmentSpecs) assertInstallmentSpec(spec);
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
      [`Synthetic Purchase Allocation QA ${tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,status,synthetic) values($1,$2,$3,'active',true) returning id`,
      [organizationId, `Synthetic Purchase Allocation Contractor ${tag}`, `synthetic.purchase.allocation.${tag}@example.invalid`]
    );
    const contractorId = contractor.rows[0]!.id;
    const config = await db.query<{ id: string }>(
      `insert into business_config_versions(organization_id,version,effective_from,status,terms,config_hash)
       values($1,$2,date '2026-01-01','active',$3::jsonb,$4) returning id`,
      [organizationId, `qa-purchase-allocation-${tag}`, JSON.stringify({ syntheticPurpose: 'purchase payment allocation boundary fixture' }), fixtureHash(`config-${tag}`)]
    );
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,executed_at)
       values($1,$2,$3,'qa-purchase-allocation-v1','accelerated_lease_purchase','executed',$4,$5,true,true,now()) returning id`,
      [organizationId, contractorId, config.rows[0]!.id, fixtureHash(`input-${tag}`), fixtureHash(`rendered-${tag}`)]
    );
    const contractInstanceId = contract.rows[0]!.id;

    const inHouseFinancing = options.inHouseFinancing ?? true;
    const provider = await db.query<{ id: string }>(
      `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status)
       values($1,$2,$3,'unverified') returning id`,
      [organizationId, inHouseFinancing ? `Synthetic Equipment Group QA ${tag} LLC` : `Synthetic Independent Purchase Finance ${tag} LLC`, 'equipment_provider_or_financing_party_unverified']
    );
    const financingProviderEntityId = provider.rows[0]!.id;
    const equipment = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,owner_legal_entity_id,unit_type,unit_number,vin,model_year,make,model,status,condition_status,title_status,synthetic)
       values($1,$2,'tractor',$3,$4,2022,'Synthetic QA Motors','Allocation Tractor','assigned','serviceable','held_by_lessor',true) returning id`,
      [organizationId, financingProviderEntityId, `QA-TR-${tag}`, `SYNQAALLOC${tag.replace(/[^A-Za-z0-9]/g, '').toUpperCase()}`]
    );
    const equipmentUnitId = equipment.rows[0]!.id;

    let equipmentAcquisitionRecordId: string | null = null;
    if (inHouseFinancing) {
      const valuation = await db.query<{ id: string }>(
        `insert into equipment_market_valuations(organization_id,equipment_unit_id,valuation_date,fair_market_value_cents,comparable_equipment_description,mileage,condition_summary,specifications_summary,valuation_source,synthetic)
         values($1,$2,date '2026-01-01',5000000,'Synthetic comparable 2022 allocation tractor',100000,'Serviceable synthetic condition','Synthetic allocation tractor specifications','synthetic QA valuation source',true) returning id`,
        [organizationId, equipmentUnitId]
      );
      const acquisition = await db.query<{ id: string }>(
        `insert into equipment_acquisition_records(organization_id,equipment_unit_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,auction_buyer_fees_cents,transportation_cents,inspection_certification_cents,reconditioning_repairs_cents,taxes_title_cents,inventory_holding_cents,depreciation_before_placement_cents,total_landed_cost_cents,status,synthetic)
         values($1,$2,$3,date '2026-01-05','synthetic QA auction source',5000000,30,3500000,100000,100000,50000,50000,0,0,0,3800000,'placed',true) returning id`,
        [organizationId, equipmentUnitId, valuation.rows[0]!.id]
      );
      equipmentAcquisitionRecordId = acquisition.rows[0]!.id;
    }

    const totalScheduledCents = installmentSpecs.reduce((sum, spec) => sum + spec.scheduledAmountCents, 0);
    const totalFinancingChargeCents = installmentSpecs.reduce((sum, spec) => sum + spec.financingChargeCents, 0);
    const termWeeks = Math.max(...installmentSpecs.map((spec) => spec.installmentNumber));
    const lastDueDate = installmentSpecs.reduce((latest, spec) => spec.dueDate > latest ? spec.dueDate : latest, installmentSpecs[0]!.dueDate);
    const schedule = await db.query<{ id: string }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,synthetic,equipment_acquisition_record_id,financing_provider_entity_id,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing)
       values($1,$2,$3,5000000,$4,$5,0,0,'active',0,0,$6,0,'purchase_option_lease','purchase_option_lease_approved',$7::date,$7::date,'not_in_process',true,$8,$9,'management_counsel_approved',true,$10,$11) returning id`,
      [organizationId, contractInstanceId, equipmentUnitId, Math.ceil(totalScheduledCents / termWeeks), termWeeks, totalFinancingChargeCents, lastDueDate, equipmentAcquisitionRecordId, financingProviderEntityId, inHouseFinancing, inHouseFinancing]
    );
    const purchaseScheduleId = schedule.rows[0]!.id;

    const installments: FixtureInstallment[] = [];
    for (const spec of installmentSpecs) {
      const inserted = await db.query<{ id: string }>(
        `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
         values($1,$2,$3,$4::date,$5,$6,$7,$8,$9) returning id`,
        [organizationId, purchaseScheduleId, spec.installmentNumber, spec.dueDate, spec.scheduledAmountCents, spec.principalCents, spec.financingChargeCents, spec.feeCents, spec.status ?? 'scheduled']
      );
      installments.push({ ...spec, status: spec.status ?? 'scheduled', id: inserted.rows[0]!.id });
    }

    return { organizationId, contractorId, contractInstanceId, purchaseScheduleId, tag, installments };
  });
}

type PaymentEventInput = {
  label: string;
  amountCents: number;
  principalCents: number;
  financingChargeCents: number;
  feeCents: number;
  paymentChannel?: 'direct' | 'settlement_pass_through';
  paymentEventType?: 'payment' | 'reversal';
  settlementLineId?: string | null;
  reversalOfId?: string | null;
};

async function insertPaymentEvent(db: PoolClient, fixture: AllocationFixture, input: PaymentEventInput, paymentEventId = randomUUID()) {
  if (input.principalCents + input.financingChargeCents + input.feeCents !== input.amountCents) {
    throw new Error(`fixture payment ${input.label} components do not equal amount`);
  }
  await db.query(
    `insert into purchase_payment_events(id,organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key,payment_channel,payment_event_type,settlement_line_id,reversal_of_id)
     values($1,$2,$3,$4::date,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
    [
      paymentEventId,
      fixture.organizationId,
      fixture.purchaseScheduleId,
      '2026-02-15',
      input.amountCents,
      input.principalCents,
      input.financingChargeCents,
      input.feeCents,
      `qa-purchase-allocation-${fixture.tag}-${input.label}`,
      `qa-${randomUUID()}`,
      input.paymentChannel ?? 'direct',
      input.paymentEventType ?? 'payment',
      input.settlementLineId ?? null,
      input.reversalOfId ?? null
    ]
  );
  return paymentEventId;
}

async function insertLegacyUnreconciledPaymentEvent(fixture: AllocationFixture, input: PaymentEventInput) {
  const paymentEventId = randomUUID();
  await migrationFixtureDb(async (db) => {
    await db.query(`alter table purchase_payment_events disable trigger purchase_payment_events_exact_application_coverage`);
    try {
      await insertPaymentEvent(db, fixture, input, paymentEventId);
    } finally {
      await db.query(`alter table purchase_payment_events enable trigger purchase_payment_events_exact_application_coverage`);
    }
  });
  return paymentEventId;
}

async function allocateWithPayment(fixture: AllocationFixture, input: PaymentEventInput, paymentEventId = randomUUID()) {
  return systemDb(async (db) => {
    await insertPaymentEvent(db, fixture, input, paymentEventId);
    return allocateDirectPaymentToInstallments(db, {
      organizationId: fixture.organizationId,
      purchaseScheduleId: fixture.purchaseScheduleId,
      paymentEventId,
      amountCents: input.amountCents
    });
  });
}

async function consumeWithPayment(fixture: AllocationFixture, input: PaymentEventInput, applications: ExactInstallmentConsumption[], paymentEventId = randomUUID()) {
  if (!input.settlementLineId) throw new Error(`fixture payment ${input.label} requires settlement lineage`);
  return systemDb(async (db) => {
    await insertPaymentEvent(db, fixture, input, paymentEventId);
    return consumeExactScheduledInstallments(db, {
      organizationId: fixture.organizationId,
      purchaseScheduleId: fixture.purchaseScheduleId,
      paymentEventId,
      settlementLineId: input.settlementLineId!,
      applications
    });
  });
}

async function reverseWithPayment(fixture: AllocationFixture, input: PaymentEventInput, originalPaymentEventId: string, paymentEventId = randomUUID()) {
  return systemDb(async (db) => {
    await insertPaymentEvent(db, fixture, input, paymentEventId);
    await reversePurchasePaymentApplications(db, {
      organizationId: fixture.organizationId,
      purchaseScheduleId: fixture.purchaseScheduleId,
      originalPaymentEventId,
      reversalPaymentEventId: paymentEventId,
      settlementLineId: input.settlementLineId ?? null
    });
  });
}

async function insertSettlementPassThroughEvidence(fixture: AllocationFixture, totalCents: number, label: string) {
  return migrationFixtureDb(async (db) => {
    const statement = await db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,contract_instance_id,period_start,period_end,status,source_type,source_reference,synthetic)
       values($1,$2,$3,'2026-02-01','2026-02-07','approved','synthetic',$4,true) returning id`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `qa-allocation-statement-${fixture.tag}-${label}`]
    );
    const line = await db.query<{ id: string }>(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,purchase_schedule_id,source_reference,waterfall_tier)
       values($1,$2,'tractor_payment','Synthetic exact installment pass-through',$3,'Synthetic affirmative pass-through authorization',$4,$5,'equipment_payment_pass_through') returning id`,
      [fixture.organizationId, statement.rows[0]!.id, -totalCents, fixture.purchaseScheduleId, `qa-allocation-line-${fixture.tag}-${label}`]
    );
    return { settlementStatementId: statement.rows[0]!.id, settlementLineId: line.rows[0]!.id };
  });
}

function exactConsumption(installment: FixtureInstallment) {
  return {
    purchaseScheduleInstallmentId: installment.id,
    amountCents: installment.scheduledAmountCents,
    principalCents: installment.principalCents,
    financingChargeCents: installment.financingChargeCents,
    feeCents: installment.feeCents
  };
}

async function applicationRows(fixture: AllocationFixture, paymentEventId: string) {
  return systemDb(async (db) => {
    const result = await db.query<{
      installment_number: string;
      amount_cents: string;
      principal_cents: string;
      financing_charge_cents: string;
      fee_cents: string;
      prior_installment_status: string;
      settlement_line_id: string | null;
    }>(
      `select installment.installment_number::text,application.amount_cents::text,application.principal_cents::text,
              application.financing_charge_cents::text,application.fee_cents::text,application.prior_installment_status,application.settlement_line_id
         from purchase_payment_applications application
         join purchase_schedule_installments installment
           on installment.organization_id=application.organization_id
          and installment.id=application.purchase_schedule_installment_id
        where application.organization_id=$1 and application.payment_event_id=$2
        order by installment.installment_number,application.created_at,application.id`,
      [fixture.organizationId, paymentEventId]
    );
    return result.rows;
  });
}

async function installmentStatuses(fixture: AllocationFixture) {
  return systemDb(async (db) => {
    const result = await db.query<{ installment_number: string; status: string }>(
      `select installment_number::text,status
         from purchase_schedule_installments
        where organization_id=$1 and purchase_schedule_id=$2
        order by installment_number`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    );
    return result.rows;
  });
}

async function accrualRows(fixture: AllocationFixture, paymentEventId?: string) {
  return systemDb(async (db) => {
    const result = await db.query<{
      payment_event_id: string;
      accrual_event_type: string;
      amount_cents: string;
      installment_number: string;
    }>(
      `select accrual.payment_event_id,accrual.accrual_event_type,accrual.amount_cents::text,installment.installment_number::text
         from purchase_credit_accruals accrual
         join purchase_schedule_installments installment
           on installment.organization_id=accrual.organization_id
          and installment.id=accrual.purchase_schedule_installment_id
        where accrual.organization_id=$1
          and accrual.purchase_schedule_id=$2
          and ($3::uuid is null or accrual.payment_event_id=$3::uuid)
        order by installment.installment_number,accrual.created_at,accrual.id`,
      [fixture.organizationId, fixture.purchaseScheduleId, paymentEventId ?? null]
    );
    return result.rows;
  });
}

const standardInstallments: InstallmentSpec[] = [
  { installmentNumber: 1, dueDate: '2026-02-01', scheduledAmountCents: 10_000, principalCents: 6_000, financingChargeCents: 3_000, feeCents: 1_000 },
  { installmentNumber: 2, dueDate: '2026-02-08', scheduledAmountCents: 8_000, principalCents: 5_000, financingChargeCents: 2_000, feeCents: 1_000 }
];

describe('purchase payment allocation exact boundary coverage', () => {
  it('applies direct payments principal-first across installment boundaries and resumes exact remaining components', async () => {
    const fixture = await createAllocationFixture(suffix(), standardInstallments);
    const firstPaymentId = randomUUID();
    const firstAllocation = await allocateWithPayment(fixture, { label: 'waterfall-one', amountCents: 14_000, principalCents: 10_000, financingChargeCents: 3_000, feeCents: 1_000 }, firstPaymentId);

    expect(firstAllocation).toEqual({ appliedCents: 14_000, principalCents: 10_000, financingChargeCents: 3_000, feeCents: 1_000 });
    expect((await applicationRows(fixture, firstPaymentId)).map((row) => ({
      installment_number: row.installment_number,
      amount_cents: row.amount_cents,
      principal_cents: row.principal_cents,
      financing_charge_cents: row.financing_charge_cents,
      fee_cents: row.fee_cents,
      prior_installment_status: row.prior_installment_status,
      settlement_line_id: row.settlement_line_id
    }))).toEqual([
      { installment_number: '1', amount_cents: '10000', principal_cents: '6000', financing_charge_cents: '3000', fee_cents: '1000', prior_installment_status: 'scheduled', settlement_line_id: null },
      { installment_number: '2', amount_cents: '4000', principal_cents: '4000', financing_charge_cents: '0', fee_cents: '0', prior_installment_status: 'scheduled', settlement_line_id: null }
    ]);
    expect(await installmentStatuses(fixture)).toEqual([
      { installment_number: '1', status: 'paid' },
      { installment_number: '2', status: 'partially_paid' }
    ]);
    expect((await accrualRows(fixture, firstPaymentId)).map((row) => ({ installment_number: row.installment_number, accrual_event_type: row.accrual_event_type, amount_cents: row.amount_cents }))).toEqual([
      { installment_number: '1', accrual_event_type: 'accrual', amount_cents: '6000' },
      { installment_number: '2', accrual_event_type: 'accrual', amount_cents: '4000' }
    ]);

    const secondPaymentId = randomUUID();
    const secondAllocation = await allocateWithPayment(fixture, { label: 'waterfall-two', amountCents: 4_000, principalCents: 1_000, financingChargeCents: 2_000, feeCents: 1_000 }, secondPaymentId);

    expect(secondAllocation).toEqual({ appliedCents: 4_000, principalCents: 1_000, financingChargeCents: 2_000, feeCents: 1_000 });
    expect((await applicationRows(fixture, secondPaymentId)).map((row) => ({
      installment_number: row.installment_number,
      amount_cents: row.amount_cents,
      principal_cents: row.principal_cents,
      financing_charge_cents: row.financing_charge_cents,
      fee_cents: row.fee_cents,
      prior_installment_status: row.prior_installment_status
    }))).toEqual([
      { installment_number: '2', amount_cents: '4000', principal_cents: '1000', financing_charge_cents: '2000', fee_cents: '1000', prior_installment_status: 'partially_paid' }
    ]);
    expect(await installmentStatuses(fixture)).toEqual([
      { installment_number: '1', status: 'paid' },
      { installment_number: '2', status: 'paid' }
    ]);
    expect((await accrualRows(fixture, secondPaymentId)).map((row) => ({ installment_number: row.installment_number, accrual_event_type: row.accrual_event_type, amount_cents: row.amount_cents }))).toEqual([
      { installment_number: '2', accrual_event_type: 'accrual', amount_cents: '1000' }
    ]);
  });

  it('rejects overpayment atomically after allocatable installments are exhausted', async () => {
    const fixture = await createAllocationFixture(suffix(), [standardInstallments[0]!]);
    const paymentId = randomUUID();

    await expect(allocateWithPayment(fixture, { label: 'overpayment', amountCents: 10_001, principalCents: 6_001, financingChargeCents: 3_000, feeCents: 1_000 }, paymentId)).rejects.toThrow('direct payment exceeds remaining scheduled installment obligation');

    expect(await applicationRows(fixture, paymentId)).toEqual([]);
    expect(await installmentStatuses(fixture)).toEqual([{ installment_number: '1', status: 'scheduled' }]);
    expect(await accrualRows(fixture, paymentId)).toEqual([]);
  });

  it('fails closed when legacy unreconciled payment evidence exists', async () => {
    const fixture = await createAllocationFixture(suffix(), [standardInstallments[0]!]);
    await insertLegacyUnreconciledPaymentEvent(fixture, { label: 'legacy-unreconciled', amountCents: 1, principalCents: 1, financingChargeCents: 0, feeCents: 0 });
    const paymentId = randomUUID();

    await expect(allocateWithPayment(fixture, { label: 'new-payment', amountCents: 10_000, principalCents: 6_000, financingChargeCents: 3_000, feeCents: 1_000 }, paymentId)).rejects.toThrow('purchase schedule has legacy payment evidence requiring explicit reconciliation before new payment allocation');

    expect(await applicationRows(fixture, paymentId)).toEqual([]);
    expect(await installmentStatuses(fixture)).toEqual([{ installment_number: '1', status: 'scheduled' }]);
  });

  it('does not write purchase-credit accruals for third-party financing while still applying exact installments', async () => {
    const fixture = await createAllocationFixture(suffix(), [standardInstallments[0]!], { inHouseFinancing: false });
    const paymentId = randomUUID();
    const allocation = await allocateWithPayment(fixture, { label: 'third-party', amountCents: 10_000, principalCents: 6_000, financingChargeCents: 3_000, feeCents: 1_000 }, paymentId);

    expect(allocation).toEqual({ appliedCents: 10_000, principalCents: 6_000, financingChargeCents: 3_000, feeCents: 1_000 });
    expect(await installmentStatuses(fixture)).toEqual([{ installment_number: '1', status: 'paid' }]);
    expect(await accrualRows(fixture, paymentId)).toEqual([]);
  });

  it('skips void and waived installments while preserving their terminal statuses', async () => {
    const fixture = await createAllocationFixture(suffix(), [
      { installmentNumber: 1, dueDate: '2026-02-01', scheduledAmountCents: 5_000, principalCents: 3_000, financingChargeCents: 1_500, feeCents: 500, status: 'void' },
      { installmentNumber: 2, dueDate: '2026-02-08', scheduledAmountCents: 4_000, principalCents: 2_500, financingChargeCents: 1_000, feeCents: 500, status: 'waived_approved' },
      { installmentNumber: 3, dueDate: '2026-02-15', scheduledAmountCents: 6_000, principalCents: 4_000, financingChargeCents: 1_500, feeCents: 500 }
    ]);
    const paymentId = randomUUID();
    const allocation = await allocateWithPayment(fixture, { label: 'terminal-skip', amountCents: 6_000, principalCents: 4_000, financingChargeCents: 1_500, feeCents: 500 }, paymentId);

    expect(allocation).toEqual({ appliedCents: 6_000, principalCents: 4_000, financingChargeCents: 1_500, feeCents: 500 });
    expect((await applicationRows(fixture, paymentId)).map((row) => ({ installment_number: row.installment_number, amount_cents: row.amount_cents, principal_cents: row.principal_cents, financing_charge_cents: row.financing_charge_cents, fee_cents: row.fee_cents }))).toEqual([
      { installment_number: '3', amount_cents: '6000', principal_cents: '4000', financing_charge_cents: '1500', fee_cents: '500' }
    ]);
    expect(await installmentStatuses(fixture)).toEqual([
      { installment_number: '1', status: 'void' },
      { installment_number: '2', status: 'waived_approved' },
      { installment_number: '3', status: 'paid' }
    ]);
  });

  it('consumes exact settlement pass-through installments in due order with exact rows and accruals', async () => {
    const fixture = await createAllocationFixture(suffix(), standardInstallments);
    const totalCents = 18_000;
    const evidence = await insertSettlementPassThroughEvidence(fixture, totalCents, 'positive');
    const paymentId = randomUUID();
    const result = await consumeWithPayment(fixture, {
      label: 'settlement-positive',
      amountCents: totalCents,
      principalCents: 11_000,
      financingChargeCents: 5_000,
      feeCents: 2_000,
      paymentChannel: 'settlement_pass_through',
      settlementLineId: evidence.settlementLineId
    }, fixture.installments.map(exactConsumption), paymentId);

    expect(result).toEqual({ totalCents });
    expect((await applicationRows(fixture, paymentId)).map((row) => ({
      installment_number: row.installment_number,
      amount_cents: row.amount_cents,
      principal_cents: row.principal_cents,
      financing_charge_cents: row.financing_charge_cents,
      fee_cents: row.fee_cents,
      prior_installment_status: row.prior_installment_status,
      settlement_line_id: row.settlement_line_id
    }))).toEqual([
      { installment_number: '1', amount_cents: '10000', principal_cents: '6000', financing_charge_cents: '3000', fee_cents: '1000', prior_installment_status: 'scheduled', settlement_line_id: evidence.settlementLineId },
      { installment_number: '2', amount_cents: '8000', principal_cents: '5000', financing_charge_cents: '2000', fee_cents: '1000', prior_installment_status: 'scheduled', settlement_line_id: evidence.settlementLineId }
    ]);
    expect(await installmentStatuses(fixture)).toEqual([
      { installment_number: '1', status: 'paid' },
      { installment_number: '2', status: 'paid' }
    ]);
    expect((await accrualRows(fixture, paymentId)).map((row) => ({ installment_number: row.installment_number, accrual_event_type: row.accrual_event_type, amount_cents: row.amount_cents }))).toEqual([
      { installment_number: '1', accrual_event_type: 'accrual', amount_cents: '6000' },
      { installment_number: '2', accrual_event_type: 'accrual', amount_cents: '5000' }
    ]);
  });

  it('rejects non-exact, duplicate, foreign-schedule, and out-of-order settlement consumption before persistence', async () => {
    const fixture = await createAllocationFixture(suffix(), standardInstallments);
    const evidence = await insertSettlementPassThroughEvidence(fixture, 18_000, 'validation');
    const paymentId = randomUUID();
    const paymentInput: PaymentEventInput = {
      label: 'settlement-validation',
      amountCents: 18_000,
      principalCents: 11_000,
      financingChargeCents: 5_000,
      feeCents: 2_000,
      paymentChannel: 'settlement_pass_through',
      settlementLineId: evidence.settlementLineId
    };
    const [first, second] = fixture.installments;
    const consume = (applications: ExactInstallmentConsumption[]) => consumeWithPayment(fixture, paymentInput, applications, paymentId);

    await expect(consume([])).rejects.toThrow('settlement pass-through payment requires at least one exact installment application');
    await expect(consume([exactConsumption(first!), exactConsumption(first!)])).rejects.toThrow('settlement pass-through payment cannot consume the same installment twice');
    await expect(consume([{ ...exactConsumption(first!), purchaseScheduleInstallmentId: randomUUID() }])).rejects.toThrow('settlement pass-through installment does not belong to the purchase schedule');
    await expect(consume([exactConsumption(second!), exactConsumption(first!)])).rejects.toThrow('settlement pass-through installments must be consumed in due order');
    await expect(consume([{ ...exactConsumption(first!), amountCents: first!.scheduledAmountCents + 1, feeCents: first!.feeCents + 1 }])).rejects.toThrow('settlement pass-through payment must consume exact scheduled installment components');
    await expect(consume([{ ...exactConsumption(first!), principalCents: first!.principalCents + 1, feeCents: first!.feeCents - 1 }])).rejects.toThrow('settlement pass-through payment must consume exact scheduled installment components');

    expect(await applicationRows(fixture, paymentId)).toEqual([]);
    expect(await installmentStatuses(fixture)).toEqual([
      { installment_number: '1', status: 'scheduled' },
      { installment_number: '2', status: 'scheduled' }
    ]);
  });

  it('raises the typed funding-channel conflict when direct and settlement channels consume the same installment', async () => {
    const fixture = await createAllocationFixture(suffix(), [standardInstallments[0]!]);
    const directPaymentId = randomUUID();
    await allocateWithPayment(fixture, { label: 'channel-direct', amountCents: 1, principalCents: 1, financingChargeCents: 0, feeCents: 0 }, directPaymentId);
    const evidence = await insertSettlementPassThroughEvidence(fixture, 10_000, 'conflict');
    const settlementPaymentId = randomUUID();
    const error = await consumeWithPayment(fixture, {
      label: 'channel-settlement',
      amountCents: 10_000,
      principalCents: 6_000,
      financingChargeCents: 3_000,
      feeCents: 1_000,
      paymentChannel: 'settlement_pass_through',
      settlementLineId: evidence.settlementLineId
    }, [exactConsumption(fixture.installments[0]!)], settlementPaymentId).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(PurchasePaymentAllocationConflictError);
    expect(error).toMatchObject({
      code: 'purchase_payment_allocation_conflict',
      message: 'purchase installment funding channel conflict: installment has already been consumed'
    });
    expect(await applicationRows(fixture, settlementPaymentId)).toEqual([]);
    expect(await applicationRows(fixture, directPaymentId)).toHaveLength(1);
    expect(await installmentStatuses(fixture)).toEqual([{ installment_number: '1', status: 'partially_paid' }]);
  });

  it('reverses applications with signed netting, exact accrual reversals, and prior scheduled/deferred status restoration', async () => {
    const fixture = await createAllocationFixture(suffix(), [
      standardInstallments[0]!,
      { ...standardInstallments[1]!, status: 'deferred' as const }
    ]);
    const originalPaymentId = randomUUID();
    await allocateWithPayment(fixture, { label: 'reverse-original', amountCents: 18_000, principalCents: 11_000, financingChargeCents: 5_000, feeCents: 2_000 }, originalPaymentId);
    expect((await applicationRows(fixture, originalPaymentId)).map((row) => ({ installment_number: row.installment_number, prior_installment_status: row.prior_installment_status }))).toEqual([
      { installment_number: '1', prior_installment_status: 'scheduled' },
      { installment_number: '2', prior_installment_status: 'deferred' }
    ]);
    const reversalPaymentId = randomUUID();
    await reverseWithPayment(fixture, {
      label: 'reverse-payment',
      amountCents: 18_000,
      principalCents: 11_000,
      financingChargeCents: 5_000,
      feeCents: 2_000,
      paymentEventType: 'reversal',
      reversalOfId: originalPaymentId
    }, originalPaymentId, reversalPaymentId);

    expect((await applicationRows(fixture, reversalPaymentId)).map((row) => ({
      installment_number: row.installment_number,
      amount_cents: row.amount_cents,
      principal_cents: row.principal_cents,
      financing_charge_cents: row.financing_charge_cents,
      fee_cents: row.fee_cents,
      prior_installment_status: row.prior_installment_status,
      settlement_line_id: row.settlement_line_id
    }))).toEqual([
      { installment_number: '1', amount_cents: '10000', principal_cents: '6000', financing_charge_cents: '3000', fee_cents: '1000', prior_installment_status: 'paid', settlement_line_id: null },
      { installment_number: '2', amount_cents: '8000', principal_cents: '5000', financing_charge_cents: '2000', fee_cents: '1000', prior_installment_status: 'paid', settlement_line_id: null }
    ]);
    expect(await installmentStatuses(fixture)).toEqual([
      { installment_number: '1', status: 'scheduled' },
      { installment_number: '2', status: 'deferred' }
    ]);
    const net = await systemDb(async (db) => db.query<{ installment_number: string; amount: string; principal: string; financing: string; fee: string }>(
      `select installment.installment_number::text,
              coalesce(sum(case when pe.payment_event_type='reversal' then -application.amount_cents else application.amount_cents end),0)::text amount,
              coalesce(sum(case when pe.payment_event_type='reversal' then -application.principal_cents else application.principal_cents end),0)::text principal,
              coalesce(sum(case when pe.payment_event_type='reversal' then -application.financing_charge_cents else application.financing_charge_cents end),0)::text financing,
              coalesce(sum(case when pe.payment_event_type='reversal' then -application.fee_cents else application.fee_cents end),0)::text fee
         from purchase_payment_applications application
         join purchase_payment_events pe on pe.organization_id=application.organization_id and pe.id=application.payment_event_id
         join purchase_schedule_installments installment on installment.organization_id=application.organization_id and installment.id=application.purchase_schedule_installment_id
        where application.organization_id=$1 and pe.purchase_schedule_id=$2
        group by installment.installment_number
        order by installment.installment_number`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(net.rows).toEqual([
      { installment_number: '1', amount: '0', principal: '0', financing: '0', fee: '0' },
      { installment_number: '2', amount: '0', principal: '0', financing: '0', fee: '0' }
    ]);
    expect((await accrualRows(fixture, reversalPaymentId)).map((row) => ({ installment_number: row.installment_number, accrual_event_type: row.accrual_event_type, amount_cents: row.amount_cents }))).toEqual([
      { installment_number: '1', accrual_event_type: 'accrual_reversal', amount_cents: '6000' },
      { installment_number: '2', accrual_event_type: 'accrual_reversal', amount_cents: '5000' }
    ]);
  });

  it('rejects a reversal when the original payment has no installment applications', async () => {
    const fixture = await createAllocationFixture(suffix(), [standardInstallments[0]!]);
    const originalPaymentId = await insertLegacyUnreconciledPaymentEvent(fixture, { label: 'unapplied-original', amountCents: 10_000, principalCents: 6_000, financingChargeCents: 3_000, feeCents: 1_000 });
    const reversalPaymentId = randomUUID();

    await expect(reverseWithPayment(fixture, {
      label: 'unapplied-reversal',
      amountCents: 10_000,
      principalCents: 6_000,
      financingChargeCents: 3_000,
      feeCents: 1_000,
      paymentEventType: 'reversal',
      reversalOfId: originalPaymentId
    }, originalPaymentId, reversalPaymentId)).rejects.toThrow('purchase payment reversal requires original installment applications');

    expect(await applicationRows(fixture, reversalPaymentId)).toEqual([]);
    expect(await installmentStatuses(fixture)).toEqual([{ installment_number: '1', status: 'scheduled' }]);
  });
});
