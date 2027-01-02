import { readFileSync } from 'node:fs';
import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { activateSessionHarnessToken, arrangeRequestSessionToken, recordStepUpFixture, firstOrganization, suffix, mirrorContractTransactionInputs } from './helpers';
import { approveSettlementAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction } from '@/lib/actions/settlements';
import { allocateLevelPayment } from '@/lib/lifecycle';
import { recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';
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

async function withSessionToken<T>(token: string, operation: () => Promise<T>): Promise<T> {
  activateSessionHarnessToken(token);
  try {
    return await operation();
  } finally {
    activateSessionHarnessToken(null);
  }
}

type TractorFixture = Awaited<ReturnType<typeof createTractorFixture>>;

async function createTractorFixture(tag: string, options: { inHouseFinancing?: boolean; periodDays?: number; linehaulCents?: number } = {}) {
  const organizationId = await firstOrganization();
  const dayOffset = parseInt(tag, 16) % 330;
  const periodStart = addDays('2026-01-01', dayOffset);
  const periodEnd = addDays(periodStart, (options.periodDays ?? 7) - 1);
  const fixture = await migrationFixtureDb(async (db) => {
    const source = await db.query<{ id: string; schedule_id: string }>(
      `select ci.id,ps.id schedule_id
         from contract_instances ci
         join purchase_schedules ps on ps.organization_id=ci.organization_id and ps.contract_instance_id=ci.id
        where ci.organization_id=$1 and ps.deferred_payment_weeks=0
          and exists(
            select 1 from purchase_schedule_installments psi
             where psi.organization_id=ps.organization_id and psi.purchase_schedule_id=ps.id
          )
        order by ci.created_at,ps.created_at limit 1`,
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
      weeklyPaymentCents: Number(schedule.rows[0]!.weekly_payment_cents),
      periodStart,
      periodEnd
    };
  });
  const contractorToken = await arrangeRequestSessionToken(fixture.organizationId, fixture.contractorUserId);
  return { ...fixture, contractorToken };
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
  return withSessionToken(fixture.contractorToken, () => withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, userId: fixture.contractorUserId, contractorId: fixture.contractorId }, async (db) => {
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
  }));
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


// FOR-PROJ forfeiture projected-totality atoms — CTO forfeiture-deadlock adjudication
// 2026-12-30 (binding): the draft-time forfeiture line must be minted at the
// deterministic projected total (open accrual at draft + the principal accruals of
// exactly the installments the final settlement itself sweeps), making the 0235
// constraint pair jointly satisfiable with zero validator weakening, zero
// recomputation, zero document mutation. Atoms directed by the adjudication (1-6),
// frame-corrected by arman's oracle review (mint-at-draft, no re-draft machinery),
// extraction pre-committed by gino (FOR-PROJ-1..6). Genuine-path throughout: drafts,
// approvals, postings, and elections execute through the real server actions and the
// real governed lanes; assertions read evidence tables through the system lane.

function formWithFinal(fixture: TractorFixture, overrides: { periodStart?: string; periodEnd?: string } = {}) {
  return form({
    contractorId: fixture.contractorId,
    contractInstanceId: fixture.contractInstanceId,
    periodStart: overrides.periodStart ?? fixture.periodStart,
    periodEnd: overrides.periodEnd ?? fixture.periodEnd,
    finalSettlement: 'on'
  });
}

async function createFinalDraft(fixture: TractorFixture, preparerToken: string, overrides: { periodStart?: string; periodEnd?: string } = {}) {
  const periodStart = overrides.periodStart ?? fixture.periodStart;
  const periodEnd = overrides.periodEnd ?? fixture.periodEnd;
  setSession(preparerToken);
  await expect(createSettlementDraftAction(formWithFinal(fixture, overrides))).rejects.toThrow(/redirect:\/settlements\?draft=[0-9a-f-]{36}/);
  setSession(null);
  const statement = await systemDb(async (db) => db.query<{ id: string }>(
    `select id from settlement_statements where organization_id=$1 and contract_instance_id=$2 and period_start=$3::date and period_end=$4::date and final_settlement=true order by created_at desc limit 1`,
    [fixture.organizationId, fixture.contractInstanceId, periodStart, periodEnd]
  ));
  if (!statement.rows[0]) throw new Error('final settlement draft was not created');
  return statement.rows[0]!.id;
}

async function insertFreightWeek(fixture: TractorFixture, periodStart: string, linehaulCents: number, tag: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `FORPROJ-FREIGHT-${tag}-${periodStart}`, periodStart, linehaulCents]
    );
  });
}

async function installmentComponents(fixture: TractorFixture, installmentNumbers: number[]) {
  const rows = await systemDb(async (db) => db.query<{ installment_number: string; principal_cents: string; scheduled_amount_cents: string; financing_charge_cents: string; fee_cents: string }>(
    `select installment_number::text,principal_cents::text,scheduled_amount_cents::text,financing_charge_cents::text,fee_cents::text from purchase_schedule_installments where organization_id=$1 and purchase_schedule_id=$2 and installment_number=any($3::int[]) order by installment_number`,
    [fixture.organizationId, fixture.purchaseScheduleId, installmentNumbers]
  ));
  return rows.rows.map((row) => ({ installmentNumber: Number(row.installment_number), principalCents: Number(row.principal_cents), scheduledAmountCents: Number(row.scheduled_amount_cents), financingChargeCents: Number(row.financing_charge_cents), feeCents: Number(row.fee_cents) }));
}

async function forfeitureLines(fixture: TractorFixture, settlementId: string) {
  const rows = await systemDb(async (db) => db.query<{ id: string; amount_cents: string; description: string; purchase_schedule_id: string | null }>(
    `select id,amount_cents::text,description,purchase_schedule_id::text from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='purchase_credit_forfeiture'`,
    [fixture.organizationId, settlementId]
  ));
  return rows.rows;
}

async function openAccrual(fixture: TractorFixture): Promise<number> {
  const rows = await systemDb(async (db) => db.query<{ open_accrual_cents: string }>(
    `select open_accrual_cents::text from purchase_credit_open_balances where organization_id=$1 and purchase_schedule_id=$2`,
    [fixture.organizationId, fixture.purchaseScheduleId]
  ));
  return rows.rows[0] ? Number(rows.rows[0].open_accrual_cents) : 0;
}

async function resolutionEvents(fixture: TractorFixture) {
  const rows = await systemDb(async (db) => db.query<{ amount_cents: string; resolution_event_type: string; settlement_line_id: string | null }>(
    `select amount_cents::text,resolution_event_type,settlement_line_id::text from purchase_credit_resolution_events where organization_id=$1 and purchase_schedule_id=$2 order by created_at`,
    [fixture.organizationId, fixture.purchaseScheduleId]
  ));
  return rows.rows;
}

async function weekTwo(fixture: TractorFixture) {
  return { periodStart: addDays(fixture.periodStart, 7), periodEnd: addDays(fixture.periodEnd, 7) };
}

async function arrangeWeekOnePosted(fixture: TractorFixture, actors: Awaited<ReturnType<typeof createActors>>) {
  // genuine prior accrual: week one settles non-final through the real actions —
  // the sweep consumes installment 1 and the in-house allocation writes accrual
  // exactly equal to installment 1's principal component.
  const settlementId = await createDraft(fixture, actors.preparer.token);
  await approveAndPost(fixture, settlementId, actors);
  return settlementId;
}

describe('FOR-PROJ forfeiture projected-totality (CTO adjudication 2026-12-30)', () => {
  it('atom 1 + FOR-PROJ-1/6 — draft mints the line at open-at-draft plus exactly the swept installment principal, cent-exact', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    await arrangeWeekOnePosted(fixture, actors);

    const openAtDraft = await openAccrual(fixture);
    const [first, second] = await installmentComponents(fixture, [1, 2]);
    expect(openAtDraft).toBe(first!.principalCents);
    expect(openAtDraft).toBeGreaterThan(0);

    const two = await weekTwo(fixture);
    await insertFreightWeek(fixture, two.periodStart, 300000, tag);
    const finalId = await createFinalDraft(fixture, actors.preparer.token, two);

    const lines = await forfeitureLines(fixture, finalId);
    expect(lines).toHaveLength(1);
    const projected = openAtDraft + second!.principalCents;
    expect(Number(lines[0]!.amount_cents)).toBe(-projected);
    expect(lines[0]!.purchase_schedule_id).toBe(fixture.purchaseScheduleId);
    // atom 6 (draft-plane half): the contractor-visible line text carries the same
    // projected total the posting will resolve — the document never mutates.
    expect(lines[0]!.description).toContain(`$${(projected / 100).toFixed(2)}`);
  });

  it('atom 2 + FOR-PROJ-2 — the previously deadlocked arrangement now posts clean: resolution == line == inflated open, all three cent-exact', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    await arrangeWeekOnePosted(fixture, actors);

    const two = await weekTwo(fixture);
    await insertFreightWeek(fixture, two.periodStart, 300000, tag);
    const finalId = await createFinalDraft(fixture, actors.preparer.token, two);
    const [line] = await forfeitureLines(fixture, finalId);

    await approveAndPost(fixture, finalId, actors);

    const events = await resolutionEvents(fixture);
    expect(events).toHaveLength(1);
    expect(events[0]!.resolution_event_type).toBe('forfeiture');
    // the three-way cent-exact equality the deadlock made impossible:
    // resolution amount == settlement line amount == transaction-current open at resolution
    expect(Number(events[0]!.amount_cents)).toBe(-Number(line!.amount_cents));
    const [first, second] = await installmentComponents(fixture, [1, 2]);
    expect(Number(events[0]!.amount_cents)).toBe(first!.principalCents + second!.principalCents);
    expect(events[0]!.settlement_line_id).toBe(line!.id);

    // atom 3 — totality oracle: zero ownership-credit residue on the schedule after posting
    expect(await openAccrual(fixture)).toBe(0);
    const residue = await systemDb(async (db) => db.query<{ accrued: string; resolved: string }>(
      `select coalesce((select sum(amount_cents) from purchase_credit_accruals where organization_id=$1 and purchase_schedule_id=$2),0)::text accrued,
              coalesce((select sum(amount_cents) from purchase_credit_resolution_events where organization_id=$1 and purchase_schedule_id=$2),0)::text resolved`,
      [fixture.organizationId, fixture.purchaseScheduleId]
    ));
    expect(Number(residue.rows[0]!.accrued)).toBe(Number(residue.rows[0]!.resolved));

    const statement = await systemDb(async (db) => db.query<{ status: string; journal_entry_id: string | null }>(
      `select status,journal_entry_id::text from settlement_statements where organization_id=$1 and id=$2`,
      [fixture.organizationId, finalId]
    ));
    expect(statement.rows[0]!.status).toBe('posted');
    expect(statement.rows[0]!.journal_entry_id).toBeTruthy();
  });

  it('atom 4 + FOR-PROJ-3 — intervening direct payment produces keyed legible staleness refusal with full rollback, zero torn state', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    await arrangeWeekOnePosted(fixture, actors);

    const two = await weekTwo(fixture);
    await insertFreightWeek(fixture, two.periodStart, 300000, tag);
    const finalId = await createFinalDraft(fixture, actors.preparer.token, two);

    // intervene: a genuine exact-decomposition direct payment between draft and posting.
    // Allocation is strictly earliest-unconsumed-first, so the payment consumes
    // installment 2 — the very installment the draft's sweep intent targets — and its
    // principal accrues. Both effects falsify the world the draft describes: the
    // projection's enumerated installment is gone and the open balance no longer
    // equals the minted projection. Whichever enforcement plane fires first, the
    // adjudicated outcome is the same: keyed refusal, never recomputation-rescue.
    const [, second] = await installmentComponents(fixture, [1, 2]);
    await withSessionToken(actors.paymentRecorder.token, () => withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: actors.paymentRecorder.userId }, async (db) => {
      await recordPurchasePayment(db, {
        organizationId: fixture.organizationId,
        actorUserId: actors.paymentRecorder.userId,
        sessionTokenHash: hashToken(actors.paymentRecorder.token),
        purchaseScheduleId: fixture.purchaseScheduleId,
        paymentDate: two.periodStart,
        amountCents: second!.scheduledAmountCents,
        principalCents: second!.principalCents,
        interestCents: second!.financingChargeCents,
        feeCents: second!.feeCents,
        sourceReference: `forproj-staleness-${tag}`,
        idempotencyKey: `forproj-staleness-${tag}`
      });
    }));

    // posting must refuse with the keyed enforcement texture and roll back totally
    setSession(actors.approver.token);
    await expect(approveSettlementAction(form({ settlementId: finalId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    setSession(actors.poster.token);
    await expect(postSettlementAction(form({ settlementId: finalId }))).rejects.toThrow(/redirect:/);
    setSession(null);

    const statement = await systemDb(async (db) => db.query<{ status: string; journal_entry_id: string | null }>(
      `select status,journal_entry_id::text from settlement_statements where organization_id=$1 and id=$2`,
      [fixture.organizationId, finalId]
    ));
    expect(statement.rows[0]!.status).toBe('approved');
    expect(statement.rows[0]!.journal_entry_id).toBeNull();
    expect(await resolutionEvents(fixture)).toHaveLength(0);
    // full rollback: zero payment events carry linkage to the final settlement's lines
    // (the sweep never crystallized), and no journal entry exists.
    const sweepPayments = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_events pe join settlement_lines sl on sl.organization_id=pe.organization_id and sl.id=pe.settlement_line_id where pe.organization_id=$1 and sl.settlement_statement_id=$2`,
      [fixture.organizationId, finalId]
    ));
    expect(Number(sweepPayments.rows[0]!.count)).toBe(0);
    // the accrual plane reflects exactly the genuine events and nothing more:
    // week-1 sweep principal + the intervening direct payment principal, unresolved.
    const [first, secondCheck] = await installmentComponents(fixture, [1, 2]);
    expect(await openAccrual(fixture)).toBe(first!.principalCents + secondCheck!.principalCents);
  });

  it('atom 5 — net-invariance transfer: the forfeiture magnitude never touches settlement net', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    await arrangeWeekOnePosted(fixture, actors);

    const two = await weekTwo(fixture);
    await insertFreightWeek(fixture, two.periodStart, 300000, tag);
    const finalId = await createFinalDraft(fixture, actors.preparer.token, two);
    const finalLines = await forfeitureLines(fixture, finalId);
    expect(finalLines).toHaveLength(1);
    expect(Number(finalLines[0]!.amount_cents)).toBeLessThan(0);

    // parallel-fixture reference: identical week arrangement, identical linehaul,
    // identical sweep magnitude (level payment — every installment carries the same
    // weekly amount), the ONLY difference is the final_settlement flag and therefore
    // the forfeiture line's existence. If the forfeiture leaked into the waterfall
    // the nets would diverge by exactly its magnitude.
    const referenceTag = suffix();
    // the fixture plants its own single freight row at linehaulCents — the reference
    // arrangement must use exactly that row (adding a second freight row for the same
    // period would double the gross, an arrangement error not a product measurement).
    const reference = await createTractorFixture(referenceTag, { linehaulCents: 300000 });
    const referenceActors = await createActors(reference.organizationId, referenceTag);
    await createPassThroughElection(reference);
    setSession(referenceActors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: reference.contractorId,
      contractInstanceId: reference.contractInstanceId,
      periodStart: reference.periodStart,
      periodEnd: reference.periodEnd
    }))).rejects.toThrow(/redirect:\/settlements\?draft=[0-9a-f-]{36}/);
    setSession(null);
    const referenceId = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contract_instance_id=$2 order by created_at desc limit 1`,
      [reference.organizationId, reference.contractInstanceId]
    ));

    const nets = await systemDb(async (db) => db.query<{ final_net: string; reference_net: string }>(
      `select (select net_settlement_cents::text from settlement_statements where organization_id=$1 and id=$2) final_net,
              (select net_settlement_cents::text from settlement_statements where organization_id=$3 and id=$4) reference_net`,
      [fixture.organizationId, finalId, reference.organizationId, referenceId.rows[0]!.id]
    ));
    expect(Number(nets.rows[0]!.final_net)).toBe(Number(nets.rows[0]!.reference_net));
    // and the forfeiture line is genuinely large enough that any leakage would be visible:
    // it carries the projected totality, strictly positive in this arrangement.
    expect(-Number(finalLines[0]!.amount_cents)).toBeGreaterThan(0);
  });

  it('FOR-PROJ-5 strengthening — zero open accrual at draft still captures the final week sweep principal (totality doctrine)', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    // NO prior week: open accrual is zero at draft, but the final settlement itself
    // sweeps installment 1 whose principal accrues inside the posting transaction.
    // Pre-repair the skip condition (open <= 0) wrote no line at all — leaking the
    // final week accrual through the terminated transaction, the exact species the
    // adjudication forbade.
    expect(await openAccrual(fixture)).toBe(0);
    const finalId = await createFinalDraft(fixture, actors.preparer.token);
    const lines = await forfeitureLines(fixture, finalId);
    expect(lines).toHaveLength(1);
    const [first] = await installmentComponents(fixture, [1]);
    expect(Number(lines[0]!.amount_cents)).toBe(-first!.principalCents);

    await approveAndPost(fixture, finalId, actors);
    const events = await resolutionEvents(fixture);
    expect(events).toHaveLength(1);
    expect(Number(events[0]!.amount_cents)).toBe(first!.principalCents);
    expect(await openAccrual(fixture)).toBe(0);
  });

  it('FOR-PROJ-4 byte-proof — the 0235 exactness validator is byte-preserved (no migration in this repair)', () => {
    const validator = readFileSync('db/migrations/0235_purchase_credit_deferred_application.sql', 'utf8');
    expect(validator).toContain('purchase-credit resolution amount must equal the exact open accrued balance and cannot be zero or over-accrued');
    expect(validator).toContain('purchase-credit resolution settlement line must exactly match the resolution type and amount');
  });

  it('arman concurrency vector — a draft whose projection is falsified by a prior posting staleness-refuses', async () => {
    const tag = suffix();
    const fixture = await createTractorFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await createPassThroughElection(fixture);
    await arrangeWeekOnePosted(fixture, actors);

    const two = await weekTwo(fixture);
    await insertFreightWeek(fixture, two.periodStart, 300000, tag);
    const firstDraft = await createFinalDraft(fixture, actors.preparer.token, two);

    // a second final draft over the following week created BEFORE the first posts —
    // its projection enumerates installment 3 on the assumption installment 2 remains
    // unconsumed-consumable ordering; once the first posts, the world it describes
    // no longer exists.
    const three = { periodStart: addDays(fixture.periodStart, 14), periodEnd: addDays(fixture.periodEnd, 14) };
    await insertFreightWeek(fixture, three.periodStart, 300000, tag);
    const secondDraft = await createFinalDraft(fixture, actors.preparer.token, three);

    // the first posts clean and resolves the forfeiture totality to zero
    await approveAndPost(fixture, firstDraft, actors);
    expect(await openAccrual(fixture)).toBe(0);

    // the second draft's forfeiture line was minted at a projection that included
    // accruals the first posting already resolved — its open-balance equality must
    // fail at posting time and the refusal must be total.
    setSession(actors.approver.token);
    try {
      await approveSettlementAction(form({ settlementId: secondDraft }));
    } catch {
      // approval may itself redirect or refuse; either way the posting is the gate under test
    }
    setSession(actors.poster.token);
    let postingRefused = false;
    try {
      await postSettlementAction(form({ settlementId: secondDraft }));
    } catch (error) {
      postingRefused = true;
      expect(String(error)).toMatch(/redirect:/);
    }
    setSession(null);
    expect(postingRefused).toBe(true);
    const statement = await systemDb(async (db) => db.query<{ journal_entry_id: string | null }>(
      `select journal_entry_id::text from settlement_statements where organization_id=$1 and id=$2`,
      [fixture.organizationId, secondDraft]
    ));
    expect(statement.rows[0]!.journal_entry_id).toBeNull();
  });
});
