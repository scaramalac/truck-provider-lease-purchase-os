'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { documentObjectExists, isIsoDateString, isUuidString } from '@/lib/validation-guards';
import { optionalNonnegativeIntegerCents, optionalString, requiredString } from '@/lib/form-data-validation';
import type { PoolClient } from 'pg';

function supplementalDate(formData: FormData, key: string, options: { required?: boolean } = {}) {
  const value = options.required ? requiredString(formData, key) : optionalString(formData, key);
  if (value && !isIsoDateString(value)) redirect(`/compliance?supplemental_error=invalid-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`);
  return value;
}

async function requireEvidenceDocument(db: PoolClient, organizationId: string, value: string | null) {
  if (!value) return;
  if (!isUuidString(value) || !(await documentObjectExists(db, organizationId, value))) redirect('/compliance?supplemental_error=invalid-evidence-document');
}

export async function recordIftaComplianceEventAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const enrollmentId = requiredString(formData, 'iftaEnrollmentId');
  const eventType = requiredString(formData, 'eventType');
  const eventSubtype = optionalString(formData, 'eventSubtype') ?? '';
  const periodYearRaw = optionalString(formData, 'periodYear');
  const periodQuarterRaw = optionalString(formData, 'periodQuarter');
  const periodYear = periodYearRaw ? Number(periodYearRaw) : null;
  const periodQuarter = periodQuarterRaw ? Number(periodQuarterRaw) : null;
  if (!isUuidString(enrollmentId)) redirect('/compliance?supplemental_error=enrollment-not-found');
  if (!['quarterly_return','mileage_fuel_reconciliation','annual_registration','registration_renewal','decal_replacement','additional_permit','refund','reconciliation'].includes(eventType)) redirect('/compliance?supplemental_error=invalid-ifta-event-type');
  if (periodYear !== null && (!Number.isInteger(periodYear) || periodYear < 2000 || periodYear > 2200)) redirect('/compliance?supplemental_error=invalid-period-year');
  if (periodQuarter !== null && (!Number.isInteger(periodQuarter) || periodQuarter < 1 || periodQuarter > 4)) redirect('/compliance?supplemental_error=invalid-period-quarter');
  const dueDate = supplementalDate(formData, 'dueDate');
  let iftaEventId: string | undefined;
  try {
    iftaEventId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const enrollment = await db.query<{ contractor_id: string }>(`select contractor_id from ifta_service_enrollments where id=$1 and organization_id=$2`, [enrollmentId, context.organizationId]);
      if (!enrollment.rows[0]) redirect('/compliance?supplemental_error=enrollment-not-found');
      const result = await db.query<{ id: string }>(
        `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,event_subtype,period_year,period_quarter,due_date,status,government_pass_through_cents,administration_revenue_cents,servicing_cost_cents,reconciliation_notes,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,$8::date,'not_started',$9,$10,$11,$12,true) returning id`,
        [context.organizationId, enrollmentId, enrollment.rows[0]!.contractor_id, eventType, eventSubtype, periodYear, periodQuarter, dueDate, optionalNonnegativeIntegerCents(formData, 'governmentPassThroughCents'), optionalNonnegativeIntegerCents(formData, 'administrationRevenueCents'), optionalNonnegativeIntegerCents(formData, 'servicingCostCents'), optionalString(formData, 'reconciliationNotes')]
      );
      await auditLog({ organizationId: context.organizationId, contractorId: enrollment.rows[0]!.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'ifta.compliance_event_recorded', entityType: 'ifta_compliance_event', entityId: result.rows[0]!.id, afterHash: objectHash({ eventType, periodYear, periodQuarter }) }, db);
      return result.rows[0]!.id;
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) redirect('/compliance?supplemental_error=duplicate-ifta-event');
    throw error;
  }
  revalidatePath('/compliance');
  if (!iftaEventId) redirect('/compliance?supplemental_error=ifta-event-outcome-missing');
  redirect(`/compliance?supplemental=ifta-event&iftaEventId=${encodeURIComponent(iftaEventId)}`);
}

export async function cancelSupplementalInsuranceAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const enrollmentId = requiredString(formData, 'insuranceEnrollmentId');
  if (!isUuidString(enrollmentId)) redirect('/compliance?supplemental_error=insurance-not-found');
  const cancellationDate = supplementalDate(formData, 'cancellationDate', { required: true });
  const refundCents = optionalNonnegativeIntegerCents(formData, 'cancellationRefundCents');
  const method = requiredString(formData, 'proratedRefundMethod');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const existing = await db.query<{ contractor_id: string; status: string }>(`select contractor_id,status from supplemental_insurance_enrollments where id=$1 and organization_id=$2`, [enrollmentId, context.organizationId]);
    if (!existing.rows[0]) redirect('/compliance?supplemental_error=insurance-not-found');
    const updated = await db.query(
      `update supplemental_insurance_enrollments set status='cancelled',cancellation_date=$3,cancellation_refund_cents=$4,prorated_refund_method=$5,updated_at=now()
        where id=$1 and organization_id=$2 and status in ('draft','insurer_counsel_licensing_review_required','approved_for_modeling','active_synthetic') returning id`,
      [enrollmentId, context.organizationId, cancellationDate, refundCents, method]
    );
    if (!updated.rows[0]) redirect('/compliance?supplemental_error=insurance-already-final-or-missing');
    await auditLog({ organizationId: context.organizationId, contractorId: existing.rows[0]!.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'supplemental_insurance.cancelled_modeling_only', entityType: 'supplemental_insurance_enrollment', entityId: enrollmentId, afterHash: objectHash({ cancellationDate, refundCents }) }, db);
  });
  revalidatePath('/compliance');
  redirect(`/compliance?supplemental=insurance-cancelled&insuranceEnrollmentId=${encodeURIComponent(enrollmentId)}`);
}

export async function updateRelocationTaskAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const taskId = requiredString(formData, 'relocationTaskId');
  if (!isUuidString(taskId)) redirect('/compliance?supplemental_error=relocation-task-not-found');
  const status = requiredString(formData, 'status');
  const notes = requiredString(formData, 'completionNotes');
  const evidenceDocumentId = optionalString(formData, 'evidenceDocumentId');
  const effectiveDate = supplementalDate(formData, 'effectiveDate');
  if (status !== 'not_applicable' || evidenceDocumentId || effectiveDate) redirect('/compliance?supplemental_error=relocation-not-used-illinois-permanent');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await requireEvidenceDocument(db, context.organizationId, evidenceDocumentId);
    const updated = await db.query<{ id: string }>(
      `update business_relocation_tasks set status=$3,evidence_document_id=$4,completion_notes=$5,effective_date=$6::date,updated_at=now()
        where id=$1 and organization_id=$2 and status <> 'not_applicable' returning id`,
      [taskId, context.organizationId, status, evidenceDocumentId, notes, effectiveDate]
    );
    if (!updated.rows[0]) redirect('/compliance?supplemental_error=relocation-task-already-final-or-missing');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'relocation.task_updated', entityType: 'business_relocation_task', entityId: taskId, afterHash: objectHash({ status }) }, db);
  });
  revalidatePath('/compliance');
  redirect(`/compliance?supplemental=relocation-updated&relocationTaskId=${encodeURIComponent(taskId)}`);
}
