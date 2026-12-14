export type AncillaryBillingFrequency = 'per_transaction' | 'weekly' | 'monthly' | 'quarterly' | 'annual' | 'per_mile' | 'usage';

export type AncillaryPricingMode =
  | 'fixed_selling_price'
  | 'cost_plus_fixed_administration_fee'
  | 'cost_plus_percentage_markup'
  | 'target_gross_margin'
  | 'authorized_percentage_commission'
  | 'authorized_fixed_referral_compensation'
  | 'pass_through_only'
  | 'subscription'
  | 'per_mile'
  | 'usage_based'
  | 'per_transaction'
  | 'weekly_rental';

export type AncillaryLegalApprovalStatus = 'not_required' | 'pending' | 'approved' | 'rejected';

export type AncillaryServiceModelInput = {
  key: string;
  name: string;
  category: string;
  fleetSize: number;
  participationRatePercent: number;
  eventsPerTruckPerYear: number;
  contractorPriceCents: number;
  actualCostCents: number;
  governmentFeeCents?: number;
  premiumReimbursementCents?: number;
  fixedAdministrationFeeCents?: number;
  percentageMarkupPercent?: number;
  targetGrossMarginPercent?: number;
  authorizedCompensationPercent?: number;
  authorizedReferralCompensationCents?: number;
  incrementalAdministrationCostCents?: number;
  discountCreditCents?: number;
  billingFrequency: AncillaryBillingFrequency;
  pricingMode?: AncillaryPricingMode;
  legalApprovalStatus?: AncillaryLegalApprovalStatus;
  responsibleEntityKey?: string;
  enabled?: boolean;
  alreadyIncludedInLegacyModel?: boolean;
};

export type AncillaryServiceEconomics = {
  key: string;
  name: string;
  category: string;
  pricingMode: AncillaryPricingMode;
  legalApprovalStatus: AncillaryLegalApprovalStatus;
  legallyApprovedForRevenue: boolean;
  responsibleEntityKey: string;
  participatingUnits: number;
  monthlyEvents: number;
  annualEvents: number;
  derivedUnitPriceCents: number;
  monthlyBillableRevenueCents: number;
  annualBillableRevenueCents: number;
  monthlyPassThroughCents: number;
  annualPassThroughCents: number;
  monthlyDirectCostCents: number;
  annualDirectCostCents: number;
  monthlyCommercialRevenueCents: number;
  annualCommercialRevenueCents: number;
  monthlyGrossContributionCents: number;
  annualGrossContributionCents: number;
  monthlyNetContributionCents: number;
  annualNetContributionCents: number;
  approvedAnnualNetContributionCents: number;
  unapprovedAnnualNetContributionCents: number;
  grossMarginPercent: number;
  markupOnCostPercent: number;
  recurringMonthlyRevenueCents: number;
  recurringAnnualRevenueCents: number;
  enabled: boolean;
  legacyModeled: boolean;
  includedInModel: boolean;
  roundingPolicy: string;
};

const ROUNDING_POLICY = 'modeling cents: exact integer-cent unit amounts; fractional participation/event volume is rounded half-up only when a monetary subtotal is materialized; annual amounts are calculated from annual event volume rather than monthly×12';

function assertValid(input: AncillaryServiceModelInput) {
  const values: Array<[string, number | undefined]> = [
    ['fleetSize', input.fleetSize], ['participationRatePercent', input.participationRatePercent], ['eventsPerTruckPerYear', input.eventsPerTruckPerYear],
    ['contractorPriceCents', input.contractorPriceCents], ['actualCostCents', input.actualCostCents], ['governmentFeeCents', input.governmentFeeCents],
    ['premiumReimbursementCents', input.premiumReimbursementCents], ['fixedAdministrationFeeCents', input.fixedAdministrationFeeCents],
    ['percentageMarkupPercent', input.percentageMarkupPercent], ['targetGrossMarginPercent', input.targetGrossMarginPercent],
    ['authorizedCompensationPercent', input.authorizedCompensationPercent], ['authorizedReferralCompensationCents', input.authorizedReferralCompensationCents],
    ['incrementalAdministrationCostCents', input.incrementalAdministrationCostCents], ['discountCreditCents', input.discountCreditCents]
  ];
  for (const [key, value] of values) {
    if (value !== undefined && (!Number.isFinite(value) || value < 0)) throw new Error(`${key} must be nonnegative and finite`);
  }
  for (const value of [input.contractorPriceCents, input.actualCostCents, input.governmentFeeCents ?? 0, input.premiumReimbursementCents ?? 0, input.fixedAdministrationFeeCents ?? 0, input.authorizedReferralCompensationCents ?? 0, input.incrementalAdministrationCostCents ?? 0, input.discountCreditCents ?? 0]) {
    if (!Number.isSafeInteger(value)) throw new Error('ancillary cent amounts must be safe integer cents');
  }
  if (input.participationRatePercent > 100) throw new Error('participation rate cannot exceed 100%');
  if ((input.targetGrossMarginPercent ?? 0) >= 100) throw new Error('target gross margin percent must be below 100%');
  if ((input.authorizedCompensationPercent ?? 0) > 100) throw new Error('authorized compensation percent cannot exceed 100%');
  if (!input.key.trim() || !input.name.trim()) throw new Error('service key and name are required');
}

export function resolveAncillaryPricingMode(input: AncillaryServiceModelInput): AncillaryPricingMode {
  if (input.pricingMode) return input.pricingMode;
  if ((input.targetGrossMarginPercent ?? 0) > 0 && input.contractorPriceCents === 0) return 'target_gross_margin';
  if ((input.percentageMarkupPercent ?? 0) > 0 && input.contractorPriceCents === 0) return 'cost_plus_percentage_markup';
  if ((input.authorizedCompensationPercent ?? 0) > 0 && input.contractorPriceCents === 0) return 'authorized_percentage_commission';
  if ((input.authorizedReferralCompensationCents ?? 0) > 0 && input.contractorPriceCents === 0) return 'authorized_fixed_referral_compensation';
  if (input.billingFrequency === 'per_transaction') return 'per_transaction';
  if (input.billingFrequency === 'weekly') return 'weekly_rental';
  if (input.billingFrequency === 'per_mile') return 'per_mile';
  if (input.billingFrequency === 'usage') return 'usage_based';
  if (['monthly', 'quarterly', 'annual'].includes(input.billingFrequency)) return 'subscription';
  return 'fixed_selling_price';
}

function validatePricingPrecedence(input: AncillaryServiceModelInput, mode: AncillaryPricingMode) {
  if (!input.pricingMode) return;
  const markup = input.percentageMarkupPercent ?? 0;
  const margin = input.targetGrossMarginPercent ?? 0;
  const fixedAdmin = input.fixedAdministrationFeeCents ?? 0;
  const commission = input.authorizedCompensationPercent ?? 0;
  const referral = input.authorizedReferralCompensationCents ?? 0;
  const incompatible: string[] = [];
  if (mode !== 'cost_plus_percentage_markup' && markup > 0) incompatible.push('percentage markup');
  if (mode !== 'target_gross_margin' && margin > 0) incompatible.push('target gross margin');
  if (mode !== 'cost_plus_fixed_administration_fee' && fixedAdmin > 0) incompatible.push('fixed administration fee');
  if (mode !== 'authorized_percentage_commission' && commission > 0) incompatible.push('percentage commission');
  if (mode !== 'authorized_fixed_referral_compensation' && referral > 0) incompatible.push('fixed referral compensation');
  if (['cost_plus_fixed_administration_fee','cost_plus_percentage_markup','target_gross_margin','authorized_percentage_commission','authorized_fixed_referral_compensation','pass_through_only'].includes(mode) && input.contractorPriceCents > 0) incompatible.push('fixed contractor selling price');
  if (incompatible.length) throw new Error(`${input.key}: incompatible pricing inputs for ${mode}: ${incompatible.join(', ')}`);
}

function roundHalfUp(value: number) {
  return Math.round(value);
}

export function deriveAncillaryUnitPriceCents(input: AncillaryServiceModelInput, mode = resolveAncillaryPricingMode(input)) {
  const cost = input.actualCostCents;
  const fixedAdmin = input.fixedAdministrationFeeCents ?? 0;
  const passThrough = (input.governmentFeeCents ?? 0) + (input.premiumReimbursementCents ?? 0);
  switch (mode) {
    case 'fixed_selling_price':
    case 'subscription':
    case 'per_mile':
    case 'usage_based':
    case 'per_transaction':
    case 'weekly_rental':
      return input.contractorPriceCents;
    case 'cost_plus_fixed_administration_fee':
      return cost + fixedAdmin;
    case 'cost_plus_percentage_markup':
      return roundHalfUp(cost * (1 + (input.percentageMarkupPercent ?? 0) / 100));
    case 'target_gross_margin': {
      const denominator = 1 - (input.targetGrossMarginPercent ?? 0) / 100;
      if (denominator <= 0) throw new Error(`${input.key}: target gross margin denominator must be positive`);
      return roundHalfUp(cost / denominator);
    }
    case 'authorized_percentage_commission':
    case 'authorized_fixed_referral_compensation':
    case 'pass_through_only':
      return passThrough;
  }
}

export function calculateAncillaryServiceEconomics(input: AncillaryServiceModelInput): AncillaryServiceEconomics {
  assertValid(input);
  const mode = resolveAncillaryPricingMode(input);
  validatePricingPrecedence(input, mode);
  const participatingUnits = input.fleetSize * input.participationRatePercent / 100;
  const annualEvents = participatingUnits * input.eventsPerTruckPerYear;
  const monthlyEvents = annualEvents / 12;
  const government = input.governmentFeeCents ?? 0;
  const premium = input.premiumReimbursementCents ?? 0;
  const referral = input.authorizedReferralCompensationCents ?? 0;
  const incremental = input.incrementalAdministrationCostCents ?? 0;
  const discount = input.discountCreditCents ?? 0;
  const compensationPercent = input.authorizedCompensationPercent ?? 0;
  const undiscountedUnitPrice = deriveAncillaryUnitPriceCents(input, mode);
  if (discount > undiscountedUnitPrice) throw new Error(`${input.key}: discount/credit cannot exceed the unit selling price`);
  const billablePerEvent = Math.max(0, undiscountedUnitPrice - discount);
  const passThroughPerEvent = government + premium;
  if (billablePerEvent < passThroughPerEvent) throw new Error(`${input.key}: contractor charge cannot be below government and premium pass-through amounts`);
  const commercialPerEvent = billablePerEvent - passThroughPerEvent + Math.round(premium * compensationPercent / 100) + referral;
  const monthlyBillable = roundHalfUp(billablePerEvent * monthlyEvents);
  const monthlyPassThrough = roundHalfUp(passThroughPerEvent * monthlyEvents);
  const monthlyCommercial = roundHalfUp(commercialPerEvent * monthlyEvents);
  const monthlyDirect = roundHalfUp(input.actualCostCents * monthlyEvents);
  const monthlyIncremental = roundHalfUp(incremental * monthlyEvents);
  const monthlyGross = monthlyCommercial - monthlyDirect;
  const monthlyNet = monthlyGross - monthlyIncremental;
  const annualBillable = roundHalfUp(billablePerEvent * annualEvents);
  const annualPassThrough = roundHalfUp(passThroughPerEvent * annualEvents);
  const annualCommercial = roundHalfUp(commercialPerEvent * annualEvents);
  const annualDirect = roundHalfUp(input.actualCostCents * annualEvents);
  const annualIncremental = roundHalfUp(incremental * annualEvents);
  const annualGross = annualCommercial - annualDirect;
  const annualNet = annualGross - annualIncremental;
  const exactCommercial = commercialPerEvent * annualEvents;
  const exactGross = exactCommercial - input.actualCostCents * annualEvents;
  const recurring = ['weekly','monthly','quarterly','annual'].includes(input.billingFrequency);
  const legalApprovalStatus = input.legalApprovalStatus ?? ((compensationPercent > 0 || referral > 0) ? 'pending' : 'not_required');
  const legallyApprovedForRevenue = legalApprovalStatus === 'approved' || legalApprovalStatus === 'not_required';
  return {
    key: input.key,
    name: input.name,
    category: input.category,
    pricingMode: mode,
    legalApprovalStatus,
    legallyApprovedForRevenue,
    responsibleEntityKey: input.responsibleEntityKey ?? 'truck_provider',
    participatingUnits,
    monthlyEvents,
    annualEvents,
    derivedUnitPriceCents: undiscountedUnitPrice,
    monthlyBillableRevenueCents: monthlyBillable,
    annualBillableRevenueCents: annualBillable,
    monthlyPassThroughCents: monthlyPassThrough,
    annualPassThroughCents: annualPassThrough,
    monthlyDirectCostCents: monthlyDirect,
    annualDirectCostCents: annualDirect,
    monthlyCommercialRevenueCents: monthlyCommercial,
    annualCommercialRevenueCents: annualCommercial,
    monthlyGrossContributionCents: monthlyGross,
    annualGrossContributionCents: annualGross,
    monthlyNetContributionCents: monthlyNet,
    annualNetContributionCents: annualNet,
    approvedAnnualNetContributionCents: legallyApprovedForRevenue ? annualNet : 0,
    unapprovedAnnualNetContributionCents: legallyApprovedForRevenue ? 0 : annualNet,
    grossMarginPercent: exactCommercial > 0 ? exactGross * 100 / exactCommercial : 0,
    markupOnCostPercent: input.actualCostCents * annualEvents > 0 ? exactGross * 100 / (input.actualCostCents * annualEvents) : 0,
    recurringMonthlyRevenueCents: recurring ? monthlyBillable : 0,
    recurringAnnualRevenueCents: recurring ? annualBillable : 0,
    enabled: input.enabled !== false,
    legacyModeled: input.enabled !== false && input.alreadyIncludedInLegacyModel === true,
    includedInModel: input.enabled !== false && input.alreadyIncludedInLegacyModel !== true && legallyApprovedForRevenue,
    roundingPolicy: ROUNDING_POLICY
  };
}

export function calculateAncillaryPortfolio(inputs: AncillaryServiceModelInput[]) {
  const services = inputs.map(calculateAncillaryServiceEconomics);
  const included = services.filter((service) => service.includedInModel);
  const unapproved = services.filter((service) => service.enabled && !service.legacyModeled && !service.legallyApprovedForRevenue);
  const legacy = services.filter((service) => service.legacyModeled);
  const sum = (selector: (service: AncillaryServiceEconomics) => number) => included.reduce((total, service) => total + selector(service), 0);
  const annualCommercial = sum((service) => service.annualCommercialRevenueCents);
  const annualGross = sum((service) => service.annualGrossContributionCents);
  const annualNetByEntity: Record<string, number> = {};
  const annualCommercialByEntity: Record<string, number> = {};
  for (const service of included) {
    annualNetByEntity[service.responsibleEntityKey] = (annualNetByEntity[service.responsibleEntityKey] ?? 0) + service.annualNetContributionCents;
    annualCommercialByEntity[service.responsibleEntityKey] = (annualCommercialByEntity[service.responsibleEntityKey] ?? 0) + service.annualCommercialRevenueCents;
  }
  return {
    services,
    totalMonthlyBillableRevenueCents: sum((service) => service.monthlyBillableRevenueCents),
    totalAnnualBillableRevenueCents: sum((service) => service.annualBillableRevenueCents),
    totalMonthlyPassThroughCents: sum((service) => service.monthlyPassThroughCents),
    totalAnnualPassThroughCents: sum((service) => service.annualPassThroughCents),
    totalMonthlyDirectCostCents: sum((service) => service.monthlyDirectCostCents),
    totalAnnualDirectCostCents: sum((service) => service.annualDirectCostCents),
    totalMonthlyCommercialRevenueCents: sum((service) => service.monthlyCommercialRevenueCents),
    totalAnnualCommercialRevenueCents: sum((service) => service.annualCommercialRevenueCents),
    totalMonthlyGrossContributionCents: sum((service) => service.monthlyGrossContributionCents),
    totalAnnualGrossContributionCents: sum((service) => service.annualGrossContributionCents),
    totalMonthlyNetContributionCents: sum((service) => service.monthlyNetContributionCents),
    totalAnnualNetContributionCents: sum((service) => service.annualNetContributionCents),
    approvedAnnualNetContributionCents: sum((service) => service.approvedAnnualNetContributionCents),
    unapprovedAnnualNetContributionCents: unapproved.reduce((total, service) => total + service.annualNetContributionCents, 0),
    legacyAnnualNetContributionCents: legacy.reduce((total, service) => total + service.annualNetContributionCents, 0),
    legacyApprovedAnnualNetContributionCents: legacy.reduce((total, service) => total + service.approvedAnnualNetContributionCents, 0),
    legacyUnapprovedAnnualNetContributionCents: legacy.reduce((total, service) => total + service.unapprovedAnnualNetContributionCents, 0),
    annualNetContributionByEntityCents: annualNetByEntity,
    annualCommercialRevenueByEntityCents: annualCommercialByEntity,
    blendedGrossMarginPercent: annualCommercial > 0 ? annualGross * 100 / annualCommercial : 0,
    recurringMonthlyRevenueCents: sum((service) => service.recurringMonthlyRevenueCents),
    recurringAnnualRevenueCents: sum((service) => service.recurringAnnualRevenueCents),
    roundingPolicy: ROUNDING_POLICY
  };
}

export const permitRegressionInput = (permitsPerTruckPerMonth: number, fleetSize = 15): AncillaryServiceModelInput => ({
  key: 'oversize_overweight_permits',
  name: 'Oversize and overweight permits',
  category: 'compliance_permit',
  fleetSize,
  participationRatePercent: 100,
  eventsPerTruckPerYear: permitsPerTruckPerMonth * 12,
  contractorPriceCents: 3000,
  actualCostCents: 1000,
  governmentFeeCents: 0,
  billingFrequency: 'per_transaction',
  pricingMode: 'fixed_selling_price',
  legalApprovalStatus: 'pending',
  responsibleEntityKey: 'truck_provider'
});
