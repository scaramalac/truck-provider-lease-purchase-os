import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { deriveLegalTransactionFacts } from '@/lib/legal-workflow/fact-derivation';
import { legalFactsFromContractPayload } from '@/lib/contracts/document-selection';
import { suffix } from './helpers';
import { createFactFixture, type FactFixture } from './fact-fixture';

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
