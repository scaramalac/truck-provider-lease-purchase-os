export type AncillaryBillingFrequency = 'per_transaction' | 'weekly' | 'monthly' | 'quarterly' | 'annual' | 'per_mile' | 'usage';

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
  alreadyIncludedInLegacyModel?: boolean;
};

export type AncillaryServiceEconomics = {
  key: string;
  name: string;
  category: string;
  participatingUnits: number;
  monthlyEvents: number;
  annualEvents: number;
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
  grossMarginPercent: number;
  markupOnCostPercent: number;
  recurringMonthlyRevenueCents: number;
  recurringAnnualRevenueCents: number;
  includedInModel: boolean;
};

function assertNonnegative(input: AncillaryServiceModelInput) {
  const values: Array<[string, number | undefined]> = [
    ['fleetSize', input.fleetSize], ['participationRatePercent', input.participationRatePercent], ['eventsPerTruckPerYear', input.eventsPerTruckPerYear],
    ['contractorPriceCents', input.contractorPriceCents], ['actualCostCents', input.actualCostCents], ['governmentFeeCents', input.governmentFeeCents],
    ['premiumReimbursementCents', input.premiumReimbursementCents], ['fixedAdministrationFeeCents', input.fixedAdministrationFeeCents],
    ['authorizedReferralCompensationCents', input.authorizedReferralCompensationCents], ['incrementalAdministrationCostCents', input.incrementalAdministrationCostCents],
    ['discountCreditCents', input.discountCreditCents]
  ];
  for (const [key, value] of values) {
    if (value !== undefined && (!Number.isFinite(value) || value < 0)) throw new Error(`${key} must be nonnegative`);
  }
  for (const value of [input.contractorPriceCents, input.actualCostCents, input.governmentFeeCents ?? 0, input.premiumReimbursementCents ?? 0, input.fixedAdministrationFeeCents ?? 0, input.authorizedReferralCompensationCents ?? 0, input.incrementalAdministrationCostCents ?? 0, input.discountCreditCents ?? 0]) {
    if (!Number.isSafeInteger(value)) throw new Error('ancillary cent amounts must be integer cents');
  }
  if (input.participationRatePercent > 100) throw new Error('participation rate cannot exceed 100%');
}

export function calculateAncillaryServiceEconomics(input: AncillaryServiceModelInput): AncillaryServiceEconomics {
  assertNonnegative(input);
  const participatingUnits = input.fleetSize * input.participationRatePercent / 100;
  const annualEvents = participatingUnits * input.eventsPerTruckPerYear;
  const monthlyEvents = annualEvents / 12;
  const government = input.governmentFeeCents ?? 0;
  const premium = input.premiumReimbursementCents ?? 0;
  const fixedAdmin = input.fixedAdministrationFeeCents ?? 0;
  const referral = input.authorizedReferralCompensationCents ?? 0;
  const incremental = input.incrementalAdministrationCostCents ?? 0;
  const discount = input.discountCreditCents ?? 0;
  const compensationPercent = input.authorizedCompensationPercent ?? 0;

  const billablePerEvent = Math.max(0, input.contractorPriceCents + fixedAdmin - discount);
  const passThroughPerEvent = government + premium;
  if (billablePerEvent < passThroughPerEvent) throw new Error(`${input.key}: contractor charge cannot be below government and premium pass-through amounts`);
  const commercialPerEvent = billablePerEvent - passThroughPerEvent + Math.round(premium * compensationPercent / 100) + referral;
  const monthlyBillable = Math.round(billablePerEvent * monthlyEvents);
  const monthlyPassThrough = Math.round(passThroughPerEvent * monthlyEvents);
  const monthlyCommercial = Math.round(commercialPerEvent * monthlyEvents);
  const monthlyDirect = Math.round(input.actualCostCents * monthlyEvents);
  const monthlyIncremental = Math.round(incremental * monthlyEvents);
  const monthlyGross = monthlyCommercial - monthlyDirect;
  const monthlyNet = monthlyGross - monthlyIncremental;
  const annualBillable = Math.round(billablePerEvent * annualEvents);
  const annualPassThrough = Math.round(passThroughPerEvent * annualEvents);
  const annualCommercial = Math.round(commercialPerEvent * annualEvents);
  const annualDirect = Math.round(input.actualCostCents * annualEvents);
  const annualIncremental = Math.round(incremental * annualEvents);
  const annualGross = annualCommercial - annualDirect;
  const annualNet = annualGross - annualIncremental;
  const exactCommercial = commercialPerEvent * annualEvents;
  const exactGross = exactCommercial - input.actualCostCents * annualEvents;
  const recurring = ['weekly','monthly','quarterly','annual'].includes(input.billingFrequency);
  return {
    key: input.key,
    name: input.name,
    category: input.category,
    participatingUnits,
    monthlyEvents,
    annualEvents,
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
    grossMarginPercent: exactCommercial > 0 ? exactGross * 100 / exactCommercial : 0,
    markupOnCostPercent: input.actualCostCents * annualEvents > 0 ? exactGross * 100 / (input.actualCostCents * annualEvents) : 0,
    recurringMonthlyRevenueCents: recurring ? monthlyBillable : 0,
    recurringAnnualRevenueCents: recurring ? annualBillable : 0,
    includedInModel: input.alreadyIncludedInLegacyModel !== true
  };
}

export function calculateAncillaryPortfolio(inputs: AncillaryServiceModelInput[]) {
  const services = inputs.map(calculateAncillaryServiceEconomics);
  const included = services.filter((service) => service.includedInModel);
  const sum = (selector: (service: AncillaryServiceEconomics) => number) => included.reduce((total, service) => total + selector(service), 0);
  const annualCommercial = sum((service) => service.annualCommercialRevenueCents);
  const annualGross = sum((service) => service.annualGrossContributionCents);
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
    blendedGrossMarginPercent: annualCommercial > 0 ? annualGross * 100 / annualCommercial : 0,
    recurringMonthlyRevenueCents: sum((service) => service.recurringMonthlyRevenueCents),
    recurringAnnualRevenueCents: sum((service) => service.recurringAnnualRevenueCents)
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
  billingFrequency: 'per_transaction'
});
