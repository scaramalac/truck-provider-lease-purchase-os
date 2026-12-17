import { createHash } from 'node:crypto';
import { canonicalContentSha256 } from '@/lib/contracts/canonical-json';
import { buildAcceleratedOwnershipEconomics, buildCanonicalApplicabilityFacts, buildWalkawayLeaseTerms, type AncillaryElectionEvidence, type AncillaryElectionSnapshot, type ContractTransactionPayload, type ContractTransactionType } from '@/lib/contracts/field-dictionary';
import { buildTransactionCompletionFacts, type TransactionCompletionFacts } from '@/lib/contracts/completion-facts';
import type { ContractorFinancingElectionArtifact, ContractorFinancingElectionArtifactContent, RelatedPartyMatrixArtifact, RelatedPartyMatrixArtifactContent, RelatedPartyMatrixRow } from '@/lib/contracts/canonical-artifacts';
import { createFinancingElectionArtifact, createRelatedPartyMatrixArtifact, loadFinancingElectionArtifact, loadRelatedPartyMatrixArtifact } from '@/lib/contracts/canonical-artifact-store';

export function matrixRow(entityOrPersonLegalName: string, roleInTransaction: string, overrides: Partial<RelatedPartyMatrixRow> = {}): RelatedPartyMatrixRow {
  return {
    entityOrPersonLegalName,
    roleInTransaction,
    ownershipInterestFacts: `${entityOrPersonLegalName} ownership facts verified for synthetic fixture`,
    managementControlFacts: `${entityOrPersonLegalName} management/control facts verified for synthetic fixture`,
    financingSupportFacts: `${entityOrPersonLegalName} financing-support facts verified for synthetic fixture`,
    guaranteeFacts: `${entityOrPersonLegalName} guarantee facts verified for synthetic fixture`,
    familyProxyNomineeFacts: `${entityOrPersonLegalName} family/proxy/nominee facts verified for synthetic fixture`,
    decisionIndependenceFacts: `${entityOrPersonLegalName} leasing, pricing, credit, and disposition decision facts verified for synthetic fixture`,
    evidenceSource: 'synthetic governance evidence source',
    evidenceDate: '2026-03-01',
    evidenceDocumentReference: 'synthetic-evidence-reference-001',
    ...overrides
  };
}

export function canonicalArtifactReferences(input: {
  contractInstanceId?: string;
  contractorId?: string;
  tractorEquipmentUnitId?: string;
  providerLegalName?: string;
  providerAddress?: string;
  providerEmail?: string;
  contractorLegalName?: string;
  artifactSuffix?: string;
  financingStructure?: ContractorFinancingElectionArtifactContent['selectedStructure'];
} = {}) {
  const contractInstanceId = input.contractInstanceId ?? '00000000-0000-4000-8000-000000000401';
  const contractorId = input.contractorId ?? '00000000-0000-4000-8000-000000000402';
  const tractorEquipmentUnitId = input.tractorEquipmentUnitId ?? '00000000-0000-4000-8000-000000000101';
  const providerLegalName = input.providerLegalName ?? 'Synthetic Independent Equipment Lessor LLC';
  const providerAddress = input.providerAddress ?? '100 Synthetic Lease Way, Joliet, IL 60435';
  const suffix = input.artifactSuffix ?? '01';
  const selectedStructure = input.financingStructure ?? 'independent_third_party_equipment_financing';
  const electionContent: ContractorFinancingElectionArtifactContent = {
    artifactType: 'contractor_financing_election',
    artifactVersion: 'contractor-financing-election-v1',
    artifactSequence: 1,
    supersedesArtifactId: null,
    contractInstanceId,
    contractorId,
    tractorEquipmentUnitId,
    electionRequestKey: `election-test-${suffix}-000000`,
    electedAt: '2026-03-15T12:00:00.000Z',
    selectedStructure,
    selectedProvider: { legalName: providerLegalName, address: providerAddress, email: input.providerEmail ?? 'lessor@example.invalid' },
    unselectedStructures: (['contractor_owned_equipment','independent_third_party_equipment_financing','equipment_group_llc_in_house_financing'] as const).filter((option) => option !== selectedStructure),
    contractorAffirmation: { affirmativeElection: true, typedLegalName: input.contractorLegalName ?? 'Synthetic Contractor', electionStatementVersion: 'tp-lp-040-exactly-one-election-v1' },
    programParticipationIndependenceAcknowledged: true,
    paymentContinuationAcknowledged: true
  };
  const matrixContent: RelatedPartyMatrixArtifactContent = {
    artifactType: 'related_party_matrix',
    artifactVersion: 'related-party-matrix-v1',
    artifactSequence: 1,
    supersedesArtifactId: null,
    contractInstanceId,
    contractorId,
    matrixRows: [
      matrixRow('Truck Provider LLC', 'carrier / program sponsor'),
      matrixRow('Equipment Group LLC', 'affiliated equipment provider / potential financing party'),
      matrixRow(providerLegalName, 'equipment lessor / financing provider')
    ],
    counselReviewStatus: 'approved_with_controls',
    executionBlockingWhenIncomplete: true
  };
  const financingElection: ContractorFinancingElectionArtifact = {
    ...electionContent,
    artifactId: `00000000-0000-4000-8000-0000000004${suffix}`.slice(0, 36),
    documentObjectId: `00000000-0000-4000-8000-0000000005${suffix}`.slice(0, 36),
    canonicalJsonSha256: canonicalContentSha256(electionContent)
  };
  const relatedPartyMatrix: RelatedPartyMatrixArtifact = {
    ...matrixContent,
    artifactId: `00000000-0000-4000-8000-0000000006${suffix}`.slice(0, 36),
    documentObjectId: `00000000-0000-4000-8000-0000000007${suffix}`.slice(0, 36),
    canonicalJsonSha256: canonicalContentSha256(matrixContent)
  };
  return { financingElection, relatedPartyMatrix, electionContent, matrixContent };
}


export async function persistCanonicalArtifactReferences(db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }, input: {
  organizationId: string;
  contractInstanceId: string;
  contractorId: string;
  tractorEquipmentUnitId: string;
  submittedBy: string;
  providerLegalName?: string;
  providerAddress?: string;
  providerEmail?: string;
  contractorLegalName?: string;
  financingStructure?: ContractorFinancingElectionArtifactContent['selectedStructure'];
}) {
  const suffix = `${input.contractInstanceId.replaceAll('-', '').slice(0, 16)}`;
  const refs = canonicalArtifactReferences({
    contractInstanceId: input.contractInstanceId,
    contractorId: input.contractorId,
    tractorEquipmentUnitId: input.tractorEquipmentUnitId,
    ...(input.providerLegalName ? { providerLegalName: input.providerLegalName } : {}),
    ...(input.providerAddress ? { providerAddress: input.providerAddress } : {}),
    ...(input.providerEmail ? { providerEmail: input.providerEmail } : {}),
    ...(input.contractorLegalName ? { contractorLegalName: input.contractorLegalName } : {}),
    ...(input.financingStructure ? { financingStructure: input.financingStructure } : {}),
    artifactSuffix: suffix
  });
  const electionStored = await createFinancingElectionArtifact(db as never, { organizationId: input.organizationId, submittedBy: input.submittedBy, content: refs.electionContent });
  const matrixStored = await createRelatedPartyMatrixArtifact(db as never, { organizationId: input.organizationId, submittedBy: input.submittedBy, requestKey: `matrix-test-${suffix}-000000`, content: refs.matrixContent });
  const financingElection = await loadFinancingElectionArtifact(db as never, { organizationId: input.organizationId, artifactId: electionStored.artifactId, contractInstanceId: input.contractInstanceId, contractorId: input.contractorId, tractorEquipmentUnitId: input.tractorEquipmentUnitId });
  const relatedPartyMatrix = await loadRelatedPartyMatrixArtifact(db as never, { organizationId: input.organizationId, artifactId: matrixStored.artifactId, contractInstanceId: input.contractInstanceId, contractorId: input.contractorId });
  return { financingElection, relatedPartyMatrix };
}

function fixtureUuid(seed: number) {
  return `00000000-0000-4000-8000-${String(seed).padStart(12, '0')}`.slice(0, 36);
}

export function insuranceElectionSnapshot(overrides: Partial<AncillaryElectionSnapshot> = {}): AncillaryElectionSnapshot {
  return {
    electionId: fixtureUuid(301),
    priceVersionId: fixtureUuid(201),
    serviceKey: 'occupational_accident_insurance',
    name: 'Occupational accident insurance',
    category: 'insurance',
    contractorPriceCents: 10_000,
    billingFrequency: 'weekly',
    priceVersion: 1,
    versionHash: '1'.repeat(64),
    serviceProvider: 'Synthetic Insurance Services LLC',
    responsibleLegalEntity: 'Truck Provider LLC',
    cancellationProrationMethod: 'pro_rata_daily',
    termsSummary: 'Synthetic occupational-accident coverage terms disclosed before election.',
    effectiveFrom: '2026-04-01',
    effectiveStart: '2026-04-01',
    insuranceCoverage: {
      coverageType: 'occupational_accident',
      policyNumber: 'SYN-OCC-001',
      premiumCents: 8_000,
      deductibleCents: 25_000,
      coverageLimitCents: 10_000_000,
      insurerApprovalStatus: 'approved',
      licensingEvidenceDocumentId: fixtureUuid(501),
      effectiveFrom: '2026-04-01',
      renewalDate: '2027-04-01'
    },
    ...overrides
  };
}

export function ancillaryEvidenceFromSnapshots(rows: AncillaryElectionSnapshot[]): AncillaryElectionEvidence[] {
  return rows.map((row, index) => {
    const termsDisclosureCanonical = JSON.stringify({ serviceKey: row.serviceKey, priceVersionId: row.priceVersionId, contractorPriceCents: row.contractorPriceCents, billingFrequency: row.billingFrequency, cancellationProrationMethod: row.cancellationProrationMethod ?? 'pro_rata_daily', termsSummary: row.termsSummary ?? '' });
    return {
      serviceKey: row.serviceKey,
      serviceCatalogId: fixtureUuid(100 + index),
      priceVersionId: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(row.priceVersionId) ? row.priceVersionId : fixtureUuid(200 + index),
      priceVersionNumber: row.priceVersion ?? 1,
      priceVersionHash: row.versionHash && /^[0-9a-f]{64}$/.test(row.versionHash) ? row.versionHash : '1'.repeat(64),
      electionId: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(row.electionId) ? row.electionId : fixtureUuid(300 + index),
      affirmativeElection: true,
      electedAt: '2026-04-01T12:00:00.000Z',
      consentEvidenceReferenceId: fixtureUuid(400 + index),
      termsDisclosureHash: createHash('sha256').update(termsDisclosureCanonical, 'utf8').digest('hex'),
      termsDisclosureCanonical,
      electionRequestKey: `fixture-election-request-${index}-${'x'.repeat(16)}`,
      effectiveStart: row.effectiveStart ?? row.effectiveFrom ?? '2026-04-01',
      effectiveEnd: null,
      cancellationProrationMethod: row.cancellationProrationMethod ?? 'pro_rata_daily'
    };
  });
}

export function canonicalApplicabilityFactsForTest(input: { transactionType: ContractTransactionType; ancillaryServiceElections: AncillaryElectionSnapshot[]; lifecycleTriggerEvents?: string[] }) {
  return buildCanonicalApplicabilityFacts({
    transactionType: input.transactionType,
    optionalServiceElectionEvidence: ancillaryEvidenceFromSnapshots(input.ancillaryServiceElections),
    lifecycleEventKeys: input.lifecycleTriggerEvents ?? []
  });
}

export function transactionCompletionFactsForTest(overrides: Partial<TransactionCompletionFacts> = {}): TransactionCompletionFacts {
  const facts = buildTransactionCompletionFacts({
    completionFactsVersion: 'transaction-completion-facts-v1',
    equipmentCondition: {
      evidenceDocumentReference: 'SYN-CONDITION-001',
      evidenceDate: '2026-03-15',
      engineHours: '8,450 engine hours recorded in the delivery-baseline evidence',
      color: 'white',
      plateNumber: 'IL P123456',
      factoryWarrantyStatus: 'active',
      factoryWarrantyDetails: 'factory powertrain warranty active through 2027-03-01 or 500,000 miles, whichever occurs first',
      extendedWarrantyCoverage: 'none — no extended warranty or separate maintenance plan is included in the truck payment',
      lastPreventiveMaintenanceDate: '2026-03-10',
      lastPreventiveMaintenanceOdometerMiles: 324500,
      knownDefectsOrDeferredMaintenance: 'No defects or deferred maintenance are documented in delivery-baseline evidence SYN-CONDITION-001.'
    },
    mileageLimitation: { type: 'none', terms: null },
    operatingCostAllocations: {
      evidenceArtifactReference: 'SYN-ALLOCATION-ELECTION-001',
      revenueDefinition: 'linehaul_gross_plus_100pct_documented_accessorials',
      loadingUnloadingLumper: 'contractor_actual_documented_cost_with_advance_approval',
      fuel: 'contractor',
      fuelTaxesIfta: 'contractor_actual_documented_cost',
      permitsLicensesBasePlates: 'contractor_actual_documented_cost',
      ferriesScales: 'contractor_actual_documented_cost',
      salesUseTax: 'contractor',
      titleRegistrationFees: 'contractor',
      periodicInspection: 'contractor',
      irpPlateTreatment: 'carrier_apportioned_fixed_65_weekly',
      heavyVehicleUseTax: 'contractor'
    },
    paymentRouting: {
      equipmentPaymentMethod: 'direct_payment',
      equipmentPassThroughEvidenceReference: null,
      trailerPaymentMethod: 'direct_payment',
      trailerPassThroughEvidenceReference: null
    },
    preventiveMaintenanceSchedule: {
      sourceEvidenceReference: 'SYN-PM-SCHEDULE-001',
      pmAInterval: 'every 10,000 miles or 30 days, whichever occurs first',
      pmBInterval: 'every 25,000 miles or 90 days, whichever occurs first',
      pmCInterval: 'every 100,000 miles or 12 months, whichever occurs first',
      federalPeriodicInspectionInterval: 'at least once every 12 months under 49 CFR 396.17',
      brakes: 'inspect at every PM-A and service as needed at PM-B/PM-C',
      tires: 'inspect at every PM-A; tire expense is payable only from the separate TP-LP-009 tire reserve',
      alignment: 'inspect annually and after documented suspension, tire-wear, or impact events',
      aftertreatmentDef: 'inspect aftertreatment and DEF systems at every PM-B and service at PM-C',
      coolingSystem: 'inspect at every PM-A and pressure-test/service at PM-C',
      fifthWheel: 'inspect, clean, and lubricate at every PM-B',
      lights: 'inspect at every PM-A and correct defects before dispatch when safety-required',
      mudflaps: 'inspect at every PM-A and replace when missing or unsafe',
      maintenanceAccountFundsMayBeUsed: true,
      maintenanceAccountUseTerms: 'yes — maintenance-account funds may be used only for eligible maintenance services in this schedule under TP-LP-008; tire expenses are never charged to it',
      servicesIncludedInLeasePayment: false,
      inclusionTerms: 'no — no portion of the schedule services is included in the lease payment except maintenance expressly included in a selected trailer-rental program'
    },
    trailerProgram: {
      ownerEvidenceReference: 'SYN-TRAILER-OWNER-001',
      ownerLessorLegalName: 'Synthetic Independent Trailer Leasing LLC',
      ownerLessorAddress: '200 Synthetic Trailer Way, Joliet, IL 60435',
      ownerLessorEmail: 'trailerlessor@example.invalid',
      trailerType: 'flatbed',
      trailerTypeOtherDescription: null,
      rentalTerm: 'week_to_week',
      fixedTermEndDate: null,
      inspectionCostAllocation: 'included',
      inspectionCostAllocationDetails: 'routine inspection cost is included in the selected trailer rental; extraordinary contractor-caused repair is separately documented',
      substitutionAndBreakdownProcedure: 'If the trailer breaks down or is unsafe, Contractor notifies Carrier and the trailer owner, preserves inspection evidence, and the owner provides a substitute lawful trailer when reasonably available; substitute possession is documented by interchange receipt before use.'
    },
    securityInterest: {
      evidenceReference: 'SYN-UCC-TITLE-001',
      scopeCrossReference: 'security interest limited to the tractor, accessories, replacement parts, title documents, insurance proceeds, and sale/lease proceeds described in TP-LP-003 sec.16; no carrier security interest is created',
      uccFilingResponsibilityAndEstimatedCost: 'Lessor files and pays the UCC-1 filing fee, estimated at $20.00, with no markup or deduction to Contractor',
      titleHoldingAndLienNotation: 'title is held by Lessor with lien noted until payoff; Lessor must submit lien release/title transfer documents within ten business days after final payment clears'
    },
    taxCharacterization: {
      illinoisTrailerTaxClassification: 'synthetic tax-adviser classification: the trailer is treated as a semitrailer required to be registered in Illinois for lease-tax purposes; rolling-stock exemption and local sourcing conclusions are documented in adviser memo SYN-TAX-001 before first invoice',
      taxAdviserEvidenceReference: 'SYN-TAX-001',
      taxAdviserReviewDate: '2026-03-20'
    },
    maintenanceObligations: {
      contractorMaintenanceObligations: 'Contractor maintains both units in safe, lawful, inspection-current condition; completes the TP-LP-043 schedule; corrects contractor-caused damage; preserves evidence; and may use any qualified vendor.',
      lessorWarrantyObligations: 'Lessor remains responsible only for preexisting defects expressly documented in the delivery evidence and warranty obligations not lawfully transferred; routine maintenance and contractor-caused damage remain allocated as stated in this package.'
    },
    terminationAndDisputeDecisions: {
      decisionEvidenceReference: 'SYN-LEGAL-BUSINESS-DECISION-001',
      decisionDate: '2026-03-21',
      disputeForumArbitrationFeeTerms: 'disputes not resolved through the Settlement Dispute Form are filed exclusively in the Illinois state or federal courts serving Grundy County, Illinois; no mandatory arbitration, no jury waiver, no class-action waiver, and each party bears its own attorney fees and costs unless a statute or final nonappealable judgment provides otherwise',
      acceleratedEarlyTerminationNoticeMonths: 12
    },
    driverCostDisclosureScenario: {
      assumedEarlyExitWeek: 16,
      assumedReserveEscrowBalanceCents: 0,
      scenarioExplanation: 'illustrative signing-date model only: assumes exit after week 16 and zero reserve/escrow balance because future mileage and reserve contributions cannot be known before operations; the actual contractor-owned reserve ledger balance remains refundable at exit'
    }
  });
  if (!Object.keys(overrides).length) return facts;
  const merged = { ...facts, ...overrides } as TransactionCompletionFacts;
  const { canonicalJsonSha256: priorHash, ...input } = merged;
  void priorHash;
  return buildTransactionCompletionFacts(input);
}

export function baseCanonicalContractPayload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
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
    carrierEmail: 'info@truckprovider.com',
    carrierUsdot: 'SYNTHETIC-USDOT-000',
    carrierMc: 'SYNTHETIC-MC-000',
    lessorLegalName: 'Synthetic Independent Equipment Lessor LLC',
    lessorAddress: '100 Synthetic Lease Way, Joliet, IL 60435',
    lessorEmail: 'lessor@example.invalid',
    lessorIndependenceConfirmed: true,
    financingProviderType: 'independent_financing_provider', relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.', financingChargeCents: 0, nominalAnnualFinancingRatePercent: 0, paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: '00000000-0000-0000-0000-000000000101',
    tractorUnitNumber: 'T-101',
    tractorVin: 'SYNTHETICTRACTOR1',
    tractorYearMakeModel: '2021 Freightliner Cascadia',
    tractorOdometerMiles: 325000,
    trailerUnitId: '00000000-0000-0000-0000-000000000102',
    trailerUnitNumber: 'TR-101',
    trailerVin: 'SYNTHETICTRAILER1',
    trailerYearMakeModel: '2020 Utility Flatbed',
    equipmentAcquisition: {
      equipmentAcquisitionRecordId: '00000000-0000-4000-8000-000000000301',
      equipmentUnitId: '00000000-0000-0000-0000-000000000101',
      marketValuationId: '00000000-0000-4000-8000-000000000302',
      acquisitionDate: '2026-03-01',
      acquisitionStatus: 'documented',
      auctionSource: 'synthetic auction invoice',
      documentedVehiclePurchaseCostCents: 5_108_000,
      documentedPreSaleReconditioningCostCents: 300_000,
      documentedAcquisitionCostBasisCents: 5_408_000,
      fixedProgramMarkupPercent: 25,
      fixedProgramMarkupCents: 1_352_000,
      cashPriceCents: 6_760_000,
      fairMarketValueCents: 5_500_000,
      valuationSource: 'synthetic independent appraisal',
      valuationDate: '2026-03-02',
      valuationEvidenceSummary: 'Synthetic valuation evidence for contract-generation unit tests.'
    },
    purchasePriceCents: 6_760_000,
    downPaymentCents: 0,
    weeklyPaymentCents: 65_000,
    paymentTermMonths: 24,
    paymentTermWeeks: 104,
    startupDeferralWeeks: 2,
    purchaseOptionType: 'fixed $0 full-amortization ownership completion',
    residualAmountCents: 0,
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
    insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: true, securityEscrow: false },
    operationalElections: { fuelCardTollAdvances: false },
    ancillaryServiceElections: [],
    applicableFees: [],
    noAdditionalFeesAttested: true,
    governingLaw: 'Illinois law, subject to mandatory federal law and non-waivable protections',
    jurisdiction: 'Illinois state or federal courts serving Grundy County, Illinois',
    contractualDeadlines: [
      { key: 'payment_due', date: '2026-04-15', description: 'First regular weekly payment due after startup deferral' },
      { key: 'title_submission_deadline', date: '2028-04-15', description: 'Lessor-controlled title submission after cleared final payment' },
      { key: 'escrow_refund_deadline', date: '2028-05-15', description: 'Final escrow/refund accounting completion deadline' }
    ],
    ...canonicalArtifactReferences(),
    transactionCompletionFacts: transactionCompletionFactsForTest(),
    applicabilityFacts: canonicalApplicabilityFactsForTest({ transactionType: 'accelerated_lease_purchase', ancillaryServiceElections: [] }),
    ancillaryElectionEvidence: [],
    equipmentPurchaseCharacterization: 'counsel_unresolved'
  };
  const merged: ContractTransactionPayload = { ...base, ...overrides };
  const refs = canonicalArtifactReferences({
    tractorEquipmentUnitId: merged.tractorUnitId,
    providerLegalName: merged.lessorLegalName,
    providerAddress: merged.lessorAddress,
    contractorLegalName: merged.contractorLegalName,
    financingStructure: merged.financingProviderType === 'equipment_group_in_house' ? 'equipment_group_llc_in_house_financing' : 'independent_third_party_equipment_financing'
  });
  if (!overrides.financingElection) merged.financingElection = refs.financingElection;
  if (!overrides.relatedPartyMatrix) merged.relatedPartyMatrix = refs.relatedPartyMatrix;
  merged.ancillaryElectionEvidence = ancillaryEvidenceFromSnapshots(merged.ancillaryServiceElections);
  merged.applicabilityFacts = canonicalApplicabilityFactsForTest({ transactionType: merged.transactionType, ancillaryServiceElections: merged.ancillaryServiceElections, lifecycleTriggerEvents: merged.lifecycleTriggerEvents ?? [] });
  if (merged.transactionType === 'accelerated_lease_purchase') {
    if (!overrides.equipmentAcquisition) merged.equipmentAcquisition = { ...base.equipmentAcquisition!, equipmentUnitId: merged.tractorUnitId };
    merged.acceleratedOwnershipEconomics = overrides.acceleratedOwnershipEconomics ?? buildAcceleratedOwnershipEconomics({ acquisition: merged.equipmentAcquisition!, downPaymentCents: merged.downPaymentCents!, weeklyPaymentCents: merged.weeklyPaymentCents!, paymentCount: merged.paymentTermWeeks! });
    delete merged.walkawayLeaseTerms;
  } else {
    const weeklyWalkawayPaymentCents = merged.weeklyPaymentCents ?? base.weeklyPaymentCents!;
    const walkawayDownPaymentCents = merged.downPaymentCents ?? 0;
    merged.walkawayLeaseTerms = overrides.walkawayLeaseTerms ?? buildWalkawayLeaseTerms({ weeklyWalkawayPaymentCents, maximumLeaseTermYears: merged.paymentTermMonths / 12, maximumLeaseEndDate: merged.endDate, downPaymentCents: walkawayDownPaymentCents });
    if (!overrides.transactionCompletionFacts) {
      merged.transactionCompletionFacts = transactionCompletionFactsForTest({
        terminationAndDisputeDecisions: {
          ...merged.transactionCompletionFacts.terminationAndDisputeDecisions,
          acceleratedEarlyTerminationNoticeMonths: null
        }
      });
    }
    delete merged.acceleratedOwnershipEconomics;
    delete merged.equipmentAcquisition;
    delete merged.purchasePriceCents;
    delete merged.downPaymentCents;
    delete merged.weeklyPaymentCents;
    delete merged.paymentTermWeeks;
    delete merged.startupDeferralWeeks;
    delete merged.purchaseOptionType;
    delete merged.residualAmountCents;
    delete merged.financingChargeCents;
    delete merged.nominalAnnualFinancingRatePercent;
  }
  return merged;
}
