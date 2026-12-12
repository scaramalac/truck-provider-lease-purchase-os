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

function lifecycleTrigger(eventType: string): string | null {
  const normalized = eventType.toLowerCase().replace(/[\s-]+/g, '_');
  const direct = new Set(['equipment_delivery','cargo_or_property_damage_claim','voluntary_or_walkaway_exit','equipment_return','final_settlement','payoff_or_title_transfer','settlement_dispute','indiana_relocation_review','launch_review']);
  if (direct.has(normalized)) return normalized;
  if (['delivery_completed','equipment_delivered'].includes(normalized)) return 'equipment_delivery';
  if (['cargo_claim','property_damage_claim'].includes(normalized)) return 'cargo_or_property_damage_claim';
  if (['walkaway_exit','voluntary_exit'].includes(normalized)) return 'voluntary_or_walkaway_exit';
  if (['equipment_returned','return_completed'].includes(normalized)) return 'equipment_return';
  if (['settlement_finalized','final_accounting_completed'].includes(normalized)) return 'final_settlement';
  if (['title_transferred','payoff_completed'].includes(normalized)) return 'payoff_or_title_transfer';
  if (normalized === 'settlement_dispute_submitted') return 'settlement_dispute';
  return null;
}

export async function deriveLegalTransactionFacts(db: Db, organizationId: string, contractorId: string): Promise<DerivedLegalTransactionFacts> {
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
      where ci.organization_id=$1 and ci.contractor_id=$2 order by ci.created_at desc limit 1`,
    [organizationId, contractorId]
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

    const reserveElections = payload.escrowReserveElections as Record<string, unknown> | undefined;
    if (reserveElections) {
      facts.maintenanceReserveRequired = reserveElections.maintenanceReserve === true;
      facts.tireReserveRequired = reserveElections.tireReserve === true;
      facts.securityEscrowRequired = reserveElections.securityEscrow === true;
      for (const fact of ['maintenanceReserveRequired','tireReserveRequired','securityEscrowRequired'] as const) addFact(provenance, fact, facts[fact], 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from escrowReserveElections');
    } else missingSources.push('escrow/reserve election snapshot');

    const legalJurisdiction = jurisdiction(typeof payload.jurisdiction === 'string' ? payload.jurisdiction : typeof payload.governingLaw === 'string' ? payload.governingLaw : null);
    if (legalJurisdiction) {
      facts.jurisdiction = legalJurisdiction;
      addFact(provenance, 'jurisdiction', facts.jurisdiction, 'contract_transaction_inputs', contractRow.id, contractRow.created_at, 'derived from jurisdiction/governingLaw');
    } else missingSources.push('transaction jurisdiction');
  }

  const elections = await db.query<{ id: string; service_key: string; elected_at: string }>(
    `select cse.id,ascat.service_key,cse.elected_at::text
       from contractor_service_elections cse join ancillary_service_catalog ascat on ascat.id=cse.service_catalog_id and ascat.organization_id=cse.organization_id
      where cse.organization_id=$1 and cse.contractor_id=$2 and cse.status in ('elected_pending_activation','active') and cse.affirmative_election=true
      order by ascat.service_key`,
    [organizationId, contractorId]
  );
  facts.optionalServiceSlugs = elections.rows.map((row) => row.service_key);
  addFact(provenance, 'optionalServiceSlugs', facts.optionalServiceSlugs, 'contractor_service_elections', null, null, 'active/pending affirmative service elections; empty array is authoritative when query returns no rows');

  const lifecycle = await db.query<{ id: string; event_type: string; occurred_at: string }>(
    `select id,event_type,occurred_at::text from contractor_lifecycle_events where organization_id=$1 and contractor_id=$2 order by occurred_at`,
    [organizationId, contractorId]
  );
  const triggerEvents = [...new Set(lifecycle.rows.map((row) => lifecycleTrigger(row.event_type)).filter((event): event is string => Boolean(event)))];
  facts.triggerEvents = triggerEvents;
  addFact(provenance, 'triggerEvents', triggerEvents, 'contractor_lifecycle_events', null, null, 'mapped authoritative lifecycle events; empty array is authoritative when query returns no mapped events');

  return { facts, provenance, missingSources };
}
