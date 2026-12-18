import '../load-env-helper';
import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';
import { deriveLegalTransactionFacts } from '@/lib/legal-workflow/fact-derivation';
import { firstUser, suffix } from './helpers';

type ApplicationInput = {
  businessEntityType: string | null;
  submittedAt: string;
};

type ContractInput = {
  createdAt: string;
  transactionType: string;
  programCode?: 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE';
  payload?: Record<string, unknown>;
  includeTransactionInput?: boolean;
};

type ServiceInput = {
  serviceKey: string;
  status: 'elected_pending_activation' | 'active' | 'suspended' | 'cancelled' | 'rejected';
  affirmativeElection: boolean;
};

type LifecycleInput = {
  eventType: string;
  occurredAt: string;
};

type FactFixtureInput = {
  applications?: ApplicationInput[];
  driverStatuses?: Array<'prospect' | 'active' | 'inactive' | 'terminated'>;
  contracts?: ContractInput[];
  services?: ServiceInput[];
  lifecycleEvents?: LifecycleInput[];
};

type FactFixture = {
  organizationId: string;
  contractorId: string;
  applications: Array<{ id: string; submittedAt: string }>;
  contracts: Array<{ id: string; createdAt: string }>;
};

const contractorTypeDerivation = 'current program population is limited to independent-contractor transactions; company-driver population remains a separate unimplemented document family';
const driverDerivation = 'derived from active driver count where performance driver records exist';
const transactionInputDerivation = 'derived from locked transaction input/contract transaction type';
const transactionPresentDerivation = 'transaction input indicates carrier/affiliate equipment transaction';
const serviceDerivation = 'active/pending affirmative service elections; empty array is authoritative when query returns no rows';
const lifecycleDerivation = 'mapped authoritative lifecycle events; empty array is authoritative when query returns no mapped events';

function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

async function createDirectConsentFixture(input: { organizationId: string; contractorId: string; serviceId: string; priceVersionId: string; submittedBy: string; tag: string }) {
  const terms = await systemDb(async (db) => db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
            v.id price_version_id,v.version,v.contractor_price_cents,v.billing_frequency,v.cancellation_proration_method,v.terms_summary,v.effective_from::text,v.effective_to::text,v.version_hash
       from ancillary_service_catalog s
       join ancillary_service_price_versions v on v.organization_id=s.organization_id and v.service_catalog_id=s.id
      where s.id=$1 and s.organization_id=$2 and v.id=$3`,
    [input.serviceId, input.organizationId, input.priceVersionId]
  ));
  if (!terms.rows[0]) throw new Error('synthetic legal-fact consent terms missing');
  const termsSource = ancillaryTermsSourceFromDb(terms.rows[0]);
  const termsHash = ancillaryTermsDisclosureHash(termsSource);
  const termsPayload = ancillaryTermsPayload(termsSource);
  const termsCanonical = ancillaryTermsCanonicalJson(termsSource);
  const requestKey = `legal-fact-consent-${input.tag}`;
  const evidence = await withDbContext(
    { actorType: 'contractor', organizationId: input.organizationId, contractorId: input.contractorId, userId: input.submittedBy },
    async (db) => db.query<{ id: string }>(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
       values($1,'contractor_consent',$2,$2,$2,'Synthetic contractor affirmative consent for exact ancillary terms',null,$3,'contractor_portal',null,$4,$5) returning id`,
      [input.organizationId, termsHash, input.contractorId, requestKey, input.submittedBy]
    )
  );
  return { evidenceReferenceId: evidence.rows[0]!.id, termsHash, termsPayload, termsCanonical, requestKey };
}

async function createFactFixture(tag: string, input: FactFixtureInput = {}): Promise<FactFixture> {
  const serviceInputs = input.services ?? [];
  const needsConsent = serviceInputs.some((service) => service.status === 'elected_pending_activation' || service.status === 'active');
  const consentUserId = needsConsent ? await firstUser() : null;
  const base = await systemDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
      [`Synthetic Legal Fact Derivation ${tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Legal Fact Contractor ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const config = await db.query<{ id: string }>(
      `insert into business_config_versions(organization_id,version,effective_from,status,terms,config_hash,created_at)
       values($1,$2,date '1999-12-01','draft','{}'::jsonb,$3,timestamptz '1999-12-01 00:00:00+00') returning id`,
      [organizationId, `legal-facts-${tag}`, sha256(`config-${tag}`)]
    );
    const configId = config.rows[0]!.id;
    const programIds = new Map<string, string>();
    for (const [code, contractorPercent, grossPoolPercent] of [
      ['A_OWNER', 80, 20],
      ['B_STANDARD', 75, 25],
      ['C_NEWER', 70, 30],
      ['D_INCLUSIVE', 65, 35]
    ] as const) {
      const program = await db.query<{ id: string }>(
        `insert into program_options(organization_id,config_version_id,code,label,contractor_percent,gross_pool_percent,weekly_trailer_rent_cents,ordinary_trailer_tires_included)
         values($1,$2,$3,$4,$5,$6,0,false) returning id`,
        [organizationId, configId, code, `Synthetic ${code} ${tag}`, contractorPercent, grossPoolPercent]
      );
      programIds.set(code, program.rows[0]!.id);
    }
    const equipment = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic) values($1,'tractor',$2,2020,'assigned',true) returning id`,
      [organizationId, `LF-${tag}`]
    );
    const equipmentId = equipment.rows[0]!.id;

    const applications: Array<{ id: string; submittedAt: string }> = [];
    for (const [index, application] of (input.applications ?? []).entries()) {
      const inserted = await db.query<{ id: string; submitted_at: string }>(
        `insert into contractor_applications(organization_id,contractor_id,application_number,status,business_entity_type,submitted_at,synthetic)
         values($1,$2,$3,'submitted',$4,$5::timestamptz,true) returning id,submitted_at::text`,
        [organizationId, contractorId, `APP-${tag}-${index}`, application.businessEntityType, application.submittedAt]
      );
      applications.push({ id: inserted.rows[0]!.id, submittedAt: inserted.rows[0]!.submitted_at });
    }

    for (const [index, status] of (input.driverStatuses ?? []).entries()) {
      await db.query(
        `insert into performance_drivers(organization_id,contractor_id,driver_type,display_name,status,synthetic)
         values($1,$2,'additional_contractor_driver',$3,$4,true)`,
        [organizationId, contractorId, `Synthetic driver ${tag} ${index}`, status]
      );
    }

    const contracts: Array<{ id: string; createdAt: string }> = [];
    for (const [index, contractInput] of (input.contracts ?? []).entries()) {
      const programOptionId = contractInput.programCode ? programIds.get(contractInput.programCode)! : null;
      const contract = await db.query<{ id: string; created_at: string }>(
        `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,program_option_id,created_at,synthetic)
         values($1,$2,$3,$4,$5,'draft',$6,$7::timestamptz,true) returning id,created_at::text`,
        [organizationId, contractorId, configId, `legal-facts-${tag}-${index}`, contractInput.transactionType, programOptionId, contractInput.createdAt]
      );
      const contractId = contract.rows[0]!.id;
      contracts.push({ id: contractId, createdAt: contract.rows[0]!.created_at });
      if (contractInput.includeTransactionInput !== false) {
        const payload = contractInput.payload ?? {};
        const walkaway = payload.transactionType === 'walkaway_lease';
        const accelerated = payload.transactionType === 'accelerated_lease_purchase';
        await db.query(
          `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,startup_deferral_weeks,residual_amount_cents,financing_charge_cents,nominal_annual_financing_rate_percent)
           values($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,12,$12,$13,$14,$15)`,
          [
            organizationId,
            contractId,
            contractorId,
            programOptionId ?? programIds.get('A_OWNER')!,
            equipmentId,
            `legal-facts-${tag}-${index}`,
            JSON.stringify(payload),
            sha256(`payload-${tag}-${index}`),
            walkaway ? null : 1000000,
            walkaway ? null : 0,
            walkaway ? null : 25000,
            accelerated ? 2 : null,
            walkaway ? null : 0,
            accelerated ? 0 : null,
            accelerated ? 0 : null
          ]
        );
      }
    }

    const serviceRows: Array<{ input: ServiceInput; serviceCatalogId: string; priceVersionId: string }> = [];
    if (serviceInputs.length > 0) {
      const legalEntity = await db.query<{ id: string }>(
        `insert into legal_entities(organization_id,legal_name,entity_type) values($1,$2,'synthetic_service_entity') returning id`,
        [organizationId, `Synthetic Legal Fact Service Entity ${tag}`]
      );
      if (consentUserId) {
        await db.query(
          `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
          [organizationId, contractorId, consentUserId]
        );
      }
      for (const service of serviceInputs) {
        const catalog = await db.query<{ id: string }>(
          `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,revenue_classification,synthetic)
           values($1,$2,$3,'other',$4,$5,false,'not_required',true,$6,timestamptz '2020-01-01 00:00:00+00','commercial_revenue',true) returning id`,
          [organizationId, service.serviceKey, `Synthetic ${service.serviceKey}`, `Synthetic service ${service.serviceKey}`, legalEntity.rows[0]!.id, consentUserId]
        );
        const price = await db.query<{ id: string }>(
          `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,cancellation_proration_method,terms_summary,version_hash,approved_by,approved_at)
           values($1,$2,1,date '2020-01-01','approved_for_modeling',3000,'usage','pro_rata_daily','Synthetic exact terms',$3,$4,timestamptz '2020-01-01 00:00:00+00') returning id`,
          [organizationId, catalog.rows[0]!.id, sha256(`price-${tag}-${service.serviceKey}`), consentUserId]
        );
        serviceRows.push({ input: service, serviceCatalogId: catalog.rows[0]!.id, priceVersionId: price.rows[0]!.id });
      }
    }

    for (const event of input.lifecycleEvents ?? []) {
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,event_type,payload,occurred_at)
         values($1,$2,$3,'{}'::jsonb,$4::timestamptz)`,
        [organizationId, contractorId, event.eventType, event.occurredAt]
      );
    }

    return { organizationId, contractorId, applications, contracts, serviceRows };
  });

  const consentByServiceKey = new Map<string, Awaited<ReturnType<typeof createDirectConsentFixture>>>();
  for (const serviceRow of base.serviceRows) {
    if (serviceRow.input.status === 'elected_pending_activation' || serviceRow.input.status === 'active') {
      consentByServiceKey.set(serviceRow.input.serviceKey, await createDirectConsentFixture({
        organizationId: base.organizationId,
        contractorId: base.contractorId,
        serviceId: serviceRow.serviceCatalogId,
        priceVersionId: serviceRow.priceVersionId,
        submittedBy: consentUserId!,
        tag: `${tag}-${serviceRow.input.serviceKey}`
      }));
    }
  }

  if (base.serviceRows.length > 0) {
    await systemDb(async (db) => {
      for (const serviceRow of base.serviceRows) {
        const consent = consentByServiceKey.get(serviceRow.input.serviceKey) ?? null;
        await db.query(
          `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,elected_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
           values($1,$2,$3,$4,$5,$6,timestamptz '2020-01-02 00:00:00+00',$7,$8,$9::jsonb,$10,$11,true)`,
          [
            base.organizationId,
            base.contractorId,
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

  return {
    organizationId: base.organizationId,
    contractorId: base.contractorId,
    applications: base.applications,
    contracts: base.contracts
  };
}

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
      services: [
        { serviceKey: 'zeta_suspended_service', status: 'suspended', affirmativeElection: true },
        { serviceKey: 'beta_pending_service', status: 'elected_pending_activation', affirmativeElection: true },
        { serviceKey: 'alpha_active_service', status: 'active', affirmativeElection: true },
        { serviceKey: 'gamma_cancelled_service', status: 'cancelled', affirmativeElection: false }
      ],
      lifecycleEvents: [
        { eventType: 'Delivery Completed', occurredAt: '2022-01-01 00:00:01+00' },
        { eventType: 'cargo_claim', occurredAt: '2022-01-01 00:00:02+00' },
        { eventType: 'Walkaway-Exit', occurredAt: '2022-01-01 00:00:03+00' },
        { eventType: 'equipment_returned', occurredAt: '2022-01-01 00:00:04+00' },
        { eventType: 'successful_completion', occurredAt: '2022-01-01 00:00:05+00' },
        { eventType: 'title transferred', occurredAt: '2022-01-01 00:00:06+00' },
        { eventType: 'settlement dispute submitted', occurredAt: '2022-01-01 00:00:07+00' },
        { eventType: 'LAUNCH REVIEW', occurredAt: '2022-01-01 00:00:08+00' },
        { eventType: 'equipment_delivery', occurredAt: '2022-01-01 00:00:09+00' },
        { eventType: 'property_damage_claim', occurredAt: '2022-01-01 00:00:10+00' },
        { eventType: 'voluntary_termination', occurredAt: '2022-01-01 00:00:11+00' },
        { eventType: 'return_completed', occurredAt: '2022-01-01 00:00:12+00' },
        { eventType: 'periodic_maintenance_inspection', occurredAt: '2022-01-01 00:00:13+00' },
        { eventType: 'payoff_or_title_transfer', occurredAt: '2022-01-01 00:00:14+00' },
        { eventType: 'unmapped_event', occurredAt: '2022-01-01 00:00:15+00' },
        { eventType: 'equipment-delivered', occurredAt: '2022-01-01 00:00:16+00' }
      ]
    });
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
        'cargo_or_property_damage_claim',
        'equipment_delivery',
        'equipment_return',
        'final_settlement',
        'launch_review',
        'payoff_or_title_transfer',
        'periodic_pm_inspection',
        'settlement_dispute',
        'voluntary_or_walkaway_exit'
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
      { fact: 'maintenanceReserveRequired', value: true, sourceTable: 'legal_program_canon', sourceId: null, sourceTimestamp: null, derivation: 'canonical program structure: maintenance and tire reserves are always-on; security escrow is NOT USED' },
      { fact: 'tireReserveRequired', value: true, sourceTable: 'legal_program_canon', sourceId: null, sourceTimestamp: null, derivation: 'canonical program structure: maintenance and tire reserves are always-on; security escrow is NOT USED' },
      { fact: 'securityEscrowRequired', value: false, sourceTable: 'legal_program_canon', sourceId: null, sourceTimestamp: null, derivation: 'canonical program structure: maintenance and tire reserves are always-on; security escrow is NOT USED' },
      { fact: 'jurisdiction', value: 'Illinois', sourceTable: 'contract_transaction_inputs', sourceId: contract.id, sourceTimestamp: contract.createdAt, derivation: 'derived from jurisdiction/governingLaw' },
      { fact: 'optionalServiceSlugs', value: ['alpha_active_service', 'beta_pending_service'], sourceTable: 'contractor_service_elections', sourceId: null, sourceTimestamp: null, derivation: serviceDerivation },
      { fact: 'triggerEvents', value: ['cargo_or_property_damage_claim', 'equipment_delivery', 'equipment_return', 'final_settlement', 'launch_review', 'payoff_or_title_transfer', 'periodic_pm_inspection', 'settlement_dispute', 'voluntary_or_walkaway_exit'], sourceTable: 'contractor_lifecycle_events', sourceId: null, sourceTimestamp: null, derivation: lifecycleDerivation }
    ]);
  });

  it('derives a walkaway third-party transaction with canonical always-on reserves, no security escrow, single-driver structure, and governing-law fallback', async () => {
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
      { fact: 'maintenanceReserveRequired', value: true, sourceTable: 'legal_program_canon', sourceId: null, sourceTimestamp: null, derivation: 'canonical program structure: maintenance and tire reserves are always-on; security escrow is NOT USED' },
      { fact: 'tireReserveRequired', value: true, sourceTable: 'legal_program_canon', sourceId: null, sourceTimestamp: null, derivation: 'canonical program structure: maintenance and tire reserves are always-on; security escrow is NOT USED' },
      { fact: 'securityEscrowRequired', value: false, sourceTable: 'legal_program_canon', sourceId: null, sourceTimestamp: null, derivation: 'canonical program structure: maintenance and tire reserves are always-on; security escrow is NOT USED' },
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
});
