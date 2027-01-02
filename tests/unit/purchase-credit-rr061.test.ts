import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { activateSessionHarnessToken, arrangeRequestSessionToken, recordStepUpFixture, firstOrganization, suffix, mirrorContractTransactionInputs } from './helpers';
import { approveSettlementAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction } from '@/lib/actions/settlements';
import { recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';
import { postPurchaseCreditResolution, reversePurchaseCreditResolution } from '@/lib/lifecycle/purchase-credit';
import { canonicalJson, sha256Canonical } from '@/lib/canonical-json';
import { recordEvidenceReference } from '@/lib/evidence/approval-primitives';

// 0307 session-binding harness: server actions and scoped lanes write audit_events
// through real session derivation. Serve the raw production cookie token; the real
// getSessionTokenHash derives the auth_sessions binding arranged below.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

function addDays(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string }) {
  const user = await db.query<{ id: string}>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.rr061.${input.label}.${input.tag}@example.invalid`, `Synthetic RR-061 ${input.label} ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, input.roleCode]);
  for (const actionClass of ['financial_approval', 'legal_execution', 'administrative_configuration']) {
    await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [input.organizationId, userId, actionClass, 'totp']);
  }
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  return { userId, token };
}

async function createActors(organizationId: string, tag: string) {
  return migrationFixtureDb(async (db) => {
    const preparer = await createSessionUser(db, { organizationId, tag, label: 'preparer', roleCode: 'accounting' });
    const approver = await createSessionUser(db, { organizationId, tag, label: 'approver', roleCode: 'financial_controller' });
    const poster = await createSessionUser(db, { organizationId, tag, label: 'poster', roleCode: 'accounting' });
    const corrector = await createSessionUser(db, { organizationId, tag, label: 'corrector', roleCode: 'financial_controller' });
    const paymentRecorder = await createSessionUser(db, { organizationId, tag, label: 'paymentrecorder', roleCode: 'financial_controller' });
    // P1-SEC-3 fixture modernization: actors performing gated financial actions carry
    // valid step-up evidence in arrangement — enforcement unchanged, exactly as production.
    // Reversal-poster arrangement-of-necessity (pre-terminal texture): reverseSettlementAction
    // hard-codes the session user as reversal journal poster, requiring ledger.post (AC), while the
    // correction gate requires settlement.correct (FC) — no single ratified role holds both. Dual-role
    // assignment is a grantable production texture; the escrow/systemic two-step redesign (E4:
    // symmetric reversal chain) re-shapes this surface atomically. Registered for redesign absorption.
    await db.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'accounting') on conflict do nothing`, [organizationId, corrector.userId]);
    // 0024's enforce_noncontractor_role_mfa trigger resets session mfa_verified on any non-contractor
    // role grant — correct production texture (privilege change forces re-verification). The arrangement
    // models the corrector's post-MFA-authentication state, exactly as if the grant preceded login.
    await db.query(`update auth_sessions set mfa_verified=true where user_id=$1 and revoked_at is null`, [corrector.userId]);
    for (const actor of [preparer, approver, poster, corrector, paymentRecorder]) {
      await recordStepUpFixture(db, organizationId, actor.userId, ['financial_approval']);
    }
    return { preparer, approver, poster, corrector, paymentRecorder };
  });
}

type ZeroChargeFixture = Awaited<ReturnType<typeof createZeroChargeFixture>>;

async function createZeroChargeFixture(tag: string) {
  const organizationId = await firstOrganization();
  const dayOffset = parseInt(tag, 16) % 30;
  const periodStart = addDays('2026-02-01', dayOffset);
  const periodEnd = addDays(periodStart, 6);
  const fixture = await migrationFixtureDb(async (db) => {
    const sourceContract = await db.query<{ id: string }>(
      `select id from contract_instances where organization_id=$1 and synthetic=true order by created_at limit 1`,
      [organizationId]
    );
    if (!sourceContract.rows[0]) throw new Error('seed contract instance required');
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic RR-061 Contractor ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const contractorUser = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`synthetic.rr061.contractor.${tag}@example.invalid`, `Synthetic RR-061 Contractor ${tag}`]
    );
    const contractorUserId = contractorUser.rows[0]!.id;
    await db.query(
      `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
      [organizationId, contractorId, contractorUserId]
    );
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id)
       select organization_id,$3,config_version_id,contract_package_version,transaction_type,status,$4,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id
         from contract_instances where organization_id=$1 and id=$2 returning id`,
      [organizationId, sourceContract.rows[0]!.id, contractorId, `rr061-${tag}`]
    );
    const contractInstanceId = contract.rows[0]!.id;
    await mirrorContractTransactionInputs(db, organizationId, sourceContract.rows[0]!.id, contractInstanceId, contractorId);
    const unit = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
       values($1,'tractor',$2,$3,2024,'Synthetic','RR061','assigned',true) returning id`,
      [organizationId, `RR061-${tag}`, `VIN-RR061-${tag}`]
    );
    const equipmentUnitId = unit.rows[0]!.id;
    const equipmentEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC' limit 1`, [organizationId]);
    if (!equipmentEntity.rows[0]) throw new Error('Equipment Group seed entity required');
    const maturity = addDays(periodStart, 78 * 7);
    const schedule = await db.query<{ id: string }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing,synthetic)
       values($1,$2,$3,5850000,0,75000,78,0,0,0,0,0,'active','purchase_option_lease','purchase_option_lease_approved',$4::date,$4::date,'documentation_pending',$5,0,'management_counsel_approved',true,true,true,true) returning id`,
      [organizationId, contractInstanceId, equipmentUnitId, maturity, equipmentEntity.rows[0]!.id]
    );
    const purchaseScheduleId = schedule.rows[0]!.id;
    for (let installment = 1; installment <= 78; installment += 1) {
      await db.query(
        `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
         values($1,$2,$3,$4::date,75000,75000,0,0,'scheduled')`,
        [organizationId, purchaseScheduleId, installment, addDays(periodStart, installment * 7)]
      );
    }
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,650000,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, contractorId, contractInstanceId, `RR061-FREIGHT-${tag}`, periodStart]
    );
    return { organizationId, contractorId, contractorUserId, contractInstanceId, equipmentUnitId, purchaseScheduleId, periodStart, periodEnd };
  });
  const contractorToken = await arrangeRequestSessionToken(fixture.organizationId, fixture.contractorUserId);
  return { ...fixture, contractorToken };
}

async function withSessionToken<T>(token: string, operation: () => Promise<T>): Promise<T> {
  activateSessionHarnessToken(token);
  try {
    return await operation();
  } finally {
    activateSessionHarnessToken(null);
  }
}

async function recordTwelveCanonicalPayments(fixture: ZeroChargeFixture, actor: { userId: string; token: string }) {
  return withSessionToken(actor.token, () => withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actor.userId }, async (db) => {
    const paymentIds: string[] = [];
    for (let week = 1; week <= 12; week += 1) {
      const result = await recordPurchasePayment(db, {
        organizationId: fixture.organizationId,
        actorUserId: actor.userId,
        sessionTokenHash: hashToken(actor.token),
        purchaseScheduleId: fixture.purchaseScheduleId,
        paymentDate: addDays(fixture.periodStart, (week - 1) * 7),
        amountCents: 75000,
        principalCents: 75000,
        interestCents: 0,
        feeCents: 0,
        sourceReference: `rr061-canonical-week-${week}`,
        idempotencyKey: `rr061-canonical-${fixture.purchaseScheduleId.slice(0, 8)}-${week}`
      });
      if (result.status !== 'created') throw new Error(`canonical payment ${week} did not post exactly once`);
      paymentIds.push(result.paymentId);
    }
    return paymentIds;
  }));
}

async function createDirectPaymentElection(fixture: ZeroChargeFixture, input: { eventType?: 'direct_payment_elected' | 'settlement_pass_through_elected'; effectiveDate?: string; keyPrefix?: string } = {}) {
  return withSessionToken(fixture.contractorToken, () => withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, userId: fixture.contractorUserId, contractorId: fixture.contractorId }, async (db) => {
    const schedule = (await db.query<Record<string, string | boolean | null>>(
      `select ps.id::text,ps.contract_instance_id::text,ci.contractor_id::text,ps.agreed_equipment_value_cents::text,ps.initial_payment_cents::text,ps.weekly_payment_cents::text,ps.term_weeks::text,ps.deferred_payment_weeks::text,ps.financing_charge_cents::text,ps.purchase_option_cents::text,ps.residual_obligation_cents::text,ps.prepayment_penalty_cents::text,ps.effective_annual_rate_equivalent_bps::text,ps.financing_provider_entity_id::text,ps.in_house_financing
         from purchase_schedules ps join contract_instances ci on ci.organization_id=ps.organization_id and ci.id=ps.contract_instance_id
        where ps.organization_id=$1 and ps.id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    )).rows[0]!;
    const weeklyPaymentCents = Number(schedule.weekly_payment_cents);
    const termWeeks = Number(schedule.term_weeks);
    const payload = {
      election: {
        contractorDirectPaymentResponsibilityUnchanged: true,
        defaultAndTerminationTreatment: 'No default, termination, deferral, or catch-up collection is authorized by this election beyond exact whole-week scheduled installments.',
        directPaymentDefault: true,
        effectiveDate: input.effectiveDate ?? fixture.periodStart,
        eventType: input.eventType ?? 'direct_payment_elected',
        insufficientSettlementHandling: 'fail_closed',
        passThroughNotCarrierRevenue: true,
        paymentMethod: input.eventType === 'settlement_pass_through_elected' ? 'settlement_pass_through' : 'direct_payment',
        priority: 'No deduction priority is inferred; direct contractor payment remains the default.',
        prospectivelyRevocable: true,
        wholeWeekSettlementPeriodsOnly: true
      },
      purchaseSchedule: {
        agreedEquipmentValueCents: Number(schedule.agreed_equipment_value_cents),
        contractInstanceId: schedule.contract_instance_id,
        contractorId: schedule.contractor_id,
        deferredPaymentWeeks: Number(schedule.deferred_payment_weeks),
        financingChargeCents: Number(schedule.financing_charge_cents),
        financingProviderEntityId: schedule.financing_provider_entity_id,
        id: schedule.id,
        inHouseFinancing: schedule.in_house_financing,
        initialPaymentCents: Number(schedule.initial_payment_cents),
        prepaymentPenaltyCents: Number(schedule.prepayment_penalty_cents),
        purchaseOptionCents: Number(schedule.purchase_option_cents),
        residualObligationCents: Number(schedule.residual_obligation_cents),
        effectiveAnnualRateEquivalentBps: schedule.effective_annual_rate_equivalent_bps === null ? null : Number(schedule.effective_annual_rate_equivalent_bps),
        termWeeks,
        totalScheduledPaymentCents: weeklyPaymentCents * termWeeks,
        weeklyPaymentCents
      }
    };
    const canonical = canonicalJson(payload);
    const termsHash = sha256Canonical(payload);
    const electionRequestKey = `${input.keyPrefix ?? 'rr061-direct'}-${fixture.purchaseScheduleId.slice(0, 8)}`;
    const evidence = await recordEvidenceReference(db, {
      organizationId: fixture.organizationId,
      evidenceType: 'contractor_consent',
      evidenceHash: termsHash,
      subjectContentHash: termsHash,
      purpose: 'Synthetic contractor continuation election preserving purchase credit without forfeiture',
      effectiveStart: input.effectiveDate ?? fixture.periodStart,
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      sourceSystem: 'synthetic_direct_capture',
      idempotencyKey: electionRequestKey,
      submittedBy: fixture.contractorUserId,
      actorType: 'contractor'
    });
    if (evidence.status === 'conflict') throw new Error('direct-payment election evidence conflict');
    await db.query(
      `insert into purchase_payment_method_elections(organization_id,purchase_schedule_id,contractor_id,election_event_type,effective_date,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,affirmative_election,created_by,synthetic)
       values($1,$2,$3,$10,$4::date,$5,$6,$7::jsonb,$8,$9,true,$11,true)`,
      [fixture.organizationId, fixture.purchaseScheduleId, fixture.contractorId, input.effectiveDate ?? fixture.periodStart, evidence.id, termsHash, JSON.stringify(payload), canonical, electionRequestKey, input.eventType ?? 'direct_payment_elected', fixture.contractorUserId]
    );
  }));
}

async function journalAccountTotals(organizationId: string, journalEntryId: string) {
  const rows = await systemDb(async (db) => db.query<{ code: string; debit: string; credit: string }>(
    `select ca.code,sum(jl.debit_cents)::text debit,sum(jl.credit_cents)::text credit
       from journal_lines jl
       join ledger_accounts la on la.organization_id=jl.organization_id and la.id=jl.ledger_account_id
       join chart_of_accounts ca on ca.organization_id=la.organization_id and ca.id=la.chart_account_id
      where jl.organization_id=$1 and jl.journal_entry_id=$2
      group by ca.code`,
    [organizationId, journalEntryId]
  ));
  return new Map(rows.rows.map((row) => [row.code, { debit: Number(row.debit), credit: Number(row.credit) }]));
}

describe('RR-061 purchase-credit deferred-application oracle', () => {
  it('replays the zero-charge 12 x $750 canonical case as exactly $9,000 accrued and forfeited cent-exact', async () => {
    const tag = suffix();
    const fixture = await createZeroChargeFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await recordTwelveCanonicalPayments(fixture, actors.paymentRecorder);

    const accrual = await systemDb(async (db) => db.query<{ count: string; total: string; financing: string; grain_count: string; open_balance: string }>(
      `select count(*)::text count,coalesce(sum(amount_cents),0)::text total,
              coalesce(sum((select application.financing_charge_cents from purchase_payment_applications application where application.organization_id=accrual.organization_id and application.id=accrual.payment_application_id)),0)::text financing,
              count(distinct (accrual.contractor_id,accrual.equipment_unit_id,accrual.purchase_schedule_id,accrual.purchase_schedule_installment_id))::text grain_count,
              (select open_accrual_cents::text from purchase_credit_open_balances balance where balance.organization_id=accrual.organization_id and balance.purchase_schedule_id=$2)::text open_balance
         from purchase_credit_accruals accrual
        where accrual.organization_id=$1 and accrual.purchase_schedule_id=$2
        group by accrual.organization_id`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(accrual.rows[0]).toMatchObject({ count: '12', total: '900000', financing: '0', grain_count: '12', open_balance: '900000' });
    const weeklyArithmetic = await systemDb(async (db) => db.query<{ week_index: string; amount: string; principal: string; financing: string; fee: string }>(
      `select installment.installment_number::text week_index,application.amount_cents::text amount,application.principal_cents::text principal,application.financing_charge_cents::text financing,application.fee_cents::text fee
         from purchase_payment_applications application
         join purchase_schedule_installments installment
           on installment.organization_id=application.organization_id
          and installment.id=application.purchase_schedule_installment_id
        where application.organization_id=$1 and installment.purchase_schedule_id=$2
        order by installment.installment_number`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(weeklyArithmetic.rows).toEqual(Array.from({ length: 12 }, (_, index) => ({ week_index: String(index + 1), amount: '75000', principal: '75000', financing: '0', fee: '0' })));
    const fullScheduleArithmetic = await systemDb(async (db) => db.query<{ week_index: string; amount: string; principal: string; financing: string; fee: string }>(
      `select installment_number::text week_index,scheduled_amount_cents::text amount,principal_cents::text principal,financing_charge_cents::text financing,fee_cents::text fee
         from purchase_schedule_installments
        where organization_id=$1 and purchase_schedule_id=$2
        order by installment_number`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(fullScheduleArithmetic.rows).toEqual(Array.from({ length: 78 }, (_, index) => ({ week_index: String(index + 1), amount: '75000', principal: '75000', financing: '0', fee: '0' })));
    const machineTotals = await systemDb(async (db) => db.query<{ scheduled_principal: string; scheduled_financing: string; scheduled_fees: string; remaining_after_twelve: string }>(
      `select coalesce(sum(principal_cents),0)::text scheduled_principal,
              coalesce(sum(financing_charge_cents),0)::text scheduled_financing,
              coalesce(sum(fee_cents),0)::text scheduled_fees,
              (coalesce(sum(principal_cents),0)-900000)::text remaining_after_twelve
         from purchase_schedule_installments
        where organization_id=$1 and purchase_schedule_id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(machineTotals.rows[0]).toEqual({ scheduled_principal: '5850000', scheduled_financing: '0', scheduled_fees: '0', remaining_after_twelve: '4950000' });
    const { transactionControlSection } = await import('@/lib/contracts/rendering');
    const canonicalPayload = {
      transactionType: 'accelerated_lease_purchase',
      effectiveDate: '2026-01-01', commencementDate: '2026-01-01', endDate: '2027-07-05',
      contractorLegalName: 'RR061 Contractor', contractorEmail: 'rr061@example.invalid', contractorPhone: '555-0100', contractorStatus: 'active',
      carrierLegalName: 'Truck Provider LLC', carrierAddress: 'synthetic', carrierEmail: 'carrier@example.invalid', carrierUsdot: '0', carrierMc: '0',
      lessorLegalName: 'Equipment Group LLC', lessorAddress: 'synthetic', lessorEmail: 'lessor@example.invalid', lessorIndependenceConfirmed: false,
      financingProviderType: 'equipment_group_in_house', relatedPartyRelationshipSummary: 'synthetic related-party matrix', nominalAnnualFinancingRatePercent: 0, paymentContinuationIndependentOfCarrier: true,
      tractorUnitId: 'tractor', tractorUnitNumber: 'TR-RR061', tractorVin: 'RR061VIN', tractorYearMakeModel: '2026 synthetic tractor', tractorOdometerMiles: 0,
      trailerUnitId: 'trailer', trailerUnitNumber: 'TL-RR061', trailerVin: 'RR061TRAILER', trailerYearMakeModel: '2026 synthetic trailer',
      purchaseOptionType: 'zero_purchase_option', paymentTermMonths: 18,
      compensationProgramCode: 'A_OWNER', contractorPercent: 77, carrierPercent: 23, weeklyTrailerRentCents: 0, trailerRentalElection: false,
      governingLaw: 'synthetic', jurisdiction: 'synthetic', equipmentPurchaseCharacterization: 'counsel_unresolved', noAdditionalFeesAttested: true,
      weeklyPaymentCents: 75000,
      paymentTermWeeks: 78,
      downPaymentCents: 0,
      residualAmountCents: 0,
      applicableFees: [],
      purchasePriceCents: 5850000,
      financingChargeCents: 0,
      startupDeferralWeeks: 0,
      ancillaryServiceElections: [],
      contractualDeadlines: [],
      businessConfigurationSnapshot: { configVersionId: 'rr061', configVersion: 'rr061', configHash: 'rr061', programCode: 'A_OWNER', programLabel: 'RR-061 canonical', contractorPercent: 77, grossPoolPercent: 0, weeklyTrailerRentCents: 0, ordinaryTrailerTiresIncluded: false, tractorTiresIncluded: false },
      insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false },
      escrowReserveElections: { maintenanceReserve: false, tireReserve: false, securityEscrow: false },
      operationalElections: { fuelCardTollAdvances: false }
    } as unknown as Parameters<typeof transactionControlSection>[0];
    const { buildAcceleratedOwnershipEconomics } = await import('@/lib/contracts/canonical-artifacts');
    canonicalPayload.startupDeferralWeeks = 2;
    canonicalPayload.purchaseOptionType = 'zero_full_amortization';
    canonicalPayload.acceleratedOwnershipEconomics = buildAcceleratedOwnershipEconomics({
      documentedVehiclePurchaseCostCents: 4_680_000,
      vehiclePurchaseEvidence: { evidenceType: 'purchase_invoice', evidenceDate: '2026-01-01', evidenceReference: 'RR061-PURCHASE', documentObjectId: 'rr061-evidence-1' },
      documentedReconditioningCostCents: 0,
      reconditioningEvidence: { evidenceType: 'reconditioning_invoice', evidenceDate: '2026-01-01', evidenceReference: 'RR061-RECON', documentObjectId: 'rr061-evidence-2' },
      valuationEvidence: { providerOrSource: 'RR061 valuation', valuationDate: '2026-01-01', valuationAmountCents: 5_850_000, documentObjectId: 'rr061-evidence-3' },
      downPaymentCents: 0,
      weeklyPaymentCents: 75000,
      paymentCount: 78
    });
    const documentArithmetic = transactionControlSection(canonicalPayload).body;
    expect(documentArithmetic).toContain('scheduled payment total $58,500.00');
    expect(documentArithmetic).toContain('down payment $0.00');
    expect(documentArithmetic).toContain('exactly equals cash price $58,500.00');

    const anyJournal = await systemDb(async (db) => db.query<{ id: string }>(`select id from journal_entries where organization_id=$1 order by created_at limit 1`, [fixture.organizationId]));
    await expect(systemDb(async (db) => db.query(
      `insert into purchase_credit_resolution_events(organization_id,contractor_id,equipment_unit_id,purchase_schedule_id,resolution_event_type,amount_cents,journal_entry_id,source_reference)
       values($1,$2,$3,$4,'forfeiture',1,$5,$6)`,
      [fixture.organizationId, fixture.contractorId, fixture.equipmentUnitId, fixture.purchaseScheduleId, anyJournal.rows[0]!.id, `rr061-invalid-${tag}`]
    ))).rejects.toThrow(/exact open accrued balance|zero or over-accrued/);

    activateSessionHarnessToken(actors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: fixture.periodStart,
      periodEnd: fixture.periodEnd,
      maintenanceReserveContributionCents: '5000',
      maintenanceReserveBasis: 'Synthetic maintenance reserve contribution authorization',
      finalSettlement: 'on'
    }))).rejects.toThrow(/redirect:\/settlements\?draft=[0-9a-f-]{36}/);
    activateSessionHarnessToken(null);
    const settlement = await systemDb(async (db) => db.query<{ id: string; net: string }>(`select id,net_settlement_cents::text net from settlement_statements where organization_id=$1 and contract_instance_id=$2 order by created_at desc limit 1`, [fixture.organizationId, fixture.contractInstanceId]));
    const settlementId = settlement.rows[0]!.id;
    const draftLines = await systemDb(async (db) => db.query<{ line_type: string; amount_cents: string }>(`select line_type,amount_cents::text from settlement_lines where organization_id=$1 and settlement_statement_id=$2 order by line_type`, [fixture.organizationId, settlementId]));
    expect(draftLines.rows).toContainEqual({ line_type: 'purchase_credit_forfeiture', amount_cents: '-900000' });
    expect(draftLines.rows).toContainEqual({ line_type: 'maintenance_reserve_contribution', amount_cents: '-5000' });

    activateSessionHarnessToken(actors.approver.token);
    await expect(approveSettlementAction(form({ settlementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    activateSessionHarnessToken(actors.poster.token);
    await expect(postSettlementAction(form({ settlementId }))).rejects.toThrow(/redirect:\/settlements\?posted=[0-9a-f-]{36}/);
    activateSessionHarnessToken(null);

    const resolution = await systemDb(async (db) => db.query<{ id: string; amount: string; journal_entry_id: string; count: string }>(
      `select id,amount_cents::text amount,journal_entry_id::text,count(*) over()::text count
         from purchase_credit_resolution_events
        where organization_id=$1 and purchase_schedule_id=$2 and resolution_event_type='forfeiture'`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(resolution.rows).toHaveLength(1);
    expect(resolution.rows[0]).toMatchObject({ amount: '900000', count: '1' });
    const accounts = await journalAccountTotals(fixture.organizationId, resolution.rows[0]!.journal_entry_id);
    expect(accounts.get('2320')).toEqual({ debit: 900000, credit: 0 });
    expect(accounts.get('4320')).toEqual({ debit: 0, credit: 900000 });
    expect(accounts.has('2100')).toBe(false);
    expect(accounts.has('2120')).toBe(false);
    expect(accounts.has('2130')).toBe(false);

    activateSessionHarnessToken(actors.paymentRecorder.token);
    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.paymentRecorder.userId }, async (db) => recordPurchasePayment(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.paymentRecorder.userId,
      sessionTokenHash: hashToken(actors.paymentRecorder.token),
      purchaseScheduleId: fixture.purchaseScheduleId,
      paymentDate: fixture.periodEnd,
      amountCents: 75000,
      principalCents: 75000,
      interestCents: 0,
      feeCents: 0,
      sourceReference: `rr061-post-forfeiture-${tag}`,
      idempotencyKey: `rr061-post-forfeiture-${tag}`
    }))).rejects.toThrow(/termination forfeiture/);

    const postedLines = await systemDb(async (db) => db.query<{ line_type: string; amount_cents: string }>(`select line_type,amount_cents::text from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type in ('purchase_credit_forfeiture','maintenance_reserve_contribution') order by line_type`, [fixture.organizationId, settlementId]));
    expect(postedLines.rows).toEqual([
      { line_type: 'maintenance_reserve_contribution', amount_cents: '-5000' },
      { line_type: 'purchase_credit_forfeiture', amount_cents: '-900000' }
    ]);
    const postedStatement = await systemDb(async (db) => db.query<{ journal_entry_id: string }>(
      `select journal_entry_id::text from settlement_statements where organization_id=$1 and id=$2`,
      [fixture.organizationId, settlementId]
    ));
    const carrierAccounts = await journalAccountTotals(fixture.organizationId, postedStatement.rows[0]!.journal_entry_id);
    expect(carrierAccounts.get('2120')).toEqual({ debit: 0, credit: 5000 });
    expect(carrierAccounts.has('2320')).toBe(false);
    expect(carrierAccounts.has('4320')).toBe(false);

    const projection = await systemDb(async (db) => db.query<{
      payments_made_toward_equipment_cents: string;
      purchase_credit_accrued_cents: string;
      purchase_credit_forfeited_cents: string;
      purchase_credit_applied_cents: string;
      open_purchase_credit_cents: string;
    }>(
      `select payments_made_toward_equipment_cents::text,purchase_credit_accrued_cents::text,purchase_credit_forfeited_cents::text,purchase_credit_applied_cents::text,open_purchase_credit_cents::text
         from purchase_credit_final_settlement_projection
        where organization_id=$1 and purchase_schedule_id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(projection.rows[0]).toEqual({
      payments_made_toward_equipment_cents: '900000',
      purchase_credit_accrued_cents: '900000',
      purchase_credit_forfeited_cents: '900000',
      purchase_credit_applied_cents: '0',
      open_purchase_credit_cents: '0'
    });
    const cashTotals = await systemDb(async (db) => db.query<{ deductions_match: boolean; net_match: boolean }>(
      `select (ss.total_deductions_cents=totals.cash_deductions) deductions_match,
              (ss.net_settlement_cents=ss.contractor_compensation_cents-totals.cash_deductions+totals.cash_credits) net_match
         from settlement_statements ss
         join lateral (
           select coalesce(sum(case when sl.amount_cents<0 and sl.line_type<>'purchase_credit_forfeiture' then -sl.amount_cents else 0 end),0) cash_deductions,
                  coalesce(sum(case when sl.line_type='adjustment_credit' then sl.amount_cents else 0 end),0) cash_credits
             from settlement_lines sl
            where sl.organization_id=ss.organization_id and sl.settlement_statement_id=ss.id
         ) totals on true
        where ss.organization_id=$1 and ss.id=$2`,
      [fixture.organizationId, settlementId]
    ));
    expect(cashTotals.rows[0]).toEqual({ deductions_match: true, net_match: true });

    const resolutionJournalCountBefore = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from purchase_credit_resolution_events where organization_id=$1 and purchase_schedule_id=$2`, [fixture.organizationId, fixture.purchaseScheduleId]));
    activateSessionHarnessToken(actors.poster.token);
    const duplicate = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.poster.userId }, async (db) => postPurchaseCreditResolution(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.poster.userId,
      sessionTokenHash: hashToken(actors.poster.token),
      purchaseScheduleId: fixture.purchaseScheduleId,
      resolutionType: 'forfeiture',
      entryDate: fixture.periodEnd,
      settlementLineId: null,
      sourceReference: `purchase-credit-forfeiture-${(await systemDb(async (db2) => db2.query<{ id: string }>(`select id from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='purchase_credit_forfeiture'`, [fixture.organizationId, settlementId]))).rows[0]!.id}`
    }));
    expect(duplicate.status).toBe('duplicate');
    const resolutionJournalCountAfter = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from purchase_credit_resolution_events where organization_id=$1 and purchase_schedule_id=$2`, [fixture.organizationId, fixture.purchaseScheduleId]));
    expect(resolutionJournalCountAfter.rows[0]!.count).toBe(resolutionJournalCountBefore.rows[0]!.count);

    activateSessionHarnessToken(actors.corrector.token);
    await expect(reverseSettlementAction(form({ settlementId, reversalReason: 'RR-061 final settlement correction validation' }))).rejects.toThrow(/redirect:\/settlements\?reversed=[0-9a-f-]{36}/);
    activateSessionHarnessToken(null);
    const correction = await systemDb(async (db) => db.query<{ reversal_count: string; open: string; resolution_count: string }>(
      `select count(*) filter (where events.resolution_event_type='resolution_reversal')::text reversal_count,
              count(*)::text resolution_count,
              (select open_accrual_cents::text from purchase_credit_open_balances balance where balance.organization_id=events.organization_id and balance.purchase_schedule_id=events.purchase_schedule_id)::text open
         from purchase_credit_resolution_events events
        where events.organization_id=$1 and events.purchase_schedule_id=$2
        group by events.organization_id,events.purchase_schedule_id`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(correction.rows[0]).toMatchObject({ reversal_count: '1', resolution_count: '2', open: '900000' });
  });

  it('carries purchase credit without forfeiture when a valid direct-payment continuation election exists', async () => {
    const tag = suffix();
    const fixture = await createZeroChargeFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await recordTwelveCanonicalPayments(fixture, actors.paymentRecorder);
    await createDirectPaymentElection(fixture);

    activateSessionHarnessToken(actors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: fixture.periodStart,
      periodEnd: fixture.periodEnd,
      finalSettlement: 'on'
    }))).rejects.toThrow(/redirect:\/settlements\?draft=[0-9a-f-]{36}/);
    activateSessionHarnessToken(null);
    const result = await systemDb(async (db) => db.query<{ forfeiture_count: string; open: string; resolution_count: string }>(
      `select count(*) filter (where sl.line_type='purchase_credit_forfeiture')::text forfeiture_count,
              (select open_accrual_cents::text from purchase_credit_open_balances where organization_id=$1 and purchase_schedule_id=$2) open,
              (select count(*)::text from purchase_credit_resolution_events where organization_id=$1 and purchase_schedule_id=$2) resolution_count
         from settlement_lines sl
         join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id
        where sl.organization_id=$1 and ss.contract_instance_id=$3`,
      [fixture.organizationId, fixture.purchaseScheduleId, fixture.contractInstanceId]
    ));
    expect(result.rows[0]).toEqual({ forfeiture_count: '0', open: '900000', resolution_count: '0' });
  });

  it('does not treat a superseded direct-payment election as a valid continuation election', async () => {
    const tag = suffix();
    const fixture = await createZeroChargeFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await recordTwelveCanonicalPayments(fixture, actors.paymentRecorder);
    await createDirectPaymentElection(fixture);
    await createDirectPaymentElection(fixture, { eventType: 'settlement_pass_through_elected', effectiveDate: fixture.periodEnd, keyPrefix: 'rr061-settlement-pass' });

    activateSessionHarnessToken(actors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: fixture.periodStart,
      periodEnd: fixture.periodEnd,
      finalSettlement: 'on'
    }))).rejects.toThrow(/redirect:\/settlements\?draft=[0-9a-f-]{36}/);
    activateSessionHarnessToken(null);
    const result = await systemDb(async (db) => db.query<{ amount: string; count: string }>(
      `select sl.amount_cents::text amount,count(*) over()::text count
         from settlement_lines sl
         join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id
        where sl.organization_id=$1 and ss.contract_instance_id=$2 and sl.line_type='purchase_credit_forfeiture'`,
      [fixture.organizationId, fixture.contractInstanceId]
    ));
    expect(result.rows[0]).toEqual({ amount: '-900000', count: '1' });
  });

  it('enforces contractor-scoped visibility on derived purchase-credit projections', async () => {
    const tag = suffix();
    const fixture = await createZeroChargeFixture(tag);
    const otherFixture = await createZeroChargeFixture(`${tag}other`);
    const actors = await createActors(fixture.organizationId, tag);
    await recordTwelveCanonicalPayments(fixture, actors.paymentRecorder);
    activateSessionHarnessToken(actors.paymentRecorder.token);
    await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.paymentRecorder.userId }, async (db) => {
      const payment = await recordPurchasePayment(db, {
        organizationId: fixture.organizationId,
        actorUserId: actors.paymentRecorder.userId,
        sessionTokenHash: hashToken(actors.paymentRecorder.token),
        purchaseScheduleId: otherFixture.purchaseScheduleId,
        paymentDate: otherFixture.periodStart,
        amountCents: 75000,
        principalCents: 75000,
        interestCents: 0,
        feeCents: 0,
        sourceReference: `rr061-other-contractor-${tag}`,
        idempotencyKey: `rr061-other-contractor-${tag}`
      });
      if (payment.status !== 'created') throw new Error('other-contractor payment did not post exactly once');
    });
    activateSessionHarnessToken(fixture.contractorToken);
    const visible = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, userId: fixture.contractorUserId, contractorId: fixture.contractorId }, async (db) => db.query<{ purchase_schedule_id: string; contractor_id: string }>(
      `select purchase_schedule_id::text,contractor_id::text from purchase_credit_final_settlement_projection where organization_id=$1`,
      [fixture.organizationId]
    ));
    expect(visible.rows.length).toBeGreaterThan(0);
    expect(visible.rows.every((row) => row.contractor_id === fixture.contractorId && row.purchase_schedule_id === fixture.purchaseScheduleId)).toBe(true);
    expect(visible.rows.some((row) => row.purchase_schedule_id === otherFixture.purchaseScheduleId)).toBe(false);
  });

  it('completion application posts zero forfeiture, applies the fully paid purchase credit exactly, and corrections reverse/repost through lineage', async () => {
    const tag = suffix();
    const fixture = await createZeroChargeFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await recordTwelveCanonicalPayments(fixture, actors.paymentRecorder);

    activateSessionHarnessToken(actors.poster.token);
    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.poster.userId }, async (db) => postPurchaseCreditResolution(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.poster.userId,
      sessionTokenHash: hashToken(actors.poster.token),
      purchaseScheduleId: fixture.purchaseScheduleId,
      resolutionType: 'completion_application',
      entryDate: fixture.periodEnd,
      sourceReference: `rr061-premature-completion-${tag}`
    }))).rejects.toThrow('fully paid');
    activateSessionHarnessToken(actors.paymentRecorder.token);
    await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.paymentRecorder.userId }, async (db) => {
      const payoff = await recordPurchasePayment(db, {
        organizationId: fixture.organizationId,
        actorUserId: actors.paymentRecorder.userId,
        sessionTokenHash: hashToken(actors.paymentRecorder.token),
        purchaseScheduleId: fixture.purchaseScheduleId,
        paymentDate: fixture.periodEnd,
        amountCents: 4950000,
        principalCents: 4950000,
        interestCents: 0,
        feeCents: 0,
        sourceReference: `rr061-early-payoff-${tag}`,
        idempotencyKey: `rr061-early-payoff-${tag}`
      });
      if (payoff.status !== 'created') throw new Error('canonical early payoff did not post exactly once');
    });

    activateSessionHarnessToken(actors.poster.token);
    const completion = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.poster.userId }, async (db) => postPurchaseCreditResolution(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.poster.userId,
      sessionTokenHash: hashToken(actors.poster.token),
      purchaseScheduleId: fixture.purchaseScheduleId,
      resolutionType: 'completion_application',
      entryDate: fixture.periodEnd,
      sourceReference: `rr061-completion-${tag}`
    }));
    expect(completion).toMatchObject({ status: 'created', amountCents: 5850000 });
    const completionAccounts = await journalAccountTotals(fixture.organizationId, completion.journalEntryId);
    expect(completionAccounts.get('2320')).toEqual({ debit: 5850000, credit: 0 });
    expect(completionAccounts.get('1310')).toEqual({ debit: 0, credit: 5850000 });
    expect(completionAccounts.has('4320')).toBe(false);

    activateSessionHarnessToken(actors.poster.token);
    const duplicate = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.poster.userId }, async (db) => postPurchaseCreditResolution(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.poster.userId,
      sessionTokenHash: hashToken(actors.poster.token),
      purchaseScheduleId: fixture.purchaseScheduleId,
      resolutionType: 'completion_application',
      entryDate: fixture.periodEnd,
      sourceReference: `rr061-completion-${tag}`
    }));
    expect(duplicate).toMatchObject({ status: 'duplicate', amountCents: 5850000 });

    activateSessionHarnessToken(actors.poster.token);
    const reversal = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.poster.userId }, async (db) => reversePurchaseCreditResolution(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.poster.userId,
      sessionTokenHash: hashToken(actors.poster.token),
      originalResolutionId: completion.resolutionId,
      entryDate: fixture.periodEnd,
      sourceReference: `rr061-completion-reversal-${tag}`
    }));
    expect(reversal).toMatchObject({ status: 'created', amountCents: 5850000 });
    const restored = await systemDb(async (db) => db.query<{ open: string }>(`select open_accrual_cents::text open from purchase_credit_open_balances where organization_id=$1 and purchase_schedule_id=$2`, [fixture.organizationId, fixture.purchaseScheduleId]));
    expect(restored.rows[0]!.open).toBe('5850000');

    activateSessionHarnessToken(actors.poster.token);
    const repost = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.poster.userId }, async (db) => postPurchaseCreditResolution(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.poster.userId,
      sessionTokenHash: hashToken(actors.poster.token),
      purchaseScheduleId: fixture.purchaseScheduleId,
      resolutionType: 'completion_application',
      entryDate: fixture.periodEnd,
      sourceReference: `rr061-completion-repost-${tag}`
    }));
    expect(repost).toMatchObject({ status: 'created', amountCents: 5850000 });
    const lineage = await systemDb(async (db) => db.query<{ count: string; reversal_count: string; forfeiture_count: string; final_open: string }>(
      `select count(*)::text count,
              count(*) filter (where resolution_event_type='resolution_reversal')::text reversal_count,
              count(*) filter (where resolution_event_type='forfeiture')::text forfeiture_count,
              (select open_accrual_cents::text from purchase_credit_open_balances balance where balance.organization_id=events.organization_id and balance.purchase_schedule_id=events.purchase_schedule_id)::text final_open
         from purchase_credit_resolution_events events
        where organization_id=$1 and purchase_schedule_id=$2
        group by organization_id,purchase_schedule_id`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(lineage.rows[0]).toMatchObject({ count: '3', reversal_count: '1', forfeiture_count: '0', final_open: '0' });
    const completionProjection = await systemDb(async (db) => db.query<{ applied: string; forfeited: string }>(
      `select purchase_credit_applied_cents::text applied,purchase_credit_forfeited_cents::text forfeited
         from purchase_credit_final_settlement_projection where organization_id=$1 and purchase_schedule_id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(completionProjection.rows[0]).toEqual({ applied: '5850000', forfeited: '0' });
  });
});
