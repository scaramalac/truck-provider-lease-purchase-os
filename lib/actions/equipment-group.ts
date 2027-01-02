'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { postEquipmentGroupJournal } from '@/lib/finance/equipment-group-accounting';

const uuid = z.string().uuid();
const optionalUuid = z.preprocess((value) => value === '' || value === null ? undefined : value, z.string().uuid().optional());
const centsField = z.coerce.number().int().min(0).max(1_000_000_000_000);

function centsValue(value: FormDataEntryValue | null, fallback = 0) {
  if (value === null || value === '') return fallback;
  const parsed = centsField.safeParse(value);
  if (!parsed.success) redirect('/equipment-financing?error=cents-integer-required');
  return parsed.data;
}

export async function recordEquipmentAcquisitionAction(formData: FormData) {
  const context = await requirePermission('equipment.write');
  const parsed = z.object({
    equipmentUnitId: uuid.optional(),
    acquisitionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    valuationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    auctionSource: z.string().min(2).max(160),
    fairMarketValueCents: centsField,
    auctionDiscountPercent: z.coerce.number().min(0).max(100),
    auctionPurchasePriceCents: centsField,
    mileage: z.coerce.number().int().min(0),
    comparableEquipmentDescription: z.string().min(3).max(500),
    conditionSummary: z.string().min(2).max(500),
    specificationsSummary: z.string().min(2).max(500),
    valuationSource: z.string().min(2).max(500)
  }).parse(Object.fromEntries(formData));
  const components = {
    auctionBuyerFeesCents: centsValue(formData.get('auctionBuyerFeesCents')),
    transportationCents: centsValue(formData.get('transportationCents')),
    inspectionCertificationCents: centsValue(formData.get('inspectionCertificationCents')),
    reconditioningRepairsCents: centsValue(formData.get('reconditioningRepairsCents')),
    taxesTitleCents: centsValue(formData.get('taxesTitleCents')),
    inventoryHoldingCents: centsValue(formData.get('inventoryHoldingCents')),
    depreciationBeforePlacementCents: centsValue(formData.get('depreciationBeforePlacementCents'))
  };
  const landed = parsed.auctionPurchasePriceCents + Object.values(components).reduce((sum, amount) => sum + amount, 0);
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) redirect('/equipment-financing?error=authenticated-session-required');
  const acquisitionId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const valuation = await db.query<{ id: string }>(
      `insert into equipment_market_valuations(organization_id,equipment_unit_id,valuation_date,fair_market_value_cents,comparable_equipment_description,mileage,condition_summary,specifications_summary,valuation_source,synthetic)
       values($1,$2,$3::date,$4,$5,$6,$7,$8,$9,true) returning id`,
      [context.organizationId, parsed.equipmentUnitId ?? null, parsed.valuationDate, parsed.fairMarketValueCents, parsed.comparableEquipmentDescription, parsed.mileage, parsed.conditionSummary, parsed.specificationsSummary, parsed.valuationSource]
    );
    const acquisition = await db.query<{ id: string }>(
      `insert into equipment_acquisition_records(organization_id,equipment_unit_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,auction_buyer_fees_cents,transportation_cents,inspection_certification_cents,reconditioning_repairs_cents,taxes_title_cents,inventory_holding_cents,depreciation_before_placement_cents,total_landed_cost_cents,status,synthetic)
       values($1,$2,$3,$4::date,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'inventory',true) returning id`,
      [context.organizationId, parsed.equipmentUnitId ?? null, valuation.rows[0]!.id, parsed.acquisitionDate, parsed.auctionSource, parsed.fairMarketValueCents, parsed.auctionDiscountPercent, parsed.auctionPurchasePriceCents, components.auctionBuyerFeesCents, components.transportationCents, components.inspectionCertificationCents, components.reconditioningRepairsCents, components.taxesTitleCents, components.inventoryHoldingCents, components.depreciationBeforePlacementCents, landed]
    );
    if (parsed.equipmentUnitId) await db.query(`update equipment_units set acquisition_date=$3::date,acquisition_cost_cents=$4,financing_source='Equipment Group auction acquisition - synthetic/unapproved',updated_at=now() where organization_id=$1 and id=$2`, [context.organizationId, parsed.equipmentUnitId, parsed.acquisitionDate, landed]);
    await postEquipmentGroupJournal(db, {
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      sessionTokenHash,
      entryDate: parsed.acquisitionDate,
      sourceReference: `equipment-acquisition-${acquisition.rows[0]!.id}`,
      memo: 'Synthetic Equipment Group auction acquisition capitalization; actual acquisition prohibited without authorization',
      lines: [
        { accountCode: '1300', debitCents: landed, memo: 'Equipment inventory at documented landed cost' },
        { accountCode: '1000', creditCents: landed, memo: 'Acquisition capital cash deployment; never contractor escrow or refundable reserves' }
      ]
    });
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment_group.acquisition_recorded', entityType: 'equipment_acquisition_record', entityId: acquisition.rows[0]!.id, afterHash: objectHash({ parsed, components, landed }) }, db);
    return acquisition.rows[0]!.id;
  });
  redirect(`/equipment-financing?acquisition=${encodeURIComponent(acquisitionId)}`);
}

export async function recordEquipmentFinancingDelinquencyAction(formData: FormData) {
  const context = await requirePermission('purchase.manage');
  const parsed = z.object({
    purchaseScheduleId: uuid,
    purchaseScheduleInstallmentId: optionalUuid,
    eventType: z.enum(['delinquent','cured','default_notice','default','repossession_review','redemption_period','reinstated']),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    amountDueCents: centsField,
    daysPastDue: z.coerce.number().int().min(0).max(3650),
    cureDeadline: z.string().optional(),
    notes: z.string().max(1000).optional()
  }).parse(Object.fromEntries(formData));
  const delinquencyRecordId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const inserted = await db.query<{ id: string }>(
      `insert into equipment_financing_delinquency_events(organization_id,purchase_schedule_id,purchase_schedule_installment_id,event_type,event_date,amount_due_cents,days_past_due,cure_deadline,status,notes,synthetic)
       values($1,$2,$3,$4,$5::date,$6,$7,nullif($8,'')::date,$9,$10,true) returning id`,
      [context.organizationId, parsed.purchaseScheduleId, parsed.purchaseScheduleInstallmentId ?? null, parsed.eventType, parsed.eventDate, parsed.amountDueCents, parsed.daysPastDue, parsed.cureDeadline ?? '', parsed.eventType === 'cured' || parsed.eventType === 'reinstated' ? 'cured' : parsed.eventType === 'default' ? 'defaulted' : 'open', parsed.notes ?? null]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment_group.delinquency_recorded', entityType: 'equipment_financing_delinquency_event', entityId: inserted.rows[0]!.id, afterHash: objectHash(parsed) }, db);
    return inserted.rows[0]!.id;
  });
  redirect(`/equipment-financing?delinquency=${encodeURIComponent(delinquencyRecordId)}`);
}

export async function recordEquipmentRecoveryAction(formData: FormData) {
  const context = await requirePermission('purchase.manage');
  const parsed = z.object({
    purchaseScheduleId: uuid,
    equipmentAcquisitionRecordId: optionalUuid,
    eventType: z.enum(['legal_review','notice','repossession','redemption','inventory_recovery','reconditioning','disposition','deficiency','surplus','closed']),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    costCents: centsField,
    recoveryValueCents: centsField,
    outstandingBalanceCents: centsField,
    surplusCents: centsField,
    deficiencyCents: centsField,
    notes: z.string().max(1000).optional()
  }).parse(Object.fromEntries(formData));
  const recoveryRecordId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const inserted = await db.query<{ id: string }>(
      `insert into equipment_repossession_recovery_events(organization_id,purchase_schedule_id,equipment_acquisition_record_id,event_type,event_date,cost_cents,recovery_value_cents,outstanding_balance_cents,surplus_cents,deficiency_cents,status,legal_review_status,notes,synthetic)
       values($1,$2,$3,$4,$5::date,$6,$7,$8,$9,$10,'open','counsel_review_required',$11,true) returning id`,
      [context.organizationId, parsed.purchaseScheduleId, parsed.equipmentAcquisitionRecordId ?? null, parsed.eventType, parsed.eventDate, parsed.costCents, parsed.recoveryValueCents, parsed.outstandingBalanceCents, parsed.surplusCents, parsed.deficiencyCents, parsed.notes ?? null]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment_group.recovery_event_recorded', entityType: 'equipment_repossession_recovery_event', entityId: inserted.rows[0]!.id, afterHash: objectHash(parsed) }, db);
    return inserted.rows[0]!.id;
  });
  redirect(`/equipment-financing?recovery=${encodeURIComponent(recoveryRecordId)}`);
}


export async function recordEquipmentCreditLossAssessmentAction(formData: FormData) {
  const context = await requirePermission('purchase.manage');
  const parsed = z.object({
    purchaseScheduleId: optionalUuid,
    assessmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    outstandingPrincipalCents: centsField,
    expectedCreditLossCents: centsField,
    probabilityOfDefaultPercent: z.coerce.number().min(0).max(100),
    lossGivenDefaultPercent: z.coerce.number().min(0).max(100),
    methodology: z.string().min(10).max(1000)
  }).parse(Object.fromEntries(formData));
  const creditLossRecordId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const inserted = await db.query<{ id: string }>(
      `insert into equipment_credit_loss_assessments(organization_id,purchase_schedule_id,assessment_date,outstanding_principal_cents,expected_credit_loss_cents,probability_of_default_percent,loss_given_default_percent,methodology,accounting_approval_status,synthetic)
       values($1,$2,$3::date,$4,$5,$6,$7,$8,'accounting_review_required',true) returning id`,
      [context.organizationId, parsed.purchaseScheduleId ?? null, parsed.assessmentDate, parsed.outstandingPrincipalCents, parsed.expectedCreditLossCents, parsed.probabilityOfDefaultPercent, parsed.lossGivenDefaultPercent, parsed.methodology]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment_group.credit_loss_assessed', entityType: 'equipment_credit_loss_assessment', entityId: inserted.rows[0]!.id, afterHash: objectHash(parsed) }, db);
    return inserted.rows[0]!.id;
  });
  redirect(`/equipment-financing?creditLoss=${encodeURIComponent(creditLossRecordId)}`);
}
