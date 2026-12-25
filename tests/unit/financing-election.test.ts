import { describe, expect, it } from 'vitest';
import {
  financingElectionCanonicalHash,
  financingElectionOptionStates,
  validateFinancingElectionContent,
  validateProviderConsistency,
  FinancingElectionError,
  type FinancingElectionContent
} from '@/lib/contracts/financing-election';

function validElection(overrides: Partial<FinancingElectionContent> = {}): FinancingElectionContent {
  return {
    artifactType: 'tp_lp_040_financing_election',
    artifactTemplateVersion: 'tp-lp-040-financing-election-v1',
    contractInstanceId: '11111111-2222-3333-4444-555555555555',
    contractorId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
    tractorEquipmentUnitId: null,
    trailerEquipmentUnitId: null,
    structure: 'independent_third_party_financing',
    providerLegalName: 'Synthetic Independent Equipment Lessor LLC',
    providerAddress: '100 Synthetic Lane, Indianapolis IN',
    providerEmail: 'lessor@example.invalid',
    affirmationText: 'I affirmatively elect independent third-party equipment financing.',
    affirmedAt: '2026-12-21T00:00:00.000Z',
    evidenceReference: 'ELECT-EV-1',
    ...overrides
  };
}

describe('financing election artifact (H0-R1)', () => {
  it('canonical hash is deterministic and mutation-sensitive', () => {
    const a = financingElectionCanonicalHash(validElection());
    expect(a).toBe(financingElectionCanonicalHash(validElection()));
    expect(a).not.toBe(financingElectionCanonicalHash(validElection({ providerAddress: '101 Synthetic Lane, Indianapolis IN' })));
  });

  it('exactly one option state is selected', () => {
    const states = financingElectionOptionStates(validElection({ structure: 'equipment_group_in_house', providerLegalName: 'Equipment Group LLC' }));
    expect(states).toEqual({ contractorOwned: false, independentThirdParty: false, equipmentGroupInHouse: true });
  });

  it('contractor-owned elections need no provider; financing elections require provider identity', () => {
    expect(() => validateFinancingElectionContent(validElection({ structure: 'contractor_owned', providerLegalName: null, providerAddress: null }))).not.toThrow();
    expect(() => validateFinancingElectionContent(validElection({ providerLegalName: null }))).toThrow(FinancingElectionError);
  });

  it('no preselected state is representable: structure, affirmation, and evidence are mandatory', () => {
    expect(() => validateFinancingElectionContent(validElection({ structure: undefined as never }))).toThrow(FinancingElectionError);
    expect(() => validateFinancingElectionContent(validElection({ affirmationText: '' }))).toThrow(FinancingElectionError);
    expect(() => validateFinancingElectionContent(validElection({ evidenceReference: ' ' }))).toThrow(FinancingElectionError);
  });

  it('provider consistency: independent cannot name Equipment Group; in-house must', () => {
    expect(() => validateProviderConsistency(validElection({ providerLegalName: 'Equipment Group LLC' }))).toThrow(FinancingElectionError);
    expect(() => validateProviderConsistency(validElection({ structure: 'equipment_group_in_house', providerLegalName: 'Equipment Group LLC' }))).not.toThrow();
    expect(() => validateProviderConsistency(validElection({ structure: 'equipment_group_in_house', providerLegalName: 'Some Other Lessor LLC' }))).toThrow(FinancingElectionError);
  });
});
