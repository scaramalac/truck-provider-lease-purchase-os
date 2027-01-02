import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { recordStepUpFixture, firstOrganization, suffix, mirrorContractTransactionInputs, activateSessionHarnessToken  } from './helpers';
import { approveSettlementAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction } from '@/lib/actions/settlements';
import { allocateLevelPayment } from '@/lib/lifecycle';
import { recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';
import { canonicalJson, sha256Canonical } from '@/lib/canonical-json';
import { recordEvidenceReference } from '@/lib/evidence/approval-primitives';

// 0307-genus harness completion: the actions under test write audit_events through
// production-correct paths whose post-0307 insert policy derives actor identity from the
// server-side session binding. The central harness primitive serves the raw lpos_session
// cookie so the REAL getSessionTokenHash derivation resolves the arranged auth_sessions
// rows — exactly what production login provides.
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
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.tractor.linkage.${input.label}.${input.tag}@example.invalid`, `Synthetic tractor linkage ${input.label} ${input.tag}`]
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

function setSession(token: string | null) {
  activateSessionHarnessToken(token);
}

type TractorFixture = Awaited<ReturnType<typeof createTractorFixture>>;

async function createTractorFixture(tag: string, options: { inHouseFinancing?: boolean; periodDays?: number; linehaulCents?: number } = {}) {
  const organizationId = await firstOrganization();
  const dayOffset = parseInt(tag, 16) % 330;
  const periodStart = addDays('2026-01-01', dayOffset);
  const periodEnd = addDays(periodStart, (options.periodDays ?? 7) - 1);
  return migrationFixtureDb(async (db) => {
    const source = await db.query<{ id: string; schedule_id: string }>(
      `select ci.id,ps.id schedule_id
         from contract_instances ci
         join purchase_schedules ps on ps.organization_id=ci.organization_id and ps.contract_instance_id=ci.id
        where ci.organization_id=$1 and ps.deferred_payment_weeks=0
          and exists(select 1 from purchase_schedule_installments psi where psi.organization_id=ps.organization_id and psi.purchase_schedule_id=ps.id)
        order by ci.created_at limit 1`,
      [organizationId]
    );
    if (!source.rows[0]) throw new Error('seed purchase schedule contract required');
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Tractor Linkage Contractor ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const contractorUser = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`synthetic.tractor.contractor.${tag}@example.invalid`, `Synthetic Tractor Contractor ${tag}`]
    );
    const contractorUserId = contractorUser.rows[0]!.id;
    await db.query(
      `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
      [organizationId, contractorId, contractorUserId]
    );
    // 0307-genus harness completion: the contractor-lane election arrangement writes
    // audit_events through production-correct evidence primitives, so the contractor user
    // must carry the real server-side session binding production login always provides.
    const contractorToken = randomToken(32);
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
       values($1,$2,true,now()+interval '2 hours',$3)`,
      [contractorUserId, hashToken(contractorToken), organizationId]
    );
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id)
       select organization_id,$3,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id
         from contract_instances
        where organization_id=$1 and id=$2
       returning id`,
      [organizationId, source.rows[0]!.id, contractorId]
    );
    const contractInstanceId = contract.rows[0]!.id;
    await mirrorContractTransactionInputs(db, organizationId, source.rows[0]!.id, contractInstanceId, contractorId);
    const inHouseFinancing = options.inHouseFinancing ?? true;
    let financingProviderEntityId: string;
    if (inHouseFinancing) {
      const provider = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC' limit 1`, [organizationId]);
      if (!provider.rows[0]) throw new Error('Equipment Group LLC seed entity required');
      financingProviderEntityId = provider.rows[0]!.id;
    } else {
      const provider = await db.query<{ id: string }>(
        `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status)
         values($1,$2,'independent_equipment_financing_provider_unverified','unverified') returning id`,
        [organizationId, `Synthetic Independent Equipment Finance ${tag} LLC`]
      );
      financingProviderEntityId = provider.rows[0]!.id;
    }
    const schedule = await db.query<{ id: string; weekly_payment_cents: string }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,actual_payoff_at,lien_released_at,title_transfer_status,synthetic,original_purchase_schedule_id,contract_outcome_type,outcome_recorded_at,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing)
       select organization_id,$2,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,'active',initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,'purchase_option_lease_approved',contractual_maturity_date,projected_ownership_date,actual_payoff_at,lien_released_at,title_transfer_status,synthetic,original_purchase_schedule_id,contract_outcome_type,outcome_recorded_at,null,$4,effective_annual_rate_equivalent_bps,'management_counsel_approved',true,true,$5
         from purchase_schedules
        where organization_id=$1 and id=$3
       returning id,weekly_payment_cents::text`,
      [organizationId, contractInstanceId, source.rows[0]!.schedule_id, financingProviderEntityId, inHouseFinancing]
    );
    const purchaseScheduleId = schedule.rows[0]!.id;
    await db.query(
      `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
       select organization_id,$2,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,'scheduled'
         from purchase_schedule_installments
        where organization_id=$1 and purchase_schedule_id=$3`,
      [organizationId, purchaseScheduleId, source.rows[0]!.schedule_id]
    );
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, contractorId, contractInstanceId, `TRACTOR-LINKAGE-FREIGHT-${tag}`, periodStart, options.linehaulCents ?? 650000]
    );
    return {
      organizationId,
      contractorId,
      contractorUserId,
      contractInstanceId,
      purchaseScheduleId,
      financingProviderEntityId,
      inHouseFinancing,
      contractorToken,
      weeklyPaymentCents: Number(schedule.rows[0]!.weekly_payment_cents),
      periodStart,
      periodEnd
    };
  });
}

type ScheduleTermsRow = {
  id: string;
  contract_instance_id: string;
  contractor_id: string;
  agreed_equipment_value_cents: string;
  initial_payment_cents: string;
  weekly_payment_cents: string;
  term_weeks: string;
  deferred_payment_weeks: string;
  financing_charge_cents: string;
  purchase_option_cents: string;
  residual_obligation_cents: string;
  prepayment_penalty_cents: string;
  effective_annual_rate_equivalent_bps: string | null;
  financing_provider_entity_id: string | null;
  in_house_financing: boolean;
};

function testElectionPayload(schedule: ScheduleTermsRow, eventType: string, effectiveDate: string) {
  const weeklyPaymentCents = Number(schedule.weekly_payment_cents);
  const termWeeks = Number(schedule.term_weeks);
  return {
    election: {
      contractorDirectPaymentResponsibilityUnchanged: true,
      defaultAndTerminationTreatment: 'No default, termination, deferral, or catch-up collection is authorized by this election beyond exact whole-week scheduled installments.',
      directPaymentDefault: true,
      effectiveDate,
      eventType,
      insufficientSettlementHandling: 'fail_closed',
      passThroughNotCarrierRevenue: true,
      paymentMethod: 'settlement_pass_through',
      priority: 'No deduction priority is inferred; insufficient settlement fails closed.',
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
}

async function createPassThroughElection(fixture: TractorFixture, input: { eventType?: string; effectiveDate?: string; keySuffix?: string } = {}) {
  const eventType = input.eventType ?? 'settlement_pass_through_elected';
  const effectiveDate = input.effectiveDate ?? fixture.periodStart;
  const keySuffix = input.keySuffix ?? eventType;
  return withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, userId: fixture.contractorUserId, contractorId: fixture.contractorId, sessionTokenHash: hashToken(fixture.contractorToken) }, async (db) => {
    const scheduleResult = await db.query<ScheduleTermsRow>(
      `select ps.id::text,ps.contract_instance_id::text,ci.contractor_id::text,ps.agreed_equipment_value_cents::text,ps.initial_payment_cents::text,ps.weekly_payment_cents::text,ps.term_weeks::text,ps.deferred_payment_weeks::text,ps.financing_charge_cents::text,ps.purchase_option_cents::text,ps.residual_obligation_cents::text,ps.prepayment_penalty_cents::text,ps.effective_annual_rate_equivalent_bps::text,ps.financing_provider_entity_id::text,ps.in_house_financing
         from purchase_schedules ps
         join contract_instances ci on ci.organization_id=ps.organization_id and ci.id=ps.contract_instance_id
        where ps.organization_id=$1 and ps.id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    );
    const schedule = scheduleResult.rows[0];
    if (!schedule) throw new Error('fixture purchase schedule missing');
    const payload = testElectionPayload(schedule, eventType, effectiveDate);
    const canonical = canonicalJson(payload);
    const termsHash = sha256Canonical(payload);
    const electionRequestKey = `purchase-election-${keySuffix}-${fixture.purchaseScheduleId.slice(0, 8)}`;
    const evidence = await recordEvidenceReference(db, {
      organizationId: fixture.organizationId,
      evidenceType: 'contractor_consent',
      evidenceHash: termsHash,
      subjectContentHash: termsHash,
      purpose: 'Synthetic contractor consent to exact equipment-payment settlement pass-through terms',
      effectiveStart: effectiveDate,
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      sourceSystem: 'synthetic_direct_capture',
      idempotencyKey: electionRequestKey,
      submittedBy: fixture.contractorUserId,
      actorType: 'contractor'
    });
    if (evidence.status === 'conflict') throw new Error('fixture consent evidence conflict');
    const inserted = await db.query<{ id: string }>(
      `insert into purchase_payment_method_elections(organization_id,purchase_schedule_id,contractor_id,election_event_type,effective_date,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,affirmative_election,created_by,synthetic)
       values($1,$2,$3,$4,$5::date,$6,$7,$8::jsonb,$9,$10,true,$11,true) returning id`,
      [fixture.organizationId, fixture.purchaseScheduleId, fixture.contractorId, eventType, effectiveDate, evidence.id, termsHash, JSON.stringify(payload), canonical, electionRequestKey, fixture.contractorUserId]
    );
    return { electionId: inserted.rows[0]!.id, termsHash, canonical };
  });
}

async function createDraft(fixture: TractorFixture, preparerToken: string, overrides: { periodStart?: string; periodEnd?: string } = {}) {
  const periodStart = overrides.periodStart ?? fixture.periodStart;
  const periodEnd = overrides.periodEnd ?? fixture.periodEnd;
  setSession(preparerToken);
  await expect(createSettlementDraftAction(form({
    contractorId: fixture.contractorId,
    contractInstanceId: fixture.contractInstanceId,
    periodStart,
    periodEnd
  }))).rejects.toThrow(/redirect:\/settlements\?draft=[0-9a-f-]{36}/);
  setSession(null);
  const statement = await systemDb(async (db) => db.query<{ id: string }>(
    `select id from settlement_statements where organization_id=$1 and contract_instance_id=$2 and period_start=$3::date and period_end=$4::date order by created_at desc limit 1`,
    [fixture.organizationId, fixture.contractInstanceId, periodStart, periodEnd]
  ));
  if (!statement.rows[0]) throw new Error('settlement draft was not created');
  return statement.rows[0]!.id;
}

async function approveAndPost(fixture: TractorFixture, settlementId: string, actors: Awaited<ReturnType<typeof createActors>>) {
  setSession(actors.approver.token);
  await expect(approveSettlementAction(form({ settlementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
  setSession(actors.poster.token);
  await expect(postSettlementAction(form({ settlementId }))).rejects.toThrow(/redirect:\/settlements\?posted=[0-9a-f-]{36}/);
  setSession(null);
}

async function tractorLine(fixture: TractorFixture, settlementId: string) {
  const result = await systemDb(async (db) => db.query<{ id: string; amount_cents: string; purchase_schedule_id: string | null }>(
    `select id,amount_cents::text,purchase_schedule_id::text from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='tractor_payment'`,
    [fixture.organizationId, settlementId]
  ));
  return result.rows;
}

async function settlementPaymentFacts(fixture: TractorFixture, settlementId: string) {
  const result = await systemDb(async (db) => db.query<{
    payment_count: string;
    application_count: string;
    payment_amount: string;
    payment_principal: string;
    payment_interest: string;
    payment_fee: string;
    payment_id: string | null;
    installment_status: string | null;
  }>(
    `select count(distinct pe.id)::text payment_count,
            count(application.id)::text application_count,
            coalesce(max(pe.amount_cents),0)::text payment_amount,
            coalesce(max(pe.principal_cents),0)::text payment_principal,
            coalesce(max(pe.interest_cents),0)::text payment_interest,
            coalesce(max(pe.fee_cents),0)::text payment_fee,
            max(pe.id::text) payment_id,
            max(installment.status) installment_status
       from settlement_lines sl
       left join purchase_payment_events pe on pe.organization_id=sl.organization_id and pe.settlement_line_id=sl.id
       left join purchase_payment_applications application on application.organization_id=pe.organization_id and application.payment_event_id=pe.id
       left join purchase_schedule_installments installment on installment.organization_id=application.organization_id and installment.id=application.purchase_schedule_installment_id
      where sl.organization_id=$1 and sl.settlement_statement_id=$2 and sl.line_type='tractor_payment'`,
    [fixture.organizationId, settlementId]
  ));
  return result.rows[0]!;
}

async function journalAmounts(fixture: TractorFixture, journalEntryId: string) {
  const result = await systemDb(async (db) => db.query<{ code: string; debit: string; credit: string }>(
    `select ca.code,sum(jl.debit_cents)::text debit,sum(jl.credit_cents)::text credit
       from journal_lines jl
       join ledger_accounts la on la.organization_id=jl.organization_id and la.id=jl.ledger_account_id
       join chart_of_accounts ca on ca.organization_id=la.organization_id and ca.id=la.chart_account_id
      where jl.organization_id=$1 and jl.journal_entry_id=$2
      group by ca.code`,
    [fixture.organizationId, journalEntryId]
  ));
  return new Map(result.rows.map((row) => [row.code, { debit: Number(row.debit), credit: Number(row.credit) }]));
}

describe('purchase payment exact allocation', () => {
  it('decomposes level payments into exact installment principal and financing components', () => {
    const allocation = allocateLevelPayment({
      agreedEquipmentValueCents: 5_000_000,
      initialPaymentCents: 0,
      weeklyPaymentCents: 65_000,
      termWeeks: 78,
      deferredPaymentWeeks: 0,
      financingChargeCents: 70_000,
      purchaseOptionCents: 0,
      residualObligationCents: 0
    });
    expect(allocation).toHaveLength(78);
    expect(allocation.reduce((sum, row) => sum + row.scheduledAmountCents, 0)).toBe(5_070_000);
    expect(allocation.reduce((sum, row) => sum + row.principalCents, 0)).toBe(5_000_000);
    expect(allocation.reduce((sum, row) => sum + row.financingChargeCents, 0)).toBe(70_000);
    for (const row of allocation) expect(row.principalCents + row.financingChargeCents).toBe(row.scheduledAmountCents);
  });
});

describe('settlement tractor payment linkage', () => {
  it('links an exact whole-week deduction to payment evidence, installment application, pass-through accounting, and reconciliation', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    const settlementId = await createDraft(fixture, actors.preparer.token);

    const lines = await tractorLine(fixture, settlementId);
    expect(lines).toHaveLength(1);
    expect(Number(lines[0]!.amount_cents)).toBe(-fixture.weeklyPaymentCents);
    expect(lines[0]!.purchase_schedule_id).toBe(fixture.purchaseScheduleId);

    const draftIntent = await systemDb(async (db) => db.query<{ count: string; amount: string; principal: string; financing: string; fee: string; installment_number: string }>(
      `select count(*)::text count,coalesce(sum(intent.amount_cents),0)::text amount,coalesce(sum(intent.principal_cents),0)::text principal,coalesce(sum(intent.financing_charge_cents),0)::text financing,coalesce(sum(intent.fee_cents),0)::text fee,max(installment.installment_number)::text installment_number
         from settlement_tractor_payment_allocation_intents intent
         join purchase_schedule_installments installment on installment.organization_id=intent.organization_id and installment.id=intent.purchase_schedule_installment_id
        where intent.organization_id=$1 and intent.settlement_line_id=$2`,
      [fixture.organizationId, lines[0]!.id]
    ));
    expect(Number(draftIntent.rows[0]!.count)).toBe(1);
    expect(Number(draftIntent.rows[0]!.amount)).toBe(fixture.weeklyPaymentCents);
    expect(Number(draftIntent.rows[0]!.principal) + Number(draftIntent.rows[0]!.financing) + Number(draftIntent.rows[0]!.fee)).toBe(fixture.weeklyPaymentCents);
    expect(Number(draftIntent.rows[0]!.installment_number)).toBe(1);

    await approveAndPost(fixture, settlementId, actors);
    const facts = await settlementPaymentFacts(fixture, settlementId);
    expect(facts).toMatchObject({ payment_count: '1', application_count: '1', payment_amount: String(fixture.weeklyPaymentCents), installment_status: 'paid' });
    expect(Number(facts.payment_principal) + Number(facts.payment_interest) + Number(facts.payment_fee)).toBe(fixture.weeklyPaymentCents);

    const statement = await systemDb(async (db) => db.query<{ journal_entry_id: string }>(`select journal_entry_id::text from settlement_statements where organization_id=$1 and id=$2`, [fixture.organizationId, settlementId]));
    const carrierAccounts = await journalAmounts(fixture, statement.rows[0]!.journal_entry_id);
    expect(carrierAccounts.get('2310')?.credit).toBe(fixture.weeklyPaymentCents);

    const equipmentBatch = await systemDb(async (db) => db.query<{ journal_entry_id: string }>(
      `select je.id::text journal_entry_id
         from posting_batches pb
         join journal_entries je on je.organization_id=pb.organization_id and je.posting_batch_id=pb.id
        where pb.organization_id=$1 and pb.source_type='equipment_group_in_house_financing' and pb.source_reference=$2`,
      [fixture.organizationId, `payment-${facts.payment_id}`]
    ));
    expect(equipmentBatch.rows).toHaveLength(1);
    const equipmentAccounts = await journalAmounts(fixture, equipmentBatch.rows[0]!.journal_entry_id);
    expect(equipmentAccounts.get('1200')?.debit).toBe(fixture.weeklyPaymentCents);
    expect(equipmentAccounts.get('1000')?.debit ?? 0).toBe(0);
    expect(equipmentAccounts.get('2320')?.credit).toBe(Number(facts.payment_principal));
    expect(equipmentAccounts.get('4310')?.credit).toBe(Number(facts.payment_interest) + Number(facts.payment_fee));

    const reconciliation = await systemDb(async (db) => db.query<{ count: string; status: string }>(
      `select count(*)::text count,max(status) status from reconciliation_records where organization_id=$1 and settlement_statement_id=$2 and reconciliation_type='purchase_settlement_payment_linkage'`,
      [fixture.organizationId, settlementId]
    ));
    expect(reconciliation.rows[0]).toMatchObject({ count: '1', status: 'matched' });
  });

  it('consumes exact multiweek deductions in installment due order', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag, { periodDays: 14 });
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    const settlementId = await createDraft(fixture, actors.preparer.token);

    const lines = await tractorLine(fixture, settlementId);
    expect(lines).toHaveLength(1);
    expect(Number(lines[0]!.amount_cents)).toBe(-fixture.weeklyPaymentCents * 2);
    const intents = await systemDb(async (db) => db.query<{ installment_number: string; amount_cents: string }>(
      `select installment.installment_number::text,intent.amount_cents::text
         from settlement_tractor_payment_allocation_intents intent
         join purchase_schedule_installments installment on installment.organization_id=intent.organization_id and installment.id=intent.purchase_schedule_installment_id
        where intent.organization_id=$1 and intent.settlement_line_id=$2
        order by installment.installment_number`,
      [fixture.organizationId, lines[0]!.id]
    ));
    expect(intents.rows).toHaveLength(2);
    expect(intents.rows.map((row) => row.installment_number)).toEqual(['1', '2']);
    for (const row of intents.rows) expect(Number(row.amount_cents)).toBe(fixture.weeklyPaymentCents);

    await approveAndPost(fixture, settlementId, actors);
    const facts = await settlementPaymentFacts(fixture, settlementId);
    expect(facts).toMatchObject({ payment_count: '1', application_count: '2', payment_amount: String(fixture.weeklyPaymentCents * 2), installment_status: 'paid' });
    const applications = await systemDb(async (db) => db.query<{ installment_number: string; amount_cents: string; status: string }>(
      `select installment.installment_number::text,application.amount_cents::text,installment.status
         from purchase_payment_applications application
         join purchase_schedule_installments installment on installment.organization_id=application.organization_id and installment.id=application.purchase_schedule_installment_id
        where application.organization_id=$1 and application.payment_event_id=$2
        order by installment.installment_number`,
      [fixture.organizationId, facts.payment_id]
    ));
    expect(applications.rows.map((row) => row.installment_number)).toEqual(['1', '2']);
    for (const row of applications.rows) expect(row).toMatchObject({ amount_cents: String(fixture.weeklyPaymentCents), status: 'paid' });
  });

  it('continues in due order to the next unconsumed installment after a fully consumed installment', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    const firstSettlementId = await createDraft(fixture, actors.preparer.token);
    await approveAndPost(fixture, firstSettlementId, actors);

    const nextStart = addDays(fixture.periodEnd, 1);
    const nextEnd = addDays(nextStart, 6);
    await migrationFixtureDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `TRACTOR-LINKAGE-FREIGHT-NEXT-${tag}`, nextStart, 650000]
    ));
    const secondSettlementId = await createDraft(fixture, actors.preparer.token, { periodStart: nextStart, periodEnd: nextEnd });
    const lines = await tractorLine(fixture, secondSettlementId);
    expect(lines).toHaveLength(1);
    const intent = await systemDb(async (db) => db.query<{ installment_number: string }>(
      `select installment.installment_number::text
         from settlement_tractor_payment_allocation_intents intent
         join purchase_schedule_installments installment on installment.organization_id=intent.organization_id and installment.id=intent.purchase_schedule_installment_id
        where intent.organization_id=$1 and intent.settlement_line_id=$2`,
      [fixture.organizationId, lines[0]!.id]
    ));
    expect(intent.rows).toEqual([{ installment_number: '2' }]);
  });

  it('reverses settlement-funded payment evidence and in-house financing journals exactly without mutating the original payment', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    const settlementId = await createDraft(fixture, actors.preparer.token);
    await approveAndPost(fixture, settlementId, actors);
    const original = await settlementPaymentFacts(fixture, settlementId);
    expect(original.payment_id).toBeTruthy();

    setSession(actors.corrector.token);
    await expect(reverseSettlementAction(form({ settlementId, reversalReason: 'tractor linkage reversal validation' }))).rejects.toThrow(/redirect:\/settlements\?reversed=[0-9a-f-]{36}/);
    setSession(null);

    const payments = await systemDb(async (db) => db.query<{ id: string; payment_event_type: string; amount_cents: string; principal_cents: string; interest_cents: string; fee_cents: string; reversal_of_id: string | null }>(
      `select id,payment_event_type,amount_cents::text,principal_cents::text,interest_cents::text,fee_cents::text,reversal_of_id::text
         from purchase_payment_events
        where organization_id=$1 and purchase_schedule_id=$2
        order by created_at,id`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(payments.rows).toHaveLength(2);
    expect(payments.rows[0]).toMatchObject({ payment_event_type: 'payment', reversal_of_id: null });
    expect(payments.rows[1]).toMatchObject({ payment_event_type: 'reversal', reversal_of_id: payments.rows[0]!.id, amount_cents: payments.rows[0]!.amount_cents, principal_cents: payments.rows[0]!.principal_cents, interest_cents: payments.rows[0]!.interest_cents, fee_cents: payments.rows[0]!.fee_cents });

    const netApplication = await systemDb(async (db) => db.query<{ amount: string; principal: string; status: string | null }>(
      `select coalesce(sum(case when pe.payment_event_type='reversal' then -application.amount_cents else application.amount_cents end),0)::text amount,
              coalesce(sum(case when pe.payment_event_type='reversal' then -application.principal_cents else application.principal_cents end),0)::text principal,
              max(installment.status) status
         from purchase_payment_applications application
         join purchase_payment_events pe on pe.organization_id=application.organization_id and pe.id=application.payment_event_id
         join purchase_schedule_installments installment on installment.organization_id=application.organization_id and installment.id=application.purchase_schedule_installment_id
        where application.organization_id=$1 and pe.purchase_schedule_id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(netApplication.rows[0]).toMatchObject({ amount: '0', principal: '0', status: 'scheduled' });

    const reversalJournal = await systemDb(async (db) => db.query<{ journal_entry_id: string }>(
      `select je.id::text journal_entry_id
         from posting_batches pb
         join journal_entries je on je.organization_id=pb.organization_id and je.posting_batch_id=pb.id
        where pb.organization_id=$1 and pb.source_type='equipment_group_in_house_financing' and pb.source_reference=$2`,
      [fixture.organizationId, `payment-reversal-${payments.rows[1]!.id}`]
    ));
    expect(reversalJournal.rows).toHaveLength(1);
    const reversalAccounts = await journalAmounts(fixture, reversalJournal.rows[0]!.journal_entry_id);
    expect(reversalAccounts.get('1200')?.credit).toBe(Number(payments.rows[1]!.amount_cents));
    expect(reversalAccounts.get('2320')?.debit).toBe(Number(payments.rows[1]!.principal_cents));
    expect(reversalAccounts.get('4310')?.debit).toBe(Number(payments.rows[1]!.interest_cents) + Number(payments.rows[1]!.fee_cents));

    setSession(actors.corrector.token);
    await expect(reverseSettlementAction(form({ settlementId, reversalReason: 'duplicate reversal validation' }))).rejects.toThrow('redirect:/settlements?error=not-reversible');
    setSession(null);
    const paymentCount = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2`, [fixture.organizationId, fixture.purchaseScheduleId]));
    expect(paymentCount.rows[0]!.count).toBe('2');
  });

  it('uses direct payment as the default, honors prospective revocation, and rejects partial-week deduction periods before mutation', async () => {
    const directTag = suffix();
    const directFixture = await createTractorFixture(directTag);
    const directActors = await createActors(directFixture.organizationId, directTag);
    const directSettlementId = await createDraft(directFixture, directActors.preparer.token);
    expect(await tractorLine(directFixture, directSettlementId)).toHaveLength(0);

    const revokedTag = suffix();
    const revokedFixture = await createTractorFixture(revokedTag);
    const revokedActors = await createActors(revokedFixture.organizationId, revokedTag);
    await createPassThroughElection(revokedFixture, { effectiveDate: revokedFixture.periodStart, keySuffix: `elected-${revokedTag}` });
    await createPassThroughElection(revokedFixture, { eventType: 'settlement_pass_through_revoked', effectiveDate: revokedFixture.periodStart, keySuffix: `revoked-${revokedTag}` });
    const revokedSettlementId = await createDraft(revokedFixture, revokedActors.preparer.token);
    expect(await tractorLine(revokedFixture, revokedSettlementId)).toHaveLength(0);

    const partialTag = suffix();
    const partialFixture = await createTractorFixture(partialTag);
    const partialActors = await createActors(partialFixture.organizationId, partialTag);
    await createPassThroughElection(partialFixture);
    setSession(partialActors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: partialFixture.contractorId,
      contractInstanceId: partialFixture.contractInstanceId,
      periodStart: partialFixture.periodStart,
      periodEnd: addDays(partialFixture.periodStart, 2)
    }))).rejects.toThrow('redirect:/settlements?error=partial-week-settlement-pass-through');
    setSession(null);
    const partialStatements = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_statements where organization_id=$1 and contract_instance_id=$2`,
      [partialFixture.organizationId, partialFixture.contractInstanceId]
    ));
    expect(partialStatements.rows[0]!.count).toBe('0');

    const insufficientTag = suffix();
    const insufficientFixture = await createTractorFixture(insufficientTag, { linehaulCents: 80_000 });
    const insufficientActors = await createActors(insufficientFixture.organizationId, insufficientTag);
    await createPassThroughElection(insufficientFixture);
    setSession(insufficientActors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: insufficientFixture.contractorId,
      contractInstanceId: insufficientFixture.contractInstanceId,
      periodStart: insufficientFixture.periodStart,
      periodEnd: insufficientFixture.periodEnd
    }))).rejects.toThrow(/insufficient settlement.*fails closed/);
    setSession(null);
    const insufficientStatements = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_statements where organization_id=$1 and contract_instance_id=$2`,
      [insufficientFixture.organizationId, insufficientFixture.contractInstanceId]
    ));
    expect(insufficientStatements.rows[0]!.count).toBe('0');
  });

  it('prevents direct-payment and settlement-pass-through channels from consuming the same installment in either direction', async () => {
    const settlementFirstTag = suffix();
    const settlementFirst = await createTractorFixture(settlementFirstTag);
    const settlementFirstActors = await createActors(settlementFirst.organizationId, settlementFirstTag);
    await createPassThroughElection(settlementFirst);
    const postedSettlementId = await createDraft(settlementFirst, settlementFirstActors.preparer.token);
    await approveAndPost(settlementFirst, postedSettlementId, settlementFirstActors);
    const directResult = await withDbContext({ actorType: 'management', organizationId: settlementFirst.organizationId, userId: settlementFirstActors.paymentRecorder.userId, sessionTokenHash: hashToken(settlementFirstActors.paymentRecorder.token) }, async (db) => recordPurchasePayment(db, {
      organizationId: settlementFirst.organizationId,
      actorUserId: settlementFirstActors.paymentRecorder.userId,
      sessionTokenHash: hashToken(settlementFirstActors.paymentRecorder.token),
      purchaseScheduleId: settlementFirst.purchaseScheduleId,
      paymentDate: settlementFirst.periodEnd,
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sourceReference: `direct-after-settlement-${settlementFirstTag}`,
      idempotencyKey: `direct-after-settlement-${settlementFirstTag}`
    }));
    expect(directResult.status).toBe('created');
    const directApplication = await systemDb(async (db) => db.query<{ installment_number: string; amount_cents: string }>(
      `select installment.installment_number::text,application.amount_cents::text
         from purchase_payment_applications application
         join purchase_schedule_installments installment on installment.organization_id=application.organization_id and installment.id=application.purchase_schedule_installment_id
        where application.organization_id=$1 and application.payment_event_id=$2`,
      [settlementFirst.organizationId, directResult.paymentId]
    ));
    expect(directApplication.rows).toHaveLength(1);
    expect(directApplication.rows[0]).toMatchObject({ installment_number: '2', amount_cents: '1' });
    const firstInstallmentNet = await systemDb(async (db) => db.query<{ amount: string }>(
      `select coalesce(sum(case when pe.payment_event_type='reversal' then -application.amount_cents else application.amount_cents end),0)::text amount
         from purchase_payment_applications application
         join purchase_payment_events pe on pe.organization_id=application.organization_id and pe.id=application.payment_event_id
         join purchase_schedule_installments installment on installment.organization_id=application.organization_id and installment.id=application.purchase_schedule_installment_id
        where application.organization_id=$1 and pe.purchase_schedule_id=$2 and installment.installment_number=1`,
      [settlementFirst.organizationId, settlementFirst.purchaseScheduleId]
    ));
    expect(Number(firstInstallmentNet.rows[0]!.amount)).toBe(settlementFirst.weeklyPaymentCents);

    const directFirstTag = suffix();
    const directFirst = await createTractorFixture(directFirstTag);
    const directFirstActors = await createActors(directFirst.organizationId, directFirstTag);
    await createPassThroughElection(directFirst);
    const directFirstSettlementId = await createDraft(directFirst, directFirstActors.preparer.token);
    setSession(directFirstActors.approver.token);
    await expect(approveSettlementAction(form({ settlementId: directFirstSettlementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    setSession(null);
    const directBeforePosting = await withDbContext({ actorType: 'management', organizationId: directFirst.organizationId, userId: directFirstActors.paymentRecorder.userId, sessionTokenHash: hashToken(directFirstActors.paymentRecorder.token) }, async (db) => recordPurchasePayment(db, {
      organizationId: directFirst.organizationId,
      actorUserId: directFirstActors.paymentRecorder.userId,
      sessionTokenHash: hashToken(directFirstActors.paymentRecorder.token),
      purchaseScheduleId: directFirst.purchaseScheduleId,
      paymentDate: directFirst.periodEnd,
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sourceReference: `direct-before-settlement-${directFirstTag}`,
      idempotencyKey: `direct-before-settlement-${directFirstTag}`
    }));
    expect(directBeforePosting.status).toBe('created');
    setSession(directFirstActors.poster.token);
    await expect(postSettlementAction(form({ settlementId: directFirstSettlementId }))).rejects.toThrow('redirect:/settlements?error=purchase-payment-allocation-conflict');
    setSession(null);
    const facts = await settlementPaymentFacts(directFirst, directFirstSettlementId);
    expect(facts.payment_count).toBe('0');
    const statementState = await systemDb(async (db) => db.query<{ status: string; journal_entry_id: string | null }>(
      `select status,journal_entry_id from settlement_statements where organization_id=$1 and id=$2`,
      [directFirst.organizationId, directFirstSettlementId]
    ));
    expect(statementState.rows[0]).toMatchObject({ status: 'approved', journal_entry_id: null });

    const directBeforeDraftTag = suffix();
    const directBeforeDraft = await createTractorFixture(directBeforeDraftTag);
    const directBeforeDraftActors = await createActors(directBeforeDraft.organizationId, directBeforeDraftTag);
    await createPassThroughElection(directBeforeDraft);
    await withDbContext({ actorType: 'management', organizationId: directBeforeDraft.organizationId, userId: directBeforeDraftActors.paymentRecorder.userId, sessionTokenHash: hashToken(directBeforeDraftActors.paymentRecorder.token) }, async (db) => recordPurchasePayment(db, {
      organizationId: directBeforeDraft.organizationId,
      actorUserId: directBeforeDraftActors.paymentRecorder.userId,
      sessionTokenHash: hashToken(directBeforeDraftActors.paymentRecorder.token),
      purchaseScheduleId: directBeforeDraft.purchaseScheduleId,
      paymentDate: directBeforeDraft.periodEnd,
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sourceReference: `direct-before-draft-${directBeforeDraftTag}`,
      idempotencyKey: `direct-before-draft-${directBeforeDraftTag}`
    }));
    setSession(directBeforeDraftActors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: directBeforeDraft.contractorId,
      contractInstanceId: directBeforeDraft.contractInstanceId,
      periodStart: directBeforeDraft.periodStart,
      periodEnd: directBeforeDraft.periodEnd
    }))).rejects.toThrow('redirect:/settlements?error=purchase-payment-reconciliation-required');
    setSession(null);
    const directBeforeDraftStatements = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_statements where organization_id=$1 and contract_instance_id=$2`,
      [directBeforeDraft.organizationId, directBeforeDraft.contractInstanceId]
    ));
    expect(directBeforeDraftStatements.rows[0]!.count).toBe('0');
  });

  it('accepts overlapping unposted draft intents and fails the later posting with a domain allocation conflict', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    const firstSettlementId = await createDraft(fixture, actors.preparer.token);
    const nextStart = addDays(fixture.periodEnd, 1);
    const nextEnd = addDays(nextStart, 6);
    await migrationFixtureDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `TRACTOR-LINKAGE-FREIGHT-${tag}-NEXT`, nextStart, 650000]
    ));
    const secondSettlementId = await createDraft(fixture, actors.preparer.token, { periodStart: nextStart, periodEnd: nextEnd });
    const overlappingIntents = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count
         from settlement_tractor_payment_allocation_intents first_intent
         join settlement_lines first_line on first_line.organization_id=first_intent.organization_id and first_line.id=first_intent.settlement_line_id
         join settlement_tractor_payment_allocation_intents second_intent on second_intent.organization_id=first_intent.organization_id and second_intent.purchase_schedule_installment_id=first_intent.purchase_schedule_installment_id
         join settlement_lines second_line on second_line.organization_id=second_intent.organization_id and second_line.id=second_intent.settlement_line_id
        where first_intent.organization_id=$1 and first_line.settlement_statement_id=$2 and second_line.settlement_statement_id=$3`,
      [fixture.organizationId, firstSettlementId, secondSettlementId]
    ));
    expect(Number(overlappingIntents.rows[0]!.count)).toBeGreaterThan(0);

    setSession(actors.approver.token);
    await expect(approveSettlementAction(form({ settlementId: firstSettlementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    await expect(approveSettlementAction(form({ settlementId: secondSettlementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    setSession(actors.poster.token);
    await expect(postSettlementAction(form({ settlementId: firstSettlementId }))).rejects.toThrow(/redirect:\/settlements\?posted=[0-9a-f-]{36}/);
    await expect(postSettlementAction(form({ settlementId: secondSettlementId }))).rejects.toThrow('redirect:/settlements?error=purchase-payment-allocation-conflict');
    setSession(null);

    expect((await settlementPaymentFacts(fixture, firstSettlementId)).payment_count).toBe('1');
    expect((await settlementPaymentFacts(fixture, secondSettlementId)).payment_count).toBe('0');
    const secondStatement = await systemDb(async (db) => db.query<{ status: string; journal_entry_id: string | null }>(
      `select status,journal_entry_id from settlement_statements where organization_id=$1 and id=$2`,
      [fixture.organizationId, secondSettlementId]
    ));
    expect(secondStatement.rows[0]).toMatchObject({ status: 'approved', journal_entry_id: null });
  });

  it('serializes duplicate posting attempts to exactly one payment, application, and financing journal', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    const settlementId = await createDraft(fixture, actors.preparer.token);
    setSession(actors.approver.token);
    await expect(approveSettlementAction(form({ settlementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    setSession(actors.poster.token);
    const attempts = await Promise.allSettled([postSettlementAction(form({ settlementId })), postSettlementAction(form({ settlementId }))]);
    setSession(null);
    const messages = attempts.map((attempt) => attempt.status === 'rejected' ? String(attempt.reason instanceof Error ? attempt.reason.message : attempt.reason) : 'fulfilled');
    expect(messages.filter((message) => /redirect:\/settlements\?posted=[0-9a-f-]{36}/.test(message))).toHaveLength(1);
    expect(messages.filter((message) => message.includes('redirect:/settlements?error=not-postable'))).toHaveLength(1);
    const facts = await settlementPaymentFacts(fixture, settlementId);
    expect(facts).toMatchObject({ payment_count: '1', application_count: '1' });
    const journalCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from posting_batches where organization_id=$1 and source_type='equipment_group_in_house_financing' and source_reference=$2`,
      [fixture.organizationId, `payment-${facts.payment_id}`]
    ));
    expect(journalCount.rows[0]!.count).toBe('1');
  });

  it('records independent-provider payment evidence without an Equipment Group cash receipt while still using pass-through payable accounting', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag, { inHouseFinancing: false });
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    const settlementId = await createDraft(fixture, actors.preparer.token);
    await approveAndPost(fixture, settlementId, actors);
    const facts = await settlementPaymentFacts(fixture, settlementId);
    expect(facts.payment_count).toBe('1');
    const equipmentJournalCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from posting_batches where organization_id=$1 and source_type='equipment_group_in_house_financing' and source_reference=$2`,
      [fixture.organizationId, `payment-${facts.payment_id}`]
    ));
    expect(equipmentJournalCount.rows[0]!.count).toBe('0');
    const statement = await systemDb(async (db) => db.query<{ journal_entry_id: string }>(`select journal_entry_id::text from settlement_statements where organization_id=$1 and id=$2`, [fixture.organizationId, settlementId]));
    const carrierAccounts = await journalAmounts(fixture, statement.rows[0]!.journal_entry_id);
    expect(carrierAccounts.get('2310')?.credit).toBe(fixture.weeklyPaymentCents);
    const accrualCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_credit_accruals where organization_id=$1 and purchase_schedule_id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(accrualCount.rows[0]!.count).toBe('0');
    const projection = await systemDb(async (db) => db.query<{ purchase_credit_accrued: string }>(
      `select purchase_credit_accrued_cents::text purchase_credit_accrued from purchase_credit_final_settlement_projection where organization_id=$1 and purchase_schedule_id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(projection.rows[0]!.purchase_credit_accrued).toBe('0');
  });

  it('fails closed when a schedule has legacy payment evidence without exact allocation lineage', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await migrationFixtureDb(async (db) => {
      await db.query(`alter table purchase_payment_events disable trigger purchase_payment_events_exact_application_coverage`);
      try {
        await db.query(
          `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key)
           values($1,$2,$3::date,1,1,0,0,$4,$4)`,
          [fixture.organizationId, fixture.purchaseScheduleId, fixture.periodStart, `legacy-payment-${tag}`]
        );
      } finally {
        await db.query(`alter table purchase_payment_events enable trigger purchase_payment_events_exact_application_coverage`);
      }
    });
    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.paymentRecorder.userId, sessionTokenHash: hashToken(actors.paymentRecorder.token) }, async (db) => recordPurchasePayment(db, {
      organizationId: fixture.organizationId,
      actorUserId: actors.paymentRecorder.userId,
      sessionTokenHash: hashToken(actors.paymentRecorder.token),
      purchaseScheduleId: fixture.purchaseScheduleId,
      paymentDate: fixture.periodEnd,
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sourceReference: `new-payment-${tag}`,
      idempotencyKey: `new-payment-${tag}`
    }))).rejects.toThrow(/legacy payment evidence.*explicit reconciliation/);
    const paymentCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(paymentCount.rows[0]!.count).toBe('1');
  });

  it('enforces actor-scoped RLS, append-only runtime posture, and machine linkage validation', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    const election = await createPassThroughElection(fixture);
    const settlementId = await createDraft(fixture, actors.preparer.token);
    await approveAndPost(fixture, settlementId, actors);
    const facts = await settlementPaymentFacts(fixture, settlementId);
    expect(facts.payment_id).toBeTruthy();

    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `update purchase_payment_method_elections set effective_date=effective_date+1 where organization_id=$1 and id=$2`,
      [fixture.organizationId, election.electionId]
    ))).rejects.toThrow(/append-only|permission denied|row-level security/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `update purchase_payment_applications set amount_cents=amount_cents+1 where organization_id=$1 and payment_event_id=$2`,
      [fixture.organizationId, facts.payment_id]
    ))).rejects.toThrow(/append-only|permission denied|row-level security/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `update settlement_tractor_payment_allocation_intents set amount_cents=amount_cents+1 where organization_id=$1 and purchase_schedule_installment_id in (select id from purchase_schedule_installments where organization_id=$1 and purchase_schedule_id=$2)`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ))).rejects.toThrow(/append-only|permission denied|row-level security/);

    const otherTag = suffix();
    const otherFixture = await createTractorFixture(otherTag);
    const visibleToOtherContractor = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: otherFixture.contractorId, userId: otherFixture.contractorUserId }, async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_method_elections where organization_id=$1 and id=$2`,
      [fixture.organizationId, election.electionId]
    ));
    expect(visibleToOtherContractor.rows[0]!.count).toBe('0');
    const visibleToOwningContractor = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: fixture.contractorUserId }, async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_method_elections where organization_id=$1 and id=$2`,
      [fixture.organizationId, election.electionId]
    ));
    expect(visibleToOwningContractor.rows[0]!.count).toBe('1');

    const settlementLineId = (await tractorLine(fixture, settlementId))[0]!.id;
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `update settlement_lines set amount_cents=amount_cents-1 where organization_id=$1 and id=$2`,
      [fixture.organizationId, settlementLineId]
    ))).rejects.toThrow(/append-only|permission denied|row-level security/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key,payment_channel,payment_event_type,settlement_line_id)
       values($1,$2,$3::date,1,1,0,0,$4,$4,'settlement_pass_through','payment',$5)`,
      [fixture.organizationId, otherFixture.purchaseScheduleId, fixture.periodEnd, `invalid-cross-schedule-${tag}`, settlementLineId]
    ))).rejects.toThrow(/schedule does not match|settlement-line lineage/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key)
       values($1,$2,$3::date,1,1,0,0,$4,$4)`,
      [fixture.organizationId, fixture.purchaseScheduleId, fixture.periodEnd, `uncovered-payment-${tag}`]
    ))).rejects.toThrow(/exact installment application coverage/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key)
       values($1,$2,$3::date,0,0,0,0,$4,$4)`,
      [fixture.organizationId, fixture.purchaseScheduleId, fixture.periodEnd, `zero-payment-${tag}`]
    ))).rejects.toThrow(/positive_amount|check constraint/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => db.query(
      `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key,payment_channel,payment_event_type,settlement_line_id,reversal_of_id)
       select organization_id,purchase_schedule_id,$3::date,amount_cents-1,principal_cents-1,interest_cents,fee_cents,$4,$4,payment_channel,'reversal',settlement_line_id,id
         from purchase_payment_events
        where organization_id=$1 and purchase_schedule_id=$2::uuid and id=$5`,
      [fixture.organizationId, fixture.purchaseScheduleId, fixture.periodEnd, `inexact-reversal-${tag}`, facts.payment_id]
    ))).rejects.toThrow(/reversal must exactly mirror/);
  });
});
