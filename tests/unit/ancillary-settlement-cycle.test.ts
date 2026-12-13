import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';
import { approveSettlementAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction } from '@/lib/actions/settlements';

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

let actorUserId = '';

async function expectActionRedirect(action: (formData: FormData) => Promise<void>, formData: FormData, userId: string, path: string) {
  actorUserId = userId;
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

describe('ancillary charge settlement ledger cycles', () => {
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

  let currentOrganizationId = '';

  it('preserves first-link immutability through settle, exact reversal, reopening, and re-settlement', async () => {
    const tag = suffix();
    const dayOffset = parseInt(tag, 16) % 340;
    const periodStart = addDays('2026-01-01', dayOffset);
    const periodEnd = addDays(periodStart, 6);
    const serviceDate = addDays(periodStart, 1);
    const organizationId = await firstOrganization();
    currentOrganizationId = organizationId;
    const ownerId = await firstUser();

    const setup = await systemDb(async (db) => {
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
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,synthetic)
         values($1,$2,$3,'compliance_permit','Synthetic settlement cycle service',$4,false,'not_required',true,$5,now(),3000,'per_transaction',true) returning id`,
        [organizationId, `cycle-${tag}`, `Cycle service ${tag}`, entity.rows[0]!.id, ownerId]
      );
      const version = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
         values($1,$2,1,current_date,'approved_for_modeling',3000,'per_transaction','fixed_selling_price','synthetic cycle terms',$3,$4,now()) returning id`,
        [organizationId, service.rows[0]!.id, hash64(`cycle-${tag}`), ownerId]
      );
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `cycle-${tag}` });
      const election = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true) returning id`,
        [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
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
        [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `CYCLE-PASS-INV-${tag}`, `cycle-pass-charge-${tag}`, serviceDate]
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
      for (const role of ['prepare', 'approve', 'post']) {
        const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`synthetic.cycle.${role}.${tag}@example.invalid`, `Synthetic cycle ${role} ${tag}`]);
        await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'company_owner','organization',$1)`, [organizationId, user.rows[0]!.id]);
        actorIds.push(user.rows[0]!.id);
      }
      return { contractInstanceId, contractorId, serviceId: service.rows[0]!.id, chargeId: charge.rows[0]!.id, passThroughChargeId: passThroughCharge.rows[0]!.id, actorIds };
    });

    const [preparer, approver, poster] = setup.actorIds;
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

    await expectActionRedirect(reverseSettlementAction, settlementForm({ settlementId: firstSettlementId, reversalReason: 'synthetic exact reversal cycle validation' }), poster!, '/settlements?reversed=1');

    const reopened = await systemDb(async (db) => db.query<{ status: string; settlement_line_id: string; journal_entry_id: string; reversal_journal_entry_id: string; reversal_links: string }>(
      `select charge.status,charge.settlement_line_id::text,charge.journal_entry_id::text,charge.reversal_journal_entry_id::text,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='reversal_journal_entry' and link.cycle_number=1) reversal_links
         from ancillary_service_charge_events charge where organization_id=$1 and id=$2`,
      [organizationId, setup.chargeId]
    ));
    expect(reopened.rows[0]).toMatchObject({ status: 'authorized', settlement_line_id: firstSettlementLineId, journal_entry_id: firstJournalEntryId, reversal_links: '1' });
    expect(reopened.rows[0]!.reversal_journal_entry_id).toBeTruthy();
    const passThroughReopened = await systemDb(async (db) => db.query<{ status: string; journal_entry_id: string | null; settlement_links: string; journal_links: string }>(
      `select charge.status,charge.journal_entry_id::text,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='settlement_line') settlement_links,
              (select count(*)::text from ancillary_charge_ledger_links link where link.organization_id=charge.organization_id and link.charge_event_id=charge.id and link.link_type='journal_entry') journal_links
         from ancillary_service_charge_events charge where organization_id=$1 and id=$2`,
      [organizationId, setup.passThroughChargeId]
    ));
    expect(passThroughReopened.rows[0]).toMatchObject({ status: 'authorized', journal_entry_id: null, settlement_links: '1', journal_links: '0' });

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

  it('enforces append-only linkage rows, target validation, and management-only visibility', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const contractorId = await systemDb(async (db) => (await db.query<{ contractor_id: string }>(`select contractor_id from contract_instances where organization_id=$1 limit 1`, [organizationId])).rows[0]!.contractor_id);
    const ownerId = await firstUser();
    const fixture = await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const service = await db.query<{ id: string }>(`insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,synthetic) values($1,$2,$3,'other','synthetic link negative service',$4,false,'not_required',true,$5,now(),true) returning id`, [organizationId, `links-${tag}`, `Links ${tag}`, entity.rows[0]!.id, ownerId]);
      const version = await db.query<{ id: string }>(`insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,billing_frequency,pricing_mode,version_hash,approved_by,approved_at) values($1,$2,1,current_date,'approved_for_modeling','per_transaction','fixed_selling_price',$3,$4,now()) returning id`, [organizationId, service.rows[0]!.id, hash64(`links-${tag}`), ownerId]);
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `links-${tag}` });
      const election = await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true) returning id`, [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]);
      const charge = await db.query<{ id: string }>(`insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,synthetic) values($1,$2,$3,$4,$5,$6,current_date,1000,1000,'pending_authorization','synthetic linkage negative basis',true) returning id`, [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `LINK-NEG-${tag}`]);
      const statement = await db.query<{ id: string }>(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,synthetic) values($1,$2,current_date,current_date,'draft',true) returning id`, [organizationId, contractorId]);
      const line = await db.query<{ id: string }>(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,ancillary_service_charge_event_id) values($1,$2,'ancillary_service_charge','synthetic link validation',-1000,'synthetic linkage negative authorization',$3) returning id`, [organizationId, statement.rows[0]!.id, charge.rows[0]!.id]);
      return { chargeId: charge.rows[0]!.id, settlementLineId: line.rows[0]!.id, electionId: election.rows[0]!.id, serviceId: service.rows[0]!.id, entityId: entity.rows[0]!.id };
    });

    await systemDb(async (db) => db.query(
      `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',1,$3,true)`,
      [organizationId, fixture.chargeId, fixture.settlementLineId]
    ));
    await expect(systemDb(async (db) => db.query(`update ancillary_charge_ledger_links set cycle_number=2 where organization_id=$1 and charge_event_id=$2`, [organizationId, fixture.chargeId]))).rejects.toThrow(/append-only|cannot be updated|cannot be deleted|permission denied for table ancillary_charge_ledger_links/i);
    await expect(systemDb(async (db) => db.query(`delete from ancillary_charge_ledger_links where organization_id=$1 and charge_event_id=$2`, [organizationId, fixture.chargeId]))).rejects.toThrow(/append-only|cannot be updated|cannot be deleted|permission denied for table ancillary_charge_ledger_links/i);
    const unrelatedSettlementLineId = await systemDb(async (db) => {
      const statement = await db.query<{ id: string }>(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,synthetic) values($1,$2,current_date,current_date,'draft',true) returning id`, [organizationId, contractorId]);
      return (await db.query<{ id: string }>(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis) values($1,$2,'adjustment_debit','unrelated synthetic settlement line',-1000,'unrelated synthetic linkage authorization') returning id`, [organizationId, statement.rows[0]!.id])).rows[0]!.id;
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
    const contractorVisibility = await systemDb(async (db) => {
      await db.query(`select set_config('app.actor_type','contractor',true),set_config('app.organization_id',$1,true),set_config('app.contractor_id',$2,true)`, [organizationId, contractorId]);
      return db.query<{ count: string }>(`select count(*)::text count from ancillary_charge_ledger_links`);
    });
    expect(contractorVisibility.rows[0]!.count).toBe('0');
    const anonymousVisibility = await systemDb(async (db) => {
      await db.query(`select set_config('app.actor_type','anonymous',true),set_config('app.organization_id',$1,true)`, [organizationId]);
      return db.query<{ count: string }>(`select count(*)::text count from ancillary_charge_ledger_links`);
    });
    expect(anonymousVisibility.rows[0]!.count).toBe('0');
    const unlinkedFixture = await systemDb(async (db) => {
      const charge = await db.query<{ id: string }>(`insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,synthetic) values($1,$2,$3,$4,$5,$6,current_date,1000,1000,'pending_authorization','synthetic anonymous linkage negative basis',true) returning id`, [organizationId, fixture.electionId, contractorId, fixture.serviceId, fixture.entityId, `LINK-ANON-${tag}`]);
      const statement = await db.query<{ id: string }>(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,synthetic) values($1,$2,current_date,current_date,'draft',true) returning id`, [organizationId, contractorId]);
      const line = await db.query<{ id: string }>(`insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,ancillary_service_charge_event_id) values($1,$2,'ancillary_service_charge','synthetic anonymous link validation',-1000,'synthetic anonymous linkage authorization',$3) returning id`, [organizationId, statement.rows[0]!.id, charge.rows[0]!.id]);
      return { chargeId: charge.rows[0]!.id, settlementLineId: line.rows[0]!.id };
    });
    await expect(systemDb(async (db) => {
      await db.query(`select set_config('app.actor_type','anonymous',true),set_config('app.organization_id',$1,true)`, [organizationId]);
      return db.query(
        `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic) values($1,$2,'settlement_line',1,$3,true)`,
        [organizationId, unlinkedFixture.chargeId, unlinkedFixture.settlementLineId]
      );
    })).rejects.toThrow(/row-level security/);
  });
});
