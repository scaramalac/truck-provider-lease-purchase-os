import '../load-env-helper';
import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import {
  recordEquipmentAcquisitionAction,
  recordEquipmentCreditLossAssessmentAction,
  recordEquipmentFinancingDelinquencyAction,
  recordEquipmentRecoveryAction
} from '@/lib/actions/equipment-group';
import { activateSessionHarnessToken, arrangeRequestSessionToken, suffix } from './helpers';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  getSessionTokenHash: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission
}));

vi.mock('@/lib/auth/session', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth/session')>();
  return {
    ...actual,
    getSessionTokenHash: mocks.getSessionTokenHash
  };
});

// 0307 session-binding harness: serve the raw production cookie so both the
// action-plane session lookup and withDbContext's real token-hash derivation
// resolve the same server-side auth_sessions binding.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

type ActorFixture = {
  organizationId: string;
  callerId: string;
  preparerId: string;
  approverId: string;
  posterId: string;
  sessionToken: string;
};

type AcquisitionFixture = ActorFixture & {
  equipmentUnitId: string;
  equipmentGroupLegalEntityId: string | null;
};

type PurchaseFixture = ActorFixture & {
  contractorId: string;
  equipmentUnitId: string;
  purchaseScheduleId: string;
  purchaseScheduleInstallmentId: string;
};

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

function jsonHash(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex');
}

async function createActorFixture(tag: string): Promise<ActorFixture> {
  const actors = await migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
      [`Synthetic Equipment Actions QA ${tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    const callerEmail = `synthetic.equipment.caller.${tag}@example.invalid`;
    const preparerEmail = `synthetic.equipment.preparer.${tag}@example.invalid`;
    const approverEmail = `synthetic.equipment.approver.${tag}@example.invalid`;
    const posterEmail = `synthetic.equipment.poster.${tag}@example.invalid`;
    const users = await db.query<{ id: string; email: string }>(
      `insert into users(email,full_name,status,mfa_required,created_at,updated_at) values
       ($1,$2,'active',false,timestamptz '2020-01-01T00:00:00Z',timestamptz '2020-01-01T00:00:00Z'),
       ($3,$4,'active',false,timestamptz '2020-01-01T00:00:10Z',timestamptz '2020-01-01T00:00:10Z'),
       ($5,$6,'active',false,timestamptz '2020-01-01T00:00:20Z',timestamptz '2020-01-01T00:00:20Z'),
       ($7,$8,'active',false,timestamptz '2020-01-01T00:00:30Z',timestamptz '2020-01-01T00:00:30Z')
       returning id,email`,
      [
        callerEmail, `Synthetic equipment caller ${tag}`,
        preparerEmail, `Synthetic equipment preparer ${tag}`,
        approverEmail, `Synthetic equipment approver ${tag}`,
        posterEmail, `Synthetic equipment poster ${tag}`
      ]
    );
    const userIdByEmail = new Map(users.rows.map((row) => [row.email, row.id]));
    const callerId = userIdByEmail.get(callerEmail);
    const preparerId = userIdByEmail.get(preparerEmail);
    const approverId = userIdByEmail.get(approverEmail);
    const posterId = userIdByEmail.get(posterEmail);
    if (!callerId || !preparerId || !approverId || !posterId) throw new Error('synthetic equipment actor arrangement failed');
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values
       ($1,$2,'active'),($1,$3,'active'),($1,$4,'active'),($1,$5,'active')`,
      [organizationId, callerId, preparerId, approverId, posterId]
    );
    await db.query(
      `insert into permissions(code,description) values
       ('ledger.prepare','prepare synthetic ledger batches'),
       ('ledger.approve','approve synthetic ledger batches'),
       ('ledger.post','post synthetic ledger batches')
       on conflict(code) do nothing`
    );
    await db.query(
      `insert into role_permissions(role_code,permission_code) values
       ('accounting','ledger.prepare'),
       ('financial_controller','ledger.approve'),
       ('company_owner','ledger.post')
       on conflict do nothing`
    );
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values
       ($1,$2,'equipment_management','organization',$1),
       ($1,$3,'accounting','organization',$1),
       ($1,$4,'financial_controller','organization',$1),
       ($1,$5,'company_owner','organization',$1)`,
      [organizationId, callerId, preparerId, approverId, posterId]
    );
    return { organizationId, callerId, preparerId, approverId, posterId };
  });
  const sessionToken = await arrangeRequestSessionToken(actors.organizationId, actors.callerId);
  return { ...actors, sessionToken };
}

async function createAcquisitionFixture(tag: string, input: { includeEquipmentGroupSubstrate?: boolean } = {}): Promise<AcquisitionFixture> {
  const actors = await createActorFixture(`acq-${tag}`);
  const includeSubstrate = input.includeEquipmentGroupSubstrate !== false;
  const shell = await migrationFixtureDb(async (db) => {
    const legalName = includeSubstrate ? 'Equipment Group LLC' : `Synthetic Equipment Owner ${tag} LLC`;
    const entity = await db.query<{ id: string }>(
      `insert into legal_entities(organization_id,legal_name,entity_type) values($1,$2,'equipment_provider_or_financing_party_unverified') returning id`,
      [actors.organizationId, legalName]
    );
    const legalEntityId = entity.rows[0]!.id;
    if (includeSubstrate) {
      for (const [code, name] of [['1000', 'Operating Cash'], ['1300', 'Equipment inventory']] as const) {
        const chart = await db.query<{ id: string }>(
          `insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance) values($1,$2,$3,$4,'asset','debit') returning id`,
          [actors.organizationId, legalEntityId, code, name]
        );
        await db.query(
          `insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name) values($1,$2,$3,$4)`,
          [actors.organizationId, chart.rows[0]!.id, legalEntityId, name]
        );
      }
      await db.query(
        `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status) values($1,$2,date '2026-01-01',date '2026-12-31','open')`,
        [actors.organizationId, legalEntityId]
      );
    }
    const unit = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,owner_legal_entity_id,synthetic)
       values($1,'tractor',$2,$3,2024,'Synthetic Make','Synthetic Model','available',$4,true) returning id`,
      [actors.organizationId, `EQ-ACQ-${tag}`, `SYNTHETIC-VIN-ACQ-${tag}`, legalEntityId]
    );
    return { equipmentUnitId: unit.rows[0]!.id, equipmentGroupLegalEntityId: includeSubstrate ? legalEntityId : null };
  });
  return { ...actors, ...shell };
}

async function createPurchaseFixture(tag: string): Promise<PurchaseFixture> {
  const actors = await createActorFixture(`pur-${tag}`);
  const shell = await migrationFixtureDb(async (db) => {
    const entity = await db.query<{ id: string }>(
      `insert into legal_entities(organization_id,legal_name,entity_type) values($1,$2,'equipment_provider_or_financing_party_unverified') returning id`,
      [actors.organizationId, `Synthetic Equipment Financier ${tag} LLC`]
    );
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,synthetic) values($1,$2,$3,true) returning id`,
      [actors.organizationId, `Synthetic Equipment Contractor ${tag}`, `synthetic.equipment.contractor.${tag}@example.invalid`]
    );
    const config = await db.query<{ id: string }>(
      `insert into business_config_versions(organization_id,version,effective_from,status,terms,config_hash,created_by)
       values($1,$2,date '2026-01-01','draft','{}'::jsonb,$3,$4) returning id`,
      [actors.organizationId, `equipment-actions-${tag}`, `equipment-actions-config-${tag}`.padEnd(64, '0').slice(0, 64), actors.callerId]
    );
    const unit = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,owner_legal_entity_id,synthetic)
       values($1,'tractor',$2,$3,2023,'Synthetic Make','Synthetic Model','available',$4,true) returning id`,
      [actors.organizationId, `EQ-FIN-${tag}`, `SYNTHETIC-VIN-FIN-${tag}`, entity.rows[0]!.id]
    );
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,status,synthetic)
       values($1,$2,$3,'synthetic-equipment-package-v1','draft',true) returning id`,
      [actors.organizationId, contractor.rows[0]!.id, config.rows[0]!.id]
    );
    const schedule = await db.query<{ id: string }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,status,financing_provider_entity_id,in_house_financing,synthetic)
       values($1,$2,$3,5000000,125000,52,250000,'active',$4,true,true) returning id`,
      [actors.organizationId, contract.rows[0]!.id, unit.rows[0]!.id, entity.rows[0]!.id]
    );
    const installment = await db.query<{ id: string }>(
      `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status,synthetic)
       values($1,$2,1,date '2026-01-08',125000,100000,20000,5000,'scheduled',true) returning id`,
      [actors.organizationId, schedule.rows[0]!.id]
    );
    return {
      contractorId: contractor.rows[0]!.id,
      equipmentUnitId: unit.rows[0]!.id,
      purchaseScheduleId: schedule.rows[0]!.id,
      purchaseScheduleInstallmentId: installment.rows[0]!.id
    };
  });
  return { ...actors, ...shell };
}

function useManagementContext(fixture: ActorFixture) {
  mocks.requirePermission.mockImplementation(async () => ({
    organizationId: fixture.organizationId,
    session: { userId: fixture.callerId },
    roles: ['company_owner'],
    permissions: new Set<string>(),
    contractorIds: []
  }));
  mocks.getSessionTokenHash.mockImplementation(async () => (await import('@/lib/auth/token-hash')).getSessionTokenHash());
  activateSessionHarnessToken(fixture.sessionToken);
}

function managementRead<T>(fixture: ActorFixture, read: (db: PoolClient) => Promise<T>) {
  return withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.callerId }, read);
}

function fullAcquisitionInput(equipmentUnitId: string): Record<string, string> {
  return {
    equipmentUnitId,
    acquisitionDate: '2026-03-05',
    valuationDate: '2026-03-01',
    auctionSource: 'Synthetic auction lane',
    fairMarketValueCents: '12000000',
    auctionDiscountPercent: '12.5',
    auctionPurchasePriceCents: '10000000',
    mileage: '432100',
    comparableEquipmentDescription: 'Synthetic comparable sleeper tractor',
    conditionSummary: 'Serviceable synthetic condition',
    specificationsSummary: 'Synthetic specifications',
    valuationSource: 'Synthetic valuation guide',
    auctionBuyerFeesCents: '250000',
    transportationCents: '175000',
    inspectionCertificationCents: '45000',
    reconditioningRepairsCents: '300000',
    taxesTitleCents: '125000',
    inventoryHoldingCents: '25000',
    depreciationBeforePlacementCents: '50000'
  };
}

function minimalAcquisitionInput(): Record<string, string> {
  return {
    acquisitionDate: '2026-03-06',
    valuationDate: '2026-03-02',
    auctionSource: 'Synthetic minimum lane',
    fairMarketValueCents: '6000000',
    auctionDiscountPercent: '0',
    auctionPurchasePriceCents: '5000000',
    mileage: '0',
    comparableEquipmentDescription: 'Synthetic minimum comparable tractor',
    conditionSummary: 'Minimum synthetic condition',
    specificationsSummary: 'Minimum synthetic specifications',
    valuationSource: 'Synthetic minimum valuation source'
  };
}

function acquisitionParsed(input: Record<string, string>) {
  return {
    ...(input.equipmentUnitId ? { equipmentUnitId: input.equipmentUnitId } : {}),
    acquisitionDate: input.acquisitionDate!,
    valuationDate: input.valuationDate!,
    auctionSource: input.auctionSource!,
    fairMarketValueCents: Number(input.fairMarketValueCents),
    auctionDiscountPercent: Number(input.auctionDiscountPercent),
    auctionPurchasePriceCents: Number(input.auctionPurchasePriceCents),
    mileage: Number(input.mileage),
    comparableEquipmentDescription: input.comparableEquipmentDescription!,
    conditionSummary: input.conditionSummary!,
    specificationsSummary: input.specificationsSummary!,
    valuationSource: input.valuationSource!
  };
}

function acquisitionComponents(input: Record<string, string>) {
  const cents = (key: string) => input[key] === undefined || input[key] === '' ? 0 : Number(input[key]);
  return {
    auctionBuyerFeesCents: cents('auctionBuyerFeesCents'),
    transportationCents: cents('transportationCents'),
    inspectionCertificationCents: cents('inspectionCertificationCents'),
    reconditioningRepairsCents: cents('reconditioningRepairsCents'),
    taxesTitleCents: cents('taxesTitleCents'),
    inventoryHoldingCents: cents('inventoryHoldingCents'),
    depreciationBeforePlacementCents: cents('depreciationBeforePlacementCents')
  };
}

function acquisitionLanded(input: Record<string, string>) {
  const components = acquisitionComponents(input);
  return Number(input.auctionPurchasePriceCents) + Object.values(components).reduce((sum, amount) => sum + amount, 0);
}

async function actionCounts(fixture: ActorFixture) {
  return managementRead(fixture, async (db) => db.query<{
    valuations: string;
    acquisitions: string;
    delinquencies: string;
    recoveries: string;
    credit_losses: string;
    journals: string;
    audits: string;
  }>(
    `select
       (select count(*)::text from equipment_market_valuations where organization_id=$1) valuations,
       (select count(*)::text from equipment_acquisition_records where organization_id=$1) acquisitions,
       (select count(*)::text from equipment_financing_delinquency_events where organization_id=$1) delinquencies,
       (select count(*)::text from equipment_repossession_recovery_events where organization_id=$1) recoveries,
       (select count(*)::text from equipment_credit_loss_assessments where organization_id=$1) credit_losses,
       (select count(*)::text from journal_entries where organization_id=$1) journals,
       (select count(*)::text from audit_events where organization_id=$1) audits`,
    [fixture.organizationId]
  )).then((result) => result.rows[0]!);
}

type DelinquencyCase = {
  eventType: 'delinquent' | 'cured' | 'default_notice' | 'default' | 'repossession_review' | 'redemption_period' | 'reinstated';
  eventDate: string;
  amountDueCents: string;
  daysPastDue: string;
  installment?: 'linked' | 'blank' | 'omitted';
  cureDeadline?: string;
  notes?: string;
  expectedStatus: 'open' | 'cured' | 'defaulted';
};

function delinquencyForm(fixture: PurchaseFixture, testCase: DelinquencyCase) {
  const input: Record<string, string> = {
    purchaseScheduleId: fixture.purchaseScheduleId,
    eventType: testCase.eventType,
    eventDate: testCase.eventDate,
    amountDueCents: testCase.amountDueCents,
    daysPastDue: testCase.daysPastDue
  };
  if (testCase.installment === 'linked') input.purchaseScheduleInstallmentId = fixture.purchaseScheduleInstallmentId;
  if (testCase.installment === 'blank') input.purchaseScheduleInstallmentId = '';
  if (testCase.cureDeadline !== undefined) input.cureDeadline = testCase.cureDeadline;
  if (testCase.notes !== undefined) input.notes = testCase.notes;
  return input;
}

function delinquencyParsed(fixture: PurchaseFixture, testCase: DelinquencyCase) {
  return {
    purchaseScheduleId: fixture.purchaseScheduleId,
    ...(testCase.installment === 'linked' ? { purchaseScheduleInstallmentId: fixture.purchaseScheduleInstallmentId } : {}),
    eventType: testCase.eventType,
    eventDate: testCase.eventDate,
    amountDueCents: Number(testCase.amountDueCents),
    daysPastDue: Number(testCase.daysPastDue),
    ...(testCase.cureDeadline !== undefined ? { cureDeadline: testCase.cureDeadline } : {}),
    ...(testCase.notes !== undefined ? { notes: testCase.notes } : {})
  };
}

describe('equipment group action orchestration boundaries', () => {
  beforeEach(() => {
    mocks.requirePermission.mockReset();
    mocks.getSessionTokenHash.mockReset();
  });

  it('records exact acquisition capitalization, equipment update, balanced journal, audit evidence, and optional zero fallbacks', async () => {
    const tag = suffix();
    const fixture = await createAcquisitionFixture(tag);
    useManagementContext(fixture);
    const fullInput = fullAcquisitionInput(fixture.equipmentUnitId);
    const minimalInput = minimalAcquisitionInput();

    await expect(recordEquipmentAcquisitionAction(form(fullInput))).rejects.toThrow(/redirect:\/equipment-financing\?acquisition=[0-9a-f-]{36}/);
    await expect(recordEquipmentAcquisitionAction(form(minimalInput))).rejects.toThrow(/redirect:\/equipment-financing\?acquisition=[0-9a-f-]{36}/);
    expect(mocks.requirePermission).toHaveBeenNthCalledWith(1, 'equipment.write');
    expect(mocks.requirePermission).toHaveBeenNthCalledWith(2, 'equipment.write');
    expect(mocks.getSessionTokenHash).toHaveBeenCalledTimes(2);

    const acquisitions = await managementRead(fixture, async (db) => db.query<{
      id: string;
      equipment_unit_id: string | null;
      market_valuation_id: string;
      acquisition_date: string;
      auction_source: string;
      fair_market_value_cents: string;
      auction_discount_percent: string;
      auction_purchase_price_cents: string;
      auction_buyer_fees_cents: string;
      transportation_cents: string;
      inspection_certification_cents: string;
      reconditioning_repairs_cents: string;
      taxes_title_cents: string;
      inventory_holding_cents: string;
      depreciation_before_placement_cents: string;
      total_landed_cost_cents: string;
      status: string;
      synthetic: boolean;
    }>(
      `select id,equipment_unit_id::text,market_valuation_id::text,acquisition_date::text,auction_source,
              fair_market_value_cents::text,auction_discount_percent::text,auction_purchase_price_cents::text,
              auction_buyer_fees_cents::text,transportation_cents::text,inspection_certification_cents::text,
              reconditioning_repairs_cents::text,taxes_title_cents::text,inventory_holding_cents::text,
              depreciation_before_placement_cents::text,total_landed_cost_cents::text,status,synthetic
         from equipment_acquisition_records
        where organization_id=$1
        order by equipment_acquisition_records.auction_purchase_price_cents desc`,
      [fixture.organizationId]
    ));
    expect(acquisitions.rows).toHaveLength(2);
    expect(acquisitions.rows[0]).toMatchObject({
      equipment_unit_id: fixture.equipmentUnitId,
      acquisition_date: '2026-03-05',
      auction_source: 'Synthetic auction lane',
      fair_market_value_cents: '12000000',
      auction_discount_percent: '12.5000',
      auction_purchase_price_cents: '10000000',
      auction_buyer_fees_cents: '250000',
      transportation_cents: '175000',
      inspection_certification_cents: '45000',
      reconditioning_repairs_cents: '300000',
      taxes_title_cents: '125000',
      inventory_holding_cents: '25000',
      depreciation_before_placement_cents: '50000',
      total_landed_cost_cents: '10970000',
      status: 'inventory',
      synthetic: true
    });
    expect(acquisitions.rows[1]).toMatchObject({
      equipment_unit_id: null,
      acquisition_date: '2026-03-06',
      auction_source: 'Synthetic minimum lane',
      fair_market_value_cents: '6000000',
      auction_discount_percent: '0.0000',
      auction_purchase_price_cents: '5000000',
      auction_buyer_fees_cents: '0',
      transportation_cents: '0',
      inspection_certification_cents: '0',
      reconditioning_repairs_cents: '0',
      taxes_title_cents: '0',
      inventory_holding_cents: '0',
      depreciation_before_placement_cents: '0',
      total_landed_cost_cents: '5000000',
      status: 'inventory',
      synthetic: true
    });

    const valuations = await managementRead(fixture, async (db) => db.query<{
      equipment_unit_id: string | null;
      valuation_date: string;
      fair_market_value_cents: string;
      comparable_equipment_description: string;
      mileage: number;
      condition_summary: string;
      specifications_summary: string;
      valuation_source: string;
      synthetic: boolean;
    }>(
      `select equipment_unit_id::text,valuation_date::text,fair_market_value_cents::text,comparable_equipment_description,
              mileage,condition_summary,specifications_summary,valuation_source,synthetic
         from equipment_market_valuations
        where organization_id=$1
        order by equipment_market_valuations.fair_market_value_cents desc`,
      [fixture.organizationId]
    ));
    expect(valuations.rows).toEqual([
      {
        equipment_unit_id: fixture.equipmentUnitId,
        valuation_date: '2026-03-01',
        fair_market_value_cents: '12000000',
        comparable_equipment_description: 'Synthetic comparable sleeper tractor',
        mileage: 432100,
        condition_summary: 'Serviceable synthetic condition',
        specifications_summary: 'Synthetic specifications',
        valuation_source: 'Synthetic valuation guide',
        synthetic: true
      },
      {
        equipment_unit_id: null,
        valuation_date: '2026-03-02',
        fair_market_value_cents: '6000000',
        comparable_equipment_description: 'Synthetic minimum comparable tractor',
        mileage: 0,
        condition_summary: 'Minimum synthetic condition',
        specifications_summary: 'Minimum synthetic specifications',
        valuation_source: 'Synthetic minimum valuation source',
        synthetic: true
      }
    ]);

    const equipmentUnit = await managementRead(fixture, async (db) => db.query<{ acquisition_date: string; acquisition_cost_cents: string; financing_source: string }>(
      `select acquisition_date::text,acquisition_cost_cents::text,financing_source from equipment_units where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.equipmentUnitId]
    ));
    expect(equipmentUnit.rows[0]).toEqual({
      acquisition_date: '2026-03-05',
      acquisition_cost_cents: '10970000',
      financing_source: 'Equipment Group auction acquisition - synthetic/unapproved'
    });

    const fullAcquisitionId = acquisitions.rows[0]!.id;
    const journal = await managementRead(fixture, async (db) => db.query<{
      journal_entry_id: string;
      entry_date: string;
      journal_status: string;
      journal_memo: string;
      posted_by: string;
      batch_status: string;
      source_type: string;
      source_reference: string;
      prepared_by: string;
      approved_by: string;
      synthetic_actor_assignment: boolean;
      synthetic_actor_assignment_reason: string;
    }>(
      `select je.id::text journal_entry_id,je.entry_date::text,je.status journal_status,je.memo journal_memo,je.posted_by::text,
              pb.status batch_status,pb.source_type,pb.source_reference,pb.prepared_by::text,pb.approved_by::text,
              pb.synthetic_actor_assignment,pb.synthetic_actor_assignment_reason
         from journal_entries je
         join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id
        where je.organization_id=$1 and pb.source_reference=$2`,
      [fixture.organizationId, `equipment-acquisition-${fullAcquisitionId}`]
    ));
    expect(journal.rows).toHaveLength(1);
    expect(journal.rows[0]).toMatchObject({
      entry_date: '2026-03-05',
      journal_status: 'posted',
      journal_memo: 'Synthetic Equipment Group auction acquisition capitalization; actual acquisition prohibited without authorization',
      posted_by: fixture.posterId,
      batch_status: 'posted',
      source_type: 'equipment_group_in_house_financing',
      source_reference: `equipment-acquisition-${fullAcquisitionId}`,
      prepared_by: fixture.preparerId,
      approved_by: fixture.approverId,
      synthetic_actor_assignment: true,
      synthetic_actor_assignment_reason: 'Synthetic lifecycle simulation selected surrogate actors solely to test separation-of-duties arithmetic; this is not human preparation, approval, posting authorization, accounting approval or production authorization'
    });

    const lines = await managementRead(fixture, async (db) => db.query<{ account_code: string; debit_cents: string; credit_cents: string; memo: string }>(
      `select ca.code account_code,jl.debit_cents::text,jl.credit_cents::text,jl.memo
         from journal_lines jl
         join ledger_accounts la on la.organization_id=jl.organization_id and la.id=jl.ledger_account_id
         join chart_of_accounts ca on ca.organization_id=la.organization_id and ca.id=la.chart_account_id
        where jl.organization_id=$1 and jl.journal_entry_id=$2
        order by ca.code`,
      [fixture.organizationId, journal.rows[0]!.journal_entry_id]
    ));
    expect(lines.rows).toEqual([
      {
        account_code: '1000',
        debit_cents: '0',
        credit_cents: '10970000',
        memo: 'Acquisition capital cash deployment; never contractor escrow or refundable reserves; synthetic management-model posting with system-selected surrogate actors only; not human preparation, approval, posting authorization, transaction-characterization approval or accounting approval'
      },
      {
        account_code: '1300',
        debit_cents: '10970000',
        credit_cents: '0',
        memo: 'Equipment inventory at documented landed cost; synthetic management-model posting with system-selected surrogate actors only; not human preparation, approval, posting authorization, transaction-characterization approval or accounting approval'
      }
    ]);

    const audits = await managementRead(fixture, async (db) => db.query<{ entity_id: string; actor_user_id: string; action: string; entity_type: string; after_hash: string }>(
      `select entity_id::text,actor_user_id::text,action,entity_type,after_hash
         from audit_events
        where organization_id=$1 and action='equipment_group.acquisition_recorded'
        order by created_at,entity_id`,
      [fixture.organizationId]
    ));
    expect(audits.rows).toHaveLength(2);
    const auditByEntity = new Map(audits.rows.map((row) => [row.entity_id, row]));
    for (const [input, acquisition] of [[fullInput, acquisitions.rows[0]!], [minimalInput, acquisitions.rows[1]!]] as const) {
      const components = acquisitionComponents(input);
      const expectedHash = jsonHash({ parsed: acquisitionParsed(input), components, landed: acquisitionLanded(input) });
      expect(auditByEntity.get(acquisition.id)).toMatchObject({
        actor_user_id: fixture.callerId,
        action: 'equipment_group.acquisition_recorded',
        entity_type: 'equipment_acquisition_record',
        after_hash: expectedHash
      });
    }
  });

  it('rejects invalid acquisition component cents, date shape, discount bound, and UUID before session lookup or database mutation', async () => {
    const tag = suffix();
    const fixture = await createAcquisitionFixture(tag);
    useManagementContext(fixture);
    const validInput = fullAcquisitionInput(fixture.equipmentUnitId);
    const input = { ...validInput, auctionBuyerFeesCents: '12.5' };

    await expect(recordEquipmentAcquisitionAction(form(input))).rejects.toThrow('redirect:/equipment-financing?error=cents-integer-required');
    const validationCases = [
      [{ acquisitionDate: '03/05/2026' }, 'Invalid string: must match pattern'],
      [{ auctionDiscountPercent: '100.01' }, 'Too big: expected number to be <=100'],
      [{ equipmentUnitId: 'not-a-uuid' }, 'Invalid UUID']
    ] as const;
    for (const [override, message] of validationCases) {
      await expect(recordEquipmentAcquisitionAction(form({ ...validInput, ...override }))).rejects.toThrow(message);
    }
    expect(mocks.requirePermission).toHaveBeenCalledTimes(4);
    expect(mocks.requirePermission).toHaveBeenCalledWith('equipment.write');
    expect(mocks.getSessionTokenHash).not.toHaveBeenCalled();
    expect(await actionCounts(fixture)).toEqual({
      valuations: '0',
      acquisitions: '0',
      delinquencies: '0',
      recoveries: '0',
      credit_losses: '0',
      journals: '0',
      audits: '0'
    });
  });

  it('requires an authenticated session token hash before acquisition database mutation', async () => {
    const tag = suffix();
    const fixture = await createAcquisitionFixture(tag);
    useManagementContext(fixture);
    activateSessionHarnessToken(null);

    await expect(recordEquipmentAcquisitionAction(form(fullAcquisitionInput(fixture.equipmentUnitId)))).rejects.toThrow('redirect:/equipment-financing?error=authenticated-session-required');
    expect(mocks.requirePermission).toHaveBeenCalledWith('equipment.write');
    expect(mocks.getSessionTokenHash).toHaveBeenCalledTimes(1);
    expect(await actionCounts(fixture)).toEqual({
      valuations: '0',
      acquisitions: '0',
      delinquencies: '0',
      recoveries: '0',
      credit_losses: '0',
      journals: '0',
      audits: '0'
    });
  });

  it('rolls back valuation, acquisition, equipment, journal, and audit mutation when Equipment Group accounting substrate is absent', async () => {
    const tag = suffix();
    const fixture = await createAcquisitionFixture(tag, { includeEquipmentGroupSubstrate: false });
    useManagementContext(fixture);

    await expect(recordEquipmentAcquisitionAction(form(fullAcquisitionInput(fixture.equipmentUnitId)))).rejects.toThrow('Equipment Group LLC legal entity is missing');
    expect(mocks.getSessionTokenHash).toHaveBeenCalledTimes(1);
    expect(await actionCounts(fixture)).toEqual({
      valuations: '0',
      acquisitions: '0',
      delinquencies: '0',
      recoveries: '0',
      credit_losses: '0',
      journals: '0',
      audits: '0'
    });
    const equipmentUnit = await managementRead(fixture, async (db) => db.query<{ acquisition_date: string | null; acquisition_cost_cents: string | null; financing_source: string | null }>(
      `select acquisition_date::text,acquisition_cost_cents::text,financing_source from equipment_units where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.equipmentUnitId]
    ));
    expect(equipmentUnit.rows[0]).toEqual({ acquisition_date: null, acquisition_cost_cents: null, financing_source: null });
  });

  it('requires the mapped permission before any acquisition, delinquency, recovery, or credit-loss mutation', async () => {
    const tag = suffix();
    const fixture = await createPurchaseFixture(tag);
    mocks.requirePermission.mockRejectedValue(new Error('redirect:/forbidden'));
    const acquisitionInput = fullAcquisitionInput(fixture.equipmentUnitId);
    const delinquencyInput = delinquencyForm(fixture, { eventType: 'delinquent', eventDate: '2026-01-10', amountDueCents: '125000', daysPastDue: '1', installment: 'linked', expectedStatus: 'open' });
    const recoveryInput = {
      purchaseScheduleId: fixture.purchaseScheduleId,
      equipmentAcquisitionRecordId: '',
      eventType: 'deficiency',
      eventDate: '2026-04-10',
      costCents: '250000',
      recoveryValueCents: '400000',
      outstandingBalanceCents: '900000',
      surplusCents: '0',
      deficiencyCents: '500000'
    };
    const creditLossInput = {
      purchaseScheduleId: fixture.purchaseScheduleId,
      assessmentDate: '2026-04-30',
      outstandingPrincipalCents: '900000',
      expectedCreditLossCents: '225000',
      probabilityOfDefaultPercent: '25',
      lossGivenDefaultPercent: '25',
      methodology: 'Synthetic methodology'
    };

    await expect(recordEquipmentAcquisitionAction(form(acquisitionInput))).rejects.toThrow('redirect:/forbidden');
    await expect(recordEquipmentFinancingDelinquencyAction(form(delinquencyInput))).rejects.toThrow('redirect:/forbidden');
    await expect(recordEquipmentRecoveryAction(form(recoveryInput))).rejects.toThrow('redirect:/forbidden');
    await expect(recordEquipmentCreditLossAssessmentAction(form(creditLossInput))).rejects.toThrow('redirect:/forbidden');
    expect(mocks.requirePermission.mock.calls.map((call) => call[0])).toEqual(['equipment.write', 'purchase.manage', 'purchase.manage', 'purchase.manage']);
    expect(mocks.getSessionTokenHash).not.toHaveBeenCalled();
    expect(await actionCounts(fixture)).toEqual({
      valuations: '0',
      acquisitions: '0',
      delinquencies: '0',
      recoveries: '0',
      credit_losses: '0',
      journals: '0',
      audits: '0'
    });
  });

  it('persists the exact delinquency enum/status matrix, amount/day boundaries, audit hashes, validation rejection, and tenant isolation', async () => {
    const tag = suffix();
    const fixture = await createPurchaseFixture(tag);
    const otherTenant = await createPurchaseFixture(`${tag}-other`);
    useManagementContext(fixture);
    const cases: DelinquencyCase[] = [
      { eventType: 'delinquent', eventDate: '2026-01-09', amountDueCents: '0', daysPastDue: '0', installment: 'linked', expectedStatus: 'open' },
      { eventType: 'cured', eventDate: '2026-01-10', amountDueCents: '125000', daysPastDue: '15', installment: 'blank', cureDeadline: '2026-01-20', notes: 'Synthetic cure evidence', expectedStatus: 'cured' },
      { eventType: 'default_notice', eventDate: '2026-01-11', amountDueCents: '250000', daysPastDue: '30', installment: 'omitted', expectedStatus: 'open' },
      { eventType: 'default', eventDate: '2026-01-12', amountDueCents: '1000000000000', daysPastDue: '3650', installment: 'omitted', expectedStatus: 'defaulted' },
      { eventType: 'repossession_review', eventDate: '2026-01-13', amountDueCents: '375000', daysPastDue: '45', installment: 'omitted', expectedStatus: 'open' },
      { eventType: 'redemption_period', eventDate: '2026-01-14', amountDueCents: '500000', daysPastDue: '60', installment: 'omitted', expectedStatus: 'open' },
      { eventType: 'reinstated', eventDate: '2026-01-15', amountDueCents: '625000', daysPastDue: '75', installment: 'omitted', cureDeadline: '', notes: 'Synthetic reinstatement evidence', expectedStatus: 'cured' }
    ];
    const forms = cases.map((testCase) => delinquencyForm(fixture, testCase));
    for (const input of forms) {
      await expect(recordEquipmentFinancingDelinquencyAction(form(input))).rejects.toThrow(/redirect:\/equipment-financing\?delinquency=[0-9a-f-]{36}/);
    }
    expect(mocks.requirePermission).toHaveBeenCalledTimes(7);
    expect(mocks.requirePermission).toHaveBeenLastCalledWith('purchase.manage');

    const rows = await managementRead(fixture, async (db) => db.query<{
      id: string;
      purchase_schedule_id: string;
      purchase_schedule_installment_id: string | null;
      event_type: string;
      event_date: string;
      amount_due_cents: string;
      days_past_due: string;
      cure_deadline: string | null;
      status: string;
      notes: string | null;
      synthetic: boolean;
    }>(
      `select id,purchase_schedule_id::text,purchase_schedule_installment_id::text,event_type,event_date::text,
              amount_due_cents::text,days_past_due::text,cure_deadline::text,status,notes,synthetic
         from equipment_financing_delinquency_events
        where organization_id=$1`,
      [fixture.organizationId]
    ));
    expect(rows.rows).toHaveLength(7);
    for (const testCase of cases) {
      const row = rows.rows.find((candidate) => candidate.event_type === testCase.eventType);
      expect(row).toMatchObject({
        purchase_schedule_id: fixture.purchaseScheduleId,
        purchase_schedule_installment_id: testCase.installment === 'linked' ? fixture.purchaseScheduleInstallmentId : null,
        event_date: testCase.eventDate,
        amount_due_cents: testCase.amountDueCents,
        days_past_due: testCase.daysPastDue,
        cure_deadline: testCase.cureDeadline ? testCase.cureDeadline : null,
        status: testCase.expectedStatus,
        notes: testCase.notes ?? null,
        synthetic: true
      });
    }

    const audits = await managementRead(fixture, async (db) => db.query<{ entity_id: string; actor_user_id: string; after_hash: string }>(
      `select entity_id::text,actor_user_id::text,after_hash
         from audit_events
        where organization_id=$1 and action='equipment_group.delinquency_recorded' and entity_type='equipment_financing_delinquency_event'`,
      [fixture.organizationId]
    ));
    expect(audits.rows).toHaveLength(7);
    const auditByEntity = new Map(audits.rows.map((row) => [row.entity_id, row]));
    for (const testCase of cases) {
      const row = rows.rows.find((candidate) => candidate.event_type === testCase.eventType)!;
      expect(auditByEntity.get(row.id)).toMatchObject({
        actor_user_id: fixture.callerId,
        after_hash: jsonHash(delinquencyParsed(fixture, testCase))
      });
    }

    await expect(recordEquipmentFinancingDelinquencyAction(form({
      purchaseScheduleId: fixture.purchaseScheduleId,
      eventType: 'delinquent',
      eventDate: '2026-01-16',
      amountDueCents: '125000',
      daysPastDue: '3651'
    }))).rejects.toThrow('Too big: expected number to be <=3650');

    await expect(recordEquipmentFinancingDelinquencyAction(form({
      purchaseScheduleId: fixture.purchaseScheduleId,
      eventType: 'delinquent',
      eventDate: '2026-01-16',
      amountDueCents: '1000000000001',
      daysPastDue: '1'
    }))).rejects.toThrow('Too big: expected number to be <=1000000000000');

    await expect(recordEquipmentFinancingDelinquencyAction(form({
      purchaseScheduleId: otherTenant.purchaseScheduleId,
      eventType: 'delinquent',
      eventDate: '2026-01-16',
      amountDueCents: '125000',
      daysPastDue: '1'
    }))).rejects.toThrow('insert or update on table "equipment_financing_delinquency_events" violates foreign key constraint "equipment_financing_delinquen_purchase_schedule_id_organiz_fkey"');

    const finalCounts = await managementRead(fixture, async (db) => db.query<{ events: string; audits: string }>(
      `select
         (select count(*)::text from equipment_financing_delinquency_events where organization_id=$1) events,
         (select count(*)::text from audit_events where organization_id=$1 and action='equipment_group.delinquency_recorded') audits`,
      [fixture.organizationId]
    ));
    expect(finalCounts.rows[0]).toEqual({ events: '7', audits: '7' });
  });

  it('persists exact recovery amounts with forced legal-review state and rejects negative cents before mutation', async () => {
    const tag = suffix();
    const fixture = await createPurchaseFixture(tag);
    useManagementContext(fixture);
    const input = {
      purchaseScheduleId: fixture.purchaseScheduleId,
      equipmentAcquisitionRecordId: '',
      eventType: 'deficiency',
      eventDate: '2026-04-10',
      costCents: '250000',
      recoveryValueCents: '400000',
      outstandingBalanceCents: '900000',
      surplusCents: '0',
      deficiencyCents: '500000',
      notes: 'Synthetic recovery boundary notes'
    };

    await expect(recordEquipmentRecoveryAction(form(input))).rejects.toThrow(/redirect:\/equipment-financing\?recovery=[0-9a-f-]{36}/);
    expect(mocks.requirePermission).toHaveBeenCalledWith('purchase.manage');

    const rows = await managementRead(fixture, async (db) => db.query<{
      id: string;
      purchase_schedule_id: string;
      equipment_acquisition_record_id: string | null;
      event_type: string;
      event_date: string;
      cost_cents: string;
      recovery_value_cents: string;
      outstanding_balance_cents: string;
      surplus_cents: string;
      deficiency_cents: string;
      status: string;
      legal_review_status: string;
      notes: string;
      synthetic: boolean;
    }>(
      `select id,purchase_schedule_id::text,equipment_acquisition_record_id::text,event_type,event_date::text,
              cost_cents::text,recovery_value_cents::text,outstanding_balance_cents::text,surplus_cents::text,
              deficiency_cents::text,status,legal_review_status,notes,synthetic
         from equipment_repossession_recovery_events
        where organization_id=$1`,
      [fixture.organizationId]
    ));
    expect(rows.rows).toHaveLength(1);
    expect(rows.rows[0]).toMatchObject({
      purchase_schedule_id: fixture.purchaseScheduleId,
      equipment_acquisition_record_id: null,
      event_type: 'deficiency',
      event_date: '2026-04-10',
      cost_cents: '250000',
      recovery_value_cents: '400000',
      outstanding_balance_cents: '900000',
      surplus_cents: '0',
      deficiency_cents: '500000',
      status: 'open',
      legal_review_status: 'counsel_review_required',
      notes: 'Synthetic recovery boundary notes',
      synthetic: true
    });

    const audit = await managementRead(fixture, async (db) => db.query<{ actor_user_id: string; action: string; entity_type: string; entity_id: string; after_hash: string }>(
      `select actor_user_id::text,action,entity_type,entity_id::text,after_hash from audit_events where organization_id=$1 and action='equipment_group.recovery_event_recorded'`,
      [fixture.organizationId]
    ));
    expect(audit.rows).toHaveLength(1);
    expect(audit.rows[0]).toEqual({
      actor_user_id: fixture.callerId,
      action: 'equipment_group.recovery_event_recorded',
      entity_type: 'equipment_repossession_recovery_event',
      entity_id: rows.rows[0]!.id,
      after_hash: jsonHash({
        purchaseScheduleId: fixture.purchaseScheduleId,
        eventType: 'deficiency',
        eventDate: '2026-04-10',
        costCents: 250000,
        recoveryValueCents: 400000,
        outstandingBalanceCents: 900000,
        surplusCents: 0,
        deficiencyCents: 500000,
        notes: 'Synthetic recovery boundary notes'
      })
    });

    await expect(recordEquipmentRecoveryAction(form({ ...input, costCents: '-1' }))).rejects.toThrow('Too small: expected number to be >=0');
    await expect(recordEquipmentRecoveryAction(form({ ...input, eventType: 'stolen' }))).rejects.toThrow('Invalid option: expected one of');
    const finalCounts = await managementRead(fixture, async (db) => db.query<{ events: string; audits: string }>(
      `select
         (select count(*)::text from equipment_repossession_recovery_events where organization_id=$1) events,
         (select count(*)::text from audit_events where organization_id=$1 and action='equipment_group.recovery_event_recorded') audits`,
      [fixture.organizationId]
    ));
    expect(finalCounts.rows[0]).toEqual({ events: '1', audits: '1' });
  });

  it('persists exact credit-loss boundaries with forced accounting review and rejects out-of-range percentages and methodology lengths', async () => {
    const tag = suffix();
    const fixture = await createPurchaseFixture(tag);
    useManagementContext(fixture);
    const zeroInput = {
      purchaseScheduleId: fixture.purchaseScheduleId,
      assessmentDate: '2026-04-30',
      outstandingPrincipalCents: '0',
      expectedCreditLossCents: '0',
      probabilityOfDefaultPercent: '0',
      lossGivenDefaultPercent: '0',
      methodology: 'Ten chars.'
    };
    const maxInput = {
      purchaseScheduleId: '',
      assessmentDate: '2026-05-01',
      outstandingPrincipalCents: '1000000000000',
      expectedCreditLossCents: '1000000000000',
      probabilityOfDefaultPercent: '100',
      lossGivenDefaultPercent: '100',
      methodology: 'M'.repeat(1000)
    };

    await expect(recordEquipmentCreditLossAssessmentAction(form(zeroInput))).rejects.toThrow(/redirect:\/equipment-financing\?creditLoss=[0-9a-f-]{36}/);
    await expect(recordEquipmentCreditLossAssessmentAction(form(maxInput))).rejects.toThrow(/redirect:\/equipment-financing\?creditLoss=[0-9a-f-]{36}/);
    expect(mocks.requirePermission).toHaveBeenCalledTimes(2);
    expect(mocks.requirePermission).toHaveBeenLastCalledWith('purchase.manage');

    const rows = await managementRead(fixture, async (db) => db.query<{
      id: string;
      purchase_schedule_id: string | null;
      assessment_date: string;
      outstanding_principal_cents: string;
      expected_credit_loss_cents: string;
      probability_of_default_percent: string;
      loss_given_default_percent: string;
      methodology: string;
      accounting_approval_status: string;
      synthetic: boolean;
    }>(
      `select id,purchase_schedule_id::text,assessment_date::text,outstanding_principal_cents::text,
              expected_credit_loss_cents::text,probability_of_default_percent::text,loss_given_default_percent::text,
              methodology,accounting_approval_status,synthetic
         from equipment_credit_loss_assessments
        where organization_id=$1
        order by equipment_credit_loss_assessments.probability_of_default_percent`,
      [fixture.organizationId]
    ));
    expect(rows.rows).toHaveLength(2);
    expect(rows.rows[0]).toMatchObject({
      purchase_schedule_id: fixture.purchaseScheduleId,
      assessment_date: '2026-04-30',
      outstanding_principal_cents: '0',
      expected_credit_loss_cents: '0',
      probability_of_default_percent: '0.0000',
      loss_given_default_percent: '0.0000',
      methodology: 'Ten chars.',
      accounting_approval_status: 'accounting_review_required',
      synthetic: true
    });
    expect(rows.rows[1]).toMatchObject({
      purchase_schedule_id: null,
      assessment_date: '2026-05-01',
      outstanding_principal_cents: '1000000000000',
      expected_credit_loss_cents: '1000000000000',
      probability_of_default_percent: '100.0000',
      loss_given_default_percent: '100.0000',
      methodology: 'M'.repeat(1000),
      accounting_approval_status: 'accounting_review_required',
      synthetic: true
    });

    const audits = await managementRead(fixture, async (db) => db.query<{ entity_id: string; actor_user_id: string; after_hash: string }>(
      `select entity_id::text,actor_user_id::text,after_hash
         from audit_events
        where organization_id=$1 and action='equipment_group.credit_loss_assessed' and entity_type='equipment_credit_loss_assessment'`,
      [fixture.organizationId]
    ));
    expect(audits.rows).toHaveLength(2);
    const auditByEntity = new Map(audits.rows.map((row) => [row.entity_id, row]));
    const expected = [
      {
        row: rows.rows[0]!,
        parsed: {
          purchaseScheduleId: fixture.purchaseScheduleId,
          assessmentDate: '2026-04-30',
          outstandingPrincipalCents: 0,
          expectedCreditLossCents: 0,
          probabilityOfDefaultPercent: 0,
          lossGivenDefaultPercent: 0,
          methodology: 'Ten chars.'
        }
      },
      {
        row: rows.rows[1]!,
        parsed: {
          assessmentDate: '2026-05-01',
          outstandingPrincipalCents: 1000000000000,
          expectedCreditLossCents: 1000000000000,
          probabilityOfDefaultPercent: 100,
          lossGivenDefaultPercent: 100,
          methodology: 'M'.repeat(1000)
        }
      }
    ];
    for (const item of expected) {
      expect(auditByEntity.get(item.row.id)).toMatchObject({
        actor_user_id: fixture.callerId,
        after_hash: jsonHash(item.parsed)
      });
    }

    await expect(recordEquipmentCreditLossAssessmentAction(form({ ...zeroInput, purchaseScheduleId: 'not-a-uuid' }))).rejects.toThrow('Invalid UUID');
    await expect(recordEquipmentCreditLossAssessmentAction(form({ ...zeroInput, probabilityOfDefaultPercent: '100.01' }))).rejects.toThrow('Too big: expected number to be <=100');
    await expect(recordEquipmentCreditLossAssessmentAction(form({ ...zeroInput, methodology: '123456789' }))).rejects.toThrow('Too small: expected string to have >=10 characters');
    await expect(recordEquipmentCreditLossAssessmentAction(form({ ...zeroInput, methodology: 'M'.repeat(1001) }))).rejects.toThrow('Too big: expected string to have <=1000 characters');

    const finalCounts = await managementRead(fixture, async (db) => db.query<{ assessments: string; audits: string }>(
      `select
         (select count(*)::text from equipment_credit_loss_assessments where organization_id=$1) assessments,
         (select count(*)::text from audit_events where organization_id=$1 and action='equipment_group.credit_loss_assessed') audits`,
      [fixture.organizationId]
    ));
    expect(finalCounts.rows[0]).toEqual({ assessments: '2', audits: '2' });
  });
});
