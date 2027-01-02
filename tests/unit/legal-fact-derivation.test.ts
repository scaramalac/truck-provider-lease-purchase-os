import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { deriveLegalTransactionFacts } from '@/lib/legal-workflow/fact-derivation';
import { legalFactsFromContractPayload } from '@/lib/contracts/document-selection';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';
import { activateSessionHarnessToken, arrangeAndActivateActorSession, firstUser, suffix } from './helpers';
import { createFactFixture, sha256Hex, type FactFixture } from './fact-fixture';

// 0320-genus arrangement completion: createFactFixture's internal consent path writes the
// contractor consent evidence through the real contractor request lane, which post-0320
// requires the server-side session binding production always carries (submitted_by must
// resolve to the session user and the contractor mapping of the session user+organization).
// The fixture births a brand-new organization internally, so the session cannot be arranged
// before it exists — the service/consent arrangement is therefore performed here, after the
// fixture returns, through the identical byte texture the fixture used (same tables, same
// column sets, same election statuses) with one addition: the consent evidence write is
// preceded by a genuine auth_sessions binding row plus the served raw cookie token, exactly
// what a production contractor portal session provides. No assertion or election-shape byte
// is altered; suspended/cancelled elections keep the direct-birth texture the arrangement
// always carried.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

type ServiceArrangementInput = {
  serviceKey: string;
  status: 'elected_pending_activation' | 'active' | 'suspended' | 'cancelled' | 'rejected';
  affirmativeElection: boolean;
};

async function insertDirectConsentEvidence(
  fixture: { organizationId: string; contractorId: string },
  serviceRow: { serviceCatalogId: string; priceVersionId: string },
  submittedBy: string,
  tag: string
) {
  const terms = await systemDb(async (db) => db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
            v.id price_version_id,v.version,v.contractor_price_cents,v.billing_frequency,v.cancellation_proration_method,v.terms_summary,v.effective_from::text,v.effective_to::text,v.version_hash
       from ancillary_service_catalog s
       join ancillary_service_price_versions v on v.organization_id=s.organization_id and v.service_catalog_id=s.id
      where s.id=$1 and s.organization_id=$2 and v.id=$3`,
    [serviceRow.serviceCatalogId, fixture.organizationId, serviceRow.priceVersionId]
  ));
  if (!terms.rows[0]) throw new Error('synthetic legal-fact consent terms missing');
  const termsSource = ancillaryTermsSourceFromDb(terms.rows[0]);
  const termsHash = ancillaryTermsDisclosureHash(termsSource);
  const termsPayload = ancillaryTermsPayload(termsSource);
  const termsCanonical = ancillaryTermsCanonicalJson(termsSource);
  const requestKey = `legal-fact-consent-${tag}`;
  const evidence = await withDbContext(
    { actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: submittedBy },
    async (db) => db.query<{ id: string }>(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
       values($1,'contractor_consent',$2,$2,$2,'Synthetic contractor affirmative consent for exact ancillary terms',null,$3,'contractor_portal',null,$4,$5) returning id`,
      [fixture.organizationId, termsHash, fixture.contractorId, requestKey, submittedBy]
    )
  );
  return { evidenceReferenceId: evidence.rows[0]!.id, termsHash, termsPayload, termsCanonical, requestKey };
}

async function arrangeServicesWithGenuineConsent(fixture: { organizationId: string; contractorId: string }, tag: string, services: ServiceArrangementInput[]) {
  const consentUserId = await firstUser();
  const needsConsent = services.some((service) => service.status === 'elected_pending_activation' || service.status === 'active');
  const serviceRows = await systemDb(async (db) => {
    const legalEntity = await db.query<{ id: string }>(
      `insert into legal_entities(organization_id,legal_name,entity_type) values($1,$2,'synthetic_service_entity') returning id`,
      [fixture.organizationId, `Synthetic Legal Fact Service Entity ${tag}`]
    );
    if (needsConsent) {
      await db.query(
        `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
        [fixture.organizationId, fixture.contractorId, consentUserId]
      );
    }
    const rows: Array<{ input: ServiceArrangementInput; serviceCatalogId: string; priceVersionId: string }> = [];
    for (const service of services) {
      const catalog = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,revenue_classification,synthetic)
         values($1,$2,$3,'other',$4,$5,false,'not_required',true,$6,timestamptz '2020-01-01 00:00:00+00','commercial_revenue',true) returning id`,
        [fixture.organizationId, service.serviceKey, `Synthetic ${service.serviceKey}`, `Synthetic service ${service.serviceKey}`, legalEntity.rows[0]!.id, consentUserId]
      );
      const price = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,cancellation_proration_method,terms_summary,version_hash,approved_by,approved_at)
         values($1,$2,1,date '2020-01-01','approved_for_modeling',3000,'usage','pro_rata_daily','Synthetic exact terms',$3,$4,timestamptz '2020-01-01 00:00:00+00') returning id`,
        [fixture.organizationId, catalog.rows[0]!.id, sha256Hex(`price-${tag}-${service.serviceKey}`), consentUserId]
      );
      rows.push({ input: service, serviceCatalogId: catalog.rows[0]!.id, priceVersionId: price.rows[0]!.id });
    }
    return rows;
  });

  const consentByServiceKey = new Map<string, Awaited<ReturnType<typeof insertDirectConsentEvidence>>>();
  if (needsConsent) {
    // Genuine contractor-portal session arrangement: a real auth_sessions binding row plus
    // the served raw cookie token — the exact shape production login mints before any
    // contractor-lane consent write.
    await arrangeAndActivateActorSession(fixture.organizationId, consentUserId);
  }
  try {
    for (const serviceRow of serviceRows) {
      if (serviceRow.input.status === 'elected_pending_activation' || serviceRow.input.status === 'active') {
        consentByServiceKey.set(serviceRow.input.serviceKey, await insertDirectConsentEvidence(fixture, serviceRow, consentUserId, `${tag}-${serviceRow.input.serviceKey}`));
      }
    }
  } finally {
    activateSessionHarnessToken(null);
  }

  await systemDb(async (db) => {
    for (const serviceRow of serviceRows) {
      const consent = consentByServiceKey.get(serviceRow.input.serviceKey) ?? null;
      await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,elected_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,$5,$6,timestamptz '2020-01-02 00:00:00+00',$7,$8,$9::jsonb,$10,$11,true)`,
        [
          fixture.organizationId,
          fixture.contractorId,
          serviceRow.serviceCatalogId,
          serviceRow.priceVersionId,
          serviceRow.input.status,
          serviceRow.input.affirmativeElection,
          consent?.evidenceReferenceId ?? null,
          consent?.termsHash ?? null,
          consent ? JSON.stringify(consent.termsPayload) : null,
          consent?.termsCanonical ?? null,
          consent?.requestKey ?? null
        ]
      );
    }
  });
}

const contractorTypeDerivation = 'current program population is limited to independent-contractor transactions; company-driver population remains a separate unimplemented document family';
const driverDerivation = 'derived from active driver count where performance driver records exist';
const transactionInputDerivation = 'derived from locked transaction input/contract transaction type';
const transactionPresentDerivation = 'transaction input indicates carrier/affiliate equipment transaction';
const serviceDerivation = 'active/pending affirmative service elections; empty array is authoritative when query returns no rows';
const lifecycleDerivation = 'mapped authoritative lifecycle events; empty array is authoritative when query returns no mapped events';

async function derive(fixture: FactFixture) {
  return systemDb(async (db) => deriveLegalTransactionFacts(db, fixture.organizationId, fixture.contractorId));
}

describe('authoritative legal fact derivation and provenance', () => {
  it('derives a complete accelerated Equipment Group transaction with exact facts, provenance, service filtering, and lifecycle mapping', async () => {
    const tag = suffix();
    const fixture = await createFactFixture(`complete-${tag}`, {
      applications: [
        { businessEntityType: 'limited liability company', submittedAt: '2020-01-02 03:04:05+00' },
        { businessEntityType: 'individual sole proprietor', submittedAt: '2021-02-03 04:05:06+00' }
      ],
      driverStatuses: ['active', 'terminated', 'inactive'],
      contracts: [
        {
          createdAt: '2021-03-04 05:06:07+00',
          transactionType: 'walkaway_lease',
          programCode: 'A_OWNER',
          payload: {
            transactionType: 'walkaway_lease',
            financingProviderType: 'independent_financing_provider',
            escrowReserveElections: { maintenanceReserve: false, tireReserve: false, securityEscrow: false },
            governingLaw: 'State of Indiana'
          }
        },
        {
          createdAt: '2022-04-05 06:07:08+00',
          transactionType: 'walkaway_lease',
          programCode: 'B_STANDARD',
          payload: {
            transactionType: 'accelerated_lease_purchase',
            financingProviderType: 'equipment_group_in_house',
            escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
            jurisdiction: 'Northern Illinois',
            governingLaw: 'State of Indiana'
          }
        }
      ],
      lifecycleEvents: [
        { eventType: 'Delivery Completed', occurredAt: '2022-01-01 00:00:01+00' },
        { eventType: 'cargo_claim', occurredAt: '2022-01-01 00:00:02+00' },
        { eventType: 'Walkaway-Exit', occurredAt: '2022-01-01 00:00:03+00' },
        { eventType: 'equipment_returned', occurredAt: '2022-01-01 00:00:04+00' },
        { eventType: 'settlement_finalized', occurredAt: '2022-01-01 00:00:05+00' },
        { eventType: 'title transferred', occurredAt: '2022-01-01 00:00:06+00' },
        { eventType: 'settlement dispute submitted', occurredAt: '2022-01-01 00:00:07+00' },
        { eventType: 'LAUNCH REVIEW', occurredAt: '2022-01-01 00:00:08+00' },
        { eventType: 'equipment_delivery', occurredAt: '2022-01-01 00:00:09+00' },
        { eventType: 'property_damage_claim', occurredAt: '2022-01-01 00:00:10+00' },
        { eventType: 'voluntary_or_walkaway_exit', occurredAt: '2022-01-01 00:00:11+00' },
        { eventType: 'return_completed', occurredAt: '2022-01-01 00:00:12+00' },
        { eventType: 'final_accounting_completed', occurredAt: '2022-01-01 00:00:13+00' },
        { eventType: 'payoff_or_title_transfer', occurredAt: '2022-01-01 00:00:14+00' },
        { eventType: 'unmapped_event', occurredAt: '2022-01-01 00:00:15+00' },
        { eventType: 'equipment-delivered', occurredAt: '2022-01-01 00:00:16+00' }
      ]
    });
    await arrangeServicesWithGenuineConsent(fixture, `complete-${tag}`, [
      { serviceKey: 'zeta_suspended_service', status: 'suspended', affirmativeElection: true },
      { serviceKey: 'beta_pending_service', status: 'elected_pending_activation', affirmativeElection: true },
      { serviceKey: 'alpha_active_service', status: 'active', affirmativeElection: true },
      { serviceKey: 'gamma_cancelled_service', status: 'cancelled', affirmativeElection: false }
    ]);
    const application = fixture.applications[1]!;
    const contract = fixture.contracts[1]!;

    const result = await derive(fixture);

    expect(result.missingSources).toEqual([]);
    expect(result.facts).toEqual({
      contractorType: 'independent_contractor',
      contractorEntityType: 'individual',
      driverStructure: 'multi_driver',
      programCode: 'B_STANDARD',
      jurisdiction: 'Illinois',
      equipmentTransactionPresent: true,
      equipmentOwnershipStructure: 'equipment_group_financed_tractor',
      equipmentFinancingProviderType: 'equipment_group_in_house',
      equipmentTransactionType: 'lease_purchase',
      ownershipPath: 'accelerated_lease_purchase',
      walkawaySelected: false,
      maintenanceReserveRequired: true,
      tireReserveRequired: true,
      securityEscrowRequired: false,
      optionalServiceSlugs: ['alpha_active_service', 'beta_pending_service'],
      triggerEvents: [
        'equipment_delivery',
        'cargo_or_property_damage_claim',
        'voluntary_or_walkaway_exit',
        'equipment_return',
        'final_settlement',
        'payoff_or_title_transfer',
        'settlement_dispute',
        'launch_review'
      ]
    });
    expect(result.provenance).toEqual([
      { fact: 'contractorType', value: 'independent_contractor', sourceTable: 'contractors', sourceId: fixture.contractorId, sourceTimestamp: null, derivation: contractorTypeDerivation },
      { fact: 'contractorEntityType', value: 'individual', sourceTable: 'contractor_applications', sourceId: application.id, sourceTimestamp: application.submittedAt, derivation: 'derived from business_entity_type' },
      { fact: 'driverStructure', value: 'multi_driver', sourceTable: 'performance_drivers', sourceId: null, sourceTimestamp: null, derivation: driverDerivation },
      { fact: 'programCode', value: 'B_STANDARD', sourceTable: 'contract_instances/program_options', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from linked program option' },
      { fact: 'equipmentTransactionType', value: 'lease_purchase', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: transactionInputDerivation },
      { fact: 'equipmentTransactionPresent', value: true, sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: transactionPresentDerivation },
      { fact: 'ownershipPath', value: 'accelerated_lease_purchase', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from transactionType' },
      { fact: 'walkawaySelected', value: false, sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from transactionType' },
      { fact: 'equipmentFinancingProviderType', value: 'equipment_group_in_house', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from financingProviderType' },
      { fact: 'equipmentOwnershipStructure', value: 'equipment_group_financed_tractor', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from financingProviderType' },
      { fact: 'maintenanceReserveRequired', value: true, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-008: maintenance reserve is part of the standard program; management escrowReserveElections booleans are never evidence; an optional variant requires versioned counsel-approved program configuration plus signed affirmative TP-LP-036 election' },
      { fact: 'tireReserveRequired', value: true, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-009: tire reserve is unconditional for covered equipment transactions; no elective boolean exists' },
      { fact: 'securityEscrowRequired', value: false, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-010: NOT USED as operative security escrow; reference-only package inclusion cannot alter operative applicability' },
      { fact: 'jurisdiction', value: 'Illinois', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from jurisdiction/governingLaw' },
      { fact: 'optionalServiceSlugs', value: ['alpha_active_service', 'beta_pending_service'], sourceTable: 'contractor_service_elections', sourceId: null, sourceTimestamp: null, derivation: serviceDerivation },
      { fact: 'triggerEvents', value: ['equipment_delivery', 'cargo_or_property_damage_claim', 'voluntary_or_walkaway_exit', 'equipment_return', 'final_settlement', 'payoff_or_title_transfer', 'settlement_dispute', 'launch_review'], sourceTable: 'contractor_lifecycle_events', sourceId: null, sourceTimestamp: null, derivation: lifecycleDerivation }
    ]);
  });

  it('derives a walkaway third-party transaction with exact false reserve booleans, single-driver structure, and governing-law fallback', async () => {
    const tag = suffix();
    const fixture = await createFactFixture(`walkaway-${tag}`, {
      applications: [{ businessEntityType: 'limited liability company', submittedAt: '2020-05-06 07:08:09+00' }],
      driverStatuses: ['active', 'inactive'],
      contracts: [{
        createdAt: '2021-06-07 08:09:10+00',
        transactionType: 'accelerated_lease_purchase',
        programCode: 'D_INCLUSIVE',
        payload: {
          transactionType: 'walkaway_lease',
          financingProviderType: 'independent_financing_provider',
          escrowReserveElections: { maintenanceReserve: false, tireReserve: false, securityEscrow: false },
          governingLaw: 'State of Indiana'
        }
      }]
    });
    const application = fixture.applications[0]!;
    const contract = fixture.contracts[0]!;

    const result = await derive(fixture);

    expect(result.missingSources).toEqual([]);
    expect(result.facts).toEqual({
      contractorType: 'independent_contractor',
      contractorEntityType: 'business_entity',
      driverStructure: 'single_driver',
      programCode: 'D_INCLUSIVE',
      jurisdiction: 'Indiana',
      equipmentTransactionPresent: true,
      equipmentOwnershipStructure: 'third_party_financed_tractor',
      equipmentFinancingProviderType: 'independent_financing_provider',
      equipmentTransactionType: 'lease',
      ownershipPath: 'walkaway_lease',
      walkawaySelected: true,
      maintenanceReserveRequired: true,
      tireReserveRequired: true,
      securityEscrowRequired: false,
      optionalServiceSlugs: [],
      triggerEvents: []
    });
    expect(result.provenance).toEqual([
      { fact: 'contractorType', value: 'independent_contractor', sourceTable: 'contractors', sourceId: fixture.contractorId, sourceTimestamp: null, derivation: contractorTypeDerivation },
      { fact: 'contractorEntityType', value: 'business_entity', sourceTable: 'contractor_applications', sourceId: application.id, sourceTimestamp: application.submittedAt, derivation: 'derived from business_entity_type' },
      { fact: 'driverStructure', value: 'single_driver', sourceTable: 'performance_drivers', sourceId: null, sourceTimestamp: null, derivation: driverDerivation },
      { fact: 'programCode', value: 'D_INCLUSIVE', sourceTable: 'contract_instances/program_options', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from linked program option' },
      { fact: 'equipmentTransactionType', value: 'lease', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: transactionInputDerivation },
      { fact: 'equipmentTransactionPresent', value: true, sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: transactionPresentDerivation },
      { fact: 'ownershipPath', value: 'walkaway_lease', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from transactionType' },
      { fact: 'walkawaySelected', value: true, sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from transactionType' },
      { fact: 'equipmentFinancingProviderType', value: 'independent_financing_provider', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from financingProviderType' },
      { fact: 'equipmentOwnershipStructure', value: 'third_party_financed_tractor', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from financingProviderType' },
      { fact: 'maintenanceReserveRequired', value: true, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-008: maintenance reserve is part of the standard program; management escrowReserveElections booleans are never evidence; an optional variant requires versioned counsel-approved program configuration plus signed affirmative TP-LP-036 election' },
      { fact: 'tireReserveRequired', value: true, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-009: tire reserve is unconditional for covered equipment transactions; no elective boolean exists' },
      { fact: 'securityEscrowRequired', value: false, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-010: NOT USED as operative security escrow; reference-only package inclusion cannot alter operative applicability' },
      { fact: 'jurisdiction', value: 'Indiana', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from jurisdiction/governingLaw' },
      { fact: 'optionalServiceSlugs', value: [], sourceTable: 'contractor_service_elections', sourceId: null, sourceTimestamp: null, derivation: serviceDerivation },
      { fact: 'triggerEvents', value: [], sourceTable: 'contractor_lifecycle_events', sourceId: null, sourceTimestamp: null, derivation: lifecycleDerivation }
    ]);
  });

  it('pins absent transaction-input payload behavior, raw unmapped transaction provenance, and exact missing-source ordering', async () => {
    const tag = suffix();
    const fixture = await createFactFixture(`absent-${tag}`, {
      applications: [{ businessEntityType: 'sole proprietor', submittedAt: '2020-07-08 09:10:11+00' }],
      contracts: [{
        createdAt: '2021-08-09 10:11:12+00',
        transactionType: 'equipment_purchase',
        includeTransactionInput: false
      }]
    });
    const application = fixture.applications[0]!;
    const contract = fixture.contracts[0]!;

    const result = await derive(fixture);

    expect(result.facts).toEqual({
      contractorType: 'independent_contractor',
      contractorEntityType: 'individual',
      driverStructure: 'single_driver',
      equipmentTransactionPresent: true,
      ownershipPath: 'none',
      maintenanceReserveRequired: true,
      tireReserveRequired: true,
      securityEscrowRequired: false,
      optionalServiceSlugs: [],
      triggerEvents: []
    });
    expect(result.missingSources).toEqual([
      'approved program option code',
      'equipment financing provider/ownership structure',
      'transaction jurisdiction'
    ]);
    expect(result.provenance).toEqual([
      { fact: 'contractorType', value: 'independent_contractor', sourceTable: 'contractors', sourceId: fixture.contractorId, sourceTimestamp: null, derivation: contractorTypeDerivation },
      { fact: 'contractorEntityType', value: 'individual', sourceTable: 'contractor_applications', sourceId: application.id, sourceTimestamp: application.submittedAt, derivation: 'derived from business_entity_type' },
      { fact: 'driverStructure', value: 'single_driver', sourceTable: 'performance_drivers', sourceId: null, sourceTimestamp: null, derivation: driverDerivation },
      { fact: 'equipmentTransactionType', value: 'equipment_purchase', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: transactionInputDerivation },
      { fact: 'equipmentTransactionPresent', value: true, sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: transactionPresentDerivation },
      { fact: 'ownershipPath', value: 'none', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from transactionType' },
      { fact: 'maintenanceReserveRequired', value: true, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-008: maintenance reserve is part of the standard program; management escrowReserveElections booleans are never evidence; an optional variant requires versioned counsel-approved program configuration plus signed affirmative TP-LP-036 election' },
      { fact: 'tireReserveRequired', value: true, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-009: tire reserve is unconditional for covered equipment transactions; no elective boolean exists' },
      { fact: 'securityEscrowRequired', value: false, sourceTable: 'canonical_program_rule', sourceId: null, sourceTimestamp: null, derivation: 'canonical constant per TP-LP-010: NOT USED as operative security escrow; reference-only package inclusion cannot alter operative applicability' },
      { fact: 'optionalServiceSlugs', value: [], sourceTable: 'contractor_service_elections', sourceId: null, sourceTimestamp: null, derivation: serviceDerivation },
      { fact: 'triggerEvents', value: [], sourceTable: 'contractor_lifecycle_events', sourceId: null, sourceTimestamp: null, derivation: lifecycleDerivation }
    ]);
  });

  it('pins other-jurisdiction normalization and empty-string jurisdiction precedence over governing law', async () => {
    const tag = suffix();
    const completeInput = (jurisdiction: string) => ({
      applications: [{ businessEntityType: 'limited liability company', submittedAt: '2020-01-01 00:00:00+00' }],
      contracts: [{
        createdAt: '2021-01-01 00:00:00+00',
        transactionType: 'accelerated_lease_purchase',
        programCode: 'C_NEWER' as const,
        payload: {
          transactionType: 'accelerated_lease_purchase',
          financingProviderType: 'equipment_group_in_house',
          escrowReserveElections: { maintenanceReserve: true, tireReserve: true, securityEscrow: true },
          jurisdiction,
          governingLaw: 'State of Indiana'
        }
      }]
    });
    const otherFixture = await createFactFixture(`other-${tag}`, completeInput('Missouri'));
    const emptyFixture = await createFactFixture(`empty-${tag}`, completeInput(''));

    const other = await derive(otherFixture);
    const empty = await derive(emptyFixture);

    expect(other.facts.jurisdiction).toBe('other');
    expect(other.missingSources).toEqual([]);
    expect(other.provenance.find((entry) => entry.fact === 'jurisdiction')).toEqual({
      fact: 'jurisdiction',
      value: 'other',
      sourceTable: 'contract_transaction_inputs',
      sourceId: otherFixture.contracts[0]!.id,
      sourceTimestamp: otherFixture.contracts[0]!.createdAt,
      derivation: 'derived from jurisdiction/governingLaw'
    });
    expect(empty.facts.jurisdiction).toBeUndefined();
    expect(empty.missingSources).toEqual(['transaction jurisdiction']);
    expect(empty.provenance.some((entry) => entry.fact === 'jurisdiction')).toBe(false);
  });

  it('treats a driver-count query failure as zero active drivers and pins the no-contract minimum derivation', async () => {
    const query = vi.fn(async (sql: string) => {
      if (sql.includes('from performance_drivers')) throw new Error('synthetic driver count failure');
      if (
        sql.includes('from contractor_applications') ||
        sql.includes('from contract_instances') ||
        sql.includes('from contractor_service_elections') ||
        sql.includes('from contractor_lifecycle_events')
      ) return { rows: [] };
      throw new Error(`unexpected query: ${sql}`);
    });
    const db = { query } as unknown as Pick<PoolClient, 'query'>;
    const contractorId = '00000000-0000-4000-8000-000000000001';

    const result = await deriveLegalTransactionFacts(db, '00000000-0000-4000-8000-000000000002', contractorId);

    expect(query).toHaveBeenCalledTimes(5);
    expect(result.facts).toEqual({
      contractorType: 'independent_contractor',
      driverStructure: 'single_driver',
      optionalServiceSlugs: [],
      triggerEvents: []
    });
    expect(result.missingSources).toEqual([
      'contractor application business entity type',
      'contract instance/program configuration'
    ]);
    expect(result.provenance).toEqual([
      { fact: 'contractorType', value: 'independent_contractor', sourceTable: 'contractors', sourceId: contractorId, sourceTimestamp: null, derivation: contractorTypeDerivation },
      { fact: 'driverStructure', value: 'single_driver', sourceTable: 'performance_drivers', sourceId: null, sourceTimestamp: null, derivation: driverDerivation },
      { fact: 'optionalServiceSlugs', value: [], sourceTable: 'contractor_service_elections', sourceId: null, sourceTimestamp: null, derivation: serviceDerivation },
      { fact: 'triggerEvents', value: [], sourceTable: 'contractor_lifecycle_events', sourceId: null, sourceTimestamp: null, derivation: lifecycleDerivation }
    ]);
  });

  it('C1-R1 congruence: the pure payload adapter exactly matches the authoritative deriver on every adapter-produced fact', async () => {
    // The adapter exists for preview/test rendering only; generation consumes the authoritative
    // deriver. For the same transaction inputs, every fact the adapter produces must exactly
    // equal the authoritative derivation. Database-only facts the adapter cannot represent
    // (contractorEntityType, driverStructure) are precisely why generation never uses it.
    for (const transactionType of ['accelerated_lease_purchase', 'walkaway_lease'] as const) {
      const tag = suffix();
      const payload = {
        transactionType,
        compensationProgramCode: 'B_STANDARD',
        financingProviderType: 'equipment_group_in_house',
        escrowReserveElections: { maintenanceReserve: false, tireReserve: false, securityEscrow: true },
        ancillaryServiceElections: [],
        jurisdiction: 'Illinois',
        governingLaw: 'Illinois law'
      };
      const fixture = await createFactFixture(`congruence-${transactionType}-${tag}`, {
        contracts: [{ createdAt: '2022-01-01 00:00:00+00', transactionType, programCode: 'B_STANDARD', payload }]
      });
      const derived = await derive(fixture);
      const adapter = legalFactsFromContractPayload(payload as never);
      for (const key of Object.keys(adapter) as Array<keyof typeof adapter>) {
        expect({ transactionType, key, value: derived.facts[key] }).toEqual({ transactionType, key, value: adapter[key] });
      }
      // canonical invariants the congruence must never regress
      expect(adapter.walkawaySelected).toBe(transactionType === 'walkaway_lease');
      expect(derived.facts.walkawaySelected).toBe(transactionType === 'walkaway_lease');
      expect(adapter.securityEscrowRequired).toBe(false);
      expect(derived.facts.securityEscrowRequired).toBe(false);
      expect(adapter.optionalServiceSlugs).toEqual([]);
      expect(derived.facts.optionalServiceSlugs).toEqual([]);
    }
  });
});
