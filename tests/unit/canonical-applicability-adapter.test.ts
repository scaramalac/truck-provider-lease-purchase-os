import { describe, expect, it } from 'vitest';
import { legalFactsFromContractPayload, selectApplicableContractDocuments } from '@/lib/contracts/document-selection';
import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';

/**
 * C1-R1/R2/R3/R4 adapter conformance: the pure payload adapter applies the same canonical
 * fact rules as the authoritative database deriver. These tests pin the canonical constants
 * so the adapter can never regress to management-checkbox or hard-coded derivation.
 */
function payload(overrides: Record<string, unknown> = {}): ContractTransactionPayload {
  return {
    transactionType: 'accelerated_lease_purchase',
    compensationProgramCode: 'B_STANDARD',
    financingProviderType: 'independent_financing_provider',
    governingLaw: 'Illinois law',
    jurisdiction: 'Illinois',
    escrowReserveElections: { maintenanceReserve: false, tireReserve: false, securityEscrow: true },
    insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
    operationalElections: { fuelCardTollAdvances: true },
    ancillaryServiceElections: [],
    ...overrides
  } as unknown as ContractTransactionPayload;
}

describe('canonical applicability adapter (C1)', () => {
  it('derives walkawaySelected from transactionType, never hard-coded (C1-R4)', () => {
    expect(legalFactsFromContractPayload(payload({ transactionType: 'accelerated_lease_purchase' })).walkawaySelected).toBe(false);
    expect(legalFactsFromContractPayload(payload({ transactionType: 'walkaway_lease' })).walkawaySelected).toBe(true);
    expect(legalFactsFromContractPayload(payload({ transactionType: 'walkaway_lease' })).ownershipPath).toBe('walkaway_lease');
    expect(legalFactsFromContractPayload(payload({ transactionType: 'accelerated_lease_purchase' })).ownershipPath).toBe('accelerated_lease_purchase');
  });

  it('applies canonical reserve constants regardless of management booleans (C1-R2)', () => {
    for (const escrowReserveElections of [
      { maintenanceReserve: false, tireReserve: false, securityEscrow: true },
      { maintenanceReserve: true, tireReserve: true, securityEscrow: false },
      { maintenanceReserve: false, tireReserve: false, securityEscrow: false }
    ]) {
      const facts = legalFactsFromContractPayload(payload({ escrowReserveElections }));
      expect(facts.maintenanceReserveRequired).toBe(true);
      expect(facts.tireReserveRequired).toBe(true);
      expect(facts.securityEscrowRequired).toBe(false);
    }
  });

  it('never manufactures service slugs from management insurance/operational checkboxes (C1-R3)', () => {
    const facts = legalFactsFromContractPayload(payload());
    expect(facts.optionalServiceSlugs).toEqual([]);
  });

  it('includes only ancillary election service keys, sorted and deduplicated', () => {
    const facts = legalFactsFromContractPayload(payload({
      ancillaryServiceElections: [
        { serviceKey: 'zeta_service', electionId: 'e1', priceVersionId: 'p1' },
        { serviceKey: 'alpha_service', electionId: 'e2', priceVersionId: 'p2' },
        { serviceKey: 'alpha_service', electionId: 'e3', priceVersionId: 'p3' }
      ]
    }));
    expect(facts.optionalServiceSlugs).toEqual(['alpha_service', 'zeta_service']);
  });

  it('selection includes tire reserve and excludes operative security escrow for accelerated transactions', () => {
    const documents = selectApplicableContractDocuments(payload());
    const slugs = documents.map((document) => document.slug);
    expect(slugs).toContain('tire-reserve-agreement');
    expect(slugs).toContain('maintenance-reserve-agreement');
    // C1-R8: the NOT USED security-escrow form is retained unconditionally as inert reference
    // material (regulatory framework documentation) — never operative, regardless of the
    // management securityEscrow input (true in this payload). The operative exclusion is the
    // canonical assertion; total-absence was a pre-reference-only-design expectation.
    const operativeSlugs = documents.filter((document) => document.classification !== 'reference_material').map((document) => document.slug);
    expect(operativeSlugs).not.toContain('security-escrow-agreement');
    const escrowReference = documents.find((document) => document.slug === 'security-escrow-agreement');
    expect(escrowReference).toBeDefined();
    expect(escrowReference?.classification).toBe('reference_material');
  });
});
