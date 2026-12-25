/**
 * Canonical contract-generation artifact objects: applicability facts, accelerated
 * ownership economics, and walk-away lease terms.
 *
 * Implements the normative data contract of
 * lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md section 5
 * with canonical hash binding per the canonical-hash addendum (CG-CANON-JSON-1).
 *
 * Construction is validation: every invariant is enforced at build time and violations
 * throw CanonicalArtifactError. Rounding is forbidden; exact integer equality is the
 * only acceptance oracle.
 */

import {
  hashCanonicalObject,
  verifyCanonicalObjectHash,
  CG_CANONICALIZATION_VERSION,
} from './canonical-json';

export class CanonicalArtifactError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CanonicalArtifactError';
  }
}

function fail(reason: string): never {
  throw new CanonicalArtifactError(reason);
}

function requireSafeNonnegativeInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    fail(`${field} must be a nonnegative safe integer; got ${String(value)}`);
  }
  return value;
}

const HEX64 = /^[0-9a-f]{64}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------------------
// Canonical applicability fact object (spec section 5.2, addendum section 4.1)
// ---------------------------------------------------------------------------

export const CANONICAL_FACT_VERSION = 'contract-canonical-facts-v1';

export type ServiceElectionEvidenceRow = {
  serviceKey: string;
  serviceCatalogId: string;
  priceVersionId: string;
  priceVersionNumber: number;
  priceVersionHash: string;
  electionId: string;
  affirmativeElection: true;
  electedAt: string;
  consentEvidenceReferenceId: string;
  termsDisclosureHash: string;
  termsDisclosureCanonical: unknown;
  electionRequestKey: string;
  effectiveStart: string;
  effectiveEnd: string | null;
  cancellationProrationMethod: string;
};

export type CanonicalApplicabilityFacts = {
  canonicalFactVersion: typeof CANONICAL_FACT_VERSION;
  canonicalizationVersion: typeof CG_CANONICALIZATION_VERSION;
  transactionType: 'accelerated_lease_purchase' | 'walkaway_lease';
  acceleratedSelected: boolean;
  walkawaySelected: boolean;
  maintenanceReserveRequired: boolean;
  maintenanceReserveElectionMode: 'standard_program' | 'optional_variant_elected';
  tireReserveRequired: boolean;
  securityEscrowRequired: boolean;
  optionalServiceSlugs: string[];
  optionalServiceElectionEvidence: ServiceElectionEvidenceRow[];
  lifecycleEventKeys: string[];
  canonicalJsonSha256?: string;
};

function sortUtf16(values: string[]): string[] {
  return [...values].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function compareEvidenceRows(a: ServiceElectionEvidenceRow, b: ServiceElectionEvidenceRow): number {
  for (const key of ['serviceKey', 'serviceCatalogId', 'priceVersionId', 'electionId'] as const) {
    if (a[key] < b[key]) return -1;
    if (a[key] > b[key]) return 1;
  }
  return 0;
}

export function validateElectionEvidenceRow(row: ServiceElectionEvidenceRow): void {
  if (!row.serviceKey) fail('evidence row serviceKey must be nonempty');
  if (row.affirmativeElection !== true) {
    fail(`evidence row ${row.serviceKey}: affirmativeElection other than literal true is not evidence`);
  }
  if (!Number.isSafeInteger(row.priceVersionNumber) || row.priceVersionNumber < 1) {
    fail(`evidence row ${row.serviceKey}: priceVersionNumber must be a positive integer`);
  }
  if (!HEX64.test(row.priceVersionHash)) {
    fail(`evidence row ${row.serviceKey}: priceVersionHash must be 64 lowercase hex`);
  }
  if (!HEX64.test(row.termsDisclosureHash)) {
    fail(`evidence row ${row.serviceKey}: termsDisclosureHash must be 64 lowercase hex`);
  }
  if (!row.consentEvidenceReferenceId) {
    fail(`evidence row ${row.serviceKey}: consentEvidenceReferenceId must be non-null`);
  }
  if (!row.electionRequestKey) {
    fail(`evidence row ${row.serviceKey}: electionRequestKey must be nonempty`);
  }
  if (!DATE_RE.test(row.effectiveStart)) {
    fail(`evidence row ${row.serviceKey}: effectiveStart must be YYYY-MM-DD`);
  }
  if (row.effectiveEnd !== null && !DATE_RE.test(row.effectiveEnd)) {
    fail(`evidence row ${row.serviceKey}: effectiveEnd must be null or YYYY-MM-DD`);
  }
  if (!row.cancellationProrationMethod) {
    fail(`evidence row ${row.serviceKey}: cancellationProrationMethod must be nonempty`);
  }
  if (!row.serviceCatalogId || !row.priceVersionId || !row.electionId) {
    fail(`evidence row ${row.serviceKey}: catalog/version/election identity required`);
  }
}

export type BuildApplicabilityFactsInput = {
  transactionType: 'accelerated_lease_purchase' | 'walkaway_lease';
  maintenanceReserveElectionMode?: 'standard_program' | 'optional_variant_elected';
  optionalServiceElectionEvidence?: ServiceElectionEvidenceRow[];
  lifecycleEventKeys?: string[];
};

/**
 * Build the canonical applicability fact object. Canonical reserve facts are fixed by
 * canon (C1-R2): tire reserve unconditional, security escrow never operative, maintenance
 * reserve standard-program unless a versioned optional variant is expressly elected with
 * signed evidence. No management boolean enters this object.
 */
export function buildCanonicalApplicabilityFacts(
  input: BuildApplicabilityFactsInput,
): CanonicalApplicabilityFacts & { canonicalJsonSha256: string } {
  const evidence = [...(input.optionalServiceElectionEvidence ?? [])];
  for (const row of evidence) validateElectionEvidenceRow(row);

  const mode = input.maintenanceReserveElectionMode ?? 'standard_program';
  if (mode === 'optional_variant_elected') {
    const hasMaintenanceElection = evidence.some((row) => row.serviceKey === 'maintenance_reserve');
    if (!hasMaintenanceElection) {
      fail('optional_variant_elected maintenance mode requires signed affirmative TP-LP-036 election evidence');
    }
  }

  const slugs = evidence.map((row) => row.serviceKey);
  const sortedSlugs = sortUtf16(slugs);
  if (new Set(sortedSlugs).size !== sortedSlugs.length) {
    fail('optionalServiceSlugs duplicates are schema-invalid, not silently collapsed');
  }

  const facts: CanonicalApplicabilityFacts = {
    canonicalFactVersion: CANONICAL_FACT_VERSION,
    canonicalizationVersion: CG_CANONICALIZATION_VERSION,
    transactionType: input.transactionType,
    acceleratedSelected: input.transactionType === 'accelerated_lease_purchase',
    walkawaySelected: input.transactionType === 'walkaway_lease',
    maintenanceReserveRequired: true,
    maintenanceReserveElectionMode: mode,
    tireReserveRequired: true,
    securityEscrowRequired: false,
    optionalServiceSlugs: sortedSlugs,
    optionalServiceElectionEvidence: evidence.sort(compareEvidenceRows),
    lifecycleEventKeys: sortUtf16(input.lifecycleEventKeys ?? []),
  };

  if ((facts.acceleratedSelected as boolean) === (facts.walkawaySelected as boolean)) {
    fail('acceleratedSelected XOR walkawaySelected violated');
  }

  const withHash = facts as CanonicalApplicabilityFacts & { canonicalJsonSha256: string };
  withHash.canonicalJsonSha256 = hashCanonicalObject(facts as unknown as Record<string, unknown>);
  return withHash;
}

// ---------------------------------------------------------------------------
// Accelerated ownership economics object (spec section 5.4, addendum section 4.3)
// ---------------------------------------------------------------------------

export const ACCELERATED_ECONOMICS_VERSION = 'accelerated-ownership-economics-v1';
export const MARKUP_PERCENT_BASIS_POINTS = 2500;
export const STARTUP_DEFERRAL_WEEKS = 2;

export type EvidenceReference = {
  documentObjectId: string;
  evidenceType: string;
  evidenceDate: string;
  evidenceReference: string;
};

export type ValuationEvidence = {
  documentObjectId: string;
  providerOrSource: string;
  valuationDate: string;
  valuationAmountCents: number;
};

export type AcceleratedOwnershipEconomics = {
  economicsVersion: typeof ACCELERATED_ECONOMICS_VERSION;
  canonicalizationVersion: typeof CG_CANONICALIZATION_VERSION;
  documentedVehiclePurchaseCostCents: number;
  vehiclePurchaseEvidence: EvidenceReference;
  documentedReconditioningCostCents: number;
  reconditioningEvidence: EvidenceReference;
  valuationEvidence: ValuationEvidence;
  acquisitionCostBasisCents: number;
  markupPercentBasisPoints: number;
  markupAmountCents: number;
  cashPriceCents: number;
  downPaymentCents: number;
  weeklyPaymentCents: number;
  paymentCount: number;
  scheduledPaymentTotalCents: number;
  startupDeferralWeeks: number;
  financingChargeCents: number;
  nominalAnnualFinancingRatePercent: number;
  residualAmountCents: number;
  purchaseOptionAmountCents: number;
  canonicalJsonSha256?: string;
};

function requireEvidence(evidence: EvidenceReference, label: string): void {
  if (!evidence.documentObjectId) fail(`${label}.documentObjectId required`);
  if (!evidence.evidenceType) fail(`${label}.evidenceType required`);
  if (!DATE_RE.test(evidence.evidenceDate)) fail(`${label}.evidenceDate must be YYYY-MM-DD`);
  if (!evidence.evidenceReference) fail(`${label}.evidenceReference required`);
}

export type BuildAcceleratedEconomicsInput = {
  documentedVehiclePurchaseCostCents: number;
  vehiclePurchaseEvidence: EvidenceReference;
  documentedReconditioningCostCents: number;
  reconditioningEvidence: EvidenceReference;
  valuationEvidence: ValuationEvidence;
  downPaymentCents: number;
  weeklyPaymentCents: number;
  paymentCount: number;
};

/**
 * Build the accelerated ownership economics object with exact canonical derivation.
 * acquisitionCostBasis = purchase + reconditioning; markup = basis/4 exactly (25%);
 * cashPrice = basis + markup. Exact equality is the only oracle; rounding is forbidden.
 */
export function buildAcceleratedOwnershipEconomics(
  input: BuildAcceleratedEconomicsInput,
): AcceleratedOwnershipEconomics & { canonicalJsonSha256: string } {
  const purchase = requireSafeNonnegativeInteger(input.documentedVehiclePurchaseCostCents, 'documentedVehiclePurchaseCostCents');
  const reconditioning = requireSafeNonnegativeInteger(input.documentedReconditioningCostCents, 'documentedReconditioningCostCents');
  const downPayment = requireSafeNonnegativeInteger(input.downPaymentCents, 'downPaymentCents');
  const weekly = requireSafeNonnegativeInteger(input.weeklyPaymentCents, 'weeklyPaymentCents');
  const count = requireSafeNonnegativeInteger(input.paymentCount, 'paymentCount');

  if (purchase === 0) fail('documentedVehiclePurchaseCostCents must be nonzero: canon requires documented purchase cost evidence');
  if (count === 0) fail('paymentCount must be nonzero');

  requireEvidence(input.vehiclePurchaseEvidence, 'vehiclePurchaseEvidence');
  requireEvidence(input.reconditioningEvidence, 'reconditioningEvidence');
  const valuation = input.valuationEvidence;
  if (!valuation.documentObjectId) fail('valuationEvidence.documentObjectId required');
  if (!valuation.providerOrSource) fail('valuationEvidence.providerOrSource required');
  if (!DATE_RE.test(valuation.valuationDate)) fail('valuationEvidence.valuationDate must be YYYY-MM-DD');
  requireSafeNonnegativeInteger(valuation.valuationAmountCents, 'valuationEvidence.valuationAmountCents');

  const basis = purchase + reconditioning;
  if (basis % 4 !== 0) {
    fail(
      `acquisitionCostBasisCents ${basis} is not divisible by 4 exactly; transaction invalid until evidence/economics corrected - rounding forbidden`,
    );
  }
  const markup = basis / 4;
  const cashPrice = basis + markup;
  const scheduledTotal = weekly * count;

  if (downPayment + scheduledTotal + 0 !== cashPrice) {
    fail(
      `exact equality violated: downPaymentCents(${downPayment}) + weeklyPaymentCents*paymentCount(${scheduledTotal}) + residualAmountCents(0) must equal cashPriceCents(${cashPrice}); got ${downPayment + scheduledTotal}`,
    );
  }

  const economics: AcceleratedOwnershipEconomics = {
    economicsVersion: ACCELERATED_ECONOMICS_VERSION,
    canonicalizationVersion: CG_CANONICALIZATION_VERSION,
    documentedVehiclePurchaseCostCents: purchase,
    vehiclePurchaseEvidence: input.vehiclePurchaseEvidence,
    documentedReconditioningCostCents: reconditioning,
    reconditioningEvidence: input.reconditioningEvidence,
    valuationEvidence: valuation,
    acquisitionCostBasisCents: basis,
    markupPercentBasisPoints: MARKUP_PERCENT_BASIS_POINTS,
    markupAmountCents: markup,
    cashPriceCents: cashPrice,
    downPaymentCents: downPayment,
    weeklyPaymentCents: weekly,
    paymentCount: count,
    scheduledPaymentTotalCents: scheduledTotal,
    startupDeferralWeeks: STARTUP_DEFERRAL_WEEKS,
    financingChargeCents: 0,
    nominalAnnualFinancingRatePercent: 0,
    residualAmountCents: 0,
    purchaseOptionAmountCents: 0,
  };

  const withHash = economics as AcceleratedOwnershipEconomics & { canonicalJsonSha256: string };
  withHash.canonicalJsonSha256 = hashCanonicalObject(economics as unknown as Record<string, unknown>);
  return withHash;
}

/**
 * Verify a fully-populated economics object against every invariant, including the
 * self-hash. Used at rendering/signing verification time on rehydrated objects.
 */
export function verifyAcceleratedOwnershipEconomics(
  obj: AcceleratedOwnershipEconomics & { canonicalJsonSha256?: string },
): { valid: boolean; failures: string[] } {
  const failures: string[] = [];
  const check = (condition: boolean, message: string) => {
    if (!condition) failures.push(message);
  };

  check(obj.acquisitionCostBasisCents === obj.documentedVehiclePurchaseCostCents + obj.documentedReconditioningCostCents, 'basis != purchase + reconditioning');
  check(obj.acquisitionCostBasisCents % 4 === 0, 'basis not divisible by 4');
  check(obj.markupAmountCents === obj.acquisitionCostBasisCents / 4, 'markup != basis/4');
  check(obj.markupPercentBasisPoints === MARKUP_PERCENT_BASIS_POINTS, 'markup basis points != 2500');
  check(obj.cashPriceCents === obj.acquisitionCostBasisCents + obj.markupAmountCents, 'cashPrice != basis + markup');
  check(obj.downPaymentCents + obj.weeklyPaymentCents * obj.paymentCount + obj.residualAmountCents === obj.cashPriceCents, 'payment-stream equality violated');
  check(obj.scheduledPaymentTotalCents === obj.weeklyPaymentCents * obj.paymentCount, 'scheduledPaymentTotal != weekly*count');
  check(obj.financingChargeCents === 0, 'financingCharge must be 0');
  check(obj.nominalAnnualFinancingRatePercent === 0, 'nominalAnnualFinancingRatePercent must be 0');
  check(obj.residualAmountCents === 0, 'residualAmount must be 0');
  check(obj.purchaseOptionAmountCents === 0, 'purchaseOptionAmount must be 0');
  check(obj.startupDeferralWeeks === STARTUP_DEFERRAL_WEEKS, 'startupDeferralWeeks must be exactly 2');
  if (obj.canonicalJsonSha256) {
    check(
      verifyCanonicalObjectHash(obj as unknown as Record<string, unknown>),
      'canonicalJsonSha256 self-hash verification failed',
    );
  } else {
    failures.push('canonicalJsonSha256 missing');
  }
  return { valid: failures.length === 0, failures };
}

// ---------------------------------------------------------------------------
// Walk-away lease terms object (spec section 5.5)
// ---------------------------------------------------------------------------

export const WALKAWAY_TERMS_VERSION = 'walkaway-lease-terms-v1';

export type WalkawayLeaseTerms = {
  walkawayTermsVersion: typeof WALKAWAY_TERMS_VERSION;
  canonicalizationVersion: typeof CG_CANONICALIZATION_VERSION;
  weeklyWalkawayPaymentCents: number;
  maximumLeaseTermYears: number;
  maximumLeaseEndDate: string;
  downPaymentCents: number;
  startupDeferralWeeks: number;
  noPurchaseRight: true;
  ownershipEquityAccrues: false;
  purchaseCreditAccrues: false;
  separatePurchaseOptionSchedule: null;
  canonicalJsonSha256?: string;
};

export type BuildWalkawayTermsInput = {
  weeklyWalkawayPaymentCents: number;
  maximumLeaseTermYears: number;
  maximumLeaseEndDate: string;
  downPaymentCents?: number;
};

export function buildWalkawayLeaseTerms(
  input: BuildWalkawayTermsInput,
): WalkawayLeaseTerms & { canonicalJsonSha256: string } {
  const weekly = requireSafeNonnegativeInteger(input.weeklyWalkawayPaymentCents, 'weeklyWalkawayPaymentCents');
  if (weekly === 0) fail('weeklyWalkawayPaymentCents must be nonzero');
  if (!Number.isSafeInteger(input.maximumLeaseTermYears) || input.maximumLeaseTermYears < 1 || input.maximumLeaseTermYears > 3) {
    fail('maximumLeaseTermYears must be an integer in 1..3; canonical maximum lease term is 3 years');
  }
  if (!DATE_RE.test(input.maximumLeaseEndDate)) fail('maximumLeaseEndDate must be YYYY-MM-DD');
  const downPayment = requireSafeNonnegativeInteger(input.downPaymentCents ?? 0, 'downPaymentCents');

  const terms: WalkawayLeaseTerms = {
    walkawayTermsVersion: WALKAWAY_TERMS_VERSION,
    canonicalizationVersion: CG_CANONICALIZATION_VERSION,
    weeklyWalkawayPaymentCents: weekly,
    maximumLeaseTermYears: input.maximumLeaseTermYears,
    maximumLeaseEndDate: input.maximumLeaseEndDate,
    downPaymentCents: downPayment,
    startupDeferralWeeks: STARTUP_DEFERRAL_WEEKS,
    noPurchaseRight: true,
    ownershipEquityAccrues: false,
    purchaseCreditAccrues: false,
    separatePurchaseOptionSchedule: null,
  };

  const withHash = terms as WalkawayLeaseTerms & { canonicalJsonSha256: string };
  withHash.canonicalJsonSha256 = hashCanonicalObject(terms as unknown as Record<string, unknown>);
  return withHash;
}

/**
 * Walk-away forbidden-field scan: no purchase price, total cost to own, residual,
 * balloon, purchase-option amount, financing charge/rate, or ownership-equity field
 * may exist in a walk-away payload. Internal zero placeholders are forbidden too.
 */
const WALKAWAY_FORBIDDEN_KEYS = [
  'purchasePriceCents',
  'totalCostToOwnCents',
  'residualAmountCents',
  'balloonAmountCents',
  'purchaseOptionAmountCents',
  'financingChargeCents',
  'nominalAnnualFinancingRatePercent',
  'ownershipEquityCents',
  'purchaseCreditCents',
  'cashPriceCents',
  'markupAmountCents',
  'acquisitionCostBasisCents',
];

export function scanWalkawayPayloadForbiddenFields(payload: Record<string, unknown>): string[] {
  return WALKAWAY_FORBIDDEN_KEYS.filter((key) => key in payload);
}
