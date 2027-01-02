'use server';

import crypto from 'node:crypto';
import type { PoolClient } from 'pg';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { redirectOnEnforcementError } from '@/lib/actions/enforcement-errors';
import { requireWritableContractorStatus } from '@/lib/contractor-write-gate';
import { calculateAncillaryServiceEconomics, type AncillaryPricingMode } from '@/lib/finance/ancillary';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';
import { createTaxDeadlineNotification } from '@/lib/ancillary/tax-deadline-notifications';
import { recordApprovalEvent, recordEvidenceReference } from '@/lib/evidence/approval-primitives';
import { documentObjectExists, isIsoDateString, isUuidString } from '@/lib/validation-guards';
import { optionalString, requiredString } from '@/lib/form-data-validation';

function cents(formData: FormData, key: string, fallback = 0) {
  const raw = String(formData.get(key) ?? '').trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 0) redirect(`/ancillary-revenue?error=invalid-${key}`);
  return value;
}
function percent(formData: FormData, key: string, fallback = 0) {
  const raw = String(formData.get(key) ?? '').trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || value > 1000) redirect(`/ancillary-revenue?error=invalid-${key}`);
  return value;
}
function quantity(formData: FormData, key: string, fallback = 1) {
  const raw = String(formData.get(key) ?? '').trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) redirect(`/ancillary-revenue?error=invalid-${key}`);
  return value;
}
function ancillaryError(message: string): never {
  redirect(`/ancillary-revenue?error=${encodeURIComponent(message)}`);
}

function isoDateField(formData: FormData, key: string, options: { required?: boolean } = {}) {
  const value = options.required ? requiredString(formData, key) : optionalString(formData, key);
  if (value && !isIsoDateString(value)) ancillaryError(`invalid-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`);
  return value;
}

function requireDateOrder(start: string | null, end: string | null, slug: string, strict = false) {
  if (start && end && (strict ? end <= start : end < start)) ancillaryError(slug);
}

async function existingDocumentObject(db: PoolClient, organizationId: string, value: string | null, slug: string) {
  if (!value) return;
  if (!isUuidString(value) || !(await documentObjectExists(db, organizationId, value))) ancillaryError(slug);
}

function boundedPercent(formData: FormData, key: string, maxInclusive: number, exclusiveMax = false) {
  const raw = String(formData.get(key) ?? '').trim();
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || (exclusiveMax ? value >= maxInclusive : value > maxInclusive)) ancillaryError('invalid-price-percent');
  return value;
}

function validElectionRequestKey(formData: FormData) {
  const value = optionalString(formData, 'electionRequestKey') ?? '';
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(value)) redirect('/portal?ancillary_error=election-request-key-invalid');
  return value;
}

function validConsentRequestKey(formData: FormData) {
  const value = optionalString(formData, 'consentRequestKey') ?? '';
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(value)) ancillaryError('consent-request-key-invalid');
  return value;
}

export async function upsertAncillaryServiceAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const serviceId = optionalString(formData, 'serviceId');
  const active = formData.get('active') === 'on';
  const legalStatus = requiredString(formData, 'legalApprovalStatus');
  const legalEvidenceDocumentId = optionalString(formData, 'legalEvidenceDocumentId');
  const requiredLegal = formData.get('requiredLegalApproval') === 'on';
  if (active && requiredLegal && (legalStatus !== 'approved' || !legalEvidenceDocumentId)) ancillaryError('activation-legal-evidence-required');
  if (!serviceId && !optionalString(formData, 'contractorCancellationSummary')) ancillaryError('cancellation-summary-required');
  if (legalEvidenceDocumentId && !isUuidString(legalEvidenceDocumentId)) ancillaryError('invalid-legal-evidence-document');
  if (serviceId && !isUuidString(serviceId)) ancillaryError('service-not-found');
  let serviceOutcomeId: string | undefined;
  try {
    serviceOutcomeId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await existingDocumentObject(db, context.organizationId!, legalEvidenceDocumentId, 'invalid-legal-evidence-document');
      const values = [
        context.organizationId, requiredString(formData, 'serviceKey'), requiredString(formData, 'name'), requiredString(formData, 'category'), optionalString(formData, 'serviceSubtype'), requiredString(formData, 'description'), requiredString(formData, 'responsibleLegalEntityId'), optionalString(formData, 'thirdPartyProvider'), optionalString(formData, 'inclusionKey'), requiredLegal, legalStatus, active, legalEvidenceDocumentId, active ? context.session.userId : null, cents(formData, 'contractorDisplayPriceCents'), optionalString(formData, 'contractorDisplayBillingFrequency') ?? 'usage', optionalString(formData, 'contractorCancellationSummary')
      ];
      const revenueClassification = requiredString(formData, 'revenueClassification');
      const result = serviceId
        ? await db.query<{ id: string }>(
          `update ancillary_service_catalog set service_key=$2,name=$3,category=$4,service_subtype=$5,description=$6,responsible_legal_entity_id=$7,third_party_provider=$8,inclusion_key=$9,required_legal_approval=$10,legal_approval_status=$11,active=$12,legal_evidence_document_id=$13,contractor_display_price_cents=$15,contractor_display_billing_frequency=$16,contractor_cancellation_summary=coalesce($17,contractor_cancellation_summary),management_approved_by=coalesce($14,management_approved_by),management_approved_at=case when $12 then coalesce(management_approved_at,now()) else null end,updated_at=now() where id=$18 and organization_id=$1 returning id`,
          [...values, serviceId]
        )
        : await db.query<{ id: string }>(
          `insert into ancillary_service_catalog(organization_id,service_key,name,category,service_subtype,description,responsible_legal_entity_id,third_party_provider,inclusion_key,required_legal_approval,legal_approval_status,active,legal_evidence_document_id,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,contractor_cancellation_summary,revenue_classification,synthetic)
           values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,case when $12 then now() else null end,$15,$16,$17,$18,true) returning id`,
          [...values, revenueClassification]
        );
      if (!result.rows[0]) ancillaryError('service-not-found');
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: serviceId ? 'ancillary.service_updated' : 'ancillary.service_created', entityType: 'ancillary_service_catalog', entityId: result.rows[0]!.id, afterHash: objectHash({ active, legalStatus }) }, db);
      return result.rows[0]!.id;
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('activation_requires_approval')) ancillaryError('activation-approval-control');
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) ancillaryError('duplicate-service-key');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!serviceOutcomeId) ancillaryError('service-outcome-missing');
  redirect(`/ancillary-revenue?service=${encodeURIComponent(serviceOutcomeId)}`);
}

export async function createAncillaryPriceVersionAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const serviceId = requiredString(formData, 'serviceCatalogId');
  const pricingMode = requiredString(formData, 'pricingMode') as AncillaryPricingMode;
  const effectiveFrom = isoDateField(formData, 'effectiveFrom', { required: true });
  const effectiveTo = isoDateField(formData, 'effectiveTo');
  requireDateOrder(effectiveFrom, effectiveTo, 'invalid-price-dates', true);
  const percentageMarkup = percent(formData, 'percentageMarkup');
  const targetGrossMargin = boundedPercent(formData, 'targetGrossMarginPercent', 100, true);
  const authorizedCompensation = boundedPercent(formData, 'authorizedCompensationPercent', 100);
  const participationRate = boundedPercent(formData, 'participationRatePercent', 100);
  const fixedAdministrationFee = cents(formData, 'fixedAdministrationFeeCents');
  const authorizedReferralCompensation = cents(formData, 'authorizedReferralCompensationCents');
  const contractorPrice = cents(formData, 'contractorPriceCents');
  const modeFieldPairs: Array<[string, number | null]> = [
    ['cost_plus_percentage_markup', percentageMarkup],
    ['target_gross_margin', targetGrossMargin],
    ['cost_plus_fixed_administration_fee', fixedAdministrationFee],
    ['authorized_percentage_commission', authorizedCompensation],
    ['authorized_fixed_referral_compensation', authorizedReferralCompensation]
  ];
  if (modeFieldPairs.some(([mode, value]) => value !== null && value !== 0 && pricingMode !== mode)) ancillaryError('invalid-pricing-fields');
  if (contractorPrice !== 0 && !modeFieldPairs.some(([mode]) => mode === pricingMode) && pricingMode !== 'pass_through_only') ancillaryError('invalid-pricing-fields');
  let priceVersionOutcomeId: string | undefined;
  priceVersionOutcomeId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const next = await db.query<{ next: string }>(`select coalesce(max(version),0)+1 next from ancillary_service_price_versions where organization_id=$1 and service_catalog_id=$2`, [context.organizationId, serviceId]);
    const payload = Object.fromEntries(formData.entries());
    calculateAncillaryServiceEconomics({
      key: serviceId, name: 'server validation', category: 'validation', fleetSize: 1, participationRatePercent: participationRate || 1,
      eventsPerTruckPerYear: 1, contractorPriceCents: contractorPrice, actualCostCents: cents(formData, 'actualCostCents'),
      governmentFeeCents: cents(formData, 'governmentFeeCents'), premiumReimbursementCents: cents(formData, 'premiumReimbursementCents'), fixedAdministrationFeeCents: fixedAdministrationFee,
      percentageMarkupPercent: percentageMarkup, targetGrossMarginPercent: targetGrossMargin ?? 0,
      authorizedCompensationPercent: authorizedCompensation ?? 0, authorizedReferralCompensationCents: authorizedReferralCompensation,
      incrementalAdministrationCostCents: cents(formData, 'incrementalAdministrationCostCents'), discountCreditCents: cents(formData, 'discountCreditCents'),
      billingFrequency: requiredString(formData, 'billingFrequency') as never, pricingMode
    });
    const result = await db.query<{ id: string }>(
      `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,effective_to,status,actual_cost_cents,government_fee_cents,premium_reimbursement_cents,contractor_price_cents,fixed_administration_fee_cents,percentage_markup,target_gross_margin_percent,authorized_compensation_percent,authorized_referral_compensation_cents,incremental_administration_cost_cents,pricing_mode,billing_frequency,participation_rate_percent,discount_credit_cents,cancellation_proration_method,terms_summary,version_hash,approved_by,approved_at)
       values($1,$2,$3,$4::date,$5::date,'approved_for_modeling',$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,now()) returning id`,
      [context.organizationId, serviceId, next.rows[0]!.next, effectiveFrom, effectiveTo, cents(formData, 'actualCostCents'), cents(formData, 'governmentFeeCents'), cents(formData, 'premiumReimbursementCents'), contractorPrice, fixedAdministrationFee, percentageMarkup, targetGrossMargin ?? 0, authorizedCompensation ?? 0, authorizedReferralCompensation, cents(formData, 'incrementalAdministrationCostCents'), pricingMode, requiredString(formData, 'billingFrequency'), participationRate ?? 0, cents(formData, 'discountCreditCents'), requiredString(formData, 'cancellationProrationMethod'), optionalString(formData, 'termsSummary'), crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex'), context.session.userId]
    );
    await db.query(`update ancillary_service_price_versions set status='superseded' where organization_id=$1 and service_catalog_id=$2 and id<>$3 and status='approved_for_modeling' and effective_to is null`, [context.organizationId, serviceId, result.rows[0]!.id]);
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.price_version_created', entityType: 'ancillary_service_price_version', entityId: result.rows[0]!.id, afterHash: objectHash(payload) }, db);
        return result.rows[0]!.id;
});
  revalidatePath('/ancillary-revenue');
  if (!priceVersionOutcomeId) ancillaryError('price-version-outcome-missing');
  redirect(`/ancillary-revenue?price=${encodeURIComponent(priceVersionOutcomeId)}`);
}

async function validateElectionInputs(db: { query: (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> }, organizationId: string, contractorId: string, serviceId: string, priceVersionId: string) {
  if (!isUuidString(serviceId) || !isUuidString(priceVersionId)) ancillaryError('price-version-mismatch');
  if (!isUuidString(contractorId)) ancillaryError('contractor-not-found');
  const terms = await db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
            v.id price_version_id,v.version,v.contractor_price_cents,v.billing_frequency,v.cancellation_proration_method,v.terms_summary,v.effective_from::text,v.effective_to::text,v.version_hash,v.status price_status,s.active,s.legal_approval_status,s.required_legal_approval
       from ancillary_service_catalog s
       join ancillary_service_price_versions v on v.organization_id=s.organization_id and v.service_catalog_id=s.id and v.id=$3
      where s.id=$1 and s.organization_id=$2`,
    [serviceId, organizationId, priceVersionId]
  );
  const row = terms.rows[0];
  if (!row) ancillaryError('price-version-mismatch');
  if (row.active !== true || (row.required_legal_approval === true && row.legal_approval_status !== 'approved')) ancillaryError('service-not-active-legally-approved');
  if (row.price_status !== 'approved_for_modeling') ancillaryError('price-version-not-approved');
  const contractor = await db.query(`select id,status from contractors where id=$1 and organization_id=$2 for update`, [contractorId, organizationId]);
  if (!contractor.rows[0]) ancillaryError('contractor-not-found');
  if (['terminated','suspended','completed','post_title_retention'].includes(String(contractor.rows[0].status))) ancillaryError('contractor-not-active');
  const termsSource = ancillaryTermsSourceFromDb(row);
  return { inclusion_key: row.inclusion_key as string | null, termsHash: ancillaryTermsDisclosureHash(termsSource), termsPayload: ancillaryTermsPayload(termsSource), termsCanonical: ancillaryTermsCanonicalJson(termsSource) };
}

export async function recordAncillaryConsentEvidenceAction(formData: FormData) {
  // W2(b) re-vocabulary: consent-chain evidence intake is preparation-stage dossier
  // composition per 0189's stage-granular ratified design — the broad monolith here was
  // dead-design residue (0189 decomposed consent into stage authorities; this site never
  // migrated). ariel verifies stage-enforcement fires post-migration per the adjudication.
  const context = await requirePermission('ancillary.consent.prepare');
  const contractorId = requiredString(formData, 'contractorId');
  const serviceId = requiredString(formData, 'serviceCatalogId');
  const priceVersionId = requiredString(formData, 'priceVersionId');
  const consentRequestKey = validConsentRequestKey(formData);
  const documentObjectId = optionalString(formData, 'consentDocumentObjectId');
  const externalReference = optionalString(formData, 'consentExternalReference');
  const purpose = optionalString(formData, 'consentPurpose') ?? 'Management-registered contractor consent for exact ancillary service terms';
  if (!documentObjectId && !externalReference) ancillaryError('consent-document-or-external-reference-required');
  if (externalReference && externalReference.length > 200) ancillaryError('consent-external-reference-too-long');
  if (documentObjectId && !isUuidString(documentObjectId)) ancillaryError('consent-document-not-found');
  const consentEffectiveStart = isoDateField(formData, 'consentEffectiveStart');
  let consentEvidenceId: string | undefined;
  try {
    consentEvidenceId = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      const service = await validateElectionInputs(db, context.organizationId, contractorId, serviceId, priceVersionId);
      let documentHash: string | null = null;
      if (documentObjectId) {
        const document = await db.query<{ sha256: string; contractor_id: string | null; malware_scan_status: string }>(
          `select sha256,contractor_id,malware_scan_status from document_objects where organization_id=$1 and id=$2`,
          [context.organizationId, documentObjectId]
        );
        if (!document.rows[0]) ancillaryError('consent-document-not-found');
        if (document.rows[0].contractor_id !== contractorId) ancillaryError('consent-document-contractor-lineage-required');
        if (!['clean','not_required'].includes(document.rows[0].malware_scan_status)) ancillaryError('consent-document-scan-not-clean');
        documentHash = document.rows[0].sha256;
      }
      const evidence = await recordEvidenceReference(db, {
        organizationId: context.organizationId,
        evidenceType: 'contractor_consent',
        documentObjectId: documentObjectId ?? null,
        evidenceHash: documentHash ?? service.termsHash,
        subjectContentHash: service.termsHash,
        effectiveStart: consentEffectiveStart,
        purpose,
        contractorId,
        sourceSystem: 'management_intake',
        externalReference: externalReference ?? null,
        idempotencyKey: consentRequestKey,
        submittedBy: context.session.userId,
        actorType: 'management'
      });
      if (evidence.status === 'conflict') ancillaryError('duplicate-consent-key-conflict');
      return evidence.id;
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) ancillaryError('duplicate-consent-evidence');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!consentEvidenceId) ancillaryError('consent-evidence-outcome-missing');
  redirect(`/ancillary-revenue?consentEvidence=${encodeURIComponent(consentEvidenceId)}`);
}

export async function recordAncillaryConsentReconciliationAction(formData: FormData) {
  const context = await requirePermission('ancillary.consent.reconcile');
  const consentEvidenceReferenceId = requiredString(formData, 'consentEvidenceReferenceId');
  const reconciliationRequestKey = requiredString(formData, 'reconciliationRequestKey');
  const reconciliationDocumentObjectId = requiredString(formData, 'reconciliationDocumentObjectId');
  const reconciliationExternalReference = requiredString(formData, 'reconciliationExternalReference');
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(reconciliationRequestKey)) ancillaryError('reconciliation-request-key-invalid');
  if (!isUuidString(reconciliationDocumentObjectId)) ancillaryError('reconciliation-document-not-found');
  if (!isUuidString(consentEvidenceReferenceId)) ancillaryError('consent-evidence-not-found');
  let consentReconciliationId = '';
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      const consent = await db.query<{ id: string; contractor_id: string | null; document_object_id: string | null; subject_content_hash: string | null }>(
        `select id,contractor_id,document_object_id,subject_content_hash from evidence_references where organization_id=$1 and id=$2 and evidence_type in ('contractor_consent','disclosure_acknowledgment')`,
        [context.organizationId, consentEvidenceReferenceId]
      );
      if (!consent.rows[0]?.contractor_id) ancillaryError('consent-evidence-not-found');
      if (consent.rows[0].document_object_id === reconciliationDocumentObjectId) ancillaryError('reconciliation-cannot-reuse-consent-artifact');
      const document = await db.query<{ sha256: string; contractor_id: string | null; malware_scan_status: string }>(
        `select sha256,contractor_id,malware_scan_status from document_objects where organization_id=$1 and id=$2`,
        [context.organizationId, reconciliationDocumentObjectId]
      );
      if (!document.rows[0]) ancillaryError('reconciliation-document-not-found');
      if (!['clean','not_required'].includes(document.rows[0].malware_scan_status)) ancillaryError('reconciliation-document-scan-not-accepted');
      if (document.rows[0].contractor_id && document.rows[0].contractor_id !== consent.rows[0].contractor_id) ancillaryError('reconciliation-contractor-lineage-mismatch');
      const reconciliation = await recordEvidenceReference(db, {
        organizationId: context.organizationId,
        evidenceType: 'external_reconciliation',
        documentObjectId: reconciliationDocumentObjectId,
        evidenceHash: document.rows[0].sha256,
        subjectContentHash: consent.rows[0].subject_content_hash,
        purpose: optionalString(formData, 'reconciliationPurpose') ?? 'External reconciliation of custodial contractor consent artifact',
        contractorId: consent.rows[0].contractor_id,
        sourceSystem: 'external_reconciliation_intake',
        externalReference: reconciliationExternalReference,
        idempotencyKey: reconciliationRequestKey,
        submittedBy: context.session.userId,
        relatedEvidenceReferenceId: consentEvidenceReferenceId,
        actorType: 'management'
      });
      if (reconciliation.status === 'conflict') ancillaryError('duplicate-reconciliation-key-conflict');
      consentReconciliationId = reconciliation.id;
    });
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error);
    if (message.includes('external reconciliation')) ancillaryError('reconciliation-evidence-invalid');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!consentReconciliationId) ancillaryError('consent-reconciliation-outcome-missing');
  redirect(`/ancillary-revenue?consentReconciliation=${encodeURIComponent(consentReconciliationId)}`);
}

export async function advanceAncillaryConsentVerificationAction(formData: FormData) {
  const evidenceReferenceId = requiredString(formData, 'evidenceReferenceId');
  const eventType = requiredString(formData, 'verificationEventType');
  const approvalRequestKey = requiredString(formData, 'approvalRequestKey');
  const reconciliationEvidenceReferenceId = eventType === 'verified' ? requiredString(formData, 'reconciliationEvidenceReferenceId') : null;
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(approvalRequestKey)) ancillaryError('approval-request-key-invalid');
  if (!['prepared','reviewed','approved','verified'].includes(eventType)) ancillaryError('invalid-verification-event');
  if (!isUuidString(evidenceReferenceId)) ancillaryError('custodial-consent-evidence-not-found');
  if (reconciliationEvidenceReferenceId && !isUuidString(reconciliationEvidenceReferenceId)) ancillaryError('custodial-consent-evidence-not-found');
  const verificationPermission = { prepared: 'ancillary.consent.prepare', reviewed: 'ancillary.consent.review', approved: 'ancillary.consent.approve', verified: 'ancillary.consent.verify' }[eventType] as string;
  const context = await requirePermission(verificationPermission);
  if (['reviewed','approved','verified'].includes(eventType) && !optionalString(formData, 'verificationDecisionReason')) ancillaryError('verification-decision-reason-required');
  let verificationEventId: string | undefined;
  try {
    verificationEventId = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      const evidence = await db.query<{ id: string }>(
        `select id from evidence_references where organization_id=$1 and id=$2 and ((evidence_type in ('contractor_consent','disclosure_acknowledgment') and source_system='management_intake') or evidence_type='external_reconciliation')`,
        [context.organizationId, evidenceReferenceId]
      );
      if (!evidence.rows[0]) ancillaryError('custodial-consent-evidence-not-found');
      let priorEventId: string | null = null;
      if (eventType !== 'prepared') {
        const requiredPriorType = eventType === 'reviewed' ? ['prepared','submitted'] : eventType === 'approved' ? ['reviewed'] : ['approved'];
        const prior = await db.query<{ id: string }>(
          `select id from approval_events
            where organization_id=$1 and subject_type='evidence_reference' and subject_id=$2 and approval_scope='evidence' and event_type=any($3::text[])
            order by created_at desc limit 1`,
          [context.organizationId, evidenceReferenceId, requiredPriorType]
        );
        if (!prior.rows[0]) ancillaryError('verification-prior-event-required');
        priorEventId = prior.rows[0].id;
      }
      const approval = await recordApprovalEvent(db, {
        organizationId: context.organizationId,
        subjectType: 'evidence_reference',
        subjectId: evidenceReferenceId,
        approvalScope: 'evidence',
        eventType,
        actorUserId: context.session.userId,
        actorType: 'management',
        priorEventId,
        evidenceReferenceId: reconciliationEvidenceReferenceId,
        idempotencyKey: approvalRequestKey,
        decisionReason: optionalString(formData, 'verificationDecisionReason')
      });
      if (approval.status === 'conflict') ancillaryError('duplicate-verification-key-conflict');
      return approval.id;
    });
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error);
    if (message.includes('distinct from')) ancillaryError('verification-requires-independent-actors');
    if (message.includes('exact') || message.includes('lineage')) ancillaryError('verification-lineage-invalid');
    if (message.includes('circular proof')) ancillaryError('verification-circular-evidence-prohibited');
    if (message.includes('reconciliation evidence') || message.includes('external reconciliation')) ancillaryError('verification-reconciliation-evidence-invalid');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!verificationEventId) ancillaryError('verification-outcome-missing');
  redirect(`/ancillary-revenue?consentVerification=${encodeURIComponent(verificationEventId)}`);
}

export async function recordContractorServiceElectionAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const contractorId = requiredString(formData, 'contractorId');
  const serviceId = requiredString(formData, 'serviceCatalogId');
  const priceVersionId = requiredString(formData, 'priceVersionId');
  const consentEvidenceReferenceId = optionalString(formData, 'consentEvidenceReferenceId');
  if (formData.get('affirmativeElection') !== 'on') ancillaryError('affirmative-election-required');
  if (!consentEvidenceReferenceId) ancillaryError('contractor-consent-evidence-required');
  if (!isUuidString(consentEvidenceReferenceId)) ancillaryError('contractor-consent-evidence-lineage-required');
  const authorizationDocumentId = optionalString(formData, 'authorizationDocumentId');
  const eligibilityEvidenceDocumentId = optionalString(formData, 'eligibilityEvidenceDocumentId') ?? authorizationDocumentId;
  if (authorizationDocumentId && !isUuidString(authorizationDocumentId)) ancillaryError('invalid-eligibility-document');
  if (eligibilityEvidenceDocumentId && !isUuidString(eligibilityEvidenceDocumentId)) ancillaryError('invalid-eligibility-document');
  const effectiveStart = isoDateField(formData, 'effectiveStart');
  let electionRecordId: string | undefined;
  try {
    electionRecordId = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      const service = await validateElectionInputs(db, context.organizationId, contractorId, serviceId, priceVersionId);
      const consentEvidence = await db.query<{ idempotency_key: string | null; contractor_id: string | null }>(
        `select idempotency_key,contractor_id from evidence_references where organization_id=$1 and id=$2`,
        [context.organizationId, consentEvidenceReferenceId]
      );
      const electionRequestKey = consentEvidence.rows[0]?.idempotency_key;
      if (!electionRequestKey || consentEvidence.rows[0]?.contractor_id !== contractorId) ancillaryError('contractor-consent-evidence-lineage-required');
      const existing = await db.query<{ id: string; contractor_id: string; service_catalog_id: string; price_version_id: string; effective_start: string | null; consent_evidence_reference_id: string; terms_disclosure_hash: string }>(
        `select id,contractor_id,service_catalog_id,price_version_id,effective_start::text,consent_evidence_reference_id::text,terms_disclosure_hash from contractor_service_elections where organization_id=$1 and election_request_key=$2`,
        [context.organizationId, electionRequestKey]
      );
      if (existing.rows[0]) {
        if (existing.rows[0].contractor_id !== contractorId || existing.rows[0].service_catalog_id !== serviceId || existing.rows[0].price_version_id !== priceVersionId || existing.rows[0].consent_evidence_reference_id !== consentEvidenceReferenceId || existing.rows[0].terms_disclosure_hash !== service.termsHash || (existing.rows[0].effective_start ?? null) !== effectiveStart) ancillaryError('duplicate-election-key-conflict');
        return existing.rows[0].id;
      }
      const eligibilityStatus = optionalString(formData, 'eligibilityStatus') ?? 'pending';
      if (!['pending','verified','ineligible','not_applicable'].includes(eligibilityStatus)) ancillaryError('invalid-eligibility-status');
      if (eligibilityStatus === 'verified' && !eligibilityEvidenceDocumentId) ancillaryError('verified-eligibility-requires-evidence');
      // Exemption is a legal-characterization judgment, not a convenience path: not_applicable
      // must carry the documented characterization basis or the nine-principal consent lattice
      // is voidable by self-declaration (arsen CRITICAL 2026-12-28; CTO adjudication same-day).
      if (eligibilityStatus === 'not_applicable' && !eligibilityEvidenceDocumentId) ancillaryError('exemption-requires-documented-characterization');
      await existingDocumentObject(db, context.organizationId!, authorizationDocumentId, 'invalid-eligibility-document');
      await existingDocumentObject(db, context.organizationId!, eligibilityEvidenceDocumentId, 'invalid-eligibility-document');
      const electionStatus = eligibilityStatus === 'verified' || eligibilityStatus === 'not_applicable' ? 'active' : eligibilityStatus === 'ineligible' ? 'rejected' : 'elected_pending_activation';
      const result = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,authorization_document_id,eligibility_status,eligibility_evidence_document_id,eligibility_verified_at,eligibility_notes,effective_start,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,$5,$6,true,$7,$8,$9,case when $8='verified' then now() else null end,$10,$11::date,$12,$13,$14::jsonb,$15,$16,true)
         on conflict(organization_id,election_request_key) where election_request_key is not null do nothing returning id`,
        [context.organizationId, contractorId, serviceId, priceVersionId, service.inclusion_key, electionStatus, authorizationDocumentId, eligibilityStatus, eligibilityEvidenceDocumentId, optionalString(formData, 'eligibilityNotes'), effectiveStart, consentEvidenceReferenceId, service.termsHash, JSON.stringify(service.termsPayload), service.termsCanonical, electionRequestKey]
      );
      const electionId = result.rows[0]?.id;
      if (!electionId) {
        const raced = await db.query<{ id: string; contractor_id: string; service_catalog_id: string; price_version_id: string; effective_start: string | null; consent_evidence_reference_id: string; terms_disclosure_hash: string }>(
          `select id,contractor_id,service_catalog_id,price_version_id,effective_start::text,consent_evidence_reference_id::text,terms_disclosure_hash from contractor_service_elections where organization_id=$1 and election_request_key=$2`,
          [context.organizationId, electionRequestKey]
        );
        if (!raced.rows[0]) ancillaryError('election-retry-outcome-not-found');
        if (raced.rows[0].contractor_id !== contractorId || raced.rows[0].service_catalog_id !== serviceId || raced.rows[0].price_version_id !== priceVersionId || raced.rows[0].consent_evidence_reference_id !== consentEvidenceReferenceId || raced.rows[0].terms_disclosure_hash !== service.termsHash || (raced.rows[0].effective_start ?? null) !== effectiveStart) ancillaryError('duplicate-election-key-conflict');
        return raced.rows[0].id;
      }
      await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.service_election_recorded', entityType: 'contractor_service_election', entityId: electionId, afterHash: service.termsHash }, db);
      return electionId;
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) ancillaryError('duplicate-service-or-included-service-election');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!electionRecordId) ancillaryError('election-retry-outcome-not-found');
  redirect(`/ancillary-revenue?election=${encodeURIComponent(electionRecordId)}`);
}

export async function electOptionalServiceAction(formData: FormData) {
  const context = await requireContractorContext('ancillary.elect_self');
  const serviceId = requiredString(formData, 'serviceCatalogId');
  const electionRequestKey = validElectionRequestKey(formData);
  const disclosedTermsHash = requiredString(formData, 'termsDisclosureHash');
  if (!/^[0-9a-f]{64}$/.test(disclosedTermsHash)) redirect('/portal?ancillary_error=terms-disclosure-invalid');
  if (formData.get('affirmativeElection') !== 'on') redirect('/portal?ancillary_error=affirmative-election-required');
  if (!context.organizationId || !context.contractorId) redirect('/portal?ancillary_error=contractor-context-required');
  if (!isUuidString(serviceId)) redirect('/portal?ancillary_error=service-not-found');
  const effectiveStart = optionalString(formData, 'effectiveStart');
  if (effectiveStart && !isIsoDateString(effectiveStart)) redirect('/portal?ancillary_error=invalid-effective-start');
  let electionOutcomeId: string | undefined;
  try {
    electionOutcomeId = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
      await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal?error=contractor-not-active');
      const terms = await db.query(
        `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
                p.price_version_id,p.version,p.contractor_price_cents,p.billing_frequency,p.cancellation_proration_method,p.terms_summary,p.effective_from::text,p.effective_to::text,p.version_hash
           from ancillary_service_catalog s
           join contractor_ancillary_price_options p on p.organization_id=s.organization_id and p.service_catalog_id=s.id
          where s.id=$1 and s.organization_id=$2 and s.active=true and (s.required_legal_approval=false or s.legal_approval_status='approved')
            and p.effective_from<=current_date and (p.effective_to is null or p.effective_to>current_date)
          order by p.version desc limit 1`,
        [serviceId, context.organizationId]
      );
      const row = terms.rows[0];
      if (!row) redirect('/portal?ancillary_error=approved-service-price-version-not-found');
      const termsSource = ancillaryTermsSourceFromDb(row);
      const termsHash = ancillaryTermsDisclosureHash(termsSource);
      const termsCanonical = ancillaryTermsCanonicalJson(termsSource);
      if (disclosedTermsHash !== termsHash) redirect('/portal?ancillary_error=terms-changed-reconfirm');
      const existing = await db.query<{ id: string; contractor_id: string; service_catalog_id: string; effective_start: string | null; terms_disclosure_hash: string }>(
        `select id,contractor_id,service_catalog_id,effective_start::text,terms_disclosure_hash from contractor_service_elections where organization_id=$1 and election_request_key=$2`,
        [context.organizationId, electionRequestKey]
      );
      if (existing.rows[0]) {
        if (existing.rows[0].contractor_id !== context.contractorId || existing.rows[0].service_catalog_id !== serviceId || existing.rows[0].terms_disclosure_hash !== termsHash || (existing.rows[0].effective_start ?? null) !== effectiveStart) redirect('/portal?ancillary_error=duplicate-election-key-conflict');
        return;
      }
      const contractor = await db.query(`select id from contractors where id=$1 and organization_id=$2`, [context.contractorId, context.organizationId]);
      if (!contractor.rows[0]) redirect('/portal?ancillary_error=contractor-not-found');
      const evidence = await recordEvidenceReference(db, {
        organizationId: context.organizationId,
        evidenceType: 'contractor_consent',
        documentObjectId: null,
        evidenceHash: termsHash,
        subjectContentHash: termsHash,
        purpose: `Affirmative optional-service election for exact disclosed terms hash ${termsHash}`,
        effectiveStart,
        contractorId: context.contractorId,
        sourceSystem: 'contractor_portal',
        idempotencyKey: electionRequestKey,
        submittedBy: context.session.userId,
        actorType: 'contractor'
      });
      if (evidence.status === 'conflict') redirect('/portal?ancillary_error=duplicate-election-key-conflict');
      const result = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,effective_start,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,$5,'elected_pending_activation',true,$6::date,$7,$8,$9::jsonb,$10,$11,true)
         on conflict(organization_id,election_request_key) where election_request_key is not null do nothing returning id`,
        [context.organizationId, context.contractorId, serviceId, row.price_version_id, row.inclusion_key, effectiveStart, evidence.id, termsHash, JSON.stringify(ancillaryTermsPayload(termsSource)), termsCanonical, electionRequestKey]
      );
      const electionId = result.rows[0]?.id;
      if (!electionId) {
        const raced = await db.query<{ id: string; contractor_id: string; service_catalog_id: string; effective_start: string | null; terms_disclosure_hash: string }>(
          `select id,contractor_id,service_catalog_id,effective_start::text,terms_disclosure_hash from contractor_service_elections where organization_id=$1 and election_request_key=$2`,
          [context.organizationId, electionRequestKey]
        );
        if (!raced.rows[0]) redirect('/portal?ancillary_error=election-retry-outcome-not-found');
        if (raced.rows[0].contractor_id !== context.contractorId || raced.rows[0].service_catalog_id !== serviceId || raced.rows[0].terms_disclosure_hash !== termsHash || (raced.rows[0].effective_start ?? null) !== effectiveStart) redirect('/portal?ancillary_error=duplicate-election-key-conflict');
        return raced.rows[0].id;
      }
      await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'ancillary.contractor_service_elected', entityType: 'contractor_service_election', entityId: electionId, afterHash: termsHash }, db);
      return electionId;
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) redirect('/portal?ancillary_error=duplicate-service-or-included-service-election');
    await redirectOnEnforcementError(error, '/portal/agreements', { actorType: 'contractor', organizationId: context.organizationId, userId: context.session.userId, contractorId: context.contractorId ?? null });
    throw error;
  }
  revalidatePath('/portal');
  if (!electionOutcomeId) redirect('/portal?ancillary_error=election-retry-outcome-not-found');
  redirect(`/portal?ancillary=${encodeURIComponent(electionOutcomeId)}`);
}

export async function cancelContractorServiceElectionAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const electionId = requiredString(formData, 'electionId');
  if (!isUuidString(electionId)) ancillaryError('election-not-found-or-already-cancelled');
  const refundCents = cents(formData, 'cancellationRefundCents');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const updated = await db.query<{ contractor_id: string }>(
      `update contractor_service_elections set status='cancelled',cancelled_at=now(),cancellation_refund_cents=$3,updated_at=now() where id=$1 and organization_id=$2 and status<>'cancelled' returning contractor_id`,
      [electionId, context.organizationId, refundCents]
    );
    if (!updated.rows[0]) ancillaryError('election-not-found-or-already-cancelled');
    await db.query(
      `update ancillary_service_charge_events set status='cancelled',updated_at=now()
        where organization_id=$1 and contractor_service_election_id=$2 and status in ('pending_authorization','authorized')`,
      [context.organizationId, electionId]
    );
    if (refundCents > 0) {
      const refundableCharge = await db.query<{ id: string; responsible_legal_entity_id: string }>(
        `select id,responsible_legal_entity_id from ancillary_service_charge_events
          where organization_id=$1 and contractor_service_election_id=$2 and status in ('invoiced','settled','paid','refunded')
          order by service_date desc,created_at desc limit 1`,
        [context.organizationId, electionId]
      );
      const charge = refundableCharge.rows[0];
      if (charge) {
        const existingRefund = await db.query<{ count: string }>(
          `select count(*)::text count from ancillary_service_financial_events where organization_id=$1 and charge_event_id=$2 and event_type='refund' and amount_cents=$3 and status<>'cancelled'`,
          [context.organizationId, charge.id, refundCents]
        );
        if (Number(existingRefund.rows[0]!.count) === 0) {
          await db.query(
            `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
             values($1,$2,'refund',$3,$4,current_date,'recorded','Election cancellation refund; posting remains subject to controlled accounting review',true)`,
            [context.organizationId, charge.id, refundCents, charge.responsible_legal_entity_id]
          );
          await db.query(
            `update ancillary_service_charge_events set refund_cents=refund_cents+$3,status='refunded',updated_at=now() where organization_id=$1 and id=$2`,
            [context.organizationId, charge.id, refundCents]
          );
        }
      }
    }
    await auditLog({ organizationId: context.organizationId, contractorId: updated.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.service_election_cancelled', entityType: 'contractor_service_election', entityId: electionId, afterHash: objectHash({ refundCents }) }, db);
  });
  revalidatePath('/ancillary-revenue');
  redirect(`/ancillary-revenue?electionCancelled=${encodeURIComponent(electionId)}`);
}

export async function createAncillaryChargeEventAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const electionId = requiredString(formData, 'electionId');
  if (!isUuidString(electionId)) ancillaryError('election-not-found');
  const serviceDate = isoDateField(formData, 'serviceDate', { required: true });
  const periodStart = isoDateField(formData, 'periodStart');
  const periodEnd = isoDateField(formData, 'periodEnd');
  requireDateOrder(periodStart, periodEnd, 'invalid-charge-period');
  const supportingDocumentId = optionalString(formData, 'supportingDocumentId');
  if (supportingDocumentId && !isUuidString(supportingDocumentId)) ancillaryError('invalid-supporting-document');
  const contractorCharge = cents(formData, 'contractorChargeCents');
  const government = cents(formData, 'governmentFeeCents');
  const premium = cents(formData, 'premiumReimbursementCents');
  const commercial = cents(formData, 'commercialRevenueCents');
  if (contractorCharge < government + premium + commercial) ancillaryError('charge-components-exceed-contractor-charge');
  if (!optionalString(formData, 'contractualBasis')) ancillaryError('contractual-basis-required');
  let chargeEventId: string | undefined;
  try {
    chargeEventId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const election = await db.query<{ contractor_id: string; service_catalog_id: string; responsible_legal_entity_id: string; status: string }>(
        `select e.contractor_id,e.service_catalog_id,c.responsible_legal_entity_id,e.status from contractor_service_elections e join ancillary_service_catalog c on c.id=e.service_catalog_id and c.organization_id=e.organization_id where e.id=$1 and e.organization_id=$2`,
        [electionId, context.organizationId]
      );
      if (!election.rows[0]) ancillaryError('election-not-found');
      if (election.rows[0].status === 'legacy_evidence_required') ancillaryError('charge-blocked-consent-quarantine');
      await existingDocumentObject(db, context.organizationId!, supportingDocumentId, 'invalid-supporting-document');
      const invoice = requiredString(formData, 'invoiceNumber');
      const result = await db.query<{ id: string }>(
        `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,period_start,period_end,quantity,unit_charge_cents,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,commission_revenue_cents,referral_revenue_cents,direct_cost_cents,incremental_administration_cost_cents,tax_collected_cents,discount_credit_cents,refund_cents,status,contractual_basis,supporting_document_id,source_reference,synthetic)
         values($1,$2,$3,$4,$5,$6,$7::date,$8::date,$9::date,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,'pending_authorization',$23,$24,$25,true) returning id`,
        [context.organizationId, electionId, election.rows[0]!.contractor_id, election.rows[0]!.service_catalog_id, election.rows[0]!.responsible_legal_entity_id, invoice, serviceDate, periodStart, periodEnd, quantity(formData, 'quantity'), cents(formData, 'unitChargeCents', contractorCharge), contractorCharge, government, premium, commercial, cents(formData, 'commissionRevenueCents'), cents(formData, 'referralRevenueCents'), cents(formData, 'directCostCents'), cents(formData, 'incrementalAdministrationCostCents'), cents(formData, 'taxCollectedCents'), cents(formData, 'discountCreditCents'), cents(formData, 'refundCents'), optionalString(formData, 'contractualBasis'), supportingDocumentId, optionalString(formData, 'sourceReference')]
      );
      await auditLog({ organizationId: context.organizationId, contractorId: election.rows[0]!.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.charge_created_pending_authorization', entityType: 'ancillary_service_charge_event', entityId: result.rows[0]!.id }, db);
      return result.rows[0]!.id;
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) ancillaryError('duplicate-charge-or-invoice');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!chargeEventId) ancillaryError('charge-outcome-missing');
  redirect(`/ancillary-revenue?charge=${encodeURIComponent(chargeEventId)}`);
}

export async function authorizeAncillaryChargeAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const chargeId = requiredString(formData, 'chargeEventId');
  if (!isUuidString(chargeId)) ancillaryError('charge-not-found');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const gate = await db.query<{ active: boolean; legal_approval_status: string; required_legal_approval: boolean; contractor_id: string }>(
      `select c.active,c.legal_approval_status,c.required_legal_approval,c.legal_evidence_document_id,e.contractor_id,e.status,e.eligibility_status,ce.commission_revenue_cents,ce.referral_revenue_cents from ancillary_service_charge_events ce join contractor_service_elections e on e.id=ce.contractor_service_election_id and e.organization_id=ce.organization_id join ancillary_service_catalog c on c.id=ce.service_catalog_id and c.organization_id=ce.organization_id where ce.id=$1 and ce.organization_id=$2`,
      [chargeId, context.organizationId]
    );
    const row = gate.rows[0];
    if (!row) ancillaryError('charge-not-found');
    if (String((row as { status?: string }).status) === 'legacy_evidence_required') ancillaryError('charge-blocked-consent-quarantine');
    if (String((row as { status?: string }).status) !== 'active') ancillaryError('charge-authorization-requires-active-election');
    if (!row.active || (row.required_legal_approval && row.legal_approval_status !== 'approved')) ancillaryError('charge-activation-blocked-legal-approval');
    if (!['verified','not_applicable'].includes(String((row as { eligibility_status?: string }).eligibility_status))) ancillaryError('charge-authorization-requires-verified-eligibility');
    const regulatedCompensation = Number((row as { commission_revenue_cents?: string | number }).commission_revenue_cents ?? 0) + Number((row as { referral_revenue_cents?: string | number }).referral_revenue_cents ?? 0);
    if (regulatedCompensation > 0 && (row.legal_approval_status !== 'approved' || !(row as { legal_evidence_document_id?: string | null }).legal_evidence_document_id)) ancillaryError('regulated-compensation-requires-approved-legal-evidence');
    const updated = await db.query(`update ancillary_service_charge_events set status='authorized',updated_at=now() where id=$1 and organization_id=$2 and status='pending_authorization' returning id`, [chargeId, context.organizationId]);
    if (!updated.rows[0]) ancillaryError('charge-not-authorizable');
    await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.charge_authorized_synthetic', entityType: 'ancillary_service_charge_event', entityId: chargeId }, db);
  });
  revalidatePath('/ancillary-revenue');
  redirect(`/ancillary-revenue?chargeAuthorized=${encodeURIComponent(chargeId)}`);
}

export async function recordAncillaryFinancialEventAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const chargeId = requiredString(formData, 'chargeEventId');
  if (!isUuidString(chargeId)) ancillaryError('charge-not-found');
  const eventType = requiredString(formData, 'eventType');
  if (!['provider_expense','payment_record','commission_receivable','refund','credit','dispute','reversal','hold','hold_resolution'].includes(eventType)) ancillaryError('invalid-financial-event-type');
  const eventDate = isoDateField(formData, 'eventDate');
  let financialEventId: string | undefined;
  financialEventId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const charge = await db.query<{ responsible_legal_entity_id: string; contractor_id: string }>(`select responsible_legal_entity_id,contractor_id from ancillary_service_charge_events where id=$1 and organization_id=$2`, [chargeId, context.organizationId]);
    if (!charge.rows[0]) ancillaryError('charge-not-found');
    const result = await db.query<{ id: string }>(
      `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
       values($1,$2,$3,$4,$5,$6::date,'recorded',$7,true) returning id`,
      [context.organizationId, chargeId, eventType, cents(formData, 'amountCents'), charge.rows[0]!.responsible_legal_entity_id, eventDate, optionalString(formData, 'notes')]
    );
    if (eventType === 'reversal') {
      await db.query(`update ancillary_service_charge_events set status='reversed',updated_at=now() where organization_id=$1 and id=$2 and status not in ('cancelled','reversed')`, [context.organizationId, chargeId]);
    } else if (eventType === 'refund') {
      await db.query(`update ancillary_service_charge_events set refund_cents=greatest(refund_cents,$3),status='refunded',updated_at=now() where organization_id=$1 and id=$2 and status not in ('cancelled','reversed')`, [context.organizationId, chargeId, cents(formData, 'amountCents')]);
    }
    await auditLog({ organizationId: context.organizationId, contractorId: charge.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.financial_event_recorded', entityType: 'ancillary_service_financial_event', entityId: result.rows[0]!.id }, db);
        return result.rows[0]!.id;
});
  revalidatePath('/ancillary-revenue');
  if (!financialEventId) ancillaryError('financial-event-outcome-missing');
  redirect(`/ancillary-revenue?financial=${encodeURIComponent(financialEventId)}`);
}

export async function upsertRentalEquipmentItemAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const itemId = optionalString(formData, 'rentalItemId');
  if (itemId && !isUuidString(itemId)) ancillaryError('rental-item-not-found');
  let rentalItemOutcomeId: string | undefined;
  rentalItemOutcomeId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const params = [context.organizationId, requiredString(formData, 'itemType'), requiredString(formData, 'inventoryTag'), requiredString(formData, 'description'), cents(formData, 'acquisitionCostCents'), cents(formData, 'replacementValueCents'), requiredString(formData, 'conditionRating'), requiredString(formData, 'owningLegalEntityId'), formData.get('includedWithRequiredEquipment') === 'on'];
    const result = itemId
      ? await db.query<{ id: string }>(`update rental_equipment_items set item_type=$2,inventory_tag=$3,description=$4,acquisition_cost_cents=$5,replacement_value_cents=$6,condition_rating=$7,owning_legal_entity_id=$8,included_with_required_equipment=$9,updated_at=now() where id=$10 and organization_id=$1 returning id`, [...params, itemId])
      : await db.query<{ id: string }>(`insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,acquisition_cost_cents,replacement_value_cents,condition_rating,owning_legal_entity_id,included_with_required_equipment,synthetic) values($1,$2,$3,$4,$5,$6,$7,$8,$9,true) returning id`, params);
    if (!result.rows[0]) ancillaryError('rental-item-not-found');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: itemId ? 'ancillary.rental_item_updated' : 'ancillary.rental_item_created', entityType: 'rental_equipment_item', entityId: result.rows[0]!.id }, db);
        return result.rows[0]!.id;
});
  revalidatePath('/ancillary-revenue');
  if (!rentalItemOutcomeId) ancillaryError('rental-item-outcome-missing');
  redirect(`/ancillary-revenue?rentalItem=${encodeURIComponent(rentalItemOutcomeId)}`);
}

export async function assignRentalEquipmentAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const itemId = requiredString(formData, 'rentalItemId');
  const contractorId = requiredString(formData, 'contractorId');
  if (!isUuidString(itemId)) ancillaryError('rental-item-unavailable');
  if (!isUuidString(contractorId)) ancillaryError('contractor-not-found');
  const rentalStart = isoDateField(formData, 'rentalStart', { required: true });
  const rentalEnd = isoDateField(formData, 'rentalEnd');
  requireDateOrder(rentalStart, rentalEnd, 'invalid-rental-period');
  let rentalAssignmentOutcomeId: string | undefined;
  try {
    rentalAssignmentOutcomeId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const item = await db.query<{ included_with_required_equipment: boolean; status: string }>(`select included_with_required_equipment,status from rental_equipment_items where id=$1 and organization_id=$2`, [itemId, context.organizationId]);
      if (!item.rows[0] || item.rows[0].status !== 'available') ancillaryError('rental-item-unavailable');
      if (item.rows[0].included_with_required_equipment && cents(formData, 'weeklyChargeCents') > 0) ancillaryError('included-equipment-cannot-be-separately-charged');
      const result = await db.query<{ id: string }>(
        `insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,contractor_service_election_id,status,rental_start,rental_end,weekly_charge_cents,deposit_cents,synthetic)
         values($1,$2,$3,$4,'active',$5::date,$6::date,$7,$8,true) returning id`,
        [context.organizationId, itemId, contractorId, optionalString(formData, 'electionId'), rentalStart, rentalEnd, cents(formData, 'weeklyChargeCents'), cents(formData, 'depositCents')]
      );
      await db.query(`update rental_equipment_items set status='assigned',updated_at=now() where id=$1 and organization_id=$2`, [itemId, context.organizationId]);
      await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.rental_equipment_assigned', entityType: 'rental_equipment_assignment', entityId: result.rows[0]!.id }, db);
          return result.rows[0]!.id;
});
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('no_overlapping')) ancillaryError('duplicate-overlapping-rental-assignment');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!rentalAssignmentOutcomeId) ancillaryError('rental-assignment-outcome-missing');
  redirect(`/ancillary-revenue?rentalAssigned=${encodeURIComponent(rentalAssignmentOutcomeId)}`);
}

export async function returnRentalEquipmentAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const assignmentId = requiredString(formData, 'rentalAssignmentId');
  if (!isUuidString(assignmentId)) ancillaryError('rental-assignment-not-found');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const updated = await db.query<{ rental_equipment_item_id: string; contractor_id: string }>(
      `update rental_equipment_assignments set status=$3,ended_at=now(),return_condition=$4,damage_charge_cents=$5,deposit_refunded_cents=$6,updated_at=now() where id=$1 and organization_id=$2 and status='active' returning rental_equipment_item_id,contractor_id`,
      [assignmentId, context.organizationId, requiredString(formData, 'returnStatus'), requiredString(formData, 'returnCondition'), cents(formData, 'damageChargeCents'), cents(formData, 'depositRefundedCents')]
    );
    if (!updated.rows[0]) ancillaryError('rental-assignment-not-found');
    await db.query(`update rental_equipment_items set status=$3,updated_at=now() where id=$1 and organization_id=$2`, [updated.rows[0]!.rental_equipment_item_id, context.organizationId, requiredString(formData, 'returnStatus') === 'damaged' ? 'damaged' : 'available']);
    await auditLog({ organizationId: context.organizationId, contractorId: updated.rows[0]!.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.rental_equipment_returned', entityType: 'rental_equipment_assignment', entityId: assignmentId }, db);
  });
  revalidatePath('/ancillary-revenue');
  redirect(`/ancillary-revenue?rentalReturned=${encodeURIComponent(assignmentId)}`);
}

async function requireSessionTokenHash() {
  const tokenHash = await getSessionTokenHash();
  if (!tokenHash) redirect('/login');
  return tokenHash;
}

export async function recordTaxComplianceFilingAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const sessionTokenHash = await requireSessionTokenHash();
  const periodStart = isoDateField(formData, 'periodStart');
  const periodEnd = isoDateField(formData, 'periodEnd');
  requireDateOrder(periodStart, periodEnd, 'invalid-filing-period');
  const dueDate = isoDateField(formData, 'dueDate');
  const renewalDate = isoDateField(formData, 'renewalDate');
  const periodYear = optionalString(formData, 'periodYear');
  const periodQuarter = optionalString(formData, 'periodQuarter');
  if ((periodYear && (!/^\d+$/.test(periodYear) || Number(periodYear) < 2000 || Number(periodYear) > 2200)) ||
      (periodQuarter && !/^[1-4]$/.test(periodQuarter))) ancillaryError('invalid-filing-period');
  const filingContractorId = optionalString(formData, 'contractorId');
  const filingElectionId = optionalString(formData, 'electionId');
  const filingServiceCatalogId = optionalString(formData, 'serviceCatalogId');
  const filingLegalEntityId = requiredString(formData, 'responsibleLegalEntityId');
  if (filingContractorId && !isUuidString(filingContractorId)) ancillaryError('contractor-not-found');
  if (filingElectionId && !isUuidString(filingElectionId)) ancillaryError('election-not-found');
  if (filingServiceCatalogId && !isUuidString(filingServiceCatalogId)) ancillaryError('service-not-found');
  if (!isUuidString(filingLegalEntityId)) ancillaryError('legal-entity-not-found');
  let taxFilingOutcomeId: string | undefined;
  try {
    taxFilingOutcomeId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const result = await db.query<{ id: string }>(
        `insert into tax_compliance_filings(organization_id,contractor_id,contractor_service_election_id,service_catalog_id,responsible_legal_entity_id,jurisdiction_code,program_type,period_year,period_quarter,period_start,period_end,filing_frequency,due_date,renewal_date,miles,tax_liability_cents,government_payment_cents,administration_fee_cents,applies_to_operations,contractor_allocation_permitted,allocation_legal_review_status,status,reconciliation_notes,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::date,$11::date,$12,$13::date,$14::date,$15,$16,$17,$18,$19,$20,$21,$22,$23,true) returning id`,
        [context.organizationId, filingContractorId, filingElectionId, filingServiceCatalogId, filingLegalEntityId, requiredString(formData, 'jurisdictionCode'), requiredString(formData, 'programType'), Number(periodYear ?? 0) || null, Number(periodQuarter ?? 0) || null, periodStart, periodEnd, optionalString(formData, 'filingFrequency'), dueDate, renewalDate, quantity(formData, 'miles', 0) || null, cents(formData, 'taxLiabilityCents'), cents(formData, 'governmentPaymentCents'), cents(formData, 'administrationFeeCents'), formData.get('appliesToOperations') === 'on', formData.get('contractorAllocationPermitted') === 'on', requiredString(formData, 'allocationLegalReviewStatus'), requiredString(formData, 'status'), optionalString(formData, 'reconciliationNotes')]
      );
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.tax_filing_recorded', entityType: 'tax_compliance_filing', entityId: result.rows[0]!.id }, db);
      await createTaxDeadlineNotification(db, context.organizationId!, result.rows[0]!.id, sessionTokenHash);
          return result.rows[0]!.id;
});
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) ancillaryError('duplicate-tax-compliance-filing');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!taxFilingOutcomeId) ancillaryError('tax-filing-outcome-missing');
  redirect(`/ancillary-revenue?tax=${encodeURIComponent(taxFilingOutcomeId)}`);
}

export async function updateTaxComplianceFilingAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const sessionTokenHash = await requireSessionTokenHash();
  const filingId = requiredString(formData, 'taxFilingId');
  const status = requiredString(formData, 'status');
  const evidence = optionalString(formData, 'filingEvidenceDocumentId');
  if (!isUuidString(filingId)) ancillaryError('tax-filing-not-found');
  if (['filed','accepted'].includes(status) && !evidence) ancillaryError('filing-evidence-required');
  if (evidence && !isUuidString(evidence)) ancillaryError('invalid-filing-evidence-document');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await existingDocumentObject(db, context.organizationId!, evidence, 'invalid-filing-evidence-document');
    const updated = await db.query(
      `update tax_compliance_filings set status=$3,government_payment_cents=$4,administration_fee_cents=$5,filing_evidence_document_id=coalesce($6,filing_evidence_document_id),filed_at=case when $3 in ('filed','accepted') then now() else filed_at end,confirmation_number=$7,reconciliation_notes=$8,updated_at=now() where id=$1 and organization_id=$2 returning id`,
      [filingId, context.organizationId, status, cents(formData, 'governmentPaymentCents'), cents(formData, 'administrationFeeCents'), evidence, optionalString(formData, 'confirmationNumber'), optionalString(formData, 'reconciliationNotes')]
    );
    if (!updated.rows[0]) ancillaryError('tax-filing-not-found');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.tax_filing_updated', entityType: 'tax_compliance_filing', entityId: filingId, afterHash: objectHash({ status }) }, db);
    await createTaxDeadlineNotification(db, context.organizationId!, filingId, sessionTokenHash);
  });
  revalidatePath('/ancillary-revenue');
  redirect(`/ancillary-revenue?taxUpdated=${encodeURIComponent(filingId)}`);
}

export async function upsertMaintenanceServiceOrderAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const orderId = optionalString(formData, 'maintenanceOrderId');
  if (orderId && !isUuidString(orderId)) ancillaryError('maintenance-order-not-found');
  const orderContractorId = requiredString(formData, 'contractorId');
  const orderEquipmentUnitId = optionalString(formData, 'equipmentUnitId');
  const orderElectionId = optionalString(formData, 'electionId');
  const orderServiceProviderEntityId = requiredString(formData, 'serviceProviderEntityId');
  if (!isUuidString(orderContractorId)) ancillaryError('contractor-not-found');
  if (orderEquipmentUnitId && !isUuidString(orderEquipmentUnitId)) ancillaryError('equipment-unit-not-found');
  if (orderElectionId && !isUuidString(orderElectionId)) ancillaryError('election-not-found');
  if (!isUuidString(orderServiceProviderEntityId)) ancillaryError('service-provider-not-found');
  const covered = formData.get('coveredByAgreement') === 'on';
  if (covered && cents(formData, 'sellingPriceCents') > 0) ancillaryError('included-maintenance-cannot-be-charged');
  let maintenanceOutcomeId: string | undefined;
  maintenanceOutcomeId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const params = [context.organizationId, orderContractorId, orderEquipmentUnitId, orderElectionId, requiredString(formData, 'serviceCategory'), orderServiceProviderEntityId, requiredString(formData, 'description'), requiredString(formData, 'invoiceNumber'), requiredString(formData, 'status'), cents(formData, 'estimatedPartsCostCents'), cents(formData, 'estimatedLaborCostCents'), cents(formData, 'actualPartsCostCents'), cents(formData, 'actualLaborCostCents'), cents(formData, 'vendorExpenseCents'), cents(formData, 'sellingPriceCents'), covered, optionalString(formData, 'sourceReference')];
    const result = orderId
      ? await db.query<{ id: string }>(`update maintenance_service_orders set contractor_id=$2,equipment_unit_id=$3,contractor_service_election_id=$4,service_category=$5,service_provider_entity_id=$6,description=$7,invoice_number=$8,status=$9,estimated_parts_cost_cents=$10,estimated_labor_cost_cents=$11,actual_parts_cost_cents=$12,actual_labor_cost_cents=$13,vendor_expense_cents=$14,selling_price_cents=$15,covered_by_agreement=$16,source_reference=$17,updated_at=now() where id=$18 and organization_id=$1 returning id`, [...params, orderId])
      : await db.query<{ id: string }>(`insert into maintenance_service_orders(organization_id,contractor_id,equipment_unit_id,contractor_service_election_id,service_category,service_provider_entity_id,description,invoice_number,status,estimated_parts_cost_cents,estimated_labor_cost_cents,actual_parts_cost_cents,actual_labor_cost_cents,vendor_expense_cents,selling_price_cents,covered_by_agreement,source_reference,synthetic) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,true) returning id`, params);
    if (!result.rows[0]) ancillaryError('maintenance-order-not-found');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: orderId ? 'ancillary.maintenance_order_updated' : 'ancillary.maintenance_order_created', entityType: 'maintenance_service_order', entityId: result.rows[0]!.id }, db);
        return result.rows[0]!.id;
});
  revalidatePath('/ancillary-revenue');
  if (!maintenanceOutcomeId) ancillaryError('maintenance-outcome-missing');
  redirect(`/ancillary-revenue?maintenance=${encodeURIComponent(maintenanceOutcomeId)}`);
}

export async function upsertInsuranceCoverageDetailAction(formData: FormData) {
  const context = await requirePermission('ancillary.manage');
  const electionId = requiredString(formData, 'electionId');
  if (!isUuidString(electionId)) ancillaryError('election-not-found');
  const scenarioPercent = percent(formData, 'compensationScenarioPercent');
  if (![0, 5, 10, 15, 20, 25].includes(scenarioPercent)) ancillaryError('invalid-compensation-scenario-percent');
  const licensingEvidenceDocumentId = optionalString(formData, 'licensingEvidenceDocumentId');
  if (licensingEvidenceDocumentId && !isUuidString(licensingEvidenceDocumentId)) ancillaryError('invalid-licensing-evidence-document');
  const effectiveFrom = isoDateField(formData, 'effectiveFrom');
  const renewalDate = isoDateField(formData, 'renewalDate');
  let insuranceCoverageId: string | undefined;
  try {
    insuranceCoverageId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const election = await db.query<{ contractor_id: string }>(`select contractor_id from contractor_service_elections where id=$1 and organization_id=$2`, [electionId, context.organizationId]);
      if (!election.rows[0]) ancillaryError('election-not-found');
      await existingDocumentObject(db, context.organizationId!, licensingEvidenceDocumentId, 'invalid-licensing-evidence-document');
      const coverageInsert = await db.query<{ id: string }>(
        `insert into ancillary_insurance_coverage_details(organization_id,contractor_service_election_id,contractor_id,coverage_type,policy_number,insured_equipment_value_cents,premium_cents,deductible_cents,coverage_limit_cents,compensation_scenario_percent,compensation_classification,insurer_approval_status,licensing_evidence_document_id,effective_from,renewal_date,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::date,$15::date,true)
         on conflict(organization_id,contractor_service_election_id) do update set coverage_type=excluded.coverage_type,policy_number=excluded.policy_number,insured_equipment_value_cents=excluded.insured_equipment_value_cents,premium_cents=excluded.premium_cents,deductible_cents=excluded.deductible_cents,coverage_limit_cents=excluded.coverage_limit_cents,compensation_scenario_percent=excluded.compensation_scenario_percent,compensation_classification=excluded.compensation_classification,insurer_approval_status=excluded.insurer_approval_status,licensing_evidence_document_id=excluded.licensing_evidence_document_id,effective_from=excluded.effective_from,renewal_date=excluded.renewal_date,updated_at=now() returning id`,
        [context.organizationId, electionId, election.rows[0]!.contractor_id, requiredString(formData, 'coverageType'), optionalString(formData, 'policyNumber'), cents(formData, 'insuredEquipmentValueCents'), cents(formData, 'premiumCents'), cents(formData, 'deductibleCents'), cents(formData, 'coverageLimitCents'), scenarioPercent, requiredString(formData, 'compensationClassification'), requiredString(formData, 'insurerApprovalStatus'), licensingEvidenceDocumentId, effectiveFrom, renewalDate]
      );
      await auditLog({ organizationId: context.organizationId, contractorId: election.rows[0]!.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'ancillary.insurance_coverage_saved', entityType: 'contractor_service_election', entityId: electionId }, db);
          return coverageInsert.rows[0]!.id;
});
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) ancillaryError('duplicate-overlapping-insurance-coverage');
    await redirectOnEnforcementError(error, '/ancillary-revenue', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    throw error;
  }
  revalidatePath('/ancillary-revenue');
  if (!insuranceCoverageId) ancillaryError('insurance-outcome-missing');
  redirect(`/ancillary-revenue?insurance=${encodeURIComponent(insuranceCoverageId)}`);
}
