import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { recordStepUpFixture, firstOrganization, suffix, mirrorContractTransactionInputs  } from './helpers';
import { approveSettlementAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction } from '@/lib/actions/settlements';

const sessionState = vi.hoisted(() => ({ token: null as string | null }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => name === 'lpos_session' && sessionState.token ? { name, value: sessionState.token } : undefined
  })
}));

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
    [`synthetic.settlement.${input.label}.${input.tag}@example.invalid`, `Synthetic settlement ${input.label} ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, input.roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  for (const actionClass of ['financial_approval', 'legal_execution', 'administrative_configuration']) {
    await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [input.organizationId, userId, actionClass, 'totp']);
  }
  return { userId, token };
}

function useSession(token: string | null) {
  sessionState.token = token;
}

async function createIsolatedSettlementFixture(tag: string) {
  const organizationId = await firstOrganization();
  const dayOffset = parseInt(tag, 16) % 330;
  const periodStart = addDays('2026-01-01', dayOffset);
  const periodEnd = addDays(periodStart, 6);
  return systemDb(async (db) => {
    const source = await db.query<{ id: string; contractor_id: string }>(
      `select ci.id,ci.contractor_id
         from contract_instances ci
         join purchase_schedules ps on ps.organization_id=ci.organization_id and ps.contract_instance_id=ci.id
        where ci.organization_id=$1
        order by ci.created_at limit 1`,
      [organizationId]
    );
    if (!source.rows[0]) throw new Error('seed contract instance required');
    // Concurrent ancillary tests legitimately create authorized charges for the seeded contractor
    // in scattered 2026 periods; this settlement fixture requires a charge-free contractor.
    const isolatedContractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Settlement Boundary Contractor ${tag}`]
    );
    const contractorId = isolatedContractor.rows[0]!.id;
    const contract = await db.query<{ id: string; contractor_id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id)
       select organization_id,$3,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id
         from contract_instances
        where organization_id=$1 and id=$2
       returning id,contractor_id`,
      [organizationId, source.rows[0]!.id, contractorId]
    );
    const contractInstanceId = contract.rows[0]!.id;
    await mirrorContractTransactionInputs(db, organizationId, source.rows[0]!.id, contractInstanceId, contractorId);
    await db.query(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,actual_payoff_at,lien_released_at,title_transfer_status,synthetic,original_purchase_schedule_id,contract_outcome_type,outcome_recorded_at,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing)
       select organization_id,$2,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,actual_payoff_at,lien_released_at,title_transfer_status,synthetic,original_purchase_schedule_id,contract_outcome_type,outcome_recorded_at,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing
         from purchase_schedules
        where organization_id=$1 and contract_instance_id=$3`,
      [organizationId, contractInstanceId, source.rows[0]!.id]
    );
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,650000,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, contractorId, contractInstanceId, `BOUNDARY-FREIGHT-${tag}`, periodStart]
    );
    const preexistingAuthorizedAncillaryCharges = await db.query<{ count: string }>(
      `select count(*)::text count
         from ancillary_service_charge_events ce
         join contractor_service_elections election on election.organization_id=ce.organization_id and election.id=ce.contractor_service_election_id
        where ce.organization_id=$1 and ce.contractor_id=$2 and ce.status='authorized'
          and election.status='active' and ce.service_date>=$3::date and ce.service_date<=$4::date`,
      [organizationId, contractorId, periodStart, periodEnd]
    );
    if (preexistingAuthorizedAncillaryCharges.rows[0]!.count !== '0') {
      throw new Error('settlement permission fixture is not isolated from authorized ancillary charges');
    }
    return { organizationId, contractorId, contractInstanceId, periodStart, periodEnd };
  });
}

async function settlementSnapshot(organizationId: string, settlementId: string) {
  const result = await systemDb(async (db) => db.query<{
    status: string; journal_entry_id: string | null; posted_by: string | null; approved_by: string | null; settlement_lines: string; linked_freight: string; settled_freight: string; posting_batches: string; journal_entries: string; reversal_entries: string; reconciliation_records: string; escrow_transactions: string; financial_audit_events: string;
  }>(
    `select ss.status,ss.journal_entry_id::text,ss.posted_by::text,ss.approved_by::text,
            (select count(*)::text from settlement_lines sl where sl.organization_id=ss.organization_id and sl.settlement_statement_id=ss.id) settlement_lines,
            (select count(*)::text from freight_transactions freight where freight.organization_id=ss.organization_id and freight.settlement_statement_id=ss.id) linked_freight,
            (select count(*)::text from freight_transactions freight where freight.organization_id=ss.organization_id and freight.settlement_statement_id=ss.id and freight.status='settled') settled_freight,
            (select count(*)::text from posting_batches pb where pb.organization_id=ss.organization_id and pb.source_reference in ('settlement-'||ss.id::text,'settlement-reversal-'||ss.id::text)) posting_batches,
            (select count(*)::text from journal_entries je join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id where je.organization_id=ss.organization_id and pb.source_reference in ('settlement-'||ss.id::text,'settlement-reversal-'||ss.id::text)) journal_entries,
            (select count(*)::text from journal_entries je where je.organization_id=ss.organization_id and je.reversal_of_id=ss.journal_entry_id) reversal_entries,
            (select count(*)::text from reconciliation_records rr where rr.organization_id=ss.organization_id and rr.settlement_statement_id=ss.id) reconciliation_records,
            (select count(*)::text from escrow_transactions et join settlement_lines sl on sl.organization_id=et.organization_id and sl.id=et.settlement_line_id where et.organization_id=ss.organization_id and sl.settlement_statement_id=ss.id) escrow_transactions,
            (select count(*)::text from audit_events ae where ae.organization_id=ss.organization_id and ae.entity_type='settlement_statement' and ae.entity_id=ss.id and ae.action in ('settlement.posted','settlement.reversed_corrected')) financial_audit_events
       from settlement_statements ss
      where ss.organization_id=$1 and ss.id=$2`,
    [organizationId, settlementId]
  ));
  if (!result.rows[0]) throw new Error('settlement snapshot subject missing');
  return result.rows[0];
}

describe('settlement posting and reversal permission boundaries', () => {
  it('rejects missing post/correct permissions before financial mutation while authorized real-role paths succeed', async () => {
    const tag = suffix();
    const fixture = await createIsolatedSettlementFixture(tag);
    const actors = await migrationFixtureDb(async (db) => {
      const preparer = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'preparer', roleCode: 'accounting' });
      const approver = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'approver', roleCode: 'financial_controller' });
      const poster = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'poster', roleCode: 'accounting' });
      const corrector = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'corrector', roleCode: 'financial_controller' });
      const postDenied = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'postdenied', roleCode: 'executive_management' });
      // P1-SEC-3 fixture modernization: approver/poster perform gated financial actions —
      // valid step-up evidence in arrangement. Permission-denied actors need none:
      // requirePermission fires before the oracle.
      // Reversal-poster arrangement-of-necessity (same texture as purchase-credit-rr061):
      // correct=FC + reversal poster requires ledger.post=AC — dual-role is grantable production
      // texture, registered for two-step redesign absorption (E4 symmetric reversal chain).
      await db.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'accounting') on conflict do nothing`, [fixture.organizationId, corrector.userId]);
      // 0024 MFA trigger correctly resets session verification on the grant; arrangement models post-MFA-login.
      await db.query(`update auth_sessions set mfa_verified=true where user_id=$1 and revoked_at is null`, [corrector.userId]);
      for (const actor of [preparer, approver, poster, corrector]) {
        await recordStepUpFixture(db, fixture.organizationId, actor.userId, ['financial_approval']);
      }
      return { preparer, approver, poster, corrector, postDenied };
    });

    useSession(actors.preparer.token);
    await expect(createSettlementDraftAction(form({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: fixture.periodStart,
      periodEnd: fixture.periodEnd
    }))).rejects.toThrow(/redirect:\/settlements\?draft=[0-9a-f-]{36}/);

    const statement = await systemDb(async (db) => db.query<{ id: string; status: string }>(
      `select id,status from settlement_statements where organization_id=$1 and contract_instance_id=$2 and period_start=$3::date and period_end=$4::date order by created_at desc limit 1`,
      [fixture.organizationId, fixture.contractInstanceId, fixture.periodStart, fixture.periodEnd]
    ));
    const settlementId = statement.rows[0]!.id;
    expect(statement.rows[0]!.status).toBe('draft');
    const ancillaryLines = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and ancillary_service_charge_event_id is not null`,
      [fixture.organizationId, settlementId]
    ));
    expect(ancillaryLines.rows[0]!.count).toBe('0');

    useSession(actors.approver.token);
    await expect(approveSettlementAction(form({ settlementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);

    useSession(actors.postDenied.token);
    const beforePostDenied = await settlementSnapshot(fixture.organizationId, settlementId);
    await expect(postSettlementAction(form({ settlementId }))).rejects.toThrow('redirect:/forbidden');
    expect(await settlementSnapshot(fixture.organizationId, settlementId)).toEqual(beforePostDenied);
    expect(beforePostDenied).toMatchObject({ status: 'approved', journal_entry_id: null, posting_batches: '0', journal_entries: '0', reconciliation_records: '1', escrow_transactions: '0', financial_audit_events: '0' });

    useSession(actors.poster.token);
    await expect(postSettlementAction(form({ settlementId }))).rejects.toThrow(/redirect:\/settlements\?posted=[0-9a-f-]{36}/);
    const posted = await settlementSnapshot(fixture.organizationId, settlementId);
    // reconciliation_records '3': settlement_journal_control + settlement_source_to_statement
    // + purchase_settlement_payment_linkage — the linkage row is written unconditionally
    // since the fabrication repair (evidence presence uniform across postings, zero-total
    // linkage rows are the honest record that the fail-closed control ran).
    expect(posted).toMatchObject({ status: 'posted', posting_batches: '1', journal_entries: '1', reconciliation_records: '3', linked_freight: '1', settled_freight: '1', financial_audit_events: '1' });
    expect(posted.journal_entry_id).toBeTruthy();

    useSession(actors.preparer.token);
    const beforeReverseDenied = await settlementSnapshot(fixture.organizationId, settlementId);
    await expect(reverseSettlementAction(form({ settlementId, reversalReason: 'permission boundary validation reversal' }))).rejects.toThrow('redirect:/forbidden');
    expect(await settlementSnapshot(fixture.organizationId, settlementId)).toEqual(beforeReverseDenied);
    expect(beforeReverseDenied).toMatchObject({ status: 'posted', reversal_entries: '0' });

    useSession(actors.corrector.token);
    await expect(reverseSettlementAction(form({ settlementId, reversalReason: 'permission boundary validation reversal' }))).rejects.toThrow(/redirect:\/settlements\?reversed=[0-9a-f-]{36}/);
    const reversed = await settlementSnapshot(fixture.organizationId, settlementId);
    expect(reversed).toMatchObject({ status: 'corrected', posting_batches: '2', journal_entries: '2', reversal_entries: '1', financial_audit_events: '2' });
    useSession(null);
  });
});
