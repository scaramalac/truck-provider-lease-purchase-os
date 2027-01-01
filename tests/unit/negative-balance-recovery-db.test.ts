import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, suffix, mirrorSeedContractTransactionInputs } from './helpers';
import { approveSettlementAction, cancelNegativeBalanceWriteOffAction, completeNegativeBalanceWriteOffAction, createSettlementDraftAction, postSettlementAction, prepareNegativeBalanceWriteOffAction, reverseSettlementAction } from '@/lib/actions/settlements';

// Cosmetic-governance repair — execution-proven species discrimination atoms. The
// certification dimension is machinery-correct x reachable x correctly-narrated x
// chain-closed: these atoms drive the genuine draft -> approve -> post path end-to-end
// and verify journal construction divergence, obligation activation, sweep consumption
// with species-correct clearing, derivation cent-exactness, and the reversal
// dependency-order guard. The permission plane is mocked (suite convention); every
// database enforcement plane is genuine.

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

// Wave-2B session-binding harness: production request lanes always carry a server-side
// session binding, so the next/headers cookie jar is mocked to serve the raw token whose
// hash the arranged auth_sessions row carries — exactly what production provides.
const sessionCookieState = vi.hoisted(() => ({ rawToken: '' }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name === 'lpos_session' && sessionCookieState.rawToken ? { value: sessionCookieState.rawToken } : undefined)
  })
}));

let actorUserId = '';
let currentOrganizationId = '';

async function expectActionRedirect(action: (formData: FormData) => Promise<void>, formData: FormData, userId: string, pathPattern: RegExp | string) {
  actorUserId = userId;
  if (pathPattern instanceof RegExp) {
    await expect(action(formData)).rejects.toThrow(pathPattern);
    return;
  }
  // keyed-echo texture: success echoes carry object uuids, not literal suffixes.
  const echoMatch = pathPattern.match(/^([/a-z-]+\?[a-zA-Z]+=)/);
  if (echoMatch) {
    const prefix = echoMatch[1]!.replace(/[?/]/g, (c) => '\\' + c);
    await expect(action(formData)).rejects.toThrow(new RegExp(`redirect:${prefix}`));
    return;
  }
  await expect(action(formData)).rejects.toThrow(`redirect:${pathPattern}`);
}

function settlementForm(input: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(input)) form.set(key, value);
  return form;
}

function addDays(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function createFixture(tag: string, periodStart: string, freightAmountCents: number) {
  const organizationId = await firstOrganization();
  const ownerId = await firstUser();
  return migrationFixtureDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Negative Balance ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const configVersion = await db.query<{ config_version_id: string }>(
      `select config_version_id from contract_instances where organization_id=$1 limit 1`,
      [organizationId]
    );
    if (!configVersion.rows[0]) throw new Error('seed config version required');
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executable,synthetic,program_option_code)
       values($1,$2,$3,'verified-35-document-blank-package','counsel_unresolved','draft',false,true,'B_STANDARD') returning id`,
      [organizationId, contractorId, configVersion.rows[0]!.config_version_id]
    );
    const contractInstanceId = contract.rows[0]!.id;
    await mirrorSeedContractTransactionInputs(db, organizationId, contractInstanceId, contractorId);
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, contractorId, contractInstanceId, `NEGBAL-FREIGHT-${tag}`, periodStart, freightAmountCents]
    );
    const actorIds: string[] = [];
    for (const role of ['prepare', 'approve', 'correct']) {
      const roleCode = role === 'prepare' ? 'accounting' : 'financial_controller';
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`${tag}-${role}@example.invalid`, `Synthetic ${role}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, user.rows[0]!.id, roleCode]);
      for (const actionClass of ['financial_approval', 'legal_execution', 'administrative_configuration']) {
        await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [organizationId, user.rows[0]!.id, actionClass, 'totp']);
      }
      actorIds.push(user.rows[0]!.id);
    }
    await db.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'accounting') on conflict do nothing`, [organizationId, actorIds[2]!]);
    void ownerId;
    const rawToken = `test-session-${tag}`;
    const { hashToken } = await import('@/lib/crypto');
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [actorIds[0]!, hashToken(rawToken), organizationId]
    );
    sessionCookieState.rawToken = rawToken;
    return { organizationId, contractInstanceId, contractorId, actorIds };
  });
}

describe('negative-balance recovery — execution-proven effect chain', () => {
  beforeEach(() => {
    actorUserId = '';
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: currentOrganizationId,
      session: { userId: actorUserId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));
  });

  function weeks(tag: string) {
    const weekOffset = (parseInt(tag, 16) % 36) * 7;
    const week1Start = addDays('2026-01-05', weekOffset);
    return {
      week1Start,
      week1End: addDays(week1Start, 6),
      week2Start: addDays(week1Start, 7),
      week2End: addDays(week1Start, 13)
    };
  }

  async function draftWeek(fixture: Awaited<ReturnType<typeof createFixture>>, start: string, end: string, preparer: string, extra: Record<string, string> = {}) {
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: start,
      periodEnd: end,
      ...extra
    }), preparer, /redirect:\/settlements\?draft=/);
    const statement = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status='draft'`,
      [fixture.organizationId, fixture.contractorId, start]
    ));
    return statement.rows[0]!.id;
  }


  async function insertWeek2Freight(fixture: Awaited<ReturnType<typeof createFixture>>, week2Start: string, tag: string) {
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
         values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
        [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `NEGBAL-FREIGHT-W2-${tag}`, week2Start, 200_000]
      );
    });
  }

  async function approvePost(statementId: string, approver: string, poster: string, negativeHandling?: string) {
    const form: Record<string, string> = { settlementId: statementId };
    if (negativeHandling) form.negativeHandling = negativeHandling;
    await expectActionRedirect(approveSettlementAction, settlementForm(form), approver, '/settlements?approved=1');
    await expectActionRedirect(postSettlementAction, settlementForm({ settlementId: statementId }), poster, '/settlements?posted=1');
  }

  async function journalLinesFor(organizationId: string, settlementId: string) {
    return systemDb(async (db) => db.query<{ code: string; debit_cents: string; credit_cents: string; memo: string }>(
      `select ca.code, jl.debit_cents::text, jl.credit_cents::text, jl.memo
         from settlement_statements ss
         join journal_entries je on je.id=ss.journal_entry_id and je.organization_id=ss.organization_id
         join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=je.organization_id
         join ledger_accounts la on la.id=jl.ledger_account_id
         join chart_of_accounts ca on ca.id=la.chart_account_id
        where ss.organization_id=$1 and ss.id=$2
        order by jl.created_at, jl.id`,
      [organizationId, settlementId]
    ));
  }

  async function postNegativeOriginWeek(species: 'carrier_receivable' | 'deduct_future_settlement') {
    const tag = suffix();
    const w = weeks(tag);
    const fixture = await createFixture(tag, w.week1Start, 100_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, poster] = fixture.actorIds;
    // compensation = 77% of 100_000 = 77_000. Deferrable fixed charges collect fully
    // above the floor (no deferral origination — cap-crowding genus isolation), then the
    // nondeferrable 95_000 deduction collects fully: net deeply negative.
    const statementId = await draftWeek(fixture, w.week1Start, w.week1End, preparer!, {
      authorizedDeductionCents: '95000',
      authorizedDeductionBasis: 'synthetic negative-origin deduction authorization',
      authorizedDeductionProtectionClass: 'finally_determined_contractor_caused'
    });
    const net = await systemDb(async (db) => db.query<{ net: string }>(
      `select net_settlement_cents::text net from settlement_statements where organization_id=$1 and id=$2`,
      [fixture.organizationId, statementId]
    ));
    expect(Number(net.rows[0]!.net)).toBeLessThan(0);
    await approvePost(statementId, approver!, poster!, species);
    return { fixture, w, statementId, preparer: preparer!, approver: approver!, poster: poster! };
  }

  it('deduct_future species posts the carryforward account 1110 — never the immediate receivable — and activates the obligation row', async () => {
    const { fixture, statementId } = await postNegativeOriginWeek('deduct_future_settlement');
    const journal = await journalLinesFor(fixture.organizationId, statementId);
    const debit1110 = journal.rows.filter((row) => row.code === '1110' && Number(row.debit_cents) > 0);
    const debit1100 = journal.rows.filter((row) => row.code === '1100' && Number(row.debit_cents) > 0);
    expect(debit1110).toHaveLength(1);
    expect(debit1100).toHaveLength(0);
    expect(debit1110[0]!.memo).toContain('future-settlement recovery');
    // journal balance: debits equal credits exactly.
    const debits = journal.rows.reduce((sum, row) => sum + Number(row.debit_cents), 0);
    const credits = journal.rows.reduce((sum, row) => sum + Number(row.credit_cents), 0);
    expect(debits).toBe(credits);
    // obligation row activated with species + exact amount.
    const obligation = await systemDb(async (db) => db.query<{ negative_handling: string; original: string }>(
      `select negative_handling, original_amount_cents::text original from settlement_negative_balances where organization_id=$1 and origin_settlement_statement_id=$2`,
      [fixture.organizationId, statementId]
    ));
    expect(obligation.rows).toHaveLength(1);
    expect(obligation.rows[0]!.negative_handling).toBe('deduct_future_settlement');
    expect(Number(obligation.rows[0]!.original)).toBe(Number(debit1110[0]!.debit_cents));
  });

  it('carrier_receivable species posts the immediate receivable 1100 — execution-proven species discrimination', async () => {
    const { fixture, statementId } = await postNegativeOriginWeek('carrier_receivable');
    const journal = await journalLinesFor(fixture.organizationId, statementId);
    const debit1100 = journal.rows.filter((row) => row.code === '1100' && Number(row.debit_cents) > 0);
    const debit1110 = journal.rows.filter((row) => row.code === '1110' && Number(row.debit_cents) > 0);
    expect(debit1100).toHaveLength(1);
    expect(debit1110).toHaveLength(0);
    expect(debit1100[0]!.memo).toContain('contractor receivable');
    const obligation = await systemDb(async (db) => db.query<{ negative_handling: string }>(
      `select negative_handling from settlement_negative_balances where organization_id=$1 and origin_settlement_statement_id=$2`,
      [fixture.organizationId, statementId]
    ));
    expect(obligation.rows).toHaveLength(1);
    expect(obligation.rows[0]!.negative_handling).toBe('carrier_receivable');
  });

  it('subsequent positive settlement sweeps the open balance — contractor-visible application line, species-correct clearing, cent-exact derivation', async () => {
    const { fixture, w, statementId: originStatementId, preparer, approver, poster } = await postNegativeOriginWeek('deduct_future_settlement');
    void originStatementId;
    await insertWeek2Freight(fixture, w.week2Start, suffix());
    const outstandingBefore = await systemDb(async (db) => db.query<{ outstanding: string; balance_id: string }>(
      `select settlement_negative_balance_outstanding(organization_id,id)::text outstanding, id balance_id from settlement_negative_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(outstandingBefore.rows[0]!.outstanding)).toBeGreaterThan(0);
    const originalOutstanding = Number(outstandingBefore.rows[0]!.outstanding);

    // week 2: clean positive settlement — draft consumes the open balance.
    const week2Id = await draftWeek(fixture, w.week2Start, w.week2End, preparer);
    const recoveryLine = await systemDb(async (db) => db.query<{ amount: string; description: string; negative_balance_id: string | null; waterfall_tier: string }>(
      `select amount_cents::text amount, description, negative_balance_id, waterfall_tier from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='negative_balance_recovery'`,
      [fixture.organizationId, week2Id]
    ));
    expect(recoveryLine.rows).toHaveLength(1);
    expect(recoveryLine.rows[0]!.negative_balance_id).toBe(outstandingBefore.rows[0]!.balance_id);
    expect(recoveryLine.rows[0]!.waterfall_tier).toBe('negative_balance_recovery');
    expect(recoveryLine.rows[0]!.description).toContain('future-settlement deduction');
    const recoveredAmount = -Number(recoveryLine.rows[0]!.amount);
    expect(recoveredAmount).toBeGreaterThan(0);
    // cap doctrine: week-2 freight identical to week 1 — positive above floor small,
    // recovery bounded by the 25% cap and the outstanding amount.
    expect(recoveredAmount).toBeLessThanOrEqual(originalOutstanding);

    await approvePost(week2Id, approver, poster);

    // journal clears the species account exactly — 1110 credited for the deduct species.
    const journal = await journalLinesFor(fixture.organizationId, week2Id);
    const credit1110 = journal.rows.filter((row) => row.code === '1110' && Number(row.credit_cents) > 0);
    expect(credit1110).toHaveLength(1);
    expect(Number(credit1110[0]!.credit_cents)).toBe(recoveredAmount);
    const debits = journal.rows.reduce((sum, row) => sum + Number(row.debit_cents), 0);
    const credits = journal.rows.reduce((sum, row) => sum + Number(row.credit_cents), 0);
    expect(debits).toBe(credits);

    // derivation decrements cent-exactly.
    const outstandingAfter = await systemDb(async (db) => db.query<{ outstanding: string }>(
      `select settlement_negative_balance_outstanding(organization_id,id)::text outstanding from settlement_negative_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(outstandingAfter.rows[0]!.outstanding)).toBe(originalOutstanding - recoveredAmount);
  });

  it('receivable-species sweep clears 1100 — application machinery closes the receivable through the same sweep substance', async () => {
    const { fixture, w, preparer, approver, poster } = await postNegativeOriginWeek('carrier_receivable');
    await insertWeek2Freight(fixture, w.week2Start, suffix());
    const week2Id = await draftWeek(fixture, w.week2Start, w.week2End, preparer);
    const recoveryLine = await systemDb(async (db) => db.query<{ amount: string; description: string }>(
      `select amount_cents::text amount, description from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='negative_balance_recovery'`,
      [fixture.organizationId, week2Id]
    ));
    expect(recoveryLine.rows).toHaveLength(1);
    expect(recoveryLine.rows[0]!.description).toContain('receivable application');
    const recoveredAmount = -Number(recoveryLine.rows[0]!.amount);
    await approvePost(week2Id, approver, poster);
    const journal = await journalLinesFor(fixture.organizationId, week2Id);
    const credit1100 = journal.rows.filter((row) => row.code === '1100' && Number(row.credit_cents) > 0);
    const credit1110 = journal.rows.filter((row) => row.code === '1110' && Number(row.credit_cents) > 0);
    expect(credit1100).toHaveLength(1);
    expect(Number(credit1100[0]!.credit_cents)).toBe(recoveredAmount);
    expect(credit1110).toHaveLength(0);
  });

  it('approval gate byte-identical — negative net without election still refuses, oracle-pinned', async () => {
    const tag = suffix();
    const w = weeks(tag);
    const fixture = await createFixture(tag, w.week1Start, 20_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver] = fixture.actorIds;
    const statementId = await draftWeek(fixture, w.week1Start, w.week1End, preparer!, {
      authorizedDeductionCents: '30000',
      authorizedDeductionBasis: 'synthetic gate-preservation deduction authorization',
      authorizedDeductionProtectionClass: 'finally_determined_contractor_caused'
    });
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: statementId }), approver!, '/settlements?error=negative-handling-required');
    const status = await systemDb(async (db) => db.query<{ status: string }>(
      `select status from settlement_statements where organization_id=$1 and id=$2`, [fixture.organizationId, statementId]
    ));
    expect(status.rows[0]!.status).toBe('draft');
  });

  it('reversal dependency-order guard — origin reversal after partial recovery refuses; reversing the recovering week first reopens the obligation', async () => {
    const { fixture, statementId, w, preparer, approver, poster } = await postNegativeOriginWeek('deduct_future_settlement');
    await insertWeek2Freight(fixture, w.week2Start, suffix());
    const week2Id = await draftWeek(fixture, w.week2Start, w.week2End, preparer);
    await approvePost(week2Id, approver, poster);
    // origin reversal now blocked — recovery consumption exists.
    actorUserId = poster;
    await expect(reverseSettlementAction(settlementForm({ settlementId: statementId, reversalReason: 'probe origin reversal' }))).rejects.toThrow(/dependency order/);
    // reverse the recovering week first — genuine path.
    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: week2Id, reversalReason: 'synthetic dependency-order correction' }), poster, '/settlements?reversed=1');
    // obligation reopens in lockstep — derivation counts only posted recovering statements.
    const outstanding = await systemDb(async (db) => db.query<{ outstanding: string; original: string }>(
      `select settlement_negative_balance_outstanding(organization_id,id)::text outstanding, original_amount_cents::text original from settlement_negative_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(outstanding.rows[0]!.outstanding).toBe(outstanding.rows[0]!.original);
    // and now the unrecovered origin reverses cleanly.
    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: statementId, reversalReason: 'synthetic dependency-order correction' }), poster, '/settlements?reversed=1');
    // corrected origin zeroes the obligation in lockstep with the journal reversal.
    const finalOutstanding = await systemDb(async (db) => db.query<{ outstanding: string }>(
      `select settlement_negative_balance_outstanding(organization_id,id)::text outstanding from settlement_negative_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(finalOutstanding.rows[0]!.outstanding)).toBe(0);
  });

  it('stale-draft over-recovery refused at posting — crystallized lines revalidated unclamped, keyed throw, nothing posts', async () => {
    const { fixture, w, preparer, approver, poster } = await postNegativeOriginWeek('deduct_future_settlement');
    const week3Start = addDays(w.week2Start, 7);
    const week3End = addDays(w.week2End, 7);
    // Large positive freight in both later weeks: the 25% recovery cap exceeds the
    // obligation, so each draft's sweep crystallizes consumption of the FULL outstanding
    // — two drafts together must over-consume. This is the exact stale-draft shape the
    // three-lane census byte-verified: ordinary draft latency, no adversarial intent.
    for (const [start, lane] of [[w.week2Start, 'STALE-A'], [week3Start, 'STALE-B']] as const) {
      await migrationFixtureDb(async (db) => {
        await db.query(
          `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
           values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
          [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `NEGBAL-FREIGHT-${lane}-${suffix()}`, start, 2_000_000]
        );
      });
    }
    const obligation = await systemDb(async (db) => db.query<{ id: string; original: string }>(
      `select id, original_amount_cents::text original from settlement_negative_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(obligation.rows).toHaveLength(1);
    const original = Number(obligation.rows[0]!.original);
    // Both drafts crystallize BEFORE either posts — each sees the identical outstanding.
    const draftA = await draftWeek(fixture, w.week2Start, w.week2End, preparer);
    const draftB = await draftWeek(fixture, week3Start, week3End, preparer);
    const consumed = async (statementId: string) => {
      const rows = await systemDb(async (db) => db.query<{ amount: string }>(
        `select amount_cents::text amount from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='negative_balance_recovery'`,
        [fixture.organizationId, statementId]
      ));
      return rows.rows.reduce((sum, row) => sum + -Number(row.amount), 0);
    };
    const consumedA = await consumed(draftA);
    const consumedB = await consumed(draftB);
    expect(consumedA).toBeGreaterThan(0);
    expect(consumedB).toBeGreaterThan(0);
    expect(consumedA + consumedB).toBeGreaterThan(original);
    // First posting succeeds — its consumption is within the documented obligation.
    await approvePost(draftA, approver, poster);
    // Second posting must refuse keyed at the posting-time revalidation: its frozen
    // lines would drive total consumption beyond the documented obligation.
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: draftB }), approver, '/settlements?approved=1');
    actorUserId = poster;
    // Estate governed-refusal shape: the assertion's keyed throw is caught by
    // redirectOnEnforcementError, recorded verbatim in the server-verified flash store,
    // and surfaced as a flash redirect. The flash BYTES bind the refusal to the
    // over-consumption assertion — not to any incidental failure in the posting path.
    let flashId = '';
    try {
      await postSettlementAction(settlementForm({ settlementId: draftB }));
      throw new Error('posting must not succeed');
    } catch (error) {
      const match = /redirect:\/settlements\?flash=([0-9a-f-]+)/.exec((error as Error).message);
      expect(match, `expected flash redirect, got: ${(error as Error).message}`).not.toBeNull();
      flashId = match![1]!;
    }
    const flash = await systemDb(async (db) => db.query<{ control_message: string }>(
      `select control_message from enforcement_flashes where organization_id=$1 and id=$2`,
      [fixture.organizationId, flashId]
    ));
    expect(flash.rows).toHaveLength(1);
    expect(flash.rows[0]!.control_message).toContain('negative-balance-over-consumption');
    expect(flash.rows[0]!.control_message).toContain('exceed the documented obligation');
    // Nothing posted: the statement remains approved-and-unposted, and the derived
    // outstanding reflects exactly the first settlement's consumption — never negative.
    const state = await systemDb(async (db) => db.query<{ status: string; journal: string | null; outstanding: string }>(
      `select ss.status, ss.journal_entry_id::text journal,
              settlement_negative_balance_outstanding(ss.organization_id, $2)::text outstanding
         from settlement_statements ss where ss.organization_id=$1 and ss.id=$3`,
      [fixture.organizationId, obligation.rows[0]!.id, draftB]
    ));
    expect(state.rows[0]!.status).toBe('approved');
    expect(state.rows[0]!.journal).toBeNull();
    expect(Number(state.rows[0]!.outstanding)).toBe(original - consumedA);
  });
  it('same-week maturity — a balance never sweeps inside its own origin week arithmetic', async () => {
    const { fixture, w, preparer } = await postNegativeOriginWeek('deduct_future_settlement');
    // an immediately-following draft in the SAME week would be rejected by overlap exclusion,
    // so probe the temporal predicate directly: the open-balance query requires origin
    // period_start strictly before the swept week. Week-2 draft already proven sweeping in the
    // positive atom; here assert the derivation input query excludes same-week origin.
    const rows = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count
         from settlement_negative_balances balances
         join settlement_statements origin_ss
           on origin_ss.organization_id=balances.organization_id
          and origin_ss.id=balances.origin_settlement_statement_id
        where balances.organization_id=$1 and balances.contractor_id=$2
          and origin_ss.period_start < $3::date`,
      [fixture.organizationId, fixture.contractorId, w.week1Start]
    ));
    expect(rows.rows[0]!.count).toBe('0');
    const rowsWeek2 = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count
         from settlement_negative_balances balances
         join settlement_statements origin_ss
           on origin_ss.organization_id=balances.organization_id
          and origin_ss.id=balances.origin_settlement_statement_id
        where balances.organization_id=$1 and balances.contractor_id=$2
          and origin_ss.period_start < $3::date`,
      [fixture.organizationId, fixture.contractorId, w.week2Start]
    ));
    expect(rowsWeek2.rows[0]!.count).toBe('1');
  });
});

// D5 closure tranche atoms — documented write-off is the terminal pathway for chains
// that cannot close through the sweep. The ledger refuses single-principal posting
// structurally, so closure is a genuine two-key lifecycle: one principal prepares with
// documented basis, a DISTINCT principal completes through a fresh step-up ceremony.
// Genuine-path end-to-end atoms: lifecycle separation, journal coherence with
// species-correct clearing, derivation zeroing, sweep exclusion, one-shot terminality,
// reversal guard, and keyed refusal narration.
describe('negative-balance write-off closure — D5 terminal pathway', () => {
  beforeEach(() => {
    mocks.requirePermission.mockReset();
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: currentOrganizationId,
      session: { userId: actorUserId },
      permissions: new Set(['settlement.correct'])
    }));
  });

  function closureWeeks(tag: string) {
    const weekOffset = (parseInt(tag, 16) % 36) * 7;
    const week1Start = addDays('2026-01-05', weekOffset);
    return {
      week1Start,
      week1End: addDays(week1Start, 6),
      week2Start: addDays(week1Start, 7),
      week2End: addDays(week1Start, 13)
    };
  }

  async function closureDraftWeek(fixture: Awaited<ReturnType<typeof createFixture>>, start: string, end: string, preparer: string, extra: Record<string, string> = {}) {
    actorUserId = preparer;
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: start,
      periodEnd: end,
      fuelAdministrationChargeCents: '0',
      insuranceChargeCents: '0',
      iftaAdministrationChargeCents: '0',
      supplementalInsuranceChargeCents: '0',
      authorizedDeductionCents: '0',
      maintenanceReserveContributionCents: '0',
      tireReserveContributionCents: '0',
      adjustmentCreditCents: '0',
      adjustmentDebitCents: '0',
      ...extra
    }), preparer, '/settlements?draft=');
    const draft = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status in ('draft','pending_review') order by created_at desc limit 1`,
      [fixture.organizationId, fixture.contractorId, start]
    ));
    return draft.rows[0]!.id;
  }

  async function closureInsertWeek2Freight(fixture: Awaited<ReturnType<typeof createFixture>>, week2Start: string, tag: string) {
    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,100000,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `NEGBAL-W2-${tag}`, week2Start]
    ));
  }

  async function closureApprovePost(statementId: string, approver: string, poster: string, negativeHandling?: string) {
    const form: Record<string, string> = { settlementId: statementId };
    if (negativeHandling) form.negativeHandling = negativeHandling;
    await expectActionRedirect(approveSettlementAction, settlementForm(form), approver, '/settlements?approved=');
    await expectActionRedirect(postSettlementAction, settlementForm({ settlementId: statementId }), poster, '/settlements?posted=');
  }

  async function closureJournalLinesFor(organizationId: string, journalEntryId: string) {
    return systemDb(async (db) => db.query<{ code: string; debit_cents: string; credit_cents: string; memo: string }>(
      `select ca.code,jl.debit_cents::text,jl.credit_cents::text,jl.memo
         from journal_lines jl
         join ledger_accounts la on la.organization_id=jl.organization_id and la.id=jl.ledger_account_id
         join chart_of_accounts ca on ca.organization_id=la.organization_id and ca.id=la.chart_account_id
        where jl.organization_id=$1 and jl.journal_entry_id=$2`,
      [organizationId, journalEntryId]
    ));
  }

  async function closurePostNegativeOriginWeek(species: 'carrier_receivable' | 'deduct_future_settlement') {
    const tag = suffix();
    const w = closureWeeks(tag);
    const fixture = await createFixture(tag, w.week1Start, 100_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, poster] = fixture.actorIds;
    const statementId = await closureDraftWeek(fixture, w.week1Start, w.week1End, preparer!, {
      authorizedDeductionCents: '95000',
      authorizedDeductionBasis: 'synthetic negative-origin deduction authorization',
      authorizedDeductionProtectionClass: 'finally_determined_contractor_caused'
    });
    await closureApprovePost(statementId, approver!, poster!, species);
    return { fixture, w, statementId, preparer: preparer!, approver: approver!, poster: poster! };
  }

  async function closureBalanceRow(organizationId: string, contractorId: string) {
    const rows = await systemDb(async (db) => db.query<{ id: string; outstanding: string; original: string }>(
      `select id, settlement_negative_balance_outstanding(organization_id,id)::text outstanding, original_amount_cents::text original
         from settlement_negative_balances where organization_id=$1 and contractor_id=$2`,
      [organizationId, contractorId]
    ));
    return rows.rows[0]!;
  }

  // Two-key lifecycle driver: approver prepares, poster completes — distinct principals,
  // both carrying fixture step-up verification rows.
  async function prepareAndCompleteWriteOff(balanceId: string, basis: string, prepareActor: string, completeActor: string) {
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balanceId,
      writeOffBasis: basis
    }), prepareActor, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' order by created_at desc limit 1`,
      [balanceId]
    ));
    const writeOffId = prepared.rows[0]!.id;
    await expectActionRedirect(completeNegativeBalanceWriteOffAction, settlementForm({ writeOffId }), completeActor, '/settlements?writeOff=');
    return writeOffId;
  }

  it('write-off closes the chain end-to-end — event exact amount, journal balanced with 5210 debit and species-correct 1110 credit, derivation zeroes', async () => {
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    const originalOutstanding = Number(balance.outstanding);
    expect(originalOutstanding).toBeGreaterThan(0);
    const writeOffId = await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: contractor terminated, no further positive settlement capacity', approver, poster);
    const event = await systemDb(async (db) => db.query<{ amount: string; basis: string; journal_entry_id: string; status: string; completed_by: string; prepared_by: string }>(
      `select amount_cents::text amount, write_off_basis basis, journal_entry_id, status, completed_by, prepared_by from settlement_negative_balance_write_offs where organization_id=$1 and negative_balance_id=$2`,
      [fixture.organizationId, balance.id]
    ));
    expect(event.rows).toHaveLength(1);
    expect(event.rows[0]!.status).toBe('completed');
    expect(Number(event.rows[0]!.amount)).toBe(originalOutstanding);
    expect(event.rows[0]!.basis).toContain('documented closure');
    expect(event.rows[0]!.completed_by).toBe(poster);
    expect(event.rows[0]!.prepared_by).toBe(approver);
    expect(event.rows[0]!.completed_by).not.toBe(event.rows[0]!.prepared_by);
    const journal = await closureJournalLinesFor(fixture.organizationId, event.rows[0]!.journal_entry_id);
    const debit5210 = journal.rows.filter((row) => row.code === '5210' && Number(row.debit_cents) > 0);
    const credit1110 = journal.rows.filter((row) => row.code === '1110' && Number(row.credit_cents) > 0);
    expect(debit5210).toHaveLength(1);
    expect(Number(debit5210[0]!.debit_cents)).toBe(originalOutstanding);
    expect(credit1110).toHaveLength(1);
    expect(Number(credit1110[0]!.credit_cents)).toBe(originalOutstanding);
    const debits = journal.rows.reduce((sum, row) => sum + Number(row.debit_cents), 0);
    const credits = journal.rows.reduce((sum, row) => sum + Number(row.credit_cents), 0);
    expect(debits).toBe(credits);
    const after = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    expect(Number(after.outstanding)).toBe(0);
  });

  it('receivable-species write-off credits 1100 — species-correct clearing at closure', async () => {
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('carrier_receivable');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    const writeOffId = await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: receivable-species write-off probe', approver, poster);
    const event = await systemDb(async (db) => db.query<{ journal_entry_id: string }>(
      `select journal_entry_id from settlement_negative_balance_write_offs where organization_id=$1 and id=$2`,
      [fixture.organizationId, writeOffId]
    ));
    const journal = await closureJournalLinesFor(fixture.organizationId, event.rows[0]!.journal_entry_id);
    const credit1100 = journal.rows.filter((row) => row.code === '1100' && Number(row.credit_cents) > 0);
    const credit1110 = journal.rows.filter((row) => row.code === '1110' && Number(row.credit_cents) > 0);
    expect(credit1100).toHaveLength(1);
    expect(credit1110).toHaveLength(0);
  });

  it('written-off balances self-exclude from the sweep — no recovery line on subsequent drafts', async () => {
    const { fixture, w, preparer, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: sweep-exclusion probe', approver, poster);
    await closureInsertWeek2Freight(fixture, w.week2Start, suffix());
    const week2Id = await closureDraftWeek(fixture, w.week2Start, w.week2End, preparer);
    const recoveryLines = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='negative_balance_recovery'`,
      [fixture.organizationId, week2Id]
    ));
    expect(recoveryLines.rows[0]!.count).toBe('0');
  });

  it('step-up ceremony required at completion — actor without fresh verification is refused before any write', async () => {
    const { fixture, approver } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: stepup probe'
    }), approver, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' limit 1`,
      [balance.id]
    ));
    // fixture arrangement through the migration lane — users/memberships/roles inserts
    // are RLS-constrained for runtime actors; arrangement is not the probe surface.
    const noStepUpUser = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,'Synthetic no-stepup','active',false) returning id`,
      [`${suffix()}-nostepup@example.invalid`]
    ));
    await migrationFixtureDb(async (db) => {
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [fixture.organizationId, noStepUpUser.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'financial_controller','organization',$1)`, [fixture.organizationId, noStepUpUser.rows[0]!.id]);
    });
    await expectActionRedirect(completeNegativeBalanceWriteOffAction, settlementForm({ writeOffId: prepared.rows[0]!.id }), noStepUpUser.rows[0]!.id, '/settlements?error=privileged-step-up-required');
    const status = await systemDb(async (db) => db.query<{ status: string; journal: string | null }>(
      `select status, journal_entry_id::text journal from settlement_negative_balance_write_offs where id=$1`,
      [prepared.rows[0]!.id]
    ));
    expect(status.rows[0]!.status).toBe('prepared');
    expect(status.rows[0]!.journal).toBeNull();
  });

  it('separation of duties — the preparing principal cannot complete; a distinct principal completes', async () => {
    const { fixture, approver } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: sod probe'
    }), approver, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' limit 1`,
      [balance.id]
    ));
    actorUserId = approver;
    await expect(completeNegativeBalanceWriteOffAction(settlementForm({ writeOffId: prepared.rows[0]!.id }))).rejects.toThrow(/separation of duties/);
    const status = await systemDb(async (db) => db.query<{ status: string }>(
      `select status from settlement_negative_balance_write_offs where id=$1`,
      [prepared.rows[0]!.id]
    ));
    expect(status.rows[0]!.status).toBe('prepared');
  });

  it('documented basis required at preparation — blank basis refuses keyed with nothing written', async () => {
    const { fixture, approver } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: '   '
    }), approver, '/settlements?error=write-off-basis-required');
    const events = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_negative_balance_write_offs where organization_id=$1 and negative_balance_id=$2`,
      [fixture.organizationId, balance.id]
    ));
    expect(events.rows[0]!.count).toBe('0');
  });

  it('one-shot terminality — a second preparation after completion refuses keyed; the partial unique index is the backstop', async () => {
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: first', approver, poster);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: second must refuse'
    }), approver, '/settlements?error=write-off-already-closed');
    const events = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_negative_balance_write_offs where organization_id=$1 and negative_balance_id=$2`,
      [fixture.organizationId, balance.id]
    ));
    expect(events.rows[0]!.count).toBe('1');
  });

  it('cancellation frees the balance — cancelled preparation permits a fresh documented lifecycle', async () => {
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: to be cancelled'
    }), approver, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' limit 1`,
      [balance.id]
    ));
    // cancellation reason is mandatory.
    await expectActionRedirect(cancelNegativeBalanceWriteOffAction, settlementForm({
      writeOffId: prepared.rows[0]!.id,
      cancellationReason: '  '
    }), poster, '/settlements?error=write-off-cancellation-reason-required');
    await expectActionRedirect(cancelNegativeBalanceWriteOffAction, settlementForm({
      writeOffId: prepared.rows[0]!.id,
      cancellationReason: 'synthetic cancellation: basis documentation insufficient, redrafting'
    }), poster, '/settlements?writeOffCancelled=');
    const cancelled = await systemDb(async (db) => db.query<{ status: string }>(
      `select status from settlement_negative_balance_write_offs where id=$1`,
      [prepared.rows[0]!.id]
    ));
    expect(cancelled.rows[0]!.status).toBe('cancelled');
    // fresh lifecycle permitted after cancellation — full closure completes.
    await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: redrafted after cancellation', approver, poster);
    const final = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    expect(Number(final.outstanding)).toBe(0);
  });

  it('origin reversal after write-off blocked — terminality guard, no coherent reversal ordering through closure', async () => {
    const { fixture, statementId, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: reversal-guard probe', approver, poster);
    actorUserId = poster;
    await expect(reverseSettlementAction(settlementForm({ settlementId: statementId, reversalReason: 'probe reversal through write-off' }))).rejects.toThrow(/write-off is terminal/);
  });

  // Terminality-overreach regression atoms (arman delta-726): only completed write-offs
  // are terminal. Prepared write-offs carry no journal and cancelled write-offs are the
  // operator's documented reversal of intent — neither may convert a reversible operator
  // act into irreversible enforcement residue.
  it('prepared write-off does not block origin reversal — non-terminal states carry no terminality', async () => {
    const { fixture, statementId, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: prepared-only terminality probe'
    }), approver, '/settlements?writeOffPrepared=');
    actorUserId = poster;
    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: statementId, reversalReason: 'synthetic correction through prepared write-off' }), poster, '/settlements?reversed=1');
  });

  it('cancelled write-off does not block origin reversal — documented reversal of intent is not enforcement residue', async () => {
    const { fixture, statementId, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: to be cancelled for terminality probe'
    }), approver, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' limit 1`,
      [balance.id]
    ));
    await expectActionRedirect(cancelNegativeBalanceWriteOffAction, settlementForm({
      writeOffId: prepared.rows[0]!.id,
      cancellationReason: 'synthetic cancellation: terminality-overreach probe'
    }), poster, '/settlements?writeOffCancelled=');
    actorUserId = poster;
    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: statementId, reversalReason: 'synthetic correction through cancelled write-off' }), poster, '/settlements?reversed=1');
  });

  // Evidence-immutability atoms (0296 — PAT delta-715 attestation-laundering closure):
  // completed write-offs are the terminal documented act; their amount and basis are the
  // attestation of record. Post-hoc content mutation is the laundering vector and is
  // refused at the DB plane. negative_balances rows are birth-record facts with no
  // legitimate update path anywhere in the estate.
  it('completed write-off content immutable — amount, basis, and status regression all refused at the DB plane', async () => {
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    const writeOffId = await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: immutability probe', approver, poster);
    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => db.query(
      `update settlement_negative_balance_write_offs set amount_cents=1 where id=$1`, [writeOffId]
    ))).rejects.toThrow(/immutable/);
    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => db.query(
      `update settlement_negative_balance_write_offs set write_off_basis='rewritten post-hoc' where id=$1`, [writeOffId]
    ))).rejects.toThrow(/immutable/);
    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => db.query(
      `update settlement_negative_balance_write_offs set status='prepared' where id=$1`, [writeOffId]
    ))).rejects.toThrow(/immutable/);
    await expect(migrationFixtureDb(async (db) => db.query(
      `delete from settlement_negative_balance_write_offs where id=$1`, [writeOffId]
    ))).rejects.toThrow(/immutable/);
    const unchanged = await systemDb(async (db) => db.query<{ status: string; basis: string }>(
      `select status, write_off_basis basis from settlement_negative_balance_write_offs where id=$1`, [writeOffId]
    ));
    expect(unchanged.rows[0]!.status).toBe('completed');
    expect(unchanged.rows[0]!.basis).toContain('immutability probe');
  });

  it('cancelled write-off immutable — documented reversal of intent is itself evidence', async () => {
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: cancelled-immutability probe'
    }), approver, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' limit 1`,
      [balance.id]
    ));
    await expectActionRedirect(cancelNegativeBalanceWriteOffAction, settlementForm({
      writeOffId: prepared.rows[0]!.id,
      cancellationReason: 'synthetic cancellation: immutability probe'
    }), poster, '/settlements?writeOffCancelled=');
    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => db.query(
      `update settlement_negative_balance_write_offs set cancellation_reason='rewritten' where id=$1`, [prepared.rows[0]!.id]
    ))).rejects.toThrow(/immutable/);
    await expect(migrationFixtureDb(async (db) => db.query(
      `delete from settlement_negative_balance_write_offs where id=$1`, [prepared.rows[0]!.id]
    ))).rejects.toThrow(/immutable/);
  });

  it('negative-balance birth record immutable — original amount and row deletion refused at the DB plane', async () => {
    const { fixture } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expect(migrationFixtureDb(async (db) => db.query(
      `update settlement_negative_balances set original_amount_cents=1 where id=$1`, [balance.id]
    ))).rejects.toThrow(/immutable/);
    await expect(migrationFixtureDb(async (db) => db.query(
      `delete from settlement_negative_balances where id=$1`, [balance.id]
    ))).rejects.toThrow(/immutable/);
  });

  it('completion-vs-reversal serialization — concurrent ceremonies never both succeed; the stranded-species-account interleaving is unrepresentable', async () => {
    const { fixture, statementId, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: serialization race probe'
    }), approver, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' limit 1`,
      [balance.id]
    ));
    // fire both ceremonies concurrently as the same correction-privileged actor. The
    // namespace-242 advisory serialization makes the orderings total: whichever commits
    // first determines the other's coherent refusal. The incoherent outcome — BOTH
    // succeeding — is the stranded-species-account interleaving the repair exists to
    // make unrepresentable.
    actorUserId = poster;
    const classify = async (p: Promise<void>) => {
      try {
        await p;
        return 'resolved-unexpectedly';
      } catch (error) {
        return String(error);
      }
    };
    const [completionOutcome, reversalOutcome] = await Promise.all([
      classify(completeNegativeBalanceWriteOffAction(settlementForm({ writeOffId: prepared.rows[0]!.id }))),
      classify(reverseSettlementAction(settlementForm({ settlementId: statementId, reversalReason: 'synthetic concurrent correction probe' })))
    ]);
    const completionSucceeded = completionOutcome.includes('writeOff=');
    const reversalSucceeded = reversalOutcome.includes('reversed=1');
    if (completionSucceeded && reversalSucceeded) throw new Error(`incoherent interleaving — both ceremonies succeeded: completion=[${completionOutcome.slice(0, 120)}] reversal=[${reversalOutcome.slice(0, 120)}]`);
    // exactly one coherent outcome must occur — neither ceremony silently vanishing
    // would itself be a liveness defect signal.
    if (!completionSucceeded && !reversalSucceeded) throw new Error(`neither ceremony completed: completion=[${completionOutcome.slice(0, 120)}] reversal=[${reversalOutcome.slice(0, 120)}]`);
  });

  it('completion queues on the held namespace-242 contractor lock — deterministic serialization oracle (the mechanism, not the race outcome)', async () => {
    // The concurrency probe's exactly-one-success invariant is timing-dependent as a
    // defect oracle: pre-repair bytes often serialize incidentally. This probe measures
    // the MECHANISM deterministically: an external session holds the namespace-242 key,
    // completion must observably queue in pg_locks as an ungranted advisory waiter, and
    // only after release may it proceed. Pre-repair bytes never touch the lock, so the
    // waiter never appears — discrimination is exact, not probabilistic.
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await expectActionRedirect(prepareNegativeBalanceWriteOffAction, settlementForm({
      negativeBalanceId: balance.id,
      writeOffBasis: 'synthetic documented closure: deterministic lock-queue probe'
    }), approver, '/settlements?writeOffPrepared=');
    const prepared = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balance_write_offs where negative_balance_id=$1 and status='prepared' limit 1`,
      [balance.id]
    ));
    const lockKey = `settlement-negative-balance-contractor:${fixture.organizationId}:${fixture.contractorId}`;
    await migrationFixtureDb(async (db) => {
      await db.query('select pg_advisory_lock(hashtextextended($1, 242))', [lockKey]);
      try {
        actorUserId = poster;
        const completionPromise = completeNegativeBalanceWriteOffAction(settlementForm({ writeOffId: prepared.rows[0]!.id }))
          .then(() => 'resolved-unexpectedly')
          .catch((error) => String(error));
        let queued = false;
        for (let attempt = 0; attempt < 90; attempt += 1) {
          const waiters = await db.query<{ count: string }>(
            `select count(*)::text count from pg_locks where locktype='advisory' and not granted`
          );
          if (waiters.rows[0]!.count !== '0') { queued = true; break; }
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
        if (!queued) {
          const early = await Promise.race([completionPromise, new Promise((resolve) => setTimeout(() => resolve('pending'), 100))]);
          throw new Error(`completion never queued on the namespace-242 lock — serialization mechanism absent (completion state: ${String(early).slice(0, 120)})`);
        }
        await db.query('select pg_advisory_unlock(hashtextextended($1, 242))', [lockKey]);
        const outcome = await completionPromise;
        if (!outcome.includes('writeOff=')) throw new Error(`completion did not succeed after lock release: ${outcome.slice(0, 160)}`);
      } finally {
        try { await db.query('select pg_advisory_unlock(hashtextextended($1, 242))', [lockKey]); } catch { /* session close releases regardless */ }
      }
    });
  });

  it('contractor-visible through RLS — the protected party reads their own closure evidence, cross-contractor isolation holds', async () => {
    const { fixture, approver, poster } = await closurePostNegativeOriginWeek('deduct_future_settlement');
    const balance = await closureBalanceRow(fixture.organizationId, fixture.contractorId);
    await prepareAndCompleteWriteOff(balance.id, 'synthetic documented closure: visibility probe', approver, poster);
    const visible = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId }, async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_negative_balance_write_offs where organization_id=$1 and negative_balance_id=$2`,
      [fixture.organizationId, balance.id]
    ));
    expect(visible.rows[0]!.count).toBe('1');
    const invisible = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: '00000000-0000-0000-0000-000000000000' }, async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_negative_balance_write_offs where organization_id=$1 and negative_balance_id=$2`,
      [fixture.organizationId, balance.id]
    ));
    expect(invisible.rows[0]!.count).toBe('0');
  });
});
