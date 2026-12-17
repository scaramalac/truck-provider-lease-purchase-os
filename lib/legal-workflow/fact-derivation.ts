import type { PoolClient } from 'pg';
import type { LegalTransactionFacts } from './rules-engine';

type Db = Pick<PoolClient, 'query'>;

export type LegalFactProvenance = {
  fact: keyof LegalTransactionFacts;
  value: unknown;
  sourceTable: string;
  sourceId: string | null;
  sourceTimestamp: string | null;
  derivation: string;
};

export type DerivedLegalTransactionFacts = {
  facts: LegalTransactionFacts;
  provenance: LegalFactProvenance[];
  missingSources: string[];
};

function addFact(provenance: LegalFactProvenance[], fact: keyof LegalTransactionFacts, value: unknown, sourceTable: string, sourceId: string | null, sourceTimestamp: string | null, derivation: string) {
  provenance.push({ fact, value, sourceTable, sourceId, sourceTimestamp, derivation });
}

function jurisdiction(value: string | null | undefined): LegalTransactionFacts['jurisdiction'] | undefined {
  if (!value) return undefined;
  if (/illinois/i.test(value)) return 'Illinois';
  if (/indiana/i.test(value)) return 'Indiana';
  return 'other';
}

export function lifecycleTrigger(eventType: string): string | null {
  const normalized = eventType.toLowerCase().replace(/[\s-]+/g, '_');
  const direct = new Set(['equipment_delivery','cargo_or_property_damage_claim','voluntary_or_walkaway_exit','equipment_return','final_settlement','payoff_or_title_transfer','settlement_dispute','launch_review','periodic_pm_inspection']);
  if (direct.has(normalized)) return normalized;
  if (['delivery_completed','equipment_delivered'].includes(normalized)) return 'equipment_delivery';
  if (['cargo_claim','property_damage_claim'].includes(normalized)) return 'cargo_or_property_damage_claim';
  if (['walkaway_exit','voluntary_exit','voluntary_termination','walkaway_termination'].includes(normalized)) return 'voluntary_or_walkaway_exit';
  if (['equipment_returned','return_completed'].includes(normalized)) return 'equipment_return';
  if (['settlement_finalized','final_accounting_completed','successful_completion'].includes(normalized)) return 'final_settlement';
  if (['title_transferred','payoff_completed'].includes(normalized)) return 'payoff_or_title_transfer';
  if (normalized === 'settlement_dispute_submitted') return 'settlement_dispute';
  if (['pm_inspection_completed','thirty_day_inspection_completed','periodic_maintenance_inspection'].includes(normalized)) return 'periodic_pm_inspection';
  return null;
}

export type AuthoritativeAncillaryServiceElection = {
  election_id: string;
  service_catalog_id: string;
  price_version_id: string;
  service_key: string;
  name: string;
  category: string;
  contractor_price_cents: string;
  billing_frequency: string;
  price_version: number;
  version_hash: string;
  service_provider: string;
  responsible_legal_entity: string;
  cancellation_proration_method: string;
  terms_summary: string | null;
  effective_from: string;
  effective_start: string | null;
  effective_end: string | null;
  authorization_document_id: string | null;
  affirmative_election: boolean;
  elected_at: string;
  consent_evidence_reference_id: string | null;
  terms_disclosure_hash: string | null;
  terms_disclosure_canonical: string | null;
  election_request_key: string | null;
  insurance_coverage_type: 'tractor_physical_damage' | 'trailer_physical_damage' | 'occupational_accident' | 'non_trucking_liability' | 'roadside_assistance' | 'other_supplemental' | null;
  insurance_policy_number: string | null;
  insurance_premium_cents: string | null;
  insurance_deductible_cents: string | null;
  insurance_coverage_limit_cents: string | null;
  insurer_approval_status: 'not_required' | 'pending' | 'approved' | 'rejected' | null;
  licensing_evidence_document_id: string | null;
  insurance_effective_from: string | null;
  insurance_renewal_date: string | null;
};

export async function loadAuthoritativeContractApplicabilityEvidence(db: Db, organizationId: string, contractorId: string) {
  const elections = await db.query<AuthoritativeAncillaryServiceElection>(
    `select cse.id election_id,cse.service_catalog_id,cse.price_version_id,ascat.service_key,ascat.name,ascat.category,aspv.contractor_price_cents::text,aspv.billing_frequency,
            aspv.version price_version,aspv.version_hash,coalesce(ascat.third_party_provider,le.legal_name) service_provider,le.legal_name responsible_legal_entity,
            aspv.cancellation_proration_method,aspv.terms_summary,aspv.effective_from::text,cse.effective_start::text,cse.effective_end::text,cse.authorization_document_id,
            cse.affirmative_election,cse.elected_at::text,cse.consent_evidence_reference_id,cse.terms_disclosure_hash,cse.terms_disclosure_canonical,cse.election_request_key,
            aicd.coverage_type insurance_coverage_type,aicd.policy_number insurance_policy_number,aicd.premium_cents::text insurance_premium_cents,aicd.deductible_cents::text insurance_deductible_cents,
            aicd.coverage_limit_cents::text insurance_coverage_limit_cents,aicd.insurer_approval_status,aicd.licensing_evidence_document_id,aicd.effective_from::text insurance_effective_from,aicd.renewal_date::text insurance_renewal_date
       from contractor_service_elections cse
       join ancillary_service_catalog ascat on ascat.id=cse.service_catalog_id and ascat.organization_id=cse.organization_id
       join ancillary_service_price_versions aspv on aspv.id=cse.price_version_id and aspv.organization_id=cse.organization_id
       join legal_entities le on le.id=ascat.responsible_legal_entity_id and le.organization_id=ascat.organization_id
       left join ancillary_insurance_coverage_details aicd on aicd.organization_id=cse.organization_id and aicd.contractor_service_election_id=cse.id and aicd.cancelled_at is null
      where cse.organization_id=$1 and cse.contractor_id=$2 and cse.status in ('elected_pending_activation','active') and cse.affirmative_election=true
      order by ascat.service_key`,
    [organizationId, contractorId]
  );
  const lifecycle = await db.query<{ id: string; event_type: string; occurred_at: string }>(
    `select id,event_type,occurred_at::text from contractor_lifecycle_events where organization_id=$1 and contractor_id=$2 order by occurred_at`,
    [organizationId, contractorId]
  );
  const lifecycleTriggerEvents = [...new Set(lifecycle.rows.map((row) => lifecycleTrigger(row.event_type)).filter((event): event is string => Boolean(event)))].sort();
  return { elections: elections.rows, lifecycleEvents: lifecycle.rows, lifecycleTriggerEvents };
}

export async function deriveLegalTransactionFacts(db: Db, organizationId: string, contractorId: string, contractInstanceId?: string | null): Promise<DerivedLegalTransactionFacts> {
  const provenance: LegalFactProvenance[] = [];
  const missingSources: string[] = [];
  const facts: LegalTransactionFacts = { contractorType: 'independent_contractor' };
  addFact(provenance, 'contractorType', facts.contractorType, 'contractors', contractorId, null, 'current program population is limited to independent-contractor transactions; company-driver population remains a separate unimplemented document family');

  const application = await db.query<{ id: string; business_entity_type: string | null; submitted_at: string }>(
    `select id,business_entity_type,submitted_at::text from contractor_applications where organization_id=$1 and contractor_id=$2 order by submitted_at desc limit 1`,
    [organizationId, contractorId]
  );
  if (application.rows[0]?.business_entity_type) {
    facts.contractorEntityType = /individual|sole/i.test(application.rows[0].business_entity_type) ? 'individual' : 'business_entity';
    addFact(provenance, 'contractorEntityType', facts.contractorEntityType, 'contractor_applications', application.rows[0].id, application.rows[0].submitted_at, 'derived from business_entity_type');
  } else missingSources.push('contractor application business entity type');

  const driverCount = await db.query<{ count: string }>(
    `select count(*)::text count from performance_drivers where organization_id=$1 and contractor_id=$2 and status <> 'inactive'`,
    [organizationId, contractorId]
  ).catch(() => ({ rows: [{ count: '0' }] }));
  facts.driverStructure = Number(driverCount.rows[0]?.count ?? 0) > 1 ? 'multi_driver' : 'single_driver';
  addFact(provenance, 'driverStructure', facts.driverStructure, 'performance_drivers', null, null, 'derived from active driver count where performance driver records exist');

  const contract = await db.query<{ id: string; created_at: string; transaction_type: string | null; program_code: string | null; payload: Record<string, unknown> | null }>(
    `select ci.id,ci.created_at::text,ci.transaction_type,po.code program_code,cti.payload
       from contract_instances ci
       left join program_options po on po.id=ci.program_option_id and po.organization_id=ci.organization_id
       left join contract_transaction_inputs cti on cti.contract_instance_id=ci.id and cti.organization_id=ci.organization_id
      where ci.organization_id=$1 and ci.contractor_id=$2${contractInstanceId ? ' and ci.id=$3' : ''} order by ci.created_at desc limit 1`,
    contractInstanceId ? [organizationId, contractorId, contractInstanceId] : [organizationId, contractorId]
  );
  const contractRow = contract.rows[0];
  if (!contractRow) {
    missingSources.push('contract instance/program configuration');
  } else {
    if (contractRow.program_code && ['A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'].includes(contractRow.program_code)) {
      facts.programCode = contractRow.program_code as 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE';
      addFact(provenance, 'programCode', facts.programCode, 'contract_instances/program_options', contractRow.id, contractRow.created_at, 'derived from linked program option');
    } else missingSources.push('approved program option code');

    const payload = contractRow.payload ?? {};
    const payloadTransactionType = typeof payload.transactionType === 'string' ? payload.transactionType : contractRow.transaction_type;
    if (payloadTransactionType === 'accelerated_lease_purchase') {
      facts.equipmentTransactionPresent = true;
      facts.equipmentTransactionType = 'lease_purchase';
      facts.ownershipPath = 'accelerated_lease_purchase';
      facts.walkawaySelected = false;
    } else if (payloadTransactionType === 'walkaway_lease') {
      facts.equipmentTransactionPresent = true;
      facts.equipmentTransactionType = 'lease';
      facts.ownershipPath = 'walkaway_lease';
      facts.walkawaySelected = true;
    } else if (payloadTransactionType) {
      facts.equipmentTransactionPresent = true;
      facts.ownershipPath = 'none';
    }
    if (payloadTransactionType) addFact(provenance, 'equipmentTransactionType', facts.equipmentTransactionType ?? payloadTransactionType, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from locked transaction input/contract transaction type');
    if (facts.equipmentTransactionPresent !== undefined) addFact(provenance, 'equipmentTransactionPresent', facts.equipmentTransactionPresent, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'transaction input indicates carrier/affiliate equipment transaction');
    if (facts.ownershipPath) addFact(provenance, 'ownershipPath', facts.ownershipPath, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from transactionType');
    if (facts.walkawaySelected !== undefined) addFact(provenance, 'walkawaySelected', facts.walkawaySelected, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from transactionType');

    if (payload.financingProviderType === 'equipment_group_in_house' || payload.financingProviderType === 'independent_financing_provider') facts.equipmentFinancingProviderType = payload.financingProviderType;
    if (payload.financingProviderType === 'equipment_group_in_house') facts.equipmentOwnershipStructure = 'equipment_group_financed_tractor';
    else if (payload.financingProviderType === 'independent_financing_provider') facts.equipmentOwnershipStructure = 'third_party_financed_tractor';
    if (facts.equipmentFinancingProviderType) addFact(provenance, 'equipmentFinancingProviderType', facts.equipmentFinancingProviderType, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from financingProviderType');
    if (facts.equipmentOwnershipStructure) addFact(provenance, 'equipmentOwnershipStructure', facts.equipmentOwnershipStructure, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from financingProviderType');
    else if (facts.equipmentTransactionPresent) missingSources.push('equipment financing provider/ownership structure');

    if (facts.ownershipPath === 'accelerated_lease_purchase' || facts.ownershipPath === 'walkaway_lease') {
      facts.maintenanceReserveRequired = true;
      facts.tireReserveRequired = true;
      facts.securityEscrowRequired = false;
      for (const fact of ['maintenanceReserveRequired','tireReserveRequired','securityEscrowRequired'] as const) addFact(provenance, fact, facts[fact], 'legal_program_canon', null, null, 'canonical program structure: maintenance and tire reserves are always-on; security escrow is NOT USED');
    }

    const legalJurisdiction = jurisdiction(typeof payload.jurisdiction === 'string' ? payload.jurisdiction : typeof payload.governingLaw === 'string' ? payload.governingLaw : null);
    if (legalJurisdiction) {
      facts.jurisdiction = legalJurisdiction;
      addFact(provenance, 'jurisdiction', facts.jurisdiction, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from jurisdiction/governingLaw');
    } else missingSources.push('transaction jurisdiction');
  }

  const applicabilityEvidence = await loadAuthoritativeContractApplicabilityEvidence(db, organizationId, contractorId);
  facts.optionalServiceSlugs = [...new Set(applicabilityEvidence.elections.map((row) => row.service_key))].sort();
  addFact(provenance, 'optionalServiceSlugs', facts.optionalServiceSlugs, 'contractor_service_elections', null, null, 'active/pending affirmative service elections; empty array is authoritative when query returns no rows');

  facts.triggerEvents = applicabilityEvidence.lifecycleTriggerEvents;
  addFact(provenance, 'triggerEvents', facts.triggerEvents, 'contractor_lifecycle_events', null, null, 'mapped authoritative lifecycle events; empty array is authoritative when query returns no mapped events');

  return { facts, provenance, missingSources };
}
