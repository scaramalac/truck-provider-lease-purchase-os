'use server';

import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import type { PoolClient } from 'pg';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { captureTemplateSnapshots, generatePopulatedContractPackage, saveTransactionInput } from '@/lib/contracts/generation';
import type { ContractTransactionPayload, ContractTransactionType } from '@/lib/contracts/field-dictionary';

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
  const ancillary = await db.query<{ election_id: string; price_version_id: string; service_key: string; name: string; category: string; contractor_price_cents: string; billing_frequency: string }>(
    `select cse.id election_id,cse.price_version_id,ascat.service_key,ascat.name,ascat.category,aspv.contractor_price_cents::text,aspv.billing_frequency
       from contractor_service_elections cse
       join ancillary_service_catalog ascat on ascat.id=cse.service_catalog_id and ascat.organization_id=cse.organization_id
       join ancillary_service_price_versions aspv on aspv.id=cse.price_version_id and aspv.organization_id=cse.organization_id
      where cse.organization_id=$1 and cse.contractor_id=$2 and cse.status in ('elected_pending_activation','active') and cse.affirmative_election=true
      order by ascat.service_key`,
    [organizationId,contract.contractor_id]
  );
  const paymentTermMonths = integerField(formData, 'paymentTermMonths');
  const payload: ContractTransactionPayload = {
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
    financingChargeCents: moneyCentsField(formData, 'financingChargeDollars'),
    nominalAnnualFinancingRatePercent: Number(String(formData.get('nominalAnnualFinancingRatePercent') ?? '0')),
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
    purchasePriceCents: moneyCentsField(formData, 'purchasePriceDollars'),
    downPaymentCents: moneyCentsField(formData, 'downPaymentDollars'),
    weeklyPaymentCents: moneyCentsField(formData, 'weeklyPaymentDollars'),
    paymentTermMonths,
    paymentTermWeeks: Math.round(paymentTermMonths * 52 / 12),
    startupDeferralWeeks: integerField(formData, 'startupDeferralWeeks'),
    purchaseOptionType: textField(formData, 'purchaseOptionType'),
    residualAmountCents: moneyCentsField(formData, 'residualAmountDollars'),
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
    insuranceElections: {
      tractorPhysicalDamage: booleanField(formData, 'insuranceTractorPhysicalDamage'),
      trailerPhysicalDamage: booleanField(formData, 'insuranceTrailerPhysicalDamage'),
      occupationalAccident: booleanField(formData, 'insuranceOccupationalAccident'),
      nonTruckingLiability: booleanField(formData, 'insuranceNonTruckingLiability')
    },
    escrowReserveElections: {
      maintenanceReserve: booleanField(formData, 'reserveMaintenance'),
      tireReserve: booleanField(formData, 'reserveTire'),
      securityEscrow: booleanField(formData, 'securityEscrow')
    },
    operationalElections: { fuelCardTollAdvances: booleanField(formData, 'fuelCardTollAdvances') },
    ancillaryServiceElections: ancillary.rows.map((row) => ({
      electionId: row.election_id,
      priceVersionId: row.price_version_id,
      serviceKey: row.service_key,
      name: row.name,
      category: row.category,
      contractorPriceCents: Number(row.contractor_price_cents),
      billingFrequency: row.billing_frequency
    })),
    applicableFees: parseFeeLines(textField(formData, 'applicableFees')),
    noAdditionalFeesAttested: booleanField(formData, 'noAdditionalFeesAttested'),
    governingLaw: textField(formData, 'governingLaw'),
    jurisdiction: textField(formData, 'jurisdiction'),
    contractualDeadlines: parseDeadlineLines(textField(formData, 'contractualDeadlines')),
    equipmentPurchaseCharacterization: 'counsel_unresolved'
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
    if (snapshotCount !== 41) throw new Error(`expected 41 legal template snapshots, captured ${snapshotCount}`);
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
