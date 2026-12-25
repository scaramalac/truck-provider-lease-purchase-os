import type { PoolClient } from 'pg';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { captureTemplateSnapshots, generatePopulatedContractPackage, saveTransactionInput } from '@/lib/contracts/generation';
import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { buildAcceleratedOwnershipEconomics } from '@/lib/contracts/canonical-artifacts';
import { systemDb } from '@/lib/db';
import { createCanonicalFinancingArtifacts } from './canonical-artifact-fixture';
import { createNonproductionSignatureEnvelope, recordAffirmativeElectronicConsent } from '@/lib/legal-workflow/signature-service';

export function signatureFixturePayload(input: {
  contractorLegalName: string;
  contractorEmail: string;
  programCode: 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE';
  contractorPercent: number;
  carrierPercent: number;
  weeklyTrailerRentCents: number;
  configVersionId: string;
  configVersion: string;
  configHash: string;
  tractor: { id: string; unit_number: string; vin: string; model_year: number; make: string; model: string };
  trailer: { id: string; unit_number: string; vin: string; model_year: number; make: string; model: string };
}): ContractTransactionPayload {
  const base: ContractTransactionPayload = {
    transactionType: 'accelerated_lease_purchase',
    effectiveDate: '2026-04-01',
    commencementDate: '2026-04-01',
    endDate: '2028-03-31',
    contractorLegalName: input.contractorLegalName,
    contractorEmail: input.contractorEmail,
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
    financingProviderType: 'independent_financing_provider',
    relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.',
    paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: input.tractor.id,
    tractorUnitNumber: input.tractor.unit_number,
    tractorVin: input.tractor.vin,
    tractorYearMakeModel: `${input.tractor.model_year} ${input.tractor.make} ${input.tractor.model}`,
    tractorOdometerMiles: 325000,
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

    trailerUnitId: input.trailer.id,
    trailerUnitNumber: input.trailer.unit_number,
    trailerVin: input.trailer.vin,
    trailerYearMakeModel: `${input.trailer.model_year} ${input.trailer.make} ${input.trailer.model}`,
    downPaymentCents: 0,
    weeklyPaymentCents: 57_600,
    paymentTermMonths: 24,
    paymentTermWeeks: 104,
    startupDeferralWeeks: 2,
    businessConfigurationSnapshot: {
      configVersionId: input.configVersionId,
      configVersion: input.configVersion,
      configHash: input.configHash,
      programCode: input.programCode,
      programLabel: 'Standard rental',
      contractorPercent: input.contractorPercent,
      grossPoolPercent: input.carrierPercent,
      weeklyTrailerRentCents: input.weeklyTrailerRentCents,
      ordinaryTrailerTiresIncluded: true,
      tractorTiresIncluded: false
    },
    compensationProgramCode: input.programCode,
    contractorPercent: input.contractorPercent,
    carrierPercent: input.carrierPercent,
    weeklyTrailerRentCents: input.weeklyTrailerRentCents,
    trailerRentalElection: true,
    trailerOwnerLessorLegalName: 'Synthetic Independent Trailer Leasing LLC',
    trailerOwnerLessorAddress: '200 Synthetic Trailer Way, Indianapolis IN',
    trailerOwnerLessorEmail: 'trailerlessor@example.invalid',
    insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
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
    equipmentPurchaseCharacterization: 'counsel_unresolved'
  };
  // Canonical economics: exact derivation, correct by construction.
  const cashPriceCents = base.downPaymentCents + base.weeklyPaymentCents * base.paymentTermWeeks;
  if (cashPriceCents % 5 !== 0) throw new Error('test fixture requires cash price divisible by 5 for exact canonical derivation');
  const derivedBasisCents = (cashPriceCents * 4) / 5;
  const economics = buildAcceleratedOwnershipEconomics({
    documentedVehiclePurchaseCostCents: derivedBasisCents,
    vehiclePurchaseEvidence: { evidenceType: 'purchase_invoice', evidenceDate: '2026-03-01', evidenceReference: 'SYNTHETIC-PURCHASE-INVOICE-0001', documentObjectId: 'synthetic-evidence-object-0001' },
    documentedReconditioningCostCents: 0,
    reconditioningEvidence: { evidenceType: 'reconditioning_invoice', evidenceDate: '2026-03-05', evidenceReference: 'SYNTHETIC-RECON-INVOICE-0001', documentObjectId: 'synthetic-evidence-object-0002' },
    valuationEvidence: { providerOrSource: 'Synthetic Valuation Service', valuationDate: '2026-03-02', valuationAmountCents: 5_900_000, documentObjectId: 'synthetic-evidence-object-0003' },
    downPaymentCents: base.downPaymentCents,
    weeklyPaymentCents: base.weeklyPaymentCents,
    paymentCount: base.paymentTermWeeks
  });
  base.acceleratedOwnershipEconomics = economics;
  base.documentedVehiclePurchaseCostCents = economics.documentedVehiclePurchaseCostCents;
  base.documentedReconditioningCostCents = economics.documentedReconditioningCostCents;
  base.vehiclePurchaseEvidence = economics.vehiclePurchaseEvidence;
  base.reconditioningEvidence = economics.reconditioningEvidence;
  base.valuationEvidence = economics.valuationEvidence;
  base.purchasePriceCents = economics.cashPriceCents;
  base.residualAmountCents = 0;
  base.financingChargeCents = 0;
  base.nominalAnnualFinancingRatePercent = 0;
  base.purchaseOptionType = 'zero_full_amortization';
  base.startupDeferralWeeks = economics.startupDeferralWeeks;
  return base;
}

export const migrationOwnerFixtureLane: unique symbol = Symbol('migration-owner-fixture-lane');
export type MigrationOwnerFixtureClient = PoolClient & { readonly [migrationOwnerFixtureLane]: true };

export function asMigrationOwnerFixtureClient(db: PoolClient): MigrationOwnerFixtureClient {
  return db as MigrationOwnerFixtureClient;
}

export async function createGeneratedSignatureFixtureInMigrationLane(organizationId: string, options: { contractorEmail?: string } = {}) {
  return migrationFixtureDb(async (db) => createGeneratedSignatureFixtureWithMigrationOwner(asMigrationOwnerFixtureClient(db), organizationId, options));
}

export async function createGeneratedSignatureFixtureWithMigrationOwner(db: MigrationOwnerFixtureClient, organizationId: string, options: { contractorEmail?: string } = {}) {
  return createGeneratedSignatureFixtureWithClient(db, organizationId, options);
}

export async function createGeneratedSignatureFixture(db: PoolClient, organizationId: string, options: { contractorEmail?: string } = {}) {
  return createGeneratedSignatureFixtureWithClient(db, organizationId, options);
}

async function createGeneratedSignatureFixtureWithClient(db: PoolClient, organizationId: string, options: { contractorEmail?: string } = {}) {
  const user = await db.query<{ id: string }>(`select id from users order by created_at limit 1`);
  const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(`select id,legal_name,email::text from contractors where organization_id=$1 and email is not null order by case when email=$2 then 0 else 1 end,created_at limit 1`, [organizationId, options.contractorEmail ?? null]);
  const program = await db.query<{ id: string; code: 'B_STANDARD'; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number; config_version_id: string; config_version: string; config_hash: string }>(
    `select po.id,po.code,po.contractor_percent::text,po.gross_pool_percent::text,po.weekly_trailer_rent_cents,bcv.id config_version_id,bcv.version config_version,bcv.config_hash
       from program_options po join business_config_versions bcv on bcv.id=po.config_version_id and bcv.organization_id=po.organization_id
      where po.organization_id=$1 and po.code='B_STANDARD' limit 1`,
    [organizationId]
  );
  const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='tractor' and vin is not null order by created_at limit 1`, [organizationId]);
  const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='trailer' and vin is not null order by created_at limit 1`, [organizationId]);
  const contract = await db.query<{ id: string }>(
    `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
     values($1,$2,$3,$4,'signature-service-fixture','counsel_unresolved','draft',repeat('c',64),false,true) returning id`,
    [organizationId, contractor.rows[0]!.id, program.rows[0]!.id, program.rows[0]!.config_version_id]
  );
  const contractInstanceId = contract.rows[0]!.id;
  await captureTemplateSnapshots(db, organizationId, contractInstanceId, user.rows[0]!.id);
  const payload = signatureFixturePayload({
    contractorLegalName: contractor.rows[0]!.legal_name,
    contractorEmail: contractor.rows[0]!.email ?? 'contractor@example.invalid',
    programCode: 'B_STANDARD',
    contractorPercent: Number(program.rows[0]!.contractor_percent),
    carrierPercent: Number(program.rows[0]!.gross_pool_percent),
    weeklyTrailerRentCents: program.rows[0]!.weekly_trailer_rent_cents,
    configVersionId: program.rows[0]!.config_version_id,
    configVersion: program.rows[0]!.config_version,
    configHash: program.rows[0]!.config_hash,
    tractor: tractor.rows[0]!,
    trailer: trailer.rows[0]!
  });
  await saveTransactionInput(db, { organizationId, contractInstanceId, contractorId: contractor.rows[0]!.id, programOptionId: program.rows[0]!.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
  await createCanonicalFinancingArtifacts(db, { organizationId, contractInstanceId, contractorId: contractor.rows[0]!.id, actorUserId: user.rows[0]!.id, structure: 'independent_third_party_financing', providerLegalName: payload.lessorLegalName });
  await generatePopulatedContractPackage(db, { organizationId, contractInstanceId, userId: user.rows[0]!.id });
  const fixture = await db.query<{ workflow_instance_id: string; contractor_id: string; required_document_instance_id: string; generated_document_id: string }>(
    `select wi.id workflow_instance_id,wi.contractor_id,rdi.id required_document_instance_id,cgd.id generated_document_id
       from legal_workflow_instances wi
       join legal_required_document_instances rdi on rdi.workflow_instance_id=wi.id and rdi.organization_id=wi.organization_id
       join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       join contract_generated_documents cgd on cgd.contract_instance_id=wi.contract_instance_id and cgd.organization_id=wi.organization_id and cgd.slug=me.slug
      where wi.organization_id=$1 and wi.contract_instance_id=$2 and me.document_identifier='TP-LP-001' limit 1`,
    [organizationId, contractInstanceId]
  );
  if (!fixture.rows[0]) throw new Error('generated package did not link TP-LP-001 to the legal workflow');
  await db.query(`update legal_required_document_instances set generated_document_id=$1,state='ready_for_signature' where organization_id=$2 and id=$3`, [fixture.rows[0].generated_document_id, organizationId, fixture.rows[0].required_document_instance_id]);
  return fixture.rows[0];
}

// Webhook tests must target a dedicated envelope they created themselves.
// Selecting the newest org-wide synthetic envelope is a cross-file race: parallel
// test files can terminalize each other's in-flight envelopes through webhook ingestion.
export async function createDedicatedWebhookTargetEnvelope(organizationId: string) {
  const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
  await systemDb(async (db) => recordAffirmativeElectronicConsent(db, {
    organizationId,
    contractorId: fixture.contractor_id,
    consentDocumentVersion: 'synthetic-consent-v1',
    typedLegalName: 'Synthetic Contractor Signer',
    affirmativeConsent: true,
    affirmativeIntent: true,
    identityAssertion: true,
    userAgent: 'vitest-webhook-target-fixture'
  }));
  const created = await systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
    organizationId,
    workflowInstanceId: fixture.workflow_instance_id,
    requestType: 'synthetic_preview',
    provider: 'synthetic',
    signingMode: 'embedded',
    documentInstanceIds: [fixture.required_document_instance_id],
    recipients: [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'webhook-target@example.invalid', signingOrder: 1, authenticationLevel: 'enhanced' as const }],
    fields: [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true }]
  }));
  return { signatureEnvelopeId: created.signatureEnvelopeId, providerEnvelopeId: created.providerEnvelope.providerEnvelopeId };
}
