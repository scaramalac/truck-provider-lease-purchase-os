'use server';

import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import type { PoolClient } from 'pg';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { captureTemplateSnapshots, generatePopulatedContractPackage, saveTransactionInput } from '@/lib/contracts/generation';
import type { ContractTransactionPayload, ContractTransactionType } from '@/lib/contracts/field-dictionary';
import { STARTUP_DEFERRAL_WEEKS,  buildAcceleratedOwnershipEconomics, buildWalkawayLeaseTerms } from '@/lib/contracts/canonical-artifacts';

function sha256(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function textField(formData: FormData, key: string, fallback = '') {
  const value = formData.get(key);
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}
function booleanField(formData: FormData, key: string) {
  return ['on','true','yes','1'].includes(String(formData.get(key) ?? '').toLowerCase());
}
function integerField(formData: FormData, key: string) {
  const raw = textField(formData, key);
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : Number.NaN;
}
function moneyCentsField(formData: FormData, key: string) {
  const raw = textField(formData, key).replaceAll(',', '').replace(/^\$/, '');
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) return Number.NaN;
  const [whole, fraction = ''] = raw.split('.');
  return Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
}
function parseFeeLines(raw: string) {
  return raw.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name = '', amount = '', responsibleLegalEntity = '', ...descriptionParts] = line.split('|').map((part) => part.trim());
    const normalizedAmount = amount.replaceAll(',', '').replace(/^\$/, '');
    const amountCents = /^\d+(?:\.\d{1,2})?$/.test(normalizedAmount)
      ? Number(normalizedAmount.split('.')[0]) * 100 + Number(((normalizedAmount.split('.')[1] ?? '') + '00').slice(0, 2))
      : Number.NaN;
    return { name, amountCents, responsibleLegalEntity, description: descriptionParts.join('|') };
  });
}
function parseDeadlineLines(raw: string) {
  return raw.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [key = '', date = '', ...descriptionParts] = line.split('|').map((part) => part.trim());
    return { key, date, description: descriptionParts.join('|') };
  });
}

async function buildTransactionPayload(db: PoolClient, organizationId: string, contractInstanceId: string, formData: FormData): Promise<{ payload: ContractTransactionPayload; contractorId: string; programOptionId: string; tractorId: string; trailerId: string }> {
  const contractResult = await db.query<{
    contractor_id: string; program_option_id: string | null; legal_name: string; email: string | null; phone: string | null; status: string;
    program_code: string | null; program_label: string | null; contractor_percent: string | null; gross_pool_percent: string | null; weekly_trailer_rent_cents: number | null; ordinary_trailer_tires_included: boolean | null; tractor_tires_included: boolean | null; config_version_id: string | null; config_version: string | null; config_hash: string | null;
  }>(
    `select ci.contractor_id,ci.program_option_id,c.legal_name,c.email::text,c.phone,c.status,
            po.code program_code,po.label program_label,po.contractor_percent::text,po.gross_pool_percent::text,po.weekly_trailer_rent_cents,po.ordinary_trailer_tires_included,po.tractor_tires_included,bcv.id config_version_id,bcv.version config_version,bcv.config_hash
       from contract_instances ci
       join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id
       left join program_options po on po.id=ci.program_option_id and po.organization_id=ci.organization_id
       left join business_config_versions bcv on bcv.id=ci.config_version_id and bcv.organization_id=ci.organization_id
      where ci.organization_id=$1 and ci.id=$2 and ci.synthetic=true`,
    [organizationId, contractInstanceId]
  );
  const contract = contractResult.rows[0];
  if (!contract?.program_option_id || !contract.program_code) throw new Error('contract draft is not linked to a program option');
  const tractorId = textField(formData, 'tractorEquipmentUnitId');
  const trailerId = textField(formData, 'trailerEquipmentUnitId');
  const equipment = await db.query<{ id: string; unit_type: string; unit_number: string; vin: string | null; model_year: number | null; make: string | null; model: string | null }>(
    `select id,unit_type,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and id=any($2::uuid[])`,
    [organizationId,[tractorId,trailerId]]
  );
  const tractor = equipment.rows.find((row) => row.id === tractorId && row.unit_type === 'tractor');
  const trailer = equipment.rows.find((row) => row.id === trailerId && row.unit_type === 'trailer');
  if (!tractor || !trailer) throw new Error('select valid tractor and trailer equipment records');
  const equipmentLabel = (unit: NonNullable<typeof tractor>) => `${unit.model_year ?? 'unknown year'} ${unit.make ?? 'unknown make'} ${unit.model ?? 'unknown model'}`.replace(/\s+/g, ' ').trim();
  const ancillary = await db.query<{ election_id: string; price_version_id: string; service_key: string; name: string; category: string; contractor_price_cents: string; billing_frequency: string; pricing_version: string; version_hash: string; cancellation_summary: string | null; third_party_provider: string | null; effective_from: string }>(
    `select cse.id election_id,cse.price_version_id,ascat.service_key,ascat.name,ascat.category,aspv.contractor_price_cents::text,aspv.billing_frequency,aspv.version::text pricing_version,aspv.version_hash,coalesce(ascat.contractor_cancellation_summary,aspv.cancellation_proration_method) cancellation_summary,ascat.third_party_provider,aspv.effective_from::text
       from contractor_service_elections cse
       join ancillary_service_catalog ascat on ascat.id=cse.service_catalog_id and ascat.organization_id=cse.organization_id
       join ancillary_service_price_versions aspv on aspv.id=cse.price_version_id and aspv.organization_id=cse.organization_id
      where cse.organization_id=$1 and cse.contractor_id=$2 and cse.status in ('elected_pending_activation','active') and cse.affirmative_election=true
      order by ascat.service_key`,
    [organizationId,contract.contractor_id]
  );
  // C-1-consent derivation: positive insurance elections derive exclusively from signed
  // affirmative contractor election rows joined to their typed coverage details — never
  // from management preparation input. Coverage facts are the contractor-signed canonical
  // terms of the election; missing or non-weekly facts fail validation closed downstream.
  const insuranceRows = await db.query<{
    coverage_type: string; contractor_price_cents: string; billing_frequency: string;
    third_party_provider: string | null; deductible_cents: string | null; coverage_limit_cents: string | null;
    fixed_administration_fee_cents: string | null; coverage_details: Record<string, unknown> | null; terms_disclosure_payload: Record<string, unknown> | null;
  }>(
    `select aicd.coverage_type,aspv.contractor_price_cents::text,aspv.billing_frequency,ascat.third_party_provider,aicd.deductible_cents::text,aicd.coverage_limit_cents::text,aspv.fixed_administration_fee_cents::text,cse.coverage_details,cse.terms_disclosure_payload
       from contractor_service_elections cse
       join ancillary_service_catalog ascat on ascat.id=cse.service_catalog_id and ascat.organization_id=cse.organization_id
       join ancillary_service_price_versions aspv on aspv.id=cse.price_version_id and aspv.organization_id=cse.organization_id
       join ancillary_insurance_coverage_details aicd on aicd.contractor_service_election_id=cse.id and aicd.organization_id=cse.organization_id
      where cse.organization_id=$1 and cse.contractor_id=$2 and cse.status in ('elected_pending_activation','active') and cse.affirmative_election=true
        and ascat.category='insurance' and aicd.cancelled_at is null`,
    [organizationId,contract.contractor_id]
  );
  type CoverageLineFacts = NonNullable<NonNullable<ContractTransactionPayload['insuranceCoverageFacts']>['physicalDamage']>;
  const deriveInsuranceFacts = (): {
    elections: { tractorPhysicalDamage: boolean; trailerPhysicalDamage: boolean; occupationalAccident: boolean; nonTruckingLiability: boolean };
    facts?: NonNullable<ContractTransactionPayload['insuranceCoverageFacts']>;
  } => {
    const elections = { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false };
    const facts: NonNullable<ContractTransactionPayload['insuranceCoverageFacts']> = {};
    let anyFacts = false;
    for (const row of insuranceRows.rows) {
      // never convert billing frequencies — only an exact weekly program cost is canonical
      if (row.billing_frequency !== 'weekly') continue;
      const details = row.coverage_details ?? {};
      // consent-bound sourcing: the signed terms disclosure payload is hash-bound at election
      // time — its cancellation summary and terms summary are exactly what the contractor
      // signed. coverage_details jsonb terms are a secondary carrier. Neither present → empty,
      // and validation fails closed downstream.
      const signedPayload = (row.terms_disclosure_payload ?? {}) as { service?: { cancellationSummary?: unknown; thirdPartyProvider?: unknown }; priceVersion?: { cancellationProrationMethod?: unknown; termsSummary?: unknown } };
      const signedCancellation = typeof signedPayload.service?.cancellationSummary === 'string' ? signedPayload.service.cancellationSummary : '';
      const signedTerms = typeof signedPayload.priceVersion?.termsSummary === 'string' ? signedPayload.priceVersion.termsSummary : '';
      const exclusionsSummary = typeof details.exclusionsSummary === 'string' && details.exclusionsSummary !== '' ? details.exclusionsSummary : signedTerms;
      const cancellationRightsSummary = typeof details.cancellationRightsSummary === 'string' && details.cancellationRightsSummary !== '' ? details.cancellationRightsSummary : signedCancellation;
      const limitsFromDetails = typeof details.coverageLimitsSummary === 'string' ? details.coverageLimitsSummary : '';
      const limitCents = row.coverage_limit_cents === null ? null : Number(row.coverage_limit_cents);
      const coverageLimitsSummary = limitsFromDetails || (limitCents === null ? '' : `coverage limit ${(limitCents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
      const base: Omit<CoverageLineFacts, 'deductibleCents'> = {
        weeklyCostCents: Number(row.contractor_price_cents),
        insurer: typeof signedPayload.service?.thirdPartyProvider === 'string' && signedPayload.service.thirdPartyProvider !== '' ? signedPayload.service.thirdPartyProvider : row.third_party_provider ?? '',
        coverageLimitsSummary,
        exclusionsSummary,
        cancellationRightsSummary,
        administrativeMarginCents: row.fixed_administration_fee_cents === null ? 0 : Number(row.fixed_administration_fee_cents)
      };
      if (row.coverage_type === 'tractor_physical_damage' || row.coverage_type === 'trailer_physical_damage') {
        if (row.coverage_type === 'tractor_physical_damage') elections.tractorPhysicalDamage = true;
        else elections.trailerPhysicalDamage = true;
        // tractor and trailer physical damage render as one combined election line; when both
        // are elected the facts must agree on a single program cost, or validation fails closed
        // downstream through the positive-election completeness oracle.
        const lineFacts = { ...base, deductibleCents: row.deductible_cents === null ? 0 : Number(row.deductible_cents) };
        if (!facts.physicalDamage) {
          facts.physicalDamage = lineFacts;
          anyFacts = true;
        } else {
          // both tractor and trailer elected: the combined template line can only render
          // honestly when the two coverages carry identical cost, deductible, and insurer
          // (one program coverage over the unit combination). Distinct facts can never be
          // silently merged — dropping the facts fails validation closed downstream rather
          // than misrepresenting either coverage. Itemized per-equipment rendering is a
          // canon design decision (see status-stepup-coverage-matrix-policy-input-2026-12-22);
          // this guard forecloses none of the options.
          const existing = facts.physicalDamage;
          const agree = existing.weeklyCostCents === lineFacts.weeklyCostCents
            && existing.deductibleCents === lineFacts.deductibleCents
            && existing.insurer === lineFacts.insurer;
          if (!agree) delete facts.physicalDamage;
        }
      } else if (row.coverage_type === 'non_trucking_liability') {
        elections.nonTruckingLiability = true;
        facts.nonTruckingLiability = { ...base };
        anyFacts = true;
      } else if (row.coverage_type === 'occupational_accident') {
        elections.occupationalAccident = true;
        facts.occupationalAccident = { ...base };
        anyFacts = true;
      }
    }
    return anyFacts ? { elections, facts } : { elections };
  };
  const derivedInsurance = deriveInsuranceFacts();
  const paymentTermMonths = integerField(formData, 'paymentTermMonths');
  const payload: ContractTransactionPayload = {
    startupDeferralWeeks: STARTUP_DEFERRAL_WEEKS,
    transactionType: textField(formData, 'transactionType', 'accelerated_lease_purchase') as ContractTransactionType,
    effectiveDate: textField(formData, 'effectiveDate'),
    commencementDate: textField(formData, 'commencementDate'),
    endDate: textField(formData, 'endDate'),
    contractorLegalName: contract.legal_name,
    contractorEmail: contract.email ?? textField(formData, 'contractorEmail'),
    contractorPhone: contract.phone ?? textField(formData, 'contractorPhone'),
    contractorStatus: contract.status,
    carrierLegalName: textField(formData, 'carrierLegalName'),
    carrierAddress: textField(formData, 'carrierAddress'),
    carrierEmail: textField(formData, 'carrierEmail'),
    carrierUsdot: textField(formData, 'carrierUsdot'),
    carrierMc: textField(formData, 'carrierMc'),
    lessorLegalName: textField(formData, 'lessorLegalName'),
    lessorAddress: textField(formData, 'lessorAddress'),
    lessorEmail: textField(formData, 'lessorEmail'),
    lessorIndependenceConfirmed: booleanField(formData, 'lessorIndependenceConfirmed'),
    financingProviderType: textField(formData, 'financingProviderType', 'independent_financing_provider') as ContractTransactionPayload['financingProviderType'],
    relatedPartyRelationshipSummary: textField(formData, 'relatedPartyRelationshipSummary'),
    paymentContinuationIndependentOfCarrier: booleanField(formData, 'paymentContinuationIndependentOfCarrier'),
    tractorUnitId: tractor.id,
    tractorUnitNumber: tractor.unit_number,
    tractorVin: tractor.vin ?? '',
    tractorYearMakeModel: equipmentLabel(tractor),
    tractorOdometerMiles: integerField(formData, 'tractorOdometerMiles'),
    trailerUnitId: trailer.id,
    trailerUnitNumber: trailer.unit_number,
    trailerVin: trailer.vin ?? '',
    trailerYearMakeModel: equipmentLabel(trailer),
    downPaymentCents: moneyCentsField(formData, 'downPaymentDollars'),
    weeklyPaymentCents: moneyCentsField(formData, 'weeklyPaymentDollars'),
    paymentTermMonths,
    paymentTermWeeks: Math.round(paymentTermMonths * 52 / 12),
    businessConfigurationSnapshot: {
      configVersionId: contract.config_version_id ?? '',
      configVersion: contract.config_version ?? '',
      configHash: contract.config_hash ?? '',
      programCode: contract.program_code,
      programLabel: contract.program_label ?? '',
      contractorPercent: Number(contract.contractor_percent),
      grossPoolPercent: Number(contract.gross_pool_percent),
      weeklyTrailerRentCents: Number(contract.weekly_trailer_rent_cents ?? 0),
      ordinaryTrailerTiresIncluded: Boolean(contract.ordinary_trailer_tires_included),
      tractorTiresIncluded: Boolean(contract.tractor_tires_included)
    },
    compensationProgramCode: contract.program_code,
    contractorPercent: Number(contract.contractor_percent),
    carrierPercent: Number(contract.gross_pool_percent),
    weeklyTrailerRentCents: Number(contract.weekly_trailer_rent_cents ?? 0),
    trailerRentalElection: booleanField(formData, 'trailerRentalElection'),
    trailerOwnerLessorLegalName: textField(formData, 'trailerOwnerLessorLegalName'),
    trailerOwnerLessorAddress: textField(formData, 'trailerOwnerLessorAddress'),
    trailerOwnerLessorEmail: textField(formData, 'trailerOwnerLessorEmail'),
    // C-1 consent repair: management preparation input never contains insurance, reserve,
    // security-escrow, or fuel elections. Insurance elections and their exact coverage cost
    // facts derive exclusively from signed affirmative contractor election rows joined to
    // typed coverage details in the ancillary module (see deriveInsuranceFacts above) — they
    // are consent-bound applicability evidence, never management-captured values. Maintenance
    // and tire reserves are canonical program constants (TP-LP-008/009); no operative security
    // escrow exists (TP-LP-010 NOT USED).
    insuranceElections: derivedInsurance.elections,
    escrowReserveElections: {
      maintenanceReserve: true,
      tireReserve: true,
      securityEscrow: false
    },
    operationalElections: { fuelCardTollAdvances: false },
    ancillaryServiceElections: ancillary.rows.map((row) => ({
      electionId: row.election_id,
      priceVersionId: row.price_version_id,
      serviceKey: row.service_key,
      name: row.name,
      category: row.category,
      contractorPriceCents: Number(row.contractor_price_cents),
      billingFrequency: row.billing_frequency,
      pricingVersion: row.pricing_version,
      pricingVersionHash: row.version_hash,
      ...(row.cancellation_summary === null || row.cancellation_summary === undefined ? {} : { cancellationSummary: row.cancellation_summary }),
      thirdPartyProvider: row.third_party_provider,
      effectiveFrom: row.effective_from
    })),
    applicableFees: parseFeeLines(textField(formData, 'applicableFees')),
    noAdditionalFeesAttested: booleanField(formData, 'noAdditionalFeesAttested'),
    governingLaw: textField(formData, 'governingLaw'),
    jurisdiction: textField(formData, 'jurisdiction'),
    contractualDeadlines: parseDeadlineLines(textField(formData, 'contractualDeadlines')),
    equipmentPurchaseCharacterization: 'counsel_unresolved',
    // Batch E/F/G pre-signing material inputs captured at preparation (C2A-R3 endgame):
    // equipment operational facts, allocation elections, warranty/PM facts, possession
    // transfer, program service intervals, tax classification, and payment-method elections.
    tractorEngineHours: textField(formData, 'tractorEngineHours') === '' ? null : integerField(formData, 'tractorEngineHours'),
    tractorColor: textField(formData, 'tractorColor'),
    tractorPlateNumber: textField(formData, 'tractorPlateNumber'),
    tractorLastPmDate: textField(formData, 'tractorLastPmDate') || null,
    tractorLastPmMileage: textField(formData, 'tractorLastPmMileage') === '' ? null : integerField(formData, 'tractorLastPmMileage'),
    tractorKnownDefectsSummary: textField(formData, 'tractorKnownDefectsSummary'),
    factoryWarrantyStatus: textField(formData, 'factoryWarrantyStatus'),
    extendedWarrantyCoverage: textField(formData, 'extendedWarrantyCoverage'),
    mileageLimitationTerms: textField(formData, 'mileageLimitationTerms'),
    firstSafetyComplianceEvidenceDueDate: textField(formData, 'firstSafetyComplianceEvidenceDueDate'),
    possessionTransferDate: textField(formData, 'possessionTransferDate'),
    possessionTransferTimeOfDay: textField(formData, 'possessionTransferTimeOfDay'),
    possessionTransferLocation: textField(formData, 'possessionTransferLocation'),
    salesUseTaxAllocation: textField(formData, 'salesUseTaxAllocation', 'contractor') as ContractTransactionPayload['salesUseTaxAllocation'],
    titleRegistrationFeeAllocation: textField(formData, 'titleRegistrationFeeAllocation', 'contractor') as ContractTransactionPayload['titleRegistrationFeeAllocation'],
    heavyVehicleUseTaxAllocation: textField(formData, 'heavyVehicleUseTaxAllocation', 'contractor') as ContractTransactionPayload['heavyVehicleUseTaxAllocation'],
    lumperCostAllocation: textField(formData, 'lumperCostAllocation', 'contractor_actual_documented_cost') as ContractTransactionPayload['lumperCostAllocation'],
    fuelCostAllocation: textField(formData, 'fuelCostAllocation', 'contractor') as ContractTransactionPayload['fuelCostAllocation'],
    iftaCostAllocation: textField(formData, 'iftaCostAllocation', 'contractor_actual_documented_cost') as ContractTransactionPayload['iftaCostAllocation'],
    permitsPlatesCostAllocation: textField(formData, 'permitsPlatesCostAllocation', 'contractor_actual_documented_cost') as ContractTransactionPayload['permitsPlatesCostAllocation'],
    ferriesScalesCostAllocation: textField(formData, 'ferriesScalesCostAllocation', 'contractor_actual_documented_cost') as ContractTransactionPayload['ferriesScalesCostAllocation'],
    uccFilingResponsibility: textField(formData, 'uccFilingResponsibility'),
    titleHoldingArrangement: textField(formData, 'titleHoldingArrangement'),
    pmAInterval: textField(formData, 'pmAInterval'),
    pmBInterval: textField(formData, 'pmBInterval'),
    pmCInterval: textField(formData, 'pmCInterval'),
    brakesServiceInterval: textField(formData, 'brakesServiceInterval'),
    tiresServiceInterval: textField(formData, 'tiresServiceInterval'),
    alignmentServiceInterval: textField(formData, 'alignmentServiceInterval'),
    aftertreatmentDefServiceInterval: textField(formData, 'aftertreatmentDefServiceInterval'),
    coolingSystemServiceInterval: textField(formData, 'coolingSystemServiceInterval'),
    fifthWheelServiceInterval: textField(formData, 'fifthWheelServiceInterval'),
    lightsServiceInterval: textField(formData, 'lightsServiceInterval'),
    mudflapsServiceInterval: textField(formData, 'mudflapsServiceInterval'),
    maintenanceAccountUsableForSchedule: booleanField(formData, 'maintenanceAccountUsableForSchedule'),
    leasePaymentIncludesScheduleServices: booleanField(formData, 'leasePaymentIncludesScheduleServices'),
    illinoisTaxClassification: textField(formData, 'illinoisTaxClassification'),
    equipmentPaymentMethodElection: textField(formData, 'equipmentPaymentMethodElection', 'direct_pay') as ContractTransactionPayload['equipmentPaymentMethodElection'],
  };
  if (derivedInsurance.facts !== undefined) payload.insuranceCoverageFacts = derivedInsurance.facts;
  const excessMileageChargeTermsInput = textField(formData, 'excessMileageChargeTerms');
  if (excessMileageChargeTermsInput !== '') payload.excessMileageChargeTerms = excessMileageChargeTermsInput;
  const trailerPaymentMethodElectionInput = textField(formData, 'trailerPaymentMethodElection');
  if (trailerPaymentMethodElectionInput !== '') payload.trailerPaymentMethodElection = trailerPaymentMethodElectionInput as NonNullable<ContractTransactionPayload['trailerPaymentMethodElection']>;
  const trailerRentalTermElectionInput = textField(formData, 'trailerRentalTermElection');
  if (trailerRentalTermElectionInput !== '') payload.trailerRentalTermElection = trailerRentalTermElectionInput as NonNullable<ContractTransactionPayload['trailerRentalTermElection']>;
  const trailerRentalFixedTermEndDateInput = textField(formData, 'trailerRentalFixedTermEndDate');
  if (trailerRentalFixedTermEndDateInput !== '') payload.trailerRentalFixedTermEndDate = trailerRentalFixedTermEndDateInput;
  const trailerSubstitutionProcedureInput = textField(formData, 'trailerSubstitutionProcedure');
  if (trailerSubstitutionProcedureInput !== '') payload.trailerSubstitutionProcedure = trailerSubstitutionProcedureInput;

  // C-2 canonical transaction economics: purchase economics are never independent
  // management inputs. The accelerated track derives the authoritative economics object
  // from evidence-bound acquisition inputs (exact 25% markup, zero financing/residual/
  // purchase-option, fixed two-week deferral, exact payment-stream equality); the
  // walk-away track carries no purchase economics fields at all.
  const evidenceField = (prefix: string) => ({
    evidenceType: textField(formData, `${prefix}EvidenceType`),
    evidenceDate: textField(formData, `${prefix}EvidenceDate`),
    evidenceReference: textField(formData, `${prefix}EvidenceReference`),
    documentObjectId: textField(formData, `${prefix}EvidenceDocumentObjectId`)
  });
  if (payload.transactionType === 'accelerated_lease_purchase') {
    const economics = buildAcceleratedOwnershipEconomics({
      documentedVehiclePurchaseCostCents: moneyCentsField(formData, 'documentedVehiclePurchaseCostDollars'),
      vehiclePurchaseEvidence: evidenceField('vehiclePurchase'),
      documentedReconditioningCostCents: moneyCentsField(formData, 'documentedReconditioningCostDollars'),
      reconditioningEvidence: evidenceField('reconditioning'),
      valuationEvidence: {
        providerOrSource: textField(formData, 'valuationProviderOrSource'),
        valuationDate: textField(formData, 'valuationDate'),
        valuationAmountCents: moneyCentsField(formData, 'valuationAmountDollars'),
        documentObjectId: textField(formData, 'valuationDocumentObjectId')
      },
      downPaymentCents: payload.downPaymentCents,
      weeklyPaymentCents: payload.weeklyPaymentCents,
      paymentCount: payload.paymentTermWeeks
    });
    payload.acceleratedOwnershipEconomics = economics;
    delete payload.walkawayLeaseTerms;
    payload.documentedVehiclePurchaseCostCents = economics.documentedVehiclePurchaseCostCents;
    payload.documentedReconditioningCostCents = economics.documentedReconditioningCostCents;
    payload.vehiclePurchaseEvidence = economics.vehiclePurchaseEvidence;
    payload.reconditioningEvidence = economics.reconditioningEvidence;
    payload.valuationEvidence = economics.valuationEvidence;
    // Derived flat mirrors, exactly equal to the authoritative object. Never inputs.
    payload.purchasePriceCents = economics.cashPriceCents;
    payload.residualAmountCents = 0;
    payload.financingChargeCents = 0;
    payload.nominalAnnualFinancingRatePercent = 0;
    payload.purchaseOptionType = 'zero_full_amortization';
    payload.startupDeferralWeeks = economics.startupDeferralWeeks;
  } else {
    payload.walkawayLeaseTerms = buildWalkawayLeaseTerms({
      weeklyWalkawayPaymentCents: payload.weeklyPaymentCents,
      maximumLeaseTermYears: integerField(formData, 'maximumLeaseTermYears') || 3,
      maximumLeaseEndDate: textField(formData, 'maximumLeaseEndDate') || payload.endDate,
      downPaymentCents: payload.downPaymentCents
    });
    delete payload.acceleratedOwnershipEconomics;
    payload.walkawayStructure = 'no_purchase_right';
    // Walk-away payloads carry no purchase-economics keys, not even zero placeholders.
    delete payload.purchasePriceCents;
    delete payload.residualAmountCents;
    delete payload.financingChargeCents;
    delete payload.nominalAnnualFinancingRatePercent;
    delete payload.purchaseOptionType;
    payload.startupDeferralWeeks = payload.walkawayLeaseTerms.startupDeferralWeeks;
  }
  return { payload, contractorId: contract.contractor_id, programOptionId: contract.program_option_id, tractorId, trailerId };
}

export async function createDraftContractAction(formData: FormData) {
  const contractorId = String(formData.get('contractorId') ?? '');
  const programCode = String(formData.get('programCode') ?? '');
  if (!contractorId || !programCode) redirect('/lease-agreements?error=missing');
  const context = await requireManagementContext('contracts.draft');
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractor = await db.query(`select id from contractors where organization_id=$1 and id=$2 and synthetic=true and status not in ('terminated','suspended','completed','post_title_retention') for update`, [context.organizationId, contractorId]);
    const config = await db.query<{ id: string; version: string }>(`select id,version from business_config_versions where organization_id=$1 and status='approved_for_modeling' order by created_at desc limit 1`, [context.organizationId]);
    const program = await db.query<{ id: string }>(
      `select po.id from program_options po join business_config_versions bcv on bcv.id=po.config_version_id and bcv.organization_id=po.organization_id where po.organization_id=$1 and bcv.id=$2 and po.code=$3`,
      [context.organizationId, config.rows[0]?.id ?? '', programCode]
    );
    if (!contractor.rows[0] || !config.rows[0] || !program.rows[0]) return null;
    const inputHash = sha256(JSON.stringify({ contractorId, programCode, configVersion: config.rows[0].id, synthetic: true }));
    const inserted = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
       values($1,$2,$3,$4,'1.1.0-substantive-review-pending-counsel-2026-12-11','counsel_unresolved','draft',$5,false,true) returning id`,
      [context.organizationId, contractorId, program.rows[0]!.id, config.rows[0].id, inputHash]
    );
    const contractInstanceId = inserted.rows[0]!.id;
    const snapshotCount = await captureTemplateSnapshots(db, context.organizationId, contractInstanceId, context.session.userId);
    if (snapshotCount !== 49) throw new Error(`expected 49 legal template snapshots, captured ${snapshotCount}`);
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contract.draft_created', entityType: 'contract_instance', entityId: contractInstanceId, afterHash: inputHash, afterReference: { programCode, synthetic: true, templateSnapshotsCaptured: snapshotCount } }, db);
    return { id: contractInstanceId };
  });
  if (!result) redirect('/lease-agreements?error=invalid');
  redirect(`/lease-agreements/${result.id}/prepare`);
}

function contractPrepareErrorKey(message: string) {
  if (message === 'contract draft is not linked to a program option') return 'program-option-not-linked';
  if (message === 'select valid tractor and trailer equipment records') return 'invalid-equipment-selection';
  if (message.startsWith('contract transaction validation failed:')) return 'validation-failed';
  if (message === 'transaction input is locked by an existing generated package') return 'input-locked';
  if (message === 'synthetic contract instance not found') return 'contract-not-found';
  if (message === 'complete guided transaction input before generating the package') return 'input-required';
  if (message === 'transaction input is locked before generated package evidence completed') return 'locked-incomplete';
  if (message === 'authoritative fact derivation found no equipment transaction for this contract; generation is blocked') return 'facts-missing';
  if (message === 'contract template version snapshot set is incomplete') return 'snapshot-incomplete';
  if (message.startsWith('template artifact hash mismatch for ')) return 'template-hash-mismatch';
  if (message === 'TP-LP-010 reference copy is missing its canonical NOT USED control text; generation is blocked') return 'reference-control-missing';
  if (message.startsWith('pre-signing material fields remained unpopulated;')) return 'pre-signing-material-missing';
  if (message.startsWith('cross-document transaction consistency failure:')) return 'cross-document-inconsistency';
  if (message.startsWith('transaction-scoped financing election verification failed:')) return 'election-verification-failed';
  if (message.startsWith('related-party matrix verification failed:')) return 'matrix-verification-failed';
  if (message === 'Transaction input does not contain a complete title-transfer deadline (field 3.12).') return 'validation-failed';
  if (message === 'Transaction input does not contain a complete escrow refund completion deadline (field 3.13).') return 'validation-failed';
  if (message.startsWith('invalid transaction input')) return 'invalid-transaction-input';
  if (message.startsWith('unable to generate transaction package')) return 'generation-failed';
  return null;
}

export async function saveContractTransactionInputAction(formData: FormData) {
  const contractInstanceId = String(formData.get('contractInstanceId') ?? '');
  if (!contractInstanceId) redirect('/lease-agreements?error=missing');
  const context = await requireManagementContext('contracts.draft');
  let failure = '';
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const built = await buildTransactionPayload(db, context.organizationId, contractInstanceId, formData);
    const saved = await saveTransactionInput(db, { organizationId: context.organizationId, contractInstanceId, contractorId: built.contractorId, programOptionId: built.programOptionId, tractorEquipmentUnitId: built.tractorId, trailerEquipmentUnitId: built.trailerId, payload: built.payload, userId: context.session.userId });
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contract.transaction_input_saved', entityType: 'contract_instance', entityId: contractInstanceId, afterHash: saved.hash, afterReference: { transactionInputId: saved.id, synthetic: true } }, db);
    return saved;
  }).catch((error) => {
    failure = error instanceof Error ? error.message.slice(0, 500) : 'invalid-transaction-input';
    return null;
  });
  if (!result) redirect(`/lease-agreements/${contractInstanceId}/prepare?error=${encodeURIComponent(contractPrepareErrorKey(failure) ?? 'save-failed')}`);
  redirect(`/lease-agreements/${contractInstanceId}/prepare?saved=${encodeURIComponent(result.id)}`);
}

export async function assembleContractPackageAction(formData: FormData) {
  const contractInstanceId = String(formData.get('contractInstanceId') ?? '');
  if (!contractInstanceId) redirect('/lease-agreements?error=missing');
  const context = await requireManagementContext('contracts.generate');
  let failure = '';
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const generated = await generatePopulatedContractPackage(db, { organizationId: context.organizationId, contractInstanceId, userId: context.session.userId });
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contract.transaction_package_generated', entityType: 'contract_instance', entityId: contractInstanceId, afterHash: generated.zipHash, afterReference: { assemblyId: generated.assemblyId, documentObjectId: generated.documentObjectId, documentCount: generated.documentCount, transactionInputHash: generated.transactionInputHash, duplicate: generated.duplicate, synthetic: true } }, db);
    return generated;
  }).catch((error) => {
    failure = error instanceof Error ? error.message.slice(0, 500) : 'generation-failed';
    return null;
  });
  if (!result) redirect(`/lease-agreements/${contractInstanceId}/prepare?error=${encodeURIComponent(contractPrepareErrorKey(failure) ?? 'generation-failed')}`);
  redirect(`/lease-agreements?assembled=${encodeURIComponent(result.assemblyId)}&documents=${result.documentCount}`);
}
