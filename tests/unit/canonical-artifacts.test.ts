import { describe, expect, it } from 'vitest';
import {
  buildCanonicalApplicabilityFacts,
  buildAcceleratedOwnershipEconomics,
  verifyAcceleratedOwnershipEconomics,
  buildWalkawayLeaseTerms,
  scanWalkawayPayloadForbiddenFields,
  CanonicalArtifactError,
  type ServiceElectionEvidenceRow,
} from '../../lib/contracts/canonical-artifacts';
import { verifyCanonicalObjectHash } from '../../lib/contracts/canonical-json';

// Spec fixture F-ACC: canonical accelerated ownership transaction (spec section 0.4)
const F_ACC = {
  documentedVehiclePurchaseCostCents: 5108000,
  vehiclePurchaseEvidence: {
    documentObjectId: '11111111-1111-1111-1111-111111111111',
    evidenceType: 'seller_invoice_or_equivalent',
    evidenceDate: '2026-01-15',
    evidenceReference: 'INV-2026-0115-A',
  },
  documentedReconditioningCostCents: 300000,
  reconditioningEvidence: {
    documentObjectId: '22222222-2222-2222-2222-222222222222',
    evidenceType: 'reconditioning_invoice_or_equivalent',
    evidenceDate: '2026-01-20',
    evidenceReference: 'RECON-2026-0120-B',
  },
  valuationEvidence: {
    documentObjectId: '33333333-3333-3333-3333-333333333333',
    providerOrSource: 'independent-appraisal-service',
    valuationDate: '2026-01-22',
    valuationAmountCents: 6760000,
  },
  downPaymentCents: 0,
  weeklyPaymentCents: 65000,
  paymentCount: 104,
};

function evidenceRow(serviceKey: string, overrides: Partial<ServiceElectionEvidenceRow> = {}): ServiceElectionEvidenceRow {
  return {
    serviceKey,
    serviceCatalogId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    priceVersionId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    priceVersionNumber: 1,
    priceVersionHash: 'a'.repeat(64),
    electionId: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    affirmativeElection: true,
    electedAt: '2026-01-10T00:00:00.000Z',
    consentEvidenceReferenceId: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    termsDisclosureHash: 'b'.repeat(64),
    termsDisclosureCanonical: { terms: 'exact' },
    electionRequestKey: 'req-key-1',
    effectiveStart: '2026-01-10',
    effectiveEnd: null,
    cancellationProrationMethod: 'pro_rata_daily',
    ...overrides,
  };
}

describe('canonical applicability fact object (spec 5.2)', () => {
  it('accelerated transaction: canonical reserve facts fixed, walkaway false, hash reproducible', () => {
    const facts = buildCanonicalApplicabilityFacts({ transactionType: 'accelerated_lease_purchase' });
    expect(facts.acceleratedSelected).toBe(true);
    expect(facts.walkawaySelected).toBe(false);
    expect(facts.tireReserveRequired).toBe(true);
    expect(facts.securityEscrowRequired).toBe(false);
    expect(facts.maintenanceReserveRequired).toBe(true);
    expect(facts.maintenanceReserveElectionMode).toBe('standard_program');
    expect(facts.optionalServiceSlugs).toEqual([]);
    expect(facts.canonicalJsonSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(
      verifyCanonicalObjectHash(facts as unknown as Record<string, unknown>),
    ).toBe(true);
  });

  it('walk-away transaction: walkawaySelected true derived from transactionType, never hard-coded', () => {
    const facts = buildCanonicalApplicabilityFacts({ transactionType: 'walkaway_lease' });
    expect(facts.walkawaySelected).toBe(true);
    expect(facts.acceleratedSelected).toBe(false);
  });

  it('APPLY-C1-ELECTED shape: signed affirmative elections produce sorted unique service slugs exactly', () => {
    const facts = buildCanonicalApplicabilityFacts({
      transactionType: 'accelerated_lease_purchase',
      optionalServiceElectionEvidence: [
        evidenceRow('tractor_physical_damage_insurance', { electionId: 'e1' }),
        evidenceRow('fuel_administration', { electionId: 'e2' }),
      ],
    });
    expect(facts.optionalServiceSlugs).toEqual(['fuel_administration', 'tractor_physical_damage_insurance']);
  });

  it('management-checkbox-only services are impossible: evidence rows require affirmativeElection literal true', () => {
    expect(() =>
      buildCanonicalApplicabilityFacts({
        transactionType: 'accelerated_lease_purchase',
        optionalServiceElectionEvidence: [
          evidenceRow('fuel_administration', { affirmativeElection: false as never }),
        ],
      }),
    ).toThrow(CanonicalArtifactError);
  });

  it('optional_variant_elected maintenance mode requires signed maintenance election evidence', () => {
    expect(() =>
      buildCanonicalApplicabilityFacts({
        transactionType: 'accelerated_lease_purchase',
        maintenanceReserveElectionMode: 'optional_variant_elected',
      }),
    ).toThrow(CanonicalArtifactError);
    const withEvidence = buildCanonicalApplicabilityFacts({
      transactionType: 'accelerated_lease_purchase',
      maintenanceReserveElectionMode: 'optional_variant_elected',
      optionalServiceElectionEvidence: [evidenceRow('maintenance_reserve')],
    });
    expect(withEvidence.maintenanceReserveElectionMode).toBe('optional_variant_elected');
  });

  it('duplicate service slugs are schema-invalid, not silently collapsed', () => {
    expect(() =>
      buildCanonicalApplicabilityFacts({
        transactionType: 'accelerated_lease_purchase',
        optionalServiceElectionEvidence: [
          evidenceRow('fuel_administration', { electionId: 'e1' }),
          evidenceRow('fuel_administration', { electionId: 'e2' }),
        ],
      }),
    ).toThrow(CanonicalArtifactError);
  });

  it('evidence rows missing consent lineage are invalid', () => {
    expect(() =>
      buildCanonicalApplicabilityFacts({
        transactionType: 'accelerated_lease_purchase',
        optionalServiceElectionEvidence: [evidenceRow('fuel_administration', { consentEvidenceReferenceId: '' })],
      }),
    ).toThrow(CanonicalArtifactError);
  });
});

describe('accelerated ownership economics object (spec 5.4)', () => {
  it('F-ACC fixture: exact canonical derivation - basis 5408000, markup 1352000, cash price 6760000', () => {
    const econ = buildAcceleratedOwnershipEconomics(F_ACC);
    expect(econ.acquisitionCostBasisCents).toBe(5408000);
    expect(econ.markupAmountCents).toBe(1352000);
    expect(econ.markupPercentBasisPoints).toBe(2500);
    expect(econ.cashPriceCents).toBe(6760000);
    expect(econ.scheduledPaymentTotalCents).toBe(6760000);
    expect(econ.financingChargeCents).toBe(0);
    expect(econ.residualAmountCents).toBe(0);
    expect(econ.purchaseOptionAmountCents).toBe(0);
    expect(econ.startupDeferralWeeks).toBe(2);
    expect(econ.canonicalJsonSha256).toMatch(/^[0-9a-f]{64}$/);
    const verification = verifyAcceleratedOwnershipEconomics(econ);
    expect(verification.failures).toEqual([]);
    expect(verification.valid).toBe(true);
  });

  it('non-divisible basis fails closed - rounding forbidden', () => {
    expect(() =>
      buildAcceleratedOwnershipEconomics({
        ...F_ACC,
        documentedVehiclePurchaseCostCents: 5108001, // basis 5408001 not divisible by 4
      }),
    ).toThrow(CanonicalArtifactError);
  });

  it('payment-stream mismatch fails exact equality validation', () => {
    expect(() =>
      buildAcceleratedOwnershipEconomics({
        ...F_ACC,
        weeklyPaymentCents: 65001, // 65001*104 + 0 != 6760000
      }),
    ).toThrow(CanonicalArtifactError);
  });

  it('missing evidence references fail validation', () => {
    expect(() =>
      buildAcceleratedOwnershipEconomics({
        ...F_ACC,
        vehiclePurchaseEvidence: { ...F_ACC.vehiclePurchaseEvidence, evidenceReference: '' },
      }),
    ).toThrow(CanonicalArtifactError);
  });

  it('zero purchase cost fails: canon requires documented purchase cost evidence, not valuation fallback', () => {
    expect(() =>
      buildAcceleratedOwnershipEconomics({
        ...F_ACC,
        documentedVehiclePurchaseCostCents: 0,
      }),
    ).toThrow(CanonicalArtifactError);
  });

  it('one-cent negative mutation flips verification failure', () => {
    const econ = buildAcceleratedOwnershipEconomics(F_ACC);
    const mutated = { ...econ, cashPriceCents: econ.cashPriceCents + 1 };
    const verification = verifyAcceleratedOwnershipEconomics(mutated);
    expect(verification.valid).toBe(false);
    expect(verification.failures.length).toBeGreaterThan(0);
  });

  it('hash tamper: mutating any semantic field invalidates self-hash verification', () => {
    const econ = buildAcceleratedOwnershipEconomics(F_ACC);
    const tampered = { ...econ, markupAmountCents: econ.markupAmountCents + 1 };
    expect(verifyAcceleratedOwnershipEconomics(tampered).valid).toBe(false);
  });
});

describe('walk-away lease terms object (spec 5.5)', () => {
  const F_WALK_INPUT = {
    weeklyWalkawayPaymentCents: 75000,
    maximumLeaseTermYears: 3,
    maximumLeaseEndDate: '2029-01-15',
  };

  it('F-WALK shape: noPurchaseRight true, equity/credit false, separate schedule null, deferral fixed 2', () => {
    const terms = buildWalkawayLeaseTerms(F_WALK_INPUT);
    expect(terms.noPurchaseRight).toBe(true);
    expect(terms.ownershipEquityAccrues).toBe(false);
    expect(terms.purchaseCreditAccrues).toBe(false);
    expect(terms.separatePurchaseOptionSchedule).toBeNull();
    expect(terms.startupDeferralWeeks).toBe(2);
    expect(terms.weeklyWalkawayPaymentCents).toBe(75000);
    expect(
      verifyCanonicalObjectHash(terms as unknown as Record<string, unknown>),
    ).toBe(true);
  });

  it('maximum lease term beyond 3 years fails', () => {
    expect(() => buildWalkawayLeaseTerms({ ...F_WALK_INPUT, maximumLeaseTermYears: 4 })).toThrow(
      CanonicalArtifactError,
    );
  });

  it('FIXTURE-CG-WALKAWAY-FIELD-ABSENCE: purchase economics keys are forbidden in walk-away payloads, even as zeros', () => {
    const contaminated = {
      purchasePriceCents: 4500000,
      residualAmountCents: 1,
    };
    expect(scanWalkawayPayloadForbiddenFields(contaminated)).toEqual([
      'purchasePriceCents',
      'residualAmountCents',
    ]);
    // zero placeholders are equally forbidden
    const zeroEncoded = { purchasePriceCents: 0, financingChargeCents: 0 };
    expect(scanWalkawayPayloadForbiddenFields(zeroEncoded)).toEqual([
      'purchasePriceCents',
      'financingChargeCents',
    ]);
    const clean = { weeklyWalkawayPaymentCents: 75000 };
    expect(scanWalkawayPayloadForbiddenFields(clean)).toEqual([]);
  });
});
