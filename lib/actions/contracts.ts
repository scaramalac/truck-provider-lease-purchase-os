'use server';

import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import type { PoolClient } from 'pg';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { captureTemplateSnapshots, generatePopulatedContractPackage, saveTransactionInput } from '@/lib/contracts/generation';
import { loadActiveCanonicalTransactionArtifacts } from '@/lib/contracts/canonical-artifact-store';
import { buildAcceleratedOwnershipEconomics, buildCanonicalApplicabilityFacts, buildWalkawayLeaseTerms, type AncillaryElectionEvidence, type ContractTransactionPayload, type ContractTransactionType, type EquipmentAcquisitionSnapshot } from '@/lib/contracts/field-dictionary';
import { loadAuthoritativeContractApplicabilityEvidence } from '@/lib/legal-workflow/fact-derivation';
import { requiredLevelPaymentCount } from '@/lib/lifecycle';
import { parseTransactionCompletionFactsJson, validateTransactionCompletionFacts } from '@/lib/contracts/completion-facts';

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
  const applicabilityEvidence = await loadAuthoritativeContractApplicabilityEvidence(db, organizationId, contract.contractor_id);
  const ancillary = { rows: applicabilityEvidence.elections };
  const lifecycleTriggerEvents = applicabilityEvidence.lifecycleTriggerEvents;
  const acquisitionResult = await db.query<{
    id: string; equipment_unit_id: string | null; market_valuation_id: string; acquisition_date: string; status: string; auction_source: string;
    auction_purchase_price_cents: string; reconditioning_repairs_cents: string; fair_market_value_cents: string;
    valuation_date: string; valuation_source: string; comparable_equipment_description: string; condition_summary: string; specifications_summary: string;
  }>(
    `select ear.id,ear.equipment_unit_id,ear.market_valuation_id,ear.acquisition_date::text,ear.status,ear.auction_source,
            ear.auction_purchase_price_cents::text,ear.reconditioning_repairs_cents::text,ear.fair_market_value_cents::text,
            emv.valuation_date::text,emv.valuation_source,emv.comparable_equipment_description,emv.condition_summary,emv.specifications_summary
       from equipment_acquisition_records ear
       join equipment_market_valuations emv on emv.id=ear.market_valuation_id and emv.organization_id=ear.organization_id
      where ear.organization_id=$1 and ear.equipment_unit_id=$2 and ear.status in ('ready_for_placement','placed','inventory','inspection','reconditioning')
      order by ear.acquisition_date desc,ear.created_at desc limit 1`,
    [organizationId, tractor.id]
  );
  const acquisitionRow = acquisitionResult.rows[0];
  if (!acquisitionRow) throw new Error('documented equipment acquisition and market-valuation record is required before contract input can be saved');
  const documentedVehiclePurchaseCostCents = Number(acquisitionRow.auction_purchase_price_cents);
  const documentedPreSaleReconditioningCostCents = Number(acquisitionRow.reconditioning_repairs_cents);
  const documentedAcquisitionCostBasisCents = documentedVehiclePurchaseCostCents + documentedPreSaleReconditioningCostCents;
  if (documentedAcquisitionCostBasisCents % 4 !== 0) throw new Error('documented acquisition-cost basis must support a cent-exact fixed markup of exactly 25 percent');
  const fixedProgramMarkupCents = documentedAcquisitionCostBasisCents / 4;
  const cashPriceCents = documentedAcquisitionCostBasisCents + fixedProgramMarkupCents;
  const acquisitionSnapshot: EquipmentAcquisitionSnapshot = {
    equipmentAcquisitionRecordId: acquisitionRow.id,
    equipmentUnitId: acquisitionRow.equipment_unit_id ?? tractor.id,
    marketValuationId: acquisitionRow.market_valuation_id,
    acquisitionDate: acquisitionRow.acquisition_date,
    acquisitionStatus: acquisitionRow.status,
    auctionSource: acquisitionRow.auction_source,
    documentedVehiclePurchaseCostCents,
    documentedPreSaleReconditioningCostCents,
    documentedAcquisitionCostBasisCents,
    fixedProgramMarkupPercent: 25,
    fixedProgramMarkupCents,
    cashPriceCents,
    fairMarketValueCents: Number(acquisitionRow.fair_market_value_cents),
    valuationSource: acquisitionRow.valuation_source,
    valuationDate: acquisitionRow.valuation_date,
    valuationEvidenceSummary: `${acquisitionRow.comparable_equipment_description}; condition: ${acquisitionRow.condition_summary}; specifications: ${acquisitionRow.specifications_summary}`
  };
  const paymentTermMonths = integerField(formData, 'paymentTermMonths');
  const transactionType = textField(formData, 'transactionType', 'accelerated_lease_purchase') as ContractTransactionType;
  const downPaymentCents = moneyCentsField(formData, 'downPaymentDollars');
  const weeklyPaymentCents = moneyCentsField(formData, 'weeklyPaymentDollars');
  const maximumTermWeeks = Math.round(paymentTermMonths * 52 / 12);
  const acceleratedFinancedPrincipalCents = cashPriceCents - downPaymentCents;
  const paymentTermWeeks = transactionType === 'accelerated_lease_purchase' && acceleratedFinancedPrincipalCents > 0 && weeklyPaymentCents > 0
    ? requiredLevelPaymentCount(acceleratedFinancedPrincipalCents, weeklyPaymentCents)
    : maximumTermWeeks;
  const canonicalArtifacts = await loadActiveCanonicalTransactionArtifacts(db, {
    organizationId,
    contractInstanceId,
    contractorId: contract.contractor_id,
    tractorEquipmentUnitId: tractor.id
  });
  const financingElection = canonicalArtifacts.financingElection;
  const relatedPartyMatrix = canonicalArtifacts.relatedPartyMatrix;
  const financingProviderType = financingElection.selectedStructure === 'equipment_group_llc_in_house_financing' ? 'equipment_group_in_house' as const : 'independent_financing_provider' as const;
  const relatedPartyRelationshipSummary = `Canonical transaction artifacts: TP-LP-040 financing election ${financingElection.artifactId} sequence ${financingElection.artifactSequence} hash ${financingElection.canonicalJsonSha256}; TP-LP-048 related-party matrix ${relatedPartyMatrix.artifactId} sequence ${relatedPartyMatrix.artifactSequence} hash ${relatedPartyMatrix.canonicalJsonSha256}. Matrix facts are artifact-controlled; counsel approval remains pending.`;

  const ancillaryElectionEvidence: AncillaryElectionEvidence[] = ancillary.rows.map((row) => ({
    serviceKey: row.service_key,
    serviceCatalogId: row.service_catalog_id,
    priceVersionId: row.price_version_id,
    priceVersionNumber: row.price_version,
    priceVersionHash: row.version_hash,
    electionId: row.election_id,
    affirmativeElection: true,
    electedAt: row.elected_at,
    consentEvidenceReferenceId: row.consent_evidence_reference_id ?? '',
    termsDisclosureHash: row.terms_disclosure_hash ?? '',
    termsDisclosureCanonical: row.terms_disclosure_canonical ?? '',
    electionRequestKey: row.election_request_key ?? '',
    effectiveStart: row.effective_start,
    effectiveEnd: row.effective_end,
    cancellationProrationMethod: row.cancellation_proration_method
  }));
  const applicabilityFacts = buildCanonicalApplicabilityFacts({
    transactionType,
    optionalServiceElectionEvidence: ancillaryElectionEvidence,
    lifecycleEventKeys: lifecycleTriggerEvents
  });
  const transactionCompletionFacts = parseTransactionCompletionFactsJson(textField(formData, 'transactionCompletionFactsJson'));
  const completionFactErrors = validateTransactionCompletionFacts(transactionCompletionFacts);
  if (completionFactErrors.length) throw new Error(`transaction completion facts validation failed: ${completionFactErrors.join('; ')}`);
  if (transactionCompletionFacts.driverCostDisclosureScenario.assumedEarlyExitWeek > paymentTermWeeks) throw new Error('driver cost disclosure assumed early-exit week must not exceed the exact payment count');
  const terminationMonths = transactionCompletionFacts.terminationAndDisputeDecisions.acceleratedEarlyTerminationNoticeMonths;
  if (transactionType === 'accelerated_lease_purchase' && terminationMonths === null) throw new Error('accelerated lease-purchase completion facts require evidence-bound early-termination notice months');
  if (transactionType === 'walkaway_lease' && terminationMonths !== null) throw new Error('walk-away completion facts must not carry accelerated-only early-termination notice months');

  const acceleratedOwnershipEconomics = transactionType === 'accelerated_lease_purchase'
    ? buildAcceleratedOwnershipEconomics({ acquisition: acquisitionSnapshot, downPaymentCents, weeklyPaymentCents, paymentCount: paymentTermWeeks })
    : undefined;
  const walkawayLeaseTerms = transactionType === 'walkaway_lease'
    ? buildWalkawayLeaseTerms({ weeklyWalkawayPaymentCents: weeklyPaymentCents, maximumLeaseTermYears: paymentTermMonths / 12, maximumLeaseEndDate: textField(formData, 'endDate'), downPaymentCents })
    : undefined;
  const transactionSpecificPayloadFields: Partial<ContractTransactionPayload> = transactionType === 'accelerated_lease_purchase'
    ? {
      acceleratedOwnershipEconomics: acceleratedOwnershipEconomics!,
      financingChargeCents: 0,
      nominalAnnualFinancingRatePercent: 0,
      equipmentAcquisition: acquisitionSnapshot,
      purchasePriceCents: cashPriceCents,
      downPaymentCents,
      weeklyPaymentCents,
      paymentTermWeeks,
      startupDeferralWeeks: 2,
      purchaseOptionType: 'fixed $0 full-amortization ownership completion',
      residualAmountCents: 0
    }
    : { walkawayLeaseTerms: walkawayLeaseTerms! };

  const payload: ContractTransactionPayload = {
    transactionType,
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
    lessorLegalName: financingElection.selectedProvider.legalName,
    lessorAddress: financingElection.selectedProvider.address,
    lessorEmail: financingElection.selectedProvider.email,
    lessorIndependenceConfirmed: financingProviderType === 'independent_financing_provider',
    financingProviderType,
    relatedPartyRelationshipSummary,
    financingElection,
    relatedPartyMatrix,
    applicabilityFacts,
    ancillaryElectionEvidence,
    transactionCompletionFacts,
    ...transactionSpecificPayloadFields,
    paymentContinuationIndependentOfCarrier: financingElection.paymentContinuationAcknowledged,
    tractorUnitId: tractor.id,
    tractorUnitNumber: tractor.unit_number,
    tractorVin: tractor.vin ?? '',
    tractorYearMakeModel: equipmentLabel(tractor),
    tractorOdometerMiles: integerField(formData, 'tractorOdometerMiles'),
    trailerUnitId: trailer.id,
    trailerUnitNumber: trailer.unit_number,
    trailerVin: trailer.vin ?? '',
    trailerYearMakeModel: equipmentLabel(trailer),
    paymentTermMonths,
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
    trailerRentalElection: Number(contract.weekly_trailer_rent_cents ?? 0) > 0 && Boolean(trailer),
    insuranceElections: {
      tractorPhysicalDamage: ancillary.rows.some((row) => row.service_key === 'tractor_physical_damage_insurance'),
      trailerPhysicalDamage: ancillary.rows.some((row) => row.service_key === 'trailer_physical_damage_insurance'),
      occupationalAccident: ancillary.rows.some((row) => row.service_key === 'occupational_accident_insurance'),
      nonTruckingLiability: ancillary.rows.some((row) => row.service_key === 'non_trucking_liability_insurance')
    },
    escrowReserveElections: {
      maintenanceReserve: true,
      tireReserve: true,
      securityEscrow: false
    },
    operationalElections: { fuelCardTollAdvances: ancillary.rows.some((row) => row.service_key === 'fuel_administration') },
    ancillaryServiceElections: ancillary.rows.map((row) => ({
      electionId: row.election_id,
      priceVersionId: row.price_version_id,
      serviceKey: row.service_key,
      name: row.name,
      category: row.category,
      contractorPriceCents: Number(row.contractor_price_cents),
      billingFrequency: row.billing_frequency,
      priceVersion: row.price_version,
      versionHash: row.version_hash,
      serviceProvider: row.service_provider,
      responsibleLegalEntity: row.responsible_legal_entity,
      cancellationProrationMethod: row.cancellation_proration_method,
      termsSummary: row.terms_summary ?? '',
      effectiveFrom: row.effective_from,
      effectiveStart: row.effective_start,
      authorizationDocumentId: row.authorization_document_id,
      ...(row.insurance_coverage_type ? {
        insuranceCoverage: {
          coverageType: row.insurance_coverage_type,
          policyNumber: row.insurance_policy_number ?? '',
          premiumCents: Number(row.insurance_premium_cents ?? 0),
          deductibleCents: Number(row.insurance_deductible_cents ?? 0),
          coverageLimitCents: Number(row.insurance_coverage_limit_cents ?? 0),
          insurerApprovalStatus: row.insurer_approval_status ?? 'pending',
          licensingEvidenceDocumentId: row.licensing_evidence_document_id,
          effectiveFrom: row.insurance_effective_from ?? '',
          renewalDate: row.insurance_renewal_date ?? ''
        }
      } : {})
    })),
    applicableFees: parseFeeLines(textField(formData, 'applicableFees')),
    noAdditionalFeesAttested: booleanField(formData, 'noAdditionalFeesAttested'),
    governingLaw: textField(formData, 'governingLaw'),
    jurisdiction: textField(formData, 'jurisdiction'),
    contractualDeadlines: parseDeadlineLines(textField(formData, 'contractualDeadlines')),
    equipmentPurchaseCharacterization: 'counsel_unresolved',
    lifecycleTriggerEvents
  };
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
    failure = error instanceof Error ? error.message.slice(0, 500) : 'invalid transaction input';
    return null;
  });
  if (!result) redirect(`/lease-agreements/${contractInstanceId}/prepare?error=${encodeURIComponent(failure || 'invalid transaction input')}`);
  redirect(`/lease-agreements/${contractInstanceId}/prepare?saved=1`);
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
    failure = error instanceof Error ? error.message.slice(0, 500) : 'unable to generate transaction package';
    return null;
  });
  if (!result) redirect(`/lease-agreements/${contractInstanceId}/prepare?error=${encodeURIComponent(failure || 'unable to generate transaction package')}`);
  redirect(`/lease-agreements?assembled=1&documents=${result.documentCount}`);
}
