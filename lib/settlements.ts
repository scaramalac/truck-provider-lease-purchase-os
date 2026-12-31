export const SETTLEMENT_DEDUCTION_TYPES = [
  'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge',
  'ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','protected_floor_recoupment','negative_balance_recovery'
] as const;

export type SettlementDeductionType = typeof SETTLEMENT_DEDUCTION_TYPES[number];

export type SettlementChargebackProtectionClass =
  'carrier_controlled_market_driven'
  | 'independent_lessor_obligation'
  | 'fraud_or_intentional_damage'
  | 'finally_determined_contractor_caused'
  | 'disputed_chargeback';

export type SettlementComponentInput = {
  grossLinehaulCents: number;
  accessorialPassThroughCents: number;
  contractorPercent: number;
  revenueProducingWorkAcceptedCompleted: boolean;
  tractorPaymentCents: number;
  trailerRentalCents: number;
  irpChargeCents: number;
  eldChargeCents: number;
  fuelAdministrationChargeCents: number;
  insuranceChargeCents: number;
  iftaAdministrationChargeCents: number;
  supplementalInsuranceChargeCents: number;
  authorizedDeductionCents: number;
  authorizedDeductionBasis?: string | undefined;
  authorizedDeductionProtectionClass?: SettlementChargebackProtectionClass | undefined;
  fuelAdministrationBasis?: string | undefined;
  insuranceBasis?: string | undefined;
  iftaAdministrationBasis?: string | undefined;
  supplementalInsuranceBasis?: string | undefined;
  maintenanceReserveBasis?: string | undefined;
  tireReserveBasis?: string | undefined;
  adjustmentCreditBasis?: string | undefined;
  adjustmentDebitBasis?: string | undefined;
  adjustmentDebitProtectionClass?: SettlementChargebackProtectionClass | undefined;
  maintenanceReserveContributionCents: number;
  tireReserveContributionCents: number;
  adjustmentCreditCents: number;
  adjustmentDebitCents: number;
  ancillaryServiceCharges?: Array<{ chargeEventId: string; description: string; amountCents: number; contractualBasis: string; sourceReference: string }>;
  priorFloorDeferrals?: Array<{ deferralId: string; amountOutstandingCents: number }>;
  priorNegativeBalances?: Array<{ balanceId: string; amountOutstandingCents: number; negativeHandling: 'carrier_receivable' | 'deduct_future_settlement' }>;
};

export type SettlementLineInput = {
  lineType: string;
  description: string;
  amountCents: number;
  contractualBasis?: string | undefined;
  deductionCategory?: string | undefined;
  sourceReference?: string | undefined;
  chargeEventId?: string | undefined;
  floorDeferralId?: string | undefined;
  negativeBalanceId?: string | undefined;
  waterfallTier?: string | undefined;
};

export type SettlementWaterfallProofRow = {
  lineType: string;
  waterfallTier: string;
  originalAmountCents: number;
  collectedAmountCents: number;
  deferredAmountCents: number;
  skippedAmountCents: number;
  floorTreatment: 'deferrable_carrier_controlled' | 'nondeferrable' | 'reserve_skip_not_defer';
};

export type SettlementFloorDeferral = {
  lineType: string;
  description: string;
  amountCents: number;
  contractualBasis: string;
  sourceReference: string;
  originSourceReference?: string | undefined;
  waterfallTier: string;
};

export type SettlementFloorRecoupment = {
  deferralId: string;
  amountCents: number;
  description: string;
  contractualBasis: string;
  sourceReference: string;
};

function cents(value: number) {
  if (!Number.isSafeInteger(value)) throw new Error('settlement amounts must be integer cents');
  return BigInt(value);
}

export function percentOfCents(amountCents: number, percent: number) {
  if (!Number.isSafeInteger(amountCents) || !Number.isFinite(percent) || percent < 0 || percent > 100) throw new Error('invalid percentage compensation input');
  // Input conversion is exact-by-scale (W10 discharge): percent arrives as float64
  // from a numeric(7,4) schema column, and 4 decimal places scaled by 10^4 is ALWAYS
  // an exact integer mathematically. The float64 representation error on
  // percent * 10000 is ~1e-10 relative - five orders of magnitude below the 0.5
  // flip threshold - so Math.round(percent * 10000) recovers the exact integer
  // hundredths of basis points for EVERY schema-legal input. No conversion rounding
  // tie can ever exist: the pre-repair percent * 100 conversion manufactured ties
  // (1.0050% = exactly 100.5bp) that float-represented below the tie and converted
  // downward - systematic ~1bp underpayment adverse to the contractor, the protected
  // party. Scaling by 10000 eliminates the conversion species entirely; ties exist
  // only in the final BigInt division where the sign-aware doctrine regime governs.
  const numerator = BigInt(amountCents) * BigInt(Math.round(percent * 10000));
  // Sign-aware rounding, half away from zero - same genus repair as
  // basisPointsOf (PR177): unconditional addition of half the divisor rounds
  // every negative remainder +1 toward zero, including exact negative divisions
  // requiring no rounding. BigInt division truncates toward zero, so the
  // correction flips sign with the numerator. Currently latent-conditional:
  // calculateSettlement rejects negative cent inputs, but this function is
  // exported and negative gross linehaul (reversal/correction settlements) is
  // a domain-possible future shape - optimism in the negative space would
  // overstate contractor compensation exactly where corrections bite.
  const adjusted = numerator >= 0n ? numerator + 500000n : numerator - 500000n;
  return Number(adjusted / 1000000n);
}

function deductionLine(type: SettlementDeductionType, amountCents: number, description: string, contractualBasis: string, sourceReference?: string): SettlementLineInput[] {
  if (amountCents === 0) return [];
  if (amountCents < 0) throw new Error(`${description} must be entered as a positive cent amount`);
  return [{ lineType: type, description, amountCents: -amountCents, contractualBasis, deductionCategory: type, sourceReference }];
}

function protectionDisposition(label: string, amountCents: number, protectionClass: SettlementChargebackProtectionClass | undefined) {
  if (amountCents === 0) return { deferrable: true, protectionClass: null };
  if (!protectionClass) throw new Error(`${label} requires an explicit charge-back protection classification`);
  if (protectionClass === 'disputed_chargeback') throw new Error(`${label} cannot be collected: disputed charge-backs remain frozen while a good-faith dispute is pending`);
  return {
    deferrable: protectionClass === 'carrier_controlled_market_driven',
    protectionClass
  };
}

type WaterfallCandidate = {
  lineType: SettlementDeductionType | 'adjustment_debit';
  waterfallTier: 'variable_operating_usage' | 'equipment_payment_pass_through' | 'trailer_program_rent' | 'fixed_contract_deductions' | 'ancillary_optional_services' | 'taxes_and_filings' | 'mileage_based_reserves' | 'chargebacks_and_other_debits';
  description: string;
  amountCents: number;
  contractualBasis: string;
  sourceReference: string;
  chargeEventId?: string | undefined;
  reserve: boolean;
  deferrable: boolean;
};

export function calculateSettlement(input: SettlementComponentInput, sourceReference: string) {
  const runtimeInput = input as unknown as Record<string, unknown>;
  if ('escrowContributionCents' in runtimeInput || 'escrowBasis' in runtimeInput) {
    throw new Error('security escrow is prohibited by ratified program canon; security-escrow deduction inputs are rejected');
  }
  for (const [key, value] of Object.entries(input)) {
    if (key.endsWith('Cents') && (!Number.isSafeInteger(value as number) || (value as number) < 0)) throw new Error(`${key} must be nonnegative integer cents`);
  }
  const documentedVariableDeductions: Array<[string, number, string | undefined]> = [
    ['fuel administration charge', input.fuelAdministrationChargeCents, input.fuelAdministrationBasis],
    ['insurance charge', input.insuranceChargeCents, input.insuranceBasis],
    ['IFTA administration charge', input.iftaAdministrationChargeCents, input.iftaAdministrationBasis],
    ['supplemental insurance charge', input.supplementalInsuranceChargeCents, input.supplementalInsuranceBasis],
    ['authorized deduction', input.authorizedDeductionCents, input.authorizedDeductionBasis],
    ['maintenance reserve contribution', input.maintenanceReserveContributionCents, input.maintenanceReserveBasis],
    ['tire reserve contribution', input.tireReserveContributionCents, input.tireReserveBasis],
    ['adjustment credit', input.adjustmentCreditCents, input.adjustmentCreditBasis],
    ['adjustment debit', input.adjustmentDebitCents, input.adjustmentDebitBasis]
  ];
  for (const [label, amount, basis] of documentedVariableDeductions) {
    if (amount > 0 && !basis?.trim()) throw new Error(`${label} requires documented contractual or legal basis`);
  }
  const authorizedDisposition = protectionDisposition('authorized deduction', input.authorizedDeductionCents, input.authorizedDeductionProtectionClass);
  const adjustmentDebitDisposition = protectionDisposition('adjustment debit', input.adjustmentDebitCents, input.adjustmentDebitProtectionClass);
  const priorDeferrals = input.priorFloorDeferrals ?? [];
  for (const deferral of priorDeferrals) {
    if (!deferral.deferralId.trim()) throw new Error('prior protected-floor deferrals require machine-readable deferral identity');
    if (!Number.isSafeInteger(deferral.amountOutstandingCents) || deferral.amountOutstandingCents <= 0) throw new Error('prior protected-floor deferral outstanding amounts must be positive integer cents');
  }
  if (new Set(priorDeferrals.map((deferral) => deferral.deferralId)).size !== priorDeferrals.length) {
    throw new Error('prior protected-floor deferrals must not contain duplicate identities');
  }
  const priorNegativeBalances = input.priorNegativeBalances ?? [];
  for (const balance of priorNegativeBalances) {
    if (!balance.balanceId.trim()) throw new Error('prior negative balances require machine-readable balance identity');
    if (!Number.isSafeInteger(balance.amountOutstandingCents) || balance.amountOutstandingCents <= 0) throw new Error('prior negative balance outstanding amounts must be positive integer cents');
    if (!['carrier_receivable', 'deduct_future_settlement'].includes(balance.negativeHandling)) throw new Error('prior negative balances require the origin negative-handling species');
  }
  if (new Set(priorNegativeBalances.map((balance) => balance.balanceId)).size !== priorNegativeBalances.length) {
    throw new Error('prior negative balances must not contain duplicate identities');
  }

  const linehaulCompensation = percentOfCents(input.grossLinehaulCents, input.contractorPercent);
  const contractorCompensation = linehaulCompensation + input.accessorialPassThroughCents;
  const protectedFloorApplies = input.revenueProducingWorkAcceptedCompleted && input.grossLinehaulCents > 0;
  const protectedFloorCents = protectedFloorApplies ? percentOfCents(input.grossLinehaulCents, 10) : 0;
  const lines: SettlementLineInput[] = [
    { lineType: 'linehaul_revenue', description: 'Documented all-in linehaul gross revenue', amountCents: input.grossLinehaulCents, sourceReference: `${sourceReference}:linehaul` },
    { lineType: 'accessorial_pass_through', description: 'Documented customer-billed accessorials passed through at 100%', amountCents: input.accessorialPassThroughCents, sourceReference: `${sourceReference}:accessorial` },
    { lineType: 'contractor_compensation', description: `${input.contractorPercent}% linehaul compensation plus 100% accessorial pass-through`, amountCents: contractorCompensation, contractualBasis: 'Approved compensation program; documented accessorials passed through at 100%', sourceReference: `${sourceReference}:compensation` }
  ];

  // Named-order declaration (ADJ-7): the waterfall candidate sequence below is SEMANTIC
  // order, not aggregation order. Collection priority across tiers is contractually
  // meaningful (equipment pass-through precedes fixed deductions, which precede reserves
  // and chargebacks); the protected-floor outcome of each candidate depends on what
  // collected before it. This order must never be "canonicalized" away - it IS the canon.
  const candidates: WaterfallCandidate[] = [];
  const addCandidate = (candidate: WaterfallCandidate) => {
    if (candidate.amountCents > 0) candidates.push(candidate);
  };
  addCandidate({ lineType: 'fuel_administration_charge', waterfallTier: 'variable_operating_usage', description: 'Fuel administration charge', amountCents: input.fuelAdministrationChargeCents, contractualBasis: input.fuelAdministrationBasis ?? '', sourceReference: `${sourceReference}:fuel-admin`, reserve: false, deferrable: true });
  addCandidate({ lineType: 'tractor_payment', waterfallTier: 'equipment_payment_pass_through', description: 'Tractor payment deduction', amountCents: input.tractorPaymentCents, contractualBasis: 'Equipment Schedule / purchase-option lease payment authorization', sourceReference: `${sourceReference}:tractor`, reserve: false, deferrable: false });
  addCandidate({ lineType: 'trailer_rental', waterfallTier: 'trailer_program_rent', description: 'Program trailer rental deduction', amountCents: input.trailerRentalCents, contractualBasis: 'Compensation and Accessorial Addendum trailer-program selection', sourceReference: `${sourceReference}:trailer-rent`, reserve: false, deferrable: true });
  addCandidate({ lineType: 'eld_charge', waterfallTier: 'fixed_contract_deductions', description: 'ELD charge', amountCents: input.eldChargeCents, contractualBasis: 'Approved settlement deduction authorization: ELD charge', sourceReference: `${sourceReference}:eld`, reserve: false, deferrable: true });
  addCandidate({ lineType: 'insurance_charge', waterfallTier: 'fixed_contract_deductions', description: 'Contractor-elected insurance charge', amountCents: input.insuranceChargeCents, contractualBasis: input.insuranceBasis ?? '', sourceReference: `${sourceReference}:insurance`, reserve: false, deferrable: true });
  addCandidate({ lineType: 'supplemental_insurance_charge', waterfallTier: 'fixed_contract_deductions', description: 'Optional supplemental insurance charge', amountCents: input.supplementalInsuranceChargeCents, contractualBasis: input.supplementalInsuranceBasis ?? '', sourceReference: `${sourceReference}:supplemental-insurance`, reserve: false, deferrable: true });
  // Canonical aggregation order (ADJ-7): ancillary charges enter the waterfall ascending by
  // stable identity so collection/deferral outcomes are input-permutation-invariant. Order
  // within the tier is not contractual semantics; the waterfall TIER position is.
  const ancillaryCanonicalOrder = [...(input.ancillaryServiceCharges ?? [])].sort((a, b) => {
    const aKey = a.chargeEventId ?? a.sourceReference;
    const bKey = b.chargeEventId ?? b.sourceReference;
    if (aKey !== bKey) return aKey < bKey ? -1 : 1;
    if (a.description !== b.description) return a.description < b.description ? -1 : 1;
    return a.amountCents - b.amountCents;
  });
  for (const charge of ancillaryCanonicalOrder) {
    if (!Number.isSafeInteger(charge.amountCents) || charge.amountCents < 0) throw new Error('ancillary service charges must be nonnegative integer cents');
    if (!charge.contractualBasis.trim()) throw new Error('ancillary service charges require documented contractual authorization');
    addCandidate({ lineType: 'ancillary_service_charge', waterfallTier: 'ancillary_optional_services', description: charge.description, amountCents: charge.amountCents, contractualBasis: charge.contractualBasis, sourceReference: charge.sourceReference, chargeEventId: charge.chargeEventId, reserve: false, deferrable: true });
  }
  addCandidate({ lineType: 'irp_charge', waterfallTier: 'taxes_and_filings', description: 'IRP registration charge', amountCents: input.irpChargeCents, contractualBasis: 'Approved settlement deduction authorization: IRP charge', sourceReference: `${sourceReference}:irp`, reserve: false, deferrable: true });
  addCandidate({ lineType: 'ifta_administration_charge', waterfallTier: 'taxes_and_filings', description: 'IFTA administration service charge', amountCents: input.iftaAdministrationChargeCents, contractualBasis: input.iftaAdministrationBasis ?? '', sourceReference: `${sourceReference}:ifta-admin`, reserve: false, deferrable: true });
  addCandidate({ lineType: 'maintenance_reserve_contribution', waterfallTier: 'mileage_based_reserves', description: 'Maintenance reserve contribution', amountCents: input.maintenanceReserveContributionCents, contractualBasis: input.maintenanceReserveBasis ?? '', sourceReference: `${sourceReference}:maintenance-reserve`, reserve: true, deferrable: false });
  addCandidate({ lineType: 'tire_reserve_contribution', waterfallTier: 'mileage_based_reserves', description: 'Tire reserve contribution', amountCents: input.tireReserveContributionCents, contractualBasis: input.tireReserveBasis ?? '', sourceReference: `${sourceReference}:tire-reserve`, reserve: true, deferrable: false });
  addCandidate({ lineType: 'authorized_deduction', waterfallTier: 'chargebacks_and_other_debits', description: 'Other authorized deduction', amountCents: input.authorizedDeductionCents, contractualBasis: input.authorizedDeductionBasis ?? '', sourceReference: `${sourceReference}:authorized-deduction`, reserve: false, deferrable: authorizedDisposition.deferrable });
  addCandidate({ lineType: 'adjustment_debit', waterfallTier: 'chargebacks_and_other_debits', description: 'Documented settlement debit adjustment', amountCents: input.adjustmentDebitCents, contractualBasis: input.adjustmentDebitBasis ?? '', sourceReference: `${sourceReference}:adjustment-debit`, reserve: false, deferrable: adjustmentDebitDisposition.deferrable });

  // CANON NOTE (CTO adjudication 2026-12-26, protection-class floor semantics — documentation closure, zero behavior change):
  // (a) Floor protection is CLASS-CONDITIONAL BY DESIGN. The protected floor shields the contractor against
  //     carrier-DISCRETION extraction — market-driven deductions the carrier chooses to impose — which is exactly
  //     the abuse class the floor exists against. Reserve candidates skip all-or-nothing at the floor; deferrable
  //     (carrier_controlled_market_driven) candidates partial-collect down to the floor and defer the remainder.
  // (b) NONDEFERRABLE full collection is deliberate, not accidental. Nondeferrable chargeback-tier deductions
  //     represent genuine third-party liabilities (claims, fines, pass-through costs the contractor actually
  //     incurred). They collect in full regardless of floor position — deferring reality is not a protection.
  // (c) The negative-handling election is the governance control for negative outcomes: negative net is REPORTED
  //     not prevented here, and approveSettlementAction (lib/actions/settlements.ts) fail-closed refuses approval
  //     of any negative-net settlement unless the approver makes an explicit negativeHandling election
  //     (carrier_receivable or deduct_future_settlement). No negative settlement reaches finalized state unelected.
  // (d) Regulated-lending rationale: deferring genuine third-party liabilities would constitute the carrier
  //     extending involuntary credit to the contractor, which is itself a regulated-lending hazard in several
  //     states. Full collection with mandatory human election on negative outcomes is the correct governance shape.
  const waterfallProof: SettlementWaterfallProofRow[] = [];
  const deferralsCreated: SettlementFloorDeferral[] = [];
  let cashBeforeRecoupment = contractorCompensation;
  let cashAfterTractorPassThrough: number | null = null;
  for (const candidate of candidates) {
    let collected = 0;
    let deferred = 0;
    let skipped = 0;
    if (candidate.reserve) {
      const reserveThreshold = protectedFloorApplies ? protectedFloorCents : 0;
      if (cashBeforeRecoupment - candidate.amountCents < reserveThreshold) {
        skipped = candidate.amountCents;
      } else {
        collected = candidate.amountCents;
      }
    } else if (protectedFloorApplies && candidate.deferrable && cashBeforeRecoupment - candidate.amountCents < protectedFloorCents) {
      collected = Math.max(0, cashBeforeRecoupment - protectedFloorCents);
      deferred = candidate.amountCents - collected;
    } else {
      collected = candidate.amountCents;
    }
    if (collected > 0) {
      lines.push(...deductionLine(
        candidate.lineType as SettlementDeductionType,
        collected,
        deferred > 0 ? `${candidate.description} — partial collection before protected-floor deferral` : candidate.description,
        candidate.contractualBasis,
        candidate.sourceReference
      ).map((line) => ({ ...line, chargeEventId: candidate.chargeEventId, waterfallTier: candidate.waterfallTier })));
    }
    if (deferred > 0) {
      deferralsCreated.push({
        lineType: candidate.lineType,
        description: `${candidate.description} — protected-floor deferral`,
        amountCents: deferred,
        contractualBasis: candidate.contractualBasis,
        sourceReference: `${candidate.sourceReference}:protected-floor-deferral`,
        originSourceReference: candidate.sourceReference,
        waterfallTier: candidate.waterfallTier
      });
    }
    cashBeforeRecoupment -= collected;
    if (candidate.lineType === 'tractor_payment') cashAfterTractorPassThrough = cashBeforeRecoupment;
    waterfallProof.push({
      lineType: candidate.lineType,
      waterfallTier: candidate.waterfallTier,
      originalAmountCents: candidate.amountCents,
      collectedAmountCents: collected,
      deferredAmountCents: deferred,
      skippedAmountCents: skipped,
      floorTreatment: candidate.reserve ? 'reserve_skip_not_defer' : candidate.deferrable ? 'deferrable_carrier_controlled' : 'nondeferrable'
    });
  }
  if (input.tractorPaymentCents > 0) {
    if (protectedFloorApplies && (cashAfterTractorPassThrough ?? cashBeforeRecoupment) < protectedFloorCents) {
      throw new Error('insufficient settlement for exact whole-week tractor payment while preserving the protected floor; settlement pass-through fails closed without proration; use direct lessor payment or documented lessor-approved deferral');
    }
    if (!protectedFloorApplies && (cashAfterTractorPassThrough ?? cashBeforeRecoupment) < 0) {
      throw new Error('insufficient settlement for exact whole-week tractor payment; settlement pass-through fails closed without proration');
    }
  }
  const positiveAboveFloor = protectedFloorApplies ? Math.max(0, cashBeforeRecoupment - protectedFloorCents) : 0;
  const recoupmentCapCents = Math.floor(positiveAboveFloor / 4);
  const recoupments: SettlementFloorRecoupment[] = [];
  let remainingRecoupmentCapacity = recoupmentCapCents;
  // Canonical aggregation order (ADJ-7): deferrals recoup ascending by stable deferral
  // identity. Capacity is scarce (25% cap), so input order would otherwise decide WHICH
  // deferral is paid - a permutation-dependent financial outcome. Ascending-by-stable-
  // identity makes the allocation canonical and reproducible.
  const deferralsCanonicalOrder = [...priorDeferrals].sort((a, b) => a.deferralId < b.deferralId ? -1 : a.deferralId > b.deferralId ? 1 : 0);
  if (protectedFloorApplies) {
    for (const deferral of deferralsCanonicalOrder) {
      if (remainingRecoupmentCapacity <= 0) break;
      const amount = Math.min(deferral.amountOutstandingCents, remainingRecoupmentCapacity);
      if (amount <= 0) continue;
      recoupments.push({
        deferralId: deferral.deferralId,
        amountCents: amount,
        description: `Protected-floor deferral recoupment ${deferral.deferralId}`,
        contractualBasis: 'Protected-floor deduction-deferral ledger; recovery limited to 25% of the positive amount above the weekly protected floor with no interest, penalty, or administrative fee',
        sourceReference: `${sourceReference}:floor-recoupment:${deferral.deferralId}`
      });
      remainingRecoupmentCapacity -= amount;
    }
  }
  // Negative-balance sweep (cosmetic-governance repair, CTO adjudications 2026-12-29/30):
  // the negative-handling election acquires effect substance here. Open negative balances
  // from prior posted settlements recover through the SAME capacity-capped channel as
  // protected-floor recoupment — the 25%-of-positive-above-floor cap is shared because both
  // genera are recovery money-movement against the protected party, and the cap exists to
  // bound exactly that exposure per week. Canonical ordering: floor deferrals first
  // (pre-existing senior texture), then negative balances ascending by stable balance
  // identity so allocation is permutation-invariant. Recovery lines are contractor-visible
  // application lines with machine-readable lineage — never silent waterfall absorption.
  // Both species recover through this identical sweep substance; they differ in
  // ledger-presentation timing at origin posting (immediate receivable vs settlement
  // carryforward), not in whether recovery exists.
  const negativeBalanceRecoveries: Array<{ balanceId: string; negativeHandling: 'carrier_receivable' | 'deduct_future_settlement'; amountCents: number; description: string; contractualBasis: string; sourceReference: string }> = [];
  const balancesCanonicalOrder = [...priorNegativeBalances].sort((a, b) => a.balanceId < b.balanceId ? -1 : a.balanceId > b.balanceId ? 1 : 0);
  if (protectedFloorApplies) {
    for (const balance of balancesCanonicalOrder) {
      if (remainingRecoupmentCapacity <= 0) break;
      const amount = Math.min(balance.amountOutstandingCents, remainingRecoupmentCapacity);
      if (amount <= 0) continue;
      negativeBalanceRecoveries.push({
        balanceId: balance.balanceId,
        negativeHandling: balance.negativeHandling,
        amountCents: amount,
        description: balance.negativeHandling === 'deduct_future_settlement'
          ? `Prior negative settlement recovery through future-settlement deduction ${balance.balanceId}`
          : `Prior negative settlement receivable application ${balance.balanceId}`,
        contractualBasis: 'Negative-balance recovery ledger; recovery limited to 25% of the positive amount above the weekly protected floor with no interest, penalty, or administrative fee, shared with protected-floor recoupment capacity',
        sourceReference: `${sourceReference}:negative-balance-recovery:${balance.balanceId}`
      });
      remainingRecoupmentCapacity -= amount;
    }
  }
  for (const recovery of negativeBalanceRecoveries) {
    lines.push({
      lineType: 'negative_balance_recovery',
      description: recovery.description,
      amountCents: -recovery.amountCents,
      contractualBasis: recovery.contractualBasis,
      deductionCategory: 'negative_balance_recovery',
      sourceReference: recovery.sourceReference,
      negativeBalanceId: recovery.balanceId,
      waterfallTier: 'negative_balance_recovery'
    });
  }
  const negativeBalanceRecoveryTotalCents = negativeBalanceRecoveries.reduce((sum, recovery) => sum + recovery.amountCents, 0);
  const recoupmentTotalCents = recoupments.reduce((sum, recoupment) => sum + recoupment.amountCents, 0) + negativeBalanceRecoveryTotalCents;
  for (const recoupment of recoupments) {
    lines.push({
      lineType: 'protected_floor_recoupment',
      description: recoupment.description,
      amountCents: -recoupment.amountCents,
      contractualBasis: recoupment.contractualBasis,
      deductionCategory: 'protected_floor_recoupment',
      sourceReference: recoupment.sourceReference,
      floorDeferralId: recoupment.deferralId,
      waterfallTier: 'protected_floor_recoupment'
    });
  }
  if (input.adjustmentCreditCents) lines.push({ lineType: 'adjustment_credit', description: 'Documented settlement credit adjustment', amountCents: input.adjustmentCreditCents, contractualBasis: input.adjustmentCreditBasis ?? '', sourceReference: `${sourceReference}:adjustment-credit` });

  const totalDeductions = -lines.filter((line) => SETTLEMENT_DEDUCTION_TYPES.includes(line.lineType as SettlementDeductionType) || line.lineType === 'adjustment_debit').reduce((sum, line) => sum + line.amountCents, 0);
  const adjustmentCredits = lines.filter((line) => line.lineType === 'adjustment_credit').reduce((sum, line) => sum + line.amountCents, 0);
  const netSettlement = contractorCompensation - totalDeductions + adjustmentCredits;
  const expectedNet = cashBeforeRecoupment - recoupmentTotalCents + adjustmentCredits;
  if (netSettlement !== expectedNet) throw new Error('protected-floor waterfall arithmetic does not reconcile to settlement lines');
  return {
    lines,
    grossLinehaulCents: input.grossLinehaulCents,
    accessorialPassThroughCents: input.accessorialPassThroughCents,
    contractorCompensationCents: contractorCompensation,
    totalDeductionsCents: totalDeductions,
    adjustmentCreditsCents: adjustmentCredits,
    netSettlementCents: netSettlement,
    negativeSettlement: netSettlement < 0,
    negativeHandling: netSettlement < 0 ? 'requires_review' : 'not_negative',
    protectedFloorApplies,
    protectedFloorCents,
    cashBeforeRecoupmentCents: cashBeforeRecoupment,
    recoupmentCapCents,
    recoupmentTotalCents,
    deferralsCreated,
    recoupments,
    negativeBalanceRecoveries,
    waterfallProof,
    roundingRule: 'Percentage compensation and protected-floor percentages use exact integer-cent arithmetic, rounding half up to the nearest cent; percent input conversion is exact-by-scale for numeric(7,4) percent inputs (hundredths of basis points) — no conversion rounding species exists, ties exist only in the final sign-aware division. Recoupment capacity is rounded down so the 25% cap is never exceeded. Temporal proration of contractor charges (weekly/monthly rate-to-period conversion) uses exact integer arithmetic rounding down toward zero in the contractor\'s favor — proration outputs are deduction inputs, and the protected party is the contractor; no float regime exists in proration. Accessorial pass-through is not percentage-reduced.'
  };
}

export function addDaysIso(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error('invalid ISO date');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Inclusive count of UTC calendar days between two ISO dates (both endpoints counted). */
export function inclusiveUtcDayCount(startIso: string, endIso: string) {
  return Math.round((new Date(`${endIso}T00:00:00Z`).getTime() - new Date(`${startIso}T00:00:00Z`).getTime()) / 86400000) + 1;
}

/**
 * Temporal-proration rounding regime (W9 doctrine, fourth-axis): prorated outputs feed
 * settlement CHARGE inputs deducted from contractor compensation — the protected party is
 * the contractor, so the regime rounds DOWN (toward zero, in the contractor's favor): exact
 * fractional cents are never rounded up into an overcharge. BigInt integer arithmetic
 * end-to-end — no float regime anywhere in the computation, exact by construction rather
 * than by magnitude argument. BigInt division truncates toward zero, which for nonnegative
 * inputs IS floor semantics. Negative rates are not a domain shape for charges; if
 * adjustment shapes ever need negative rates, truncation toward zero remains the
 * contractor-favorable direction for charges (magnitude shrinks toward zero either way) —
 * documented here so a future negative shape is correct-by-construction rather than
 * silently inherited, and re-adjudication under fourth-axis doctrine is required at
 * introduction.
 */
function proratedExactCents(rateCents: number, dayCount: number, numeratorFactor: bigint, divisor: bigint, label: string): number {
  if (!Number.isSafeInteger(rateCents) || rateCents < 0) throw new Error(`${label} rate must be nonnegative integer cents`);
  if (!Number.isSafeInteger(dayCount) || dayCount < 1) throw new Error(`${label} day span must be a positive integer — empty or inverted proration spans are not a domain shape`);
  const numerator = BigInt(rateCents) * BigInt(dayCount) * numeratorFactor;
  return Number(numerator / divisor);
}

/** Prorates a weekly cents rate across the inclusive day span — exact integer floor, contractor-favorable. */
export function weekProratedCents(weeklyCents: number, startIso: string, endIso: string) {
  return proratedExactCents(weeklyCents, inclusiveUtcDayCount(startIso, endIso), 1n, 7n, 'weekly proration');
}

/** Prorates a monthly cents rate across the inclusive day span using a 365-day year — exact integer floor, contractor-favorable. */
export function monthProratedCents(monthlyCents: number, startIso: string, endIso: string) {
  return proratedExactCents(monthlyCents, inclusiveUtcDayCount(startIso, endIso), 12n, 365n, 'monthly proration');
}
