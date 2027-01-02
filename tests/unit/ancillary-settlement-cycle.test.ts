import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { activateSessionHarnessToken, arrangeAndActivateActorSession, arrangeRequestSessionToken, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';
import { createPassThroughCorrectionApprovalFixture } from './pass-through-correction-test-helper';
import { advanceAncillaryClassificationConfirmationAction, advancePassThroughCorrectionApprovalAction, approveSettlementAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction } from '@/lib/actions/settlements';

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

// 0307-genus harness completion: the actions under test write audit_events through
// production-correct paths whose post-0307 insert policy derives actor identity from the
// server-side session binding. The guard mock fabricates the in-process session object,
// but the DB derivation infrastructure is real — so the suite must arrange exactly what
// production login provides: a real auth_sessions row plus the served cookie token.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

let actorUserId = '';
let currentOrganizationIdForSession = '';
const actorSessionTokens = new Map<string, string>();

async function expectActionRedirect(action: (formData: FormData) => Promise<void>, formData: FormData, userId: string, path: string) {
  actorUserId = userId;
  // Lazily arrange the server-side session binding for each actor exactly as production
  // login would, then activate the actor's cookie token for this request — the same
  // browser-cookie texture a real multi-actor workflow carries.
  let token = actorSessionTokens.get(userId);
  if (!token) {
    token = await arrangeRequestSessionToken(currentOrganizationIdForSession, userId);
    actorSessionTokens.set(userId, token);
  }
  activateSessionHarnessToken(token);
  const echoMatch = path.match(/^(\/[a-z-]+\?(?:draft|approved|posted|reversed|reconciliationOpen|voided|freight|correctionApproval|classificationConfirmation|reconciliationException)=)/);
  if (echoMatch) {
    const prefix = (echoMatch[1] ?? '').replace(/[?/]/g, (c) => '\\' + c);
    await expect(action(formData)).rejects.toThrow(new RegExp(`redirect:${prefix}[0-9a-f-]{36}`));
    return;
  }
  await expect(action(formData)).rejects.toThrow(`redirect:${path}`);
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

async function arrangeDirectConsentSession(organizationId: string, contractorId: string) {
  const contractorUser = await migrationFixtureDb(async (db) => db.query<{ user_id: string }>(
    `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
    [organizationId, contractorId]
  ));
  if (!contractorUser.rows[0]) throw new Error('direct-consent arrangement requires a bound active contractor portal user');
  await arrangeAndActivateActorSession(organizationId, contractorUser.rows[0]!.user_id);
}

describe('ancillary charge settlement ledger cycles', () => {
  beforeEach(() => {
    actorUserId = '';
    activateSessionHarnessToken(null);
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: currentOrganizationId,
      session: { userId: actorUserId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));
  });

  let currentOrganizationId = '';
  const setOrganization = (organizationId: string) => {
    currentOrganizationId = organizationId;
    currentOrganizationIdForSession = organizationId;
  };

  it('preserves first-link immutability through settle, exact reversal, reopening, and re-settlement', async () => {
    const tag = suffix();
    const dayOffset = parseInt(tag, 16) % 340;
    const periodStart = addDays('2026-01-01', dayOffset);
    const periodEnd = addDays(periodStart, 6);
    const serviceDate = addDays(periodStart, 1);
    const organizationId = await firstOrganization();
    setOrganization(organizationId);
    const ownerId = await firstUser();

    const setup = await migrationFixtureDb(async (db) => {
      const contract = await db.query<{ id: string; contractor_id: string }>(
        `select ci.id,ci.contractor_id
           from contract_instances ci
           join purchase_schedules ps on ps.organization_id=ci.organization_id and ps.contract_instance_id=ci.id
          where ci.organization_id=$1
          order by ci.created_at limit 1`,
        [organizationId]
      );
      if (!contract.rows[0]) throw new Error('seed contract instance required');
      const contractInstanceId = contract.rows[0]!.id;
      const contractorId = contract.rows[0]!.contractor_id;
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const service = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic)
         values($1,$2,$3,'compliance_permit','Synthetic settlement cycle service',$4,false,'not_required',true,$5,now(),3000,'per_transaction','commercial_revenue',true) returning id`,
        [organizationId, `cycle-${tag}`, `Cycle service ${tag}`, entity.rows[0]!.id, ownerId]
      );
      const version = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
         values($1,$2,1,current_date,'approved_for_modeling',3000,'per_transaction','fixed_selling_price','synthetic cycle terms',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, hash64(`cycle-${tag}`), ownerId]
      );
      await arrangeDirectConsentSession(organizationId, contractorId);
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `cycle-${tag}` });
      const election = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true) returning id`,
        [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
      );
      const passService = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic)
         values($1,$2,$3,'compliance_permit','Synthetic pass-through settlement cycle service',$4,false,'not_required',true,$5,now(),700,'per_transaction','government_pass_through',true) returning id`,
        [organizationId, `pass-cycle-${tag}`, `Pass-through cycle service ${tag}`, entity.rows[0]!.id, ownerId]
      );
      const passVersion = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,government_fee_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
         values($1,$2,1,current_date,'approved_for_modeling',0,700,'per_transaction','pass_through_only','synthetic pass-through cycle terms',$3,$4,now()) returning id`,
        [organizationId, passService.rows[0]!.id, hash64(`pass-cycle-${tag}`), ownerId]
      );
      const passConsent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: passService.rows[0]!.id, priceVersionId: passVersion.rows[0]!.id, submittedBy: ownerId, tag: `pass-cycle-${tag}` });
      const passElection = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true) returning id`,
        [organizationId, contractorId, passService.rows[0]!.id, passVersion.rows[0]!.id, passConsent.evidenceReferenceId, passConsent.termsHash, JSON.stringify(passConsent.termsPayload), passConsent.termsCanonical, passConsent.requestKey]
      );
      const charge = await db.query<{ id: string }>(
        `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,source_reference,synthetic)
         values($1,$2,$3,$4,$5,$6,$8::date,3000,2000,'pending_authorization','Synthetic settlement cycle authorization',$7,true) returning id`,
        [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `CYCLE-INV-${tag}`, `cycle-charge-${tag}`, serviceDate]
      );
      const sharedJournalCharge = await db.query<{ id: string }>(
        `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,source_reference,synthetic)
         values($1,$2,$3,$4,$5,$6,$8::date,1000,500,'pending_authorization','Synthetic shared recognition journal authorization',$7,true) returning id`,
        [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `CYCLE-SHARED-INV-${tag}`, `cycle-shared-charge-${tag}`, serviceDate]
      );
      const passThroughCharge = await db.query<{ id: string }>(
        `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,commercial_revenue_cents,status,contractual_basis,source_reference,synthetic)
         values($1,$2,$3,$4,$5,$6,$8::date,700,700,0,'pending_authorization','Synthetic pass-through cycle authorization',$7,true) returning id`,
        [organizationId, passElection.rows[0]!.id, contractorId, passService.rows[0]!.id, entity.rows[0]!.id, `CYCLE-PASS-INV-${tag}`, `cycle-pass-charge-${tag}`, serviceDate]
      );
      await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=any($2::uuid[])`, [organizationId, [charge.rows[0]!.id, sharedJournalCharge.rows[0]!.id, passThroughCharge.rows[0]!.id]]);
      for (const [index, amount] of [650000, 600000].entries()) {
        await db.query(
          `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
           values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
          [organizationId, contractorId, contractInstanceId, `CYCLE-INITIAL-FREIGHT-${tag}-${index}`, addDays(periodStart, index), amount]
        );
      }

      const actorIds: string[] = [];
      // Enumeration-coherent repair (fixture-coherence sweep, class-(a)): the ratified AP
      // enumeration (adjudication-ap-enumeration-ratification-2026-12-27) assigns settlement.draft/
      // post + ledger.prepare/post to accounting, settlement.approve + financial.approval.review
      // to financial_controller, and financial.approval.approve to executive_management. The
      // masked-era arrangement roled every actor company_owner; owner omnipotence is terminated,
      // so the actors are recomposed to the ratified texture with a dedicated executive approver.
      const cycleActorRoles: Array<{ key: string; roleCode: string }> = [
        { key: 'prepare', roleCode: 'accounting' },
        { key: 'approve', roleCode: 'financial_controller' },
        { key: 'post', roleCode: 'accounting' },
        { key: 'financial-approve', roleCode: 'executive_management' }
      ];
      for (const { key: role, roleCode } of cycleActorRoles) {
        const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`synthetic.cycle.${role}.${tag}@example.invalid`, `Synthetic cycle ${role} ${tag}`]);
        await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, user.rows[0]!.id, roleCode]);
        for (const actionClass of ['financial_approval','legal_execution','administrative_configuration']) {
          await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [organizationId, user.rows[0]!.id, actionClass, 'totp']);
        }
        actorIds.push(user.rows[0]!.id);
      }
      return { contractInstanceId, contractorId, serviceId: service.rows[0]!.id, chargeId: charge.rows[0]!.id, passThroughChargeId: passThroughCharge.rows[0]!.id, actorIds };
    });

    const [preparer, approver, poster, financialApprover] = setup.actorIds;
    const draftInput = {
      contractorId: setup.contractorId,
      contractInstanceId: setup.contractInstanceId,
      periodStart,
      periodEnd
    };
    await expectActionRedirect(createSettlementDraftAction, settlementForm(draftInput), preparer!, '/settlements?draft=created');

    const firstStatement = await systemDb(async (db) => db.query<{ id: string; source_reference: string }>(
      `select id,source_reference from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and period_end=$4::date order by created_at desc limit 1`,
      [organizationId, setup.contractorId, periodStart, periodEnd]
    ));
    const firstSettlementId = firstStatement.rows[0]!.id;
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: firstSettlementId }), approver!, '/settlements?approved=1');
    await expectActionRedirect(postSettlementAction, settlementForm({ settlementId: firstSettlementId }), poster!, '/settlements?posted=1');

    const firstLinkage = await systemDb(async (db) => db.query<{ status: string; settlement_line_id: string; journal_entry_id: string; reversal_journal_entry_id: string | null; links: string }>(
      `select charge.status,charge.settlement_line_id::text,charge.journal_entry_id::text,charge.reversal_journal_entry_id::text,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id) links
         from ancillary_service_charge_events charge where organization_id=$1 and id=$2`,
      [organizationId, setup.chargeId]
    ));
    expect(firstLinkage.rows[0]).toMatchObject({ status: 'settled', reversal_journal_entry_id: null, links: '2' });
    const firstSettlementLineId = firstLinkage.rows[0]!.settlement_line_id;
    const firstJournalEntryId = firstLinkage.rows[0]!.journal_entry_id;

    const independentReversalId = await systemDb(async (db) => {
      const original = await db.query<{ legal_entity_id: string; posting_batch_id: string }>(
        `select legal_entity_id,posting_batch_id from journal_entries where organization_id=$1 and id=$2`,
        [organizationId, firstJournalEntryId]
      );
      const actors = await db.query<{ prepared_by: string; approved_by: string }>(
        `select prepared_by,approved_by from posting_batches where organization_id=$1 and id=$2`,
        [organizationId, original.rows[0]!.posting_batch_id]
      );
      const period = await db.query<{ id: string }>(
        `select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3::date and period_end>=$3::date and status='open' limit 1`,
        [organizationId, original.rows[0]!.legal_entity_id, periodEnd]
      );
      const batch = await db.query<{ id: string }>(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'ancillary_revenue_recognition',$3,'approved',$4,$5,true) returning id`,
        [organizationId, original.rows[0]!.legal_entity_id, `independent-recognition-reversal-${tag}`, actors.rows[0]!.prepared_by, actors.rows[0]!.approved_by]
      );
      const lines = await db.query<{ ledger_account_id: string; contractor_id: string | null; debit_cents: string; credit_cents: string; memo: string | null }>(
        `select ledger_account_id,contractor_id,debit_cents::text,credit_cents::text,memo from journal_lines where organization_id=$1 and journal_entry_id=$2`,
        [organizationId, firstJournalEntryId]
      );
      const reversedLines = lines.rows.map((line) => ({ ledger_account_id: line.ledger_account_id, contractor_id: line.contractor_id, debit_cents: Number(line.credit_cents), credit_cents: Number(line.debit_cents), memo: `Independent recognition reversal: ${line.memo ?? 'recognition line'}` }));
      const posted = await db.query<{ post_journal_entry: string }>(
        `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) as post_journal_entry`,
        [organizationId, original.rows[0]!.legal_entity_id, batch.rows[0]!.id, period.rows[0]!.id, periodEnd, `Independent ancillary recognition reversal ${tag}`, JSON.stringify(reversedLines), poster!, firstJournalEntryId]
      );
      await db.query(`update journal_entries set status='reversed' where organization_id=$1 and id=$2`, [organizationId, firstJournalEntryId]);
      return posted.rows[0]!.post_journal_entry;
    });

    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,revision_identifier,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,'revised',$5::date,625000,0,2100,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, setup.contractorId, setup.contractInstanceId, `CYCLE-INITIAL-FREIGHT-${tag}-0`, addDays(periodStart, 0)]
    ));

    await systemDb(async (db) => db.query(
      `update freight_transactions replacement
          set created_at=original.created_at-interval '1 day'
         from freight_transactions original
        where replacement.organization_id=$1 and original.organization_id=$1
          and replacement.external_record_id=$2 and original.external_record_id=$2
          and replacement.revision_identifier='revised' and original.revision_identifier='original'`,
      [organizationId, `CYCLE-INITIAL-FREIGHT-${tag}-0`]
    ));

    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: firstSettlementId, reversalReason: 'synthetic unapproved pass-through reversal validation' }), poster!, '/settlements?error=pass-through-lineage-required');
    const correctionInput = { chargeEventId: setup.passThroughChargeId, cycleNumber: '1', settlementStatementId: firstSettlementId };
    await expectActionRedirect(advancePassThroughCorrectionApprovalAction, settlementForm({ ...correctionInput, correctionEventType: 'prepared', correctionApprovalRequestKey: `ptc-prepare-first-${tag}` }), preparer!, '/settlements?correctionApproval=recorded');
    await expectActionRedirect(advancePassThroughCorrectionApprovalAction, settlementForm({ ...correctionInput, correctionEventType: 'reviewed', correctionApprovalRequestKey: `ptc-review-first-${tag}`, correctionDecisionReason: 'synthetic pass-through correction reviewed' }), approver!, '/settlements?correctionApproval=recorded');
    await expectActionRedirect(advancePassThroughCorrectionApprovalAction, settlementForm({ ...correctionInput, correctionEventType: 'approved', correctionApprovalRequestKey: `ptc-approve-first-${tag}`, correctionDecisionReason: 'synthetic pass-through correction approved' }), financialApprover!, '/settlements?correctionApproval=recorded');
    const approvedArtifact = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from ancillary_charge_correction_artifacts where organization_id=$1 and charge_event_id=$2 and artifact_type='pass_through_reopening' and cycle_number=1`,
      [organizationId, setup.passThroughChargeId]
    ));
    expect(approvedArtifact.rows[0]?.count).toBe('1');
    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: firstSettlementId, reversalReason: 'synthetic exact reversal cycle validation' }), poster!, '/settlements?reversed=1');

    const reopened = await systemDb(async (db) => db.query<{ status: string; settlement_line_id: string; journal_entry_id: string; reversal_journal_entry_id: string; reversal_links: string }>(
      `select charge.status,charge.settlement_line_id::text,charge.journal_entry_id::text,charge.reversal_journal_entry_id::text,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='reversal_journal_entry' and link.cycle_number=1) reversal_links
         from ancillary_service_charge_events charge where organization_id=$1 and id=$2`,
      [organizationId, setup.chargeId]
    ));
    expect(reopened.rows[0]).toMatchObject({ status: 'authorized', settlement_line_id: firstSettlementLineId, journal_entry_id: firstJournalEntryId, reversal_links: '1' });
    expect(reopened.rows[0]!.reversal_journal_entry_id).toBe(independentReversalId);
    const passThroughReopened = await systemDb(async (db) => db.query<{ status: string; journal_entry_id: string | null; settlement_links: string; journal_links: string }>(
      `select charge.status,charge.journal_entry_id::text,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='settlement_line') settlement_links,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='journal_entry') journal_links
         from ancillary_service_charge_events charge where organization_id=$1 and id=$2`,
      [organizationId, setup.passThroughChargeId]
    ));
    expect(passThroughReopened.rows[0]).toMatchObject({ status: 'authorized', journal_entry_id: null, settlement_links: '1', journal_links: '0' });
    const correctionArtifacts = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from ancillary_charge_correction_artifacts where organization_id=$1 and charge_event_id=$2 and artifact_type='pass_through_reopening' and cycle_number=1`,
      [organizationId, setup.passThroughChargeId]
    ));
    expect(correctionArtifacts.rows[0]?.count).toBe('1');

    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,500000,0,2100,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, setup.contractorId, setup.contractInstanceId, `CYCLE-FREIGHT-${tag}`, addDays(periodStart, 3)]
    ));
    await expectActionRedirect(createSettlementDraftAction, settlementForm(draftInput), preparer!, '/settlements?draft=created');

    const secondStatement = await systemDb(async (db) => db.query<{ id: string; source_reference: string }>(
      `select id,source_reference from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and period_end=$4::date order by created_at desc limit 1`,
      [organizationId, setup.contractorId, periodStart, periodEnd]
    ));
    expect(secondStatement.rows[0]!.source_reference).toContain('-reissue-2');
    const secondSettlementId = secondStatement.rows[0]!.id;
    const reissuedFreight = await systemDb(async (db) => db.query<{ external_record_id: string; revision_identifier: string }>(
      `select external_record_id,revision_identifier from freight_transactions where organization_id=$1 and settlement_statement_id=$2 and external_record_id like $3 order by external_record_id,revision_identifier`,
      [organizationId, secondSettlementId, `CYCLE-%${tag}%`]
    ));
    expect(reissuedFreight.rows).toEqual([
      { external_record_id: `CYCLE-FREIGHT-${tag}`, revision_identifier: 'original' },
      { external_record_id: `CYCLE-INITIAL-FREIGHT-${tag}-0`, revision_identifier: 'revised' },
      { external_record_id: `CYCLE-INITIAL-FREIGHT-${tag}-1`, revision_identifier: 'original' }
    ]);
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: secondSettlementId }), approver!, '/settlements?approved=1');
    await expectActionRedirect(postSettlementAction, settlementForm({ settlementId: secondSettlementId }), poster!, '/settlements?posted=1');

    await expect(systemDb(async (db) => db.query(
      `update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`,
      [organizationId, setup.chargeId]
    ))).rejects.toThrow(/settlement reopening requires a linked posted reversal journal/);

    const finalState = await systemDb(async (db) => db.query<{
      status: string;
      settlement_line_id: string;
      journal_entry_id: string;
      reversal_journal_entry_id: string;
      cycles: Array<{ link_type: string; cycle_number: number; target: string }>;
    }>(
      `select charge.status,charge.settlement_line_id::text,charge.journal_entry_id::text,charge.reversal_journal_entry_id::text,
              (select jsonb_agg(jsonb_build_object('link_type',link.link_type,'cycle_number',link.cycle_number,'target',coalesce(link.settlement_line_id::text,link.journal_entry_id::text,link.reversal_journal_entry_id::text,link.document_object_id::text)) order by link.cycle_number,link.link_type)::text
                 from ancillary_charge_ledger_links link
                where link.organization_id=charge.organization_id and link.charge_event_id=charge.id) cycles
         from ancillary_service_charge_events charge where organization_id=$1 and id=$2`,
      [organizationId, setup.chargeId]
    ));
    const row = finalState.rows[0]!;
    expect(row.status).toBe('settled');
    expect(row.settlement_line_id).toBe(firstSettlementLineId);
    expect(row.journal_entry_id).toBe(firstJournalEntryId);
    const cycles = typeof row.cycles === 'string' ? JSON.parse(row.cycles) as Array<{ link_type: string; cycle_number: number; target: string }> : row.cycles;
    expect(cycles.filter((link) => link.link_type === 'settlement_line')).toHaveLength(2);
    expect(cycles.filter((link) => link.link_type === 'journal_entry')).toHaveLength(2);
    expect(cycles.filter((link) => link.link_type === 'reversal_journal_entry')).toHaveLength(1);
    expect(new Set(cycles.filter((link) => link.link_type === 'journal_entry').map((link) => link.target)).size).toBe(2);
    const passThroughFinal = await systemDb(async (db) => db.query<{ status: string; settlement_links: string; journal_links: string }>(
      `select charge.status,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='settlement_line') settlement_links,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='journal_entry') journal_links
         from ancillary_service_charge_events charge where organization_id=$1 and id=$2`,
      [organizationId, setup.passThroughChargeId]
    ));
    expect(passThroughFinal.rows[0]).toMatchObject({ status: 'settled', settlement_links: '2', journal_links: '0' });

    await systemDb(async (db) => createPassThroughCorrectionApprovalFixture(db, {
      organizationId,
      chargeEventId: setup.passThroughChargeId,
      cycleNumber: 2,
      settlementStatementId: secondSettlementId,
      preparedBy: preparer!,
      reviewedBy: approver!,
      approvedBy: financialApprover!,
      tag: `second-${tag}`
    }));
    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: secondSettlementId, reversalReason: 'synthetic reissue reversal validation' }), poster!, '/settlements?reversed=1');
    const revisionState = await systemDb(async (db) => db.query<{ revision_identifier: string; status: string; settlement_statement_id: string | null }>(
      `select revision_identifier,status,settlement_statement_id::text from freight_transactions
        where organization_id=$1 and external_record_id=$2 order by revision_application_sequence`,
      [organizationId, `CYCLE-INITIAL-FREIGHT-${tag}-0`]
    ));
    expect(revisionState.rows).toEqual([
      { revision_identifier: 'original', status: 'settled', settlement_statement_id: firstSettlementId },
      { revision_identifier: 'revised', status: 'approved_for_settlement', settlement_statement_id: null }
    ]);
  });

  it('requires management-confirmed classification before legacy pass-through correction artifacts', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    setOrganization(organizationId);
    const ownerId = await firstUser();
    const fixture = await migrationFixtureDb(async (db) => {
      const contract = await db.query<{ contractor_id: string }>(`select contractor_id from contract_instances ci join purchase_schedules ps on ps.organization_id=ci.organization_id and ps.contract_instance_id=ci.id where ci.organization_id=$1 order by ci.created_at limit 1`, [organizationId]);
      const contractorId = contract.rows[0]!.contractor_id;
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const service = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,classification_provenance,synthetic)
         values($1,$2,$3,'compliance_permit','Synthetic inferred legacy pass-through service',$4,false,'not_required',true,$5,now(),700,'per_transaction','government_pass_through','inferred_legacy',true) returning id`,
        [organizationId, `legacy-pass-${tag}`, `Legacy pass ${tag}`, entity.rows[0]!.id, ownerId]
      );
      const version = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,government_fee_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
         values($1,$2,1,current_date,'approved_for_modeling',0,700,'per_transaction','pass_through_only','synthetic inferred legacy terms',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, hash64(`legacy-pass-${tag}`), ownerId]
      );
      await arrangeDirectConsentSession(organizationId, contractorId);
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `legacy-pass-${tag}` });
      const election = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true) returning id`,
        [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
      );
      const charge = await db.query<{ id: string }>(
        `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,commercial_revenue_cents,status,contractual_basis,synthetic)
         values($1,$2,$3,$4,$5,$6,current_date,700,700,0,'authorized','synthetic inferred legacy pass-through authorization',true) returning id`,
        [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `LEGACY-PASS-${tag}`]
      );
      const statement = await db.query<{ id: string }>(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,synthetic) values($1,$2,$3::date,$3::date,'posted',true) returning id`, [organizationId, contractorId, addDays('1950-01-02', parseInt(tag, 16) % 20000)]);
      const line = await db.query<{ id: string }>(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,ancillary_service_charge_event_id,waterfall_tier) values($1,$2,'ancillary_service_charge','synthetic inferred legacy pass-through line',-700,'synthetic inferred legacy authorization',$3,'ancillary_optional_services') returning id`, [organizationId, statement.rows[0]!.id, charge.rows[0]!.id]);
      await db.query(`insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',1,$3,true)`, [organizationId, charge.rows[0]!.id, line.rows[0]!.id]);
      const actorIds: string[] = [];
      // Enumeration-coherent repair (fixture-coherence sweep, class-(a)): same ratified-enumeration
      // recomposition as the settlement-cycle fixture — correction-chain prepare/review/approve map
      // to accounting/financial_controller/executive_management respectively.
      const legacyActorRoles: Array<{ key: string; roleCode: string }> = [
        { key: 'prepare', roleCode: 'accounting' },
        { key: 'approve', roleCode: 'financial_controller' },
        { key: 'post', roleCode: 'accounting' },
        { key: 'financial-approve', roleCode: 'executive_management' }
      ];
      for (const { key: role, roleCode } of legacyActorRoles) {
        const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`synthetic.legacy.${role}.${tag}@example.invalid`, `Synthetic legacy ${role} ${tag}`]);
        await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, user.rows[0]!.id, roleCode]);
        actorIds.push(user.rows[0]!.id);
      }
      return { chargeId: charge.rows[0]!.id, contractorId, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id, settlementId: statement.rows[0]!.id, settlementLineId: line.rows[0]!.id, actorIds };
    });
    await expect(systemDb(async (db) => db.query(
      `update ancillary_service_catalog set revenue_classification='commercial_revenue' where organization_id=$1 and id=(select service_catalog_id from ancillary_service_charge_events where organization_id=$1 and id=$2)`,
      [organizationId, fixture.chargeId]
    ), process.env.MIGRATION_DATABASE_URL)).rejects.toThrow(/revenue classification is immutable/);
    await expect(systemDb(async (db) => db.query(
      `update ancillary_service_charge_events set revenue_classification='commercial_revenue' where organization_id=$1 and id=$2`,
      [organizationId, fixture.chargeId]
    ), process.env.MIGRATION_DATABASE_URL)).rejects.toThrow(/revenue classification snapshot is immutable/);

    const mismatchedConsent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId, contractorId: fixture.contractorId, serviceId: fixture.serviceId, priceVersionId: fixture.versionId, submittedBy: ownerId, tag: `legacy-pass-mismatch-${tag}` }));
    const mismatchedPayload = structuredClone(mismatchedConsent.termsPayload) as { service: { revenueClassification: string } };
    mismatchedPayload.service.revenueClassification = 'commercial_revenue';
    await expect(systemDb(async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true)`,
      [organizationId, fixture.contractorId, fixture.serviceId, fixture.versionId, mismatchedConsent.evidenceReferenceId, mismatchedConsent.termsHash, JSON.stringify(mismatchedPayload), mismatchedConsent.termsCanonical, mismatchedConsent.requestKey]
    ))).rejects.toThrow(/not bound to the current revenue classification/);

    const [preparer, approver, poster, financialApprover] = fixture.actorIds;
    const correctionApproval = await systemDb(async (db) => createPassThroughCorrectionApprovalFixture(db, {
      organizationId,
      chargeEventId: fixture.chargeId,
      cycleNumber: 1,
      settlementStatementId: fixture.settlementId,
      preparedBy: preparer!,
      reviewedBy: approver!,
      approvedBy: financialApprover!,
      tag: `legacy-reopen-${tag}`
    }));
    const attestation = {
      chargeEventId: fixture.chargeId,
      cycleNumber: 1,
      settlementLineId: fixture.settlementLineId,
      settlementStatementId: fixture.settlementId,
      revenueClassification: 'government_pass_through',
      zeroRecognition: true
    };
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_correction_artifacts(organization_id,charge_event_id,cycle_number,artifact_type,classification_snapshot,cycle_attestation,reason,approval_event_id,created_by,synthetic)
       values($1,$2,1,'pass_through_reopening','government_pass_through',$3::jsonb,'synthetic unconfirmed legacy correction',$4,$5,true)`,
      [organizationId, fixture.chargeId, JSON.stringify(attestation), correctionApproval.approvalEventId, ownerId]
    ), process.env.MIGRATION_DATABASE_URL)).rejects.toThrow(/management-approved classification confirmation/);

    const confirmationInput = { chargeEventId: fixture.chargeId };
    await expectActionRedirect(advanceAncillaryClassificationConfirmationAction, settlementForm({ ...confirmationInput, correctionEventType: 'prepared', correctionApprovalRequestKey: `ptcc-prepare-${tag}` }), preparer!, '/settlements?classificationConfirmation=recorded');
    await expectActionRedirect(advanceAncillaryClassificationConfirmationAction, settlementForm({ ...confirmationInput, correctionEventType: 'reviewed', correctionApprovalRequestKey: `ptcc-review-${tag}`, correctionDecisionReason: 'legacy classification reviewed' }), approver!, '/settlements?classificationConfirmation=recorded');
    await expectActionRedirect(advanceAncillaryClassificationConfirmationAction, settlementForm({ ...confirmationInput, correctionEventType: 'approved', correctionApprovalRequestKey: `ptcc-approve-${tag}`, correctionDecisionReason: 'legacy classification confirmed' }), financialApprover!, '/settlements?classificationConfirmation=recorded');
    await systemDb(async (db) => db.query(
      `insert into ancillary_charge_correction_artifacts(organization_id,charge_event_id,cycle_number,artifact_type,classification_snapshot,cycle_attestation,reason,approval_event_id,created_by,synthetic)
       values($1,$2,1,'pass_through_reopening','government_pass_through',$3::jsonb,'synthetic confirmed legacy correction',$4,$5,true)`,
      [organizationId, fixture.chargeId, JSON.stringify(attestation), correctionApproval.approvalEventId, ownerId]
    ), process.env.MIGRATION_DATABASE_URL);
    const fabricatedAttestation = { ...attestation, settlementLineId: '00000000-0000-0000-0000-000000000000' };
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_correction_artifacts(organization_id,charge_event_id,cycle_number,artifact_type,classification_snapshot,cycle_attestation,reason,approval_event_id,created_by,synthetic)
       values($1,$2,1,'pass_through_reopening','government_pass_through',$3::jsonb,'synthetic fabricated correction attestation',$4,$5,true)`,
      [organizationId, fixture.chargeId, JSON.stringify(fabricatedAttestation), correctionApproval.approvalEventId, ownerId]
    ), process.env.MIGRATION_DATABASE_URL)).rejects.toThrow(/recomputed ledger lineage/);

    await expect(systemDb(async (db) => db.query(
      `update ancillary_charge_correction_artifacts set reason='mutated' where organization_id=$1 and charge_event_id=$2`,
      [organizationId, fixture.chargeId]
    ), process.env.MIGRATION_DATABASE_URL)).rejects.toThrow(/append-only|cannot be updated|cannot be deleted/i);
    await expect(systemDb(async (db) => db.query(
      `delete from ancillary_charge_correction_artifacts where organization_id=$1 and charge_event_id=$2`,
      [organizationId, fixture.chargeId]
    ), process.env.MIGRATION_DATABASE_URL)).rejects.toThrow(/append-only|cannot be updated|cannot be deleted/i);

    const anonymousVisibility = await withDbContext({ actorType: 'anonymous', organizationId }, async (db) => db.query<{ count: string }>(
      `select count(*)::text count from ancillary_charge_correction_artifacts where organization_id=$1 and charge_event_id=$2`,
      [organizationId, fixture.chargeId]
    ));
    expect(anonymousVisibility.rows[0]?.count).toBe('0');
    const artifacts = await systemDb(async (db) => db.query<{ artifact_type: string }>(
      `select artifact_type from ancillary_charge_correction_artifacts where organization_id=$1 and charge_event_id=$2 order by created_at`,
      [organizationId, fixture.chargeId]
    ));
    expect(artifacts.rows.map((row) => row.artifact_type)).toEqual(['classification_confirmation', 'pass_through_reopening']);
  });

  it('enforces append-only linkage rows, target validation, and management-only visibility', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const contractorId = await systemDb(async (db) => (await db.query<{ contractor_id: string }>(`select contractor_id from contract_instances ci join purchase_schedules ps on ps.organization_id=ci.organization_id and ps.contract_instance_id=ci.id where ci.organization_id=$1 order by ci.created_at limit 1`, [organizationId])).rows[0]!.contractor_id);
    const ownerId = await firstUser();
    const fixture = await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const service = await db.query<{ id: string }>(`insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,revenue_classification,synthetic) values($1,$2,$3,'other','synthetic link negative service',$4,false,'not_required',true,$5,now(),'commercial_revenue',true) returning id`, [organizationId, `links-${tag}`, `Links ${tag}`, entity.rows[0]!.id, ownerId]);
      const version = await db.query<{ id: string }>(`insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,billing_frequency,pricing_mode,version_hash,approved_by,approved_at) values($1,$2,1,current_date,'approved_for_modeling','per_transaction','fixed_selling_price',$3,$4,now()) returning id`, [organizationId, service.rows[0]!.id, hash64(`links-${tag}`), ownerId]);
      await arrangeDirectConsentSession(organizationId, contractorId);
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `links-${tag}` });
      const election = await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true) returning id`, [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]);
      const charge = await db.query<{ id: string }>(`insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,synthetic) values($1,$2,$3,$4,$5,$6,current_date,1000,1000,'pending_authorization','synthetic linkage negative basis',true) returning id`, [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `LINK-NEG-${tag}`]);
      const statement = await db.query<{ id: string }>(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,synthetic) values($1,$2,$3::date,$3::date,'draft',true) returning id`, [organizationId, contractorId, addDays('1950-01-02', (parseInt(tag, 16) % 20000) + 7)]);
      const line = await db.query<{ id: string }>(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,ancillary_service_charge_event_id,waterfall_tier) values($1,$2,'ancillary_service_charge','synthetic link validation',-1000,'synthetic linkage negative authorization',$3,'ancillary_optional_services') returning id`, [organizationId, statement.rows[0]!.id, charge.rows[0]!.id]);
      return { chargeId: charge.rows[0]!.id, settlementLineId: line.rows[0]!.id, electionId: election.rows[0]!.id, serviceId: service.rows[0]!.id, entityId: entity.rows[0]!.id };
    });

    await systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',1,$3,true)`,
      [organizationId, fixture.chargeId, fixture.settlementLineId]
    ));
    await expect(systemDb(async (db) => db.query(`update ancillary_charge_ledger_links set cycle_number=2 where organization_id=$1 and charge_event_id=$2`, [organizationId, fixture.chargeId]))).rejects.toThrow(/append-only|cannot be updated|cannot be deleted|permission denied for table ancillary_charge_ledger_links/i);
    await expect(systemDb(async (db) => db.query(`delete from ancillary_charge_ledger_links where organization_id=$1 and charge_event_id=$2`, [organizationId, fixture.chargeId]))).rejects.toThrow(/append-only|cannot be updated|cannot be deleted|permission denied for table ancillary_charge_ledger_links/i);
    const unrelatedSettlementLineId = await systemDb(async (db) => {
      const statement = await db.query<{ id: string }>(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,synthetic) values($1,$2,$3::date,$3::date,'draft',true) returning id`, [organizationId, contractorId, addDays('1950-01-02', (parseInt(tag, 16) % 20000) + 14)]);
      return (await db.query<{ id: string }>(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,waterfall_tier) values($1,$2,'adjustment_debit','unrelated synthetic settlement line',-1000,'unrelated synthetic linkage authorization','chargebacks_and_other_debits') returning id`, [organizationId, statement.rows[0]!.id])).rows[0]!.id;
    });
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',2,$3,true)`,
      [organizationId, fixture.chargeId, unrelatedSettlementLineId]
    ))).rejects.toThrow(/must reference a settlement line for the same charge/);
    const draftJournalId = await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and status='open' order by period_start limit 1`, [organizationId, entity.rows[0]!.id]);
      const batch = await db.query<{ id: string }>(`insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,synthetic) values($1,$2,'synthetic_link_validation',$3,'draft',true) returning id`, [organizationId, entity.rows[0]!.id, `link-negative-${tag}`]);
      return (await db.query<{ id: string }>(`insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo) values($1,$2,$3,$4,current_date,'draft','synthetic draft journal negative') returning id`, [organizationId, entity.rows[0]!.id, batch.rows[0]!.id, period.rows[0]!.id])).rows[0]!.id;
    });
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,journal_entry_id,synthetic) values($1,$2,'journal_entry',1,$3,true)`,
      [organizationId, fixture.chargeId, draftJournalId]
    ))).rejects.toThrow(/posted or reversed recognition journal/);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,journal_entry_id,synthetic) values($1,$2,'journal_entry',1,$3,true)`,
      [organizationId, fixture.chargeId, fixture.settlementLineId]
    ))).rejects.toThrow(/foreign key|violates check|journal_entries|posted or reversed recognition journal/);
    await systemDb(async (db) => {
      const account = await db.query<{ id: string }>(`select id from ledger_accounts where organization_id=$1 order by created_at limit 1`, [organizationId]);
      await db.query(`insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,debit_cents,credit_cents) values($1,$2,$3,100,0),($1,$2,$3,0,100)`, [organizationId, draftJournalId, account.rows[0]!.id]);
      await db.query(`update journal_entries set status='posted',posted_at=now(),posted_by=$2 where organization_id=$1 and id=$3`, [organizationId, ownerId, draftJournalId]);
    });
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,reversal_journal_entry_id,synthetic) values($1,$2,'reversal_journal_entry',1,$3,true)`,
      [organizationId, fixture.chargeId, draftJournalId]
    ))).rejects.toThrow(/requires an original journal link for the same cycle/);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',3,$3,true)`,
      [organizationId, fixture.chargeId, fixture.settlementLineId]
    ))).rejects.toThrow(/cycles must increment sequentially/);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',1,$3,true)`,
      [organizationId, fixture.chargeId, fixture.settlementLineId]
    ))).rejects.toThrow(/duplicate key|cycles must increment sequentially/);
    const contractorVisibility = await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) =>
      db.query<{ count: string }>(`select count(*)::text count from ancillary_charge_ledger_links`)
    );
    expect(contractorVisibility.rows[0]!.count).toBe('0');
    const anonymousVisibility = await withDbContext({ actorType: 'anonymous', organizationId }, async (db) =>
      db.query<{ count: string }>(`select count(*)::text count from ancillary_charge_ledger_links`)
    );
    expect(anonymousVisibility.rows[0]!.count).toBe('0');
    const unlinkedFixture = await systemDb(async (db) => {
      const charge = await db.query<{ id: string }>(`insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,synthetic) values($1,$2,$3,$4,$5,$6,current_date,1000,1000,'pending_authorization','synthetic anonymous linkage negative basis',true) returning id`, [organizationId, fixture.electionId, contractorId, fixture.serviceId, fixture.entityId, `LINK-ANON-${tag}`]);
      const statement = await db.query<{ id: string }>(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,synthetic) values($1,$2,$3::date,$3::date,'draft',true) returning id`, [organizationId, contractorId, addDays('1950-01-02', (parseInt(tag, 16) % 20000) + 21)]);
      const line = await db.query<{ id: string }>(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,ancillary_service_charge_event_id,waterfall_tier) values($1,$2,'ancillary_service_charge','synthetic anonymous link validation',-1000,'synthetic anonymous linkage authorization',$3,'ancillary_optional_services') returning id`, [organizationId, statement.rows[0]!.id, charge.rows[0]!.id]);
      return { chargeId: charge.rows[0]!.id, settlementLineId: line.rows[0]!.id };
    });
    await expect(withDbContext({ actorType: 'anonymous', organizationId }, async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',1,$3,true)`,
      [organizationId, unlinkedFixture.chargeId, unlinkedFixture.settlementLineId]
    ))).rejects.toThrow(/row-level security|permission denied/);
  });
});
