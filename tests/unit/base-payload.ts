import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { buildAcceleratedOwnershipEconomics, buildWalkawayLeaseTerms } from '@/lib/contracts/canonical-artifacts';

export function basePayload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
  const base: ContractTransactionPayload = {
    transactionType: 'accelerated_lease_purchase',
    effectiveDate: '2026-04-01',
    commencementDate: '2026-04-01',
    endDate: '2028-03-31',
    contractorLegalName: 'Synthetic Contractor One LLC',
    contractorEmail: 'contractor@example.invalid',
    contractorPhone: '(555) 010-0100',
    contractorStatus: 'active',
    carrierLegalName: 'Truck Provider LLC',
    carrierAddress: '601 N East St, Gardner, IL 60424',
    carrierEmail: 'synthetic.owner@example.invalid',
    carrierUsdot: 'SYNTHETIC-USDOT-000',
    carrierMc: 'SYNTHETIC-MC-000',
    lessorLegalName: 'Synthetic Independent Equipment Lessor LLC',
    lessorAddress: '100 Synthetic Lease Way, Joliet, IL 60435',
    lessorEmail: 'lessor@example.invalid',
    lessorIndependenceConfirmed: true,
    financingProviderType: 'independent_financing_provider', relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.', paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: '00000000-0000-0000-0000-000000000101',
    tractorUnitNumber: 'T-101',
    tractorVin: 'SYNTHETICTRACTOR1',
    tractorYearMakeModel: '2021 Freightliner Cascadia',
    tractorOdometerMiles: 325000,
    trailerUnitId: '00000000-0000-0000-0000-000000000102',
    trailerUnitNumber: 'TR-101',
    trailerVin: 'SYNTHETICTRAILER1',
    trailerYearMakeModel: '2020 Utility Flatbed',
    downPaymentCents: 0,
    weeklyPaymentCents: 57_600,
    paymentTermMonths: 24,
    paymentTermWeeks: 104,
    startupDeferralWeeks: 2,
    businessConfigurationSnapshot: {
      configVersionId: '00000000-0000-0000-0000-000000000201',
      configVersion: 'synthetic-test-config',
      configHash: '0'.repeat(64),
      programCode: 'B_STANDARD',
      programLabel: 'Standard rental',
      contractorPercent: 77,
      grossPoolPercent: 23,
      weeklyTrailerRentCents: 35_000,
      ordinaryTrailerTiresIncluded: true,
      tractorTiresIncluded: false
    },
    compensationProgramCode: 'B_STANDARD',
    contractorPercent: 77,
    carrierPercent: 23,
    weeklyTrailerRentCents: 35_000,
    trailerRentalElection: true,
    trailerOwnerLessorLegalName: 'Synthetic Independent Trailer Leasing LLC',
    trailerOwnerLessorAddress: '200 Synthetic Trailer Way, Indianapolis IN',
    trailerOwnerLessorEmail: 'trailerlessor@example.invalid',
    tractorEngineHours: 11200,
    tractorColor: 'White',
    tractorPlateNumber: 'SYNTHETIC-PLATE-IL-000',
    tractorLastPmDate: '2026-02-15',
    tractorLastPmMileage: 318000,
    tractorKnownDefectsSummary: 'none documented at delivery — see TP-LP-014 condition report',
    factoryWarrantyStatus: 'expired — no factory warranty remaining',
    extendedWarrantyCoverage: 'none',
    mileageLimitationTerms: 'none',
    firstSafetyComplianceEvidenceDueDate: '2026-06-30',
    possessionTransferDate: '2026-04-01',
    possessionTransferTimeOfDay: '09:00',
    possessionTransferLocation: 'Synthetic Lessor yard, Joliet IL',
    salesUseTaxAllocation: 'contractor',
    titleRegistrationFeeAllocation: 'contractor',
    heavyVehicleUseTaxAllocation: 'contractor',
    lumperCostAllocation: 'contractor_actual_documented_cost',
    fuelCostAllocation: 'contractor',
    iftaCostAllocation: 'contractor_actual_documented_cost',
    permitsPlatesCostAllocation: 'contractor_actual_documented_cost',
    ferriesScalesCostAllocation: 'contractor_actual_documented_cost',
    uccFilingResponsibility: 'Lessor files at Lessor expense; no filing-cost pass-through to Contractor',
    titleHoldingArrangement: 'title held by Contractor with lien noted in favor of Lessor',
    pmAInterval: 'every 10,000 miles',
    pmBInterval: 'every 25,000 miles',
    pmCInterval: 'every 12 months',
    brakesServiceInterval: 'inspected every PM-B service',
    tiresServiceInterval: 'inspected every PM-A service',
    alignmentServiceInterval: 'every 12 months or on documented tire-wear evidence',
    aftertreatmentDefServiceInterval: 'inspected every PM-B service',
    coolingSystemServiceInterval: 'inspected every PM-C service',
    fifthWheelServiceInterval: 'lubricated and inspected every PM-B service',
    lightsServiceInterval: 'inspected every PM-A service',
    mudflapsServiceInterval: 'inspected every PM-A service',
    maintenanceAccountUsableForSchedule: true,
    leasePaymentIncludesScheduleServices: false,
    illinoisTaxClassification: 'motor vehicles required to be registered in Illinois — lease tax generally inapplicable per the structural addendum analysis; semitrailer status documented for the trailer unit',
    equipmentPaymentMethodElection: 'direct_pay',
    trailerPaymentMethodElection: 'direct_payment',
    trailerRentalTermElection: 'week_to_week',
    trailerSubstitutionProcedure: 'substitute trailer availability is not guaranteed; on documented breakdown the independent trailer owner/lessor and Contractor arrange a documented substitute or repair with interchange receipts at each exchange',

    insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: true, securityEscrow: false },
    operationalElections: { fuelCardTollAdvances: false },
    ancillaryServiceElections: [],
    applicableFees: [],
    noAdditionalFeesAttested: true,
    governingLaw: 'Illinois law, subject to mandatory federal law and non-waivable protections',
    jurisdiction: 'Illinois jurisdiction input pending counsel review',
    contractualDeadlines: [
      { key: 'payment_due', date: '2026-04-15', description: 'First regular weekly payment due after startup deferral' },
      { key: 'title_submission_deadline', date: '2028-04-15', description: 'Lessor-controlled title submission after cleared final payment' },
      { key: 'escrow_refund_deadline', date: '2028-05-15', description: 'Final escrow/refund accounting completion deadline' }
    ],
    equipmentPurchaseCharacterization: 'counsel_unresolved',
    ...overrides
  };
  if (base.transactionType === 'accelerated_lease_purchase' && !base.acceleratedOwnershipEconomics) {
    const cashPriceCents = base.downPaymentCents + base.weeklyPaymentCents * base.paymentTermWeeks;
    if (cashPriceCents % 5 !== 0) return base; // non-canonical input fixture: derivation impossible; validation reports the defects
    const derivedBasisCents = (cashPriceCents * 4) / 5;
    const economics = buildAcceleratedOwnershipEconomics({
      documentedVehiclePurchaseCostCents: base.documentedVehiclePurchaseCostCents ?? derivedBasisCents,
      vehiclePurchaseEvidence: base.vehiclePurchaseEvidence ?? { evidenceType: 'purchase_invoice', evidenceDate: '2026-03-01', evidenceReference: 'SYNTHETIC-PURCHASE-INVOICE-0001', documentObjectId: 'synthetic-evidence-object-0001' },
      documentedReconditioningCostCents: base.documentedReconditioningCostCents ?? 0,
      reconditioningEvidence: base.reconditioningEvidence ?? { evidenceType: 'reconditioning_invoice', evidenceDate: '2026-03-05', evidenceReference: 'SYNTHETIC-RECON-INVOICE-0001', documentObjectId: 'synthetic-evidence-object-0002' },
      valuationEvidence: base.valuationEvidence ?? { providerOrSource: 'Synthetic Valuation Service', valuationDate: '2026-03-02', valuationAmountCents: 5_900_000, documentObjectId: 'synthetic-evidence-object-0003' },
      downPaymentCents: base.downPaymentCents,
      weeklyPaymentCents: base.weeklyPaymentCents,
      paymentCount: base.paymentTermWeeks
    });
    base.acceleratedOwnershipEconomics = economics;
    base.purchasePriceCents = economics.cashPriceCents;
    base.residualAmountCents = 0;
    base.financingChargeCents = 0;
    base.nominalAnnualFinancingRatePercent = 0;
    base.purchaseOptionType = 'zero_full_amortization';
    base.startupDeferralWeeks = economics.startupDeferralWeeks;
    base.documentedVehiclePurchaseCostCents = economics.documentedVehiclePurchaseCostCents;
    base.documentedReconditioningCostCents = economics.documentedReconditioningCostCents;
    base.vehiclePurchaseEvidence = economics.vehiclePurchaseEvidence;
    base.reconditioningEvidence = economics.reconditioningEvidence;
    base.valuationEvidence = economics.valuationEvidence;
  } else if (base.transactionType === 'walkaway_lease' && !base.walkawayLeaseTerms) {
    base.walkawayLeaseTerms = buildWalkawayLeaseTerms({
      weeklyWalkawayPaymentCents: base.weeklyPaymentCents,
      maximumLeaseTermYears: 3,
      maximumLeaseEndDate: base.endDate,
      downPaymentCents: base.downPaymentCents
    });
    base.walkawayStructure = 'no_purchase_right';
    base.startupDeferralWeeks = base.walkawayLeaseTerms.startupDeferralWeeks;
    delete base.purchasePriceCents;
    delete base.residualAmountCents;
    delete base.financingChargeCents;
    delete base.nominalAnnualFinancingRatePercent;
    delete base.purchaseOptionType;
    delete base.acceleratedOwnershipEconomics;
  }
  return base;
}
