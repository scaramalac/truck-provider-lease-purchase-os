'use server';

import { PrivilegedStepUpRequiredError, requirePrivilegedStepUp } from '@/lib/step-up';


import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { trustedForwardedFor } from '@/lib/trusted-forwarded-for';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { requireWritableContractorStatus } from '@/lib/contractor-write-gate';
import { syncLegalWorkflowChecklistFromAuthoritativeFacts } from '@/lib/legal-workflow/persistence';
import { completeSyntheticEmbeddedSession, createEmbeddedSigningSession, createNonproductionSignatureEnvelope, recordPackageIntent } from '@/lib/legal-workflow/signature-service';
import { commitDocumentObjectRetention, deleteUncommittedDocumentObject, scanDocumentBytesLocally, storeDocumentBytes, validateDocumentFile } from '@/lib/storage';
import { cancelSyntheticSignatureEnvelope, recordManualExecution, verifyManualExecution } from '@/lib/legal-workflow/lifecycle-operations';
import { beginContractorEmbeddedSigning, completeContractorEmbeddedSigning, declineContractorEmbeddedSigning, recordContractorElectronicConsent, withdrawContractorElectronicConsent } from '@/lib/legal-workflow/contractor-signing';
import { controlledContractorCompletionErrorCode, controlledPrepareSigningErrorCode, signingErrorRedirect } from '@/lib/legal-workflow/signing-action-errors';
import { redirectOnEnforcementError } from '@/lib/actions/enforcement-errors';

const returnPathSchema = z.string().max(300).refine((value) => value.startsWith('/legal-workflows'), 'invalid return path');

function safeReturnPath(value: FormDataEntryValue | null) {
  const parsed = returnPathSchema.safeParse(String(value ?? ''));
  return parsed.success ? parsed.data : '/legal-workflows';
}

export async function recalculateLegalWorkflowAction(formData: FormData) {
  const context = await requirePermission('legal.workflow.manage');
  const parsed = z.object({ workflowInstanceId: z.string().uuid(), returnPath: z.string().optional() }).parse(Object.fromEntries(formData));
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const workflow = await db.query<{ contractor_id: string; contract_instance_id: string | null }>(
      `select contractor_id,contract_instance_id from legal_workflow_instances where organization_id=$1 and id=$2`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    const row = workflow.rows[0];
    if (!row) redirect('/legal-workflows?error=legal-workflow-not-found');
    const synced = await syncLegalWorkflowChecklistFromAuthoritativeFacts(db, {
      organizationId: context.organizationId,
      contractorId: row.contractor_id,
      contractInstanceId: row.contract_instance_id,
      createdBy: context.session.userId
    });
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'manual_checklist_recalculation_requested',$3,'management',$4::jsonb)`,
      [context.organizationId, parsed.workflowInstanceId, context.session.userId, JSON.stringify({ resolutionHash: synced.resolution.resolutionHash })]
    );
    return { contractorId: row.contractor_id, resolutionHash: synced.resolution.resolutionHash };
  });
  await auditLog({ organizationId: context.organizationId, contractorId: result.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.workflow_recalculated', entityType: 'legal_workflow_instance', entityId: parsed.workflowInstanceId, afterHash: objectHash({ resolutionHash: result.resolutionHash }) });
  revalidatePath('/legal-workflows');
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(safeReturnPath(formData.get('returnPath')));
}


function affirmative(value: FormDataEntryValue | null) {
  return value === 'on' || value === 'true' || value === 'yes';
}

async function requestCaptureEvidence() {
  const headerList = await headers();
  const forwardedFor = trustedForwardedFor(headerList);
  return { ipAddress: forwardedFor, userAgent: headerList.get('user-agent') };
}

export async function grantElectronicConsentAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const parsedResult = z.object({ typedLegalName: z.string().trim().min(2).max(180) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect('/portal/agreements', 'signing-input-invalid');
  const parsed = parsedResult.data;
  const capture = await requestCaptureEvidence();
  const consentId = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
    await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal/agreements?error=contractor-not-active');
    return recordContractorElectronicConsent(db, {
    consentDocumentVersion: 'synthetic-electronic-consent-v1',
    typedLegalName: parsed.typedLegalName,
    affirmativeConsent: affirmative(formData.get('electronicConsent')),
    affirmativeIntent: affirmative(formData.get('signatureIntent')),
    identityAssertion: affirmative(formData.get('identityAssertion')),
    ipAddress: capture.ipAddress,
    userAgent: capture.userAgent
  });
  });
  await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'legal.electronic_consent_granted', entityType: 'electronic_consent_record', entityId: consentId });
  revalidatePath('/portal/agreements');
  redirect('/portal/agreements');
}

// ESIGN withdrawal ceremony (independent-track repair): withdrawal must be as easy as grant —
// same portal, same affirmative-act structure, no fee or condition. The governed definer is the
// sole birth mutation; documents already signed remain executed and accessible (read-plane
// continuity — no visibility query in the estate gates on current consent state).
export async function withdrawElectronicConsentAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const parsedResult = z.object({ typedLegalName: z.string().trim().min(2).max(180) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect('/portal/agreements', 'signing-input-invalid');
  const parsed = parsedResult.data;
  const capture = await requestCaptureEvidence();
  try {
    const withdrawalId = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
      await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal/agreements?error=contractor-not-active');
      return withdrawContractorElectronicConsent(db, {
        consentDocumentVersion: 'synthetic-electronic-consent-v1',
        typedLegalName: parsed.typedLegalName,
        affirmativeWithdrawal: affirmative(formData.get('withdrawalAffirmation')),
        identityAssertion: affirmative(formData.get('identityAssertion')),
        ipAddress: capture.ipAddress,
        userAgent: capture.userAgent
      });
    });
    await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'legal.electronic_consent_withdrawn', entityType: 'electronic_consent_record', entityId: withdrawalId });
  } catch (error) {
    if (error instanceof Error && error.message.includes('no current affirmative consent grant')) redirect('/portal/agreements?consent_error=no-current-consent-grant');
    if (error instanceof Error && (error.message.includes('separate affirmative acts') || error.message.includes('typed legal name'))) signingErrorRedirect('/portal/agreements', 'signing-input-invalid');
    throw error;
  }
  revalidatePath('/portal/agreements');
  redirect('/portal/agreements?consent_withdrawn=1');
}

// C2A-R5 — explicit presentation approval. Only documents transitioned to
// approved_for_presentation through this recorded action may become ready_for_signature.
// The action records actor, timestamp, decision, generated artifact hash, template
// version/snapshot identity, and the unresolved-field certification in an append-only
// workflow event. It is a harness-fidelity control only — never independent attorney approval.
export async function approveDocumentsForPresentationAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const rawWorkflowId = String(formData.get('workflowInstanceId') ?? '');
  const workflowPath = /^[0-9a-fA-F-]{36}$/.test(rawWorkflowId) ? `/legal-workflows/${rawWorkflowId}` : '/legal-workflows';
  const parsedResult = z.object({ workflowInstanceId: z.string().uuid() }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(workflowPath, 'presentation-approval-input-invalid');
  const parsed = parsedResult.data;
  if (!affirmative(formData.get('presentationApprovalDecision'))) signingErrorRedirect(workflowPath, 'presentation-approval-decision-required');

  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const documents = await db.query<{ id: string; document_identifier: string; generated_document_id: string }>(
      `select rdi.id,me.document_identifier,rdi.generated_document_id
         from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2
          and rdi.generated_document_id is not null
          and rdi.requirement_status in ('required','conditionally_required','optional')
          and me.signature_requirement in ('required','conditional')
          and rdi.state='awaiting_internal_approval'
        order by me.document_identifier`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    if (documents.rows.length === 0) signingErrorRedirect(workflowPath, 'no-documents-awaiting-presentation-approval');
    const certifications: unknown[] = [];
    for (const document of documents.rows) {
      const generated = await db.query<{ slug: string; html_sha256: string; template_snapshot_id: string; unresolved_fields: unknown }>(
        `select slug,html_sha256,template_snapshot_id,unresolved_fields from contract_generated_documents where organization_id=$1 and id=$2`,
        [context.organizationId, document.generated_document_id]
      );
      const row = generated.rows[0];
      if (!row) throw new Error('generated artifact missing for presentation approval');
      const entries = (row.unresolved_fields ?? []) as Array<{ blockingScope?: string; classification?: string; line?: string }>;
      const scopeOf = (entry: { blockingScope?: string; classification?: string }) => entry.blockingScope ?? (entry.classification === 'missing_transaction_input' ? 'pre_signing_material' : entry.classification === 'unresolved_legal_or_business_decision' ? 'counsel_or_business_decision_blocker' : entry.classification === 'intentional_future_event' ? 'future_event_or_signature_completion' : 'reference_only_nonoperative');
      const materialCount = entries.filter((entry) => scopeOf(entry) === 'pre_signing_material').length;
      const businessBlockerCount = entries.filter((entry) => scopeOf(entry) === 'counsel_or_business_decision_blocker').length;
      if (materialCount > 0) {
        throw new Error(`presentation approval refused: ${row.slug} carries ${materialCount} pre-signing material blank entries; the artifact must be regenerated complete before approval`);
      }
      certifications.push({
        requiredDocumentInstanceId: document.id,
        documentIdentifier: document.document_identifier,
        slug: row.slug,
        generatedArtifactHash: row.html_sha256,
        templateSnapshotId: row.template_snapshot_id,
        unresolvedCertification: {
          preSigningMaterialCount: materialCount,
          counselOrBusinessBlockerCount: businessBlockerCount,
          intentionalFutureEventCount: entries.filter((entry) => scopeOf(entry) === 'future_event_or_signature_completion').length,
          certifiedComplete: businessBlockerCount === 0
        }
      });
      await db.query(
        `update legal_required_document_instances set state='approved_for_presentation',updated_at=now() where organization_id=$1 and id=$2 and state='awaiting_internal_approval'`,
        [context.organizationId, document.id]
      );
    }
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'documents_approved_for_presentation',$3,'management',$4::jsonb)`,
      [context.organizationId, parsed.workflowInstanceId, context.session.userId, JSON.stringify({ harnessFidelityControlOnly: true, notIndependentAttorneyApproval: true, decision: 'approved_for_presentation', decidedAt: new Date().toISOString(), certifications })]
    );
  }).catch(async (error: unknown) => {
    const errorCode = controlledPrepareSigningErrorCode(error);
    if (errorCode) signingErrorRedirect(workflowPath, errorCode);
    await redirectOnEnforcementError(error, '/legal-workflows', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.documents_approved_for_presentation', entityType: 'legal_workflow_instance', entityId: parsed.workflowInstanceId });
  revalidatePath(workflowPath);
  redirect(workflowPath);
}

export async function prepareSyntheticSigningPackageAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const rawWorkflowId = String(formData.get('workflowInstanceId') ?? '');
  const workflowPath = /^[0-9a-fA-F-]{36}$/.test(rawWorkflowId) ? `/legal-workflows/${rawWorkflowId}` : '/legal-workflows';
  const parsedResult = z.object({ workflowInstanceId: z.string().uuid() }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(workflowPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  if (!affirmative(formData.get('syntheticReadinessAcknowledgment'))) signingErrorRedirect(workflowPath, 'signature-intent-required');

  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const workflow = await db.query<{ contractor_id: string; contractor_email: string | null; contractor_name: string; status: string }>(
      `select wi.contractor_id,c.email::text contractor_email,c.legal_name contractor_name,wi.status
         from legal_workflow_instances wi join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id
        where wi.organization_id=$1 and wi.id=$2`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    const row = workflow.rows[0];
    if (!row) redirect('/legal-workflows?error=legal-workflow-not-found');
    const documents = await db.query<{ id: string; document_identifier: string; generated_document_id: string }>(
      `select rdi.id,me.document_identifier,rdi.generated_document_id
         from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2
          and rdi.generated_document_id is not null
          and rdi.requirement_status in ('required','conditionally_required','optional')
          and me.signature_requirement in ('required','conditional')
          and me.electronic_signature_eligibility like 'provisional_eligible%'
          and rdi.state in ('approved_for_presentation','ready_for_signature')
        order by me.document_identifier`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    if (documents.rows.length === 0) throw new Error('no generated transaction-specific signature-ready documents exist for this workflow — documents require explicit approved_for_presentation promotion before signing readiness');
    // C2A-R4: signing-readiness database gate — enforced inside the transaction before any
    // state transition or envelope creation. Any pre-signing material or legal/business
    // blocker entry in a selected document refuses envelope creation. Legacy rows without a
    // stored blocking scope derive it deterministically from the classification.
    for (const document of documents.rows) {
      const generated = await db.query<{ slug: string; unresolved_fields: unknown }>(
        `select slug,unresolved_fields from contract_generated_documents where organization_id=$1 and id=$2`,
        [context.organizationId, document.generated_document_id]
      );
      const entries = (generated.rows[0]?.unresolved_fields ?? []) as Array<{ blockingScope?: string; classification?: string; line?: string }>;
      const blockers = entries.filter((entry) => {
        const scope = entry.blockingScope ?? (entry.classification === 'missing_transaction_input' ? 'pre_signing_material' : entry.classification === 'unresolved_legal_or_business_decision' ? 'counsel_or_business_decision_blocker' : entry.classification === 'intentional_future_event' ? 'future_event_or_signature_completion' : 'reference_only_nonoperative');
        return scope === 'pre_signing_material' || scope === 'counsel_or_business_decision_blocker';
      });
      if (blockers.length) {
        throw new Error(`signing readiness blocked: ${generated.rows[0]?.slug ?? document.document_identifier} carries ${blockers.length} unresolved material/legal-business blocker entries (first: ${String(blockers[0]!.line ?? '').slice(0, 140)})`);
      }
    }
    // H0-R6: signing/execution verification in the same transaction — exactly one affirmative
    // contractor financing election and a hash-verified, execution-unblocked matrix artifact
    // consistent with the transaction input must exist before signing readiness.
    const contractLink = await db.query<{ contract_instance_id: string | null }>(
      `select contract_instance_id from legal_workflow_instances where organization_id=$1 and id=$2`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    const contractInstanceId = contractLink.rows[0]?.contract_instance_id;
    if (contractInstanceId) {
      const inputRow = await db.query<{ payload: unknown }>(
        `select payload from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2 order by created_at desc limit 1`,
        [context.organizationId, contractInstanceId]
      );
      if (inputRow.rows[0]) {
        const { ArtifactVerificationError, verifyTransactionArtifacts } = await import('@/lib/contracts/artifact-verification');
        try {
          await verifyTransactionArtifacts(db, { organizationId: context.organizationId, contractInstanceId, payload: inputRow.rows[0].payload as never });
        } catch (error) {
          if (error instanceof ArtifactVerificationError) signingErrorRedirect(workflowPath, 'signing-readiness-blocked');
          throw error;
        }
      }
    }
    for (const document of documents.rows) {
      await db.query(`update legal_required_document_instances set state='ready_for_signature',updated_at=now() where organization_id=$1 and id=$2 and state <> 'ready_for_signature'`, [context.organizationId, document.id]);
    }
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'synthetic_signature_readiness_acknowledged',$3,'management',$4::jsonb)`,
      [context.organizationId, parsed.workflowInstanceId, context.session.userId, JSON.stringify({ nonbindingSynthetic: true, notLegalApproval: true, documentCount: documents.rows.length })]
    );
    const documentIds = documents.rows.map((document) => document.id);
    const recipients = [
      { key: 'contractor', role: 'contractor', fullName: row.contractor_name, email: row.contractor_email ?? `contractor-${row.contractor_id}@example.invalid`, signingOrder: 1, authenticationLevel: 'standard' as const },
      { key: 'carrier', role: 'carrier', fullName: context.session.fullName, email: context.session.email, signingOrder: 1, authenticationLevel: 'standard' as const }
    ];
    const fields = documentIds.flatMap((documentId) => recipients.flatMap((recipient) => [
      { documentKey: documentId, recipientKey: recipient.key, fieldType: 'signature' as const, pageNumber: 1, xPosition: recipient.key === 'contractor' ? 72 : 320, yPosition: 72, width: 180, height: 32, required: true },
      { documentKey: documentId, recipientKey: recipient.key, fieldType: 'date' as const, pageNumber: 1, xPosition: recipient.key === 'contractor' ? 72 : 320, yPosition: 112, width: 120, height: 24, required: true }
    ]));
    const envelope = await createNonproductionSignatureEnvelope(db, {
      organizationId: context.organizationId,
      workflowInstanceId: parsed.workflowInstanceId,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: documentIds,
      recipients,
      fields,
      createdBy: context.session.userId
    });
    return { contractorId: row.contractor_id, envelope };
  }).catch(async (error: unknown) => {
    const errorCode = controlledPrepareSigningErrorCode(error);
    if (!errorCode) throw error;
    signingErrorRedirect(`/legal-workflows/${parsed.workflowInstanceId}`, errorCode);
  });
  await auditLog({ organizationId: context.organizationId, contractorId: result.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.synthetic_signature_package_created', entityType: 'signature_envelope', entityId: result.envelope.signatureEnvelopeId });
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}

export async function beginSyntheticSigningAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const parsedResult = z.object({ signatureEnvelopeRecipientId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect('/portal/agreements', 'signing-input-invalid');
  const parsed = parsedResult.data;
  if (!affirmative(formData.get('packageIntent')) || !affirmative(formData.get('identityAssertion'))) signingErrorRedirect('/portal/agreements', 'signature-intent-required');
  const capture = await requestCaptureEvidence();
  const session = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
    await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal/agreements?error=contractor-not-active');
    return beginContractorEmbeddedSigning(db, {
    signatureEnvelopeRecipientId: parsed.signatureEnvelopeRecipientId,
    typedLegalName: parsed.typedLegalName,
    affirmativePackageIntent: true,
    identityAssertion: true,
    ipAddress: capture.ipAddress,
    userAgent: capture.userAgent
    });
  });
  revalidatePath('/portal/agreements');
  redirect(session.syntheticPath);
}

export async function completeSyntheticSigningAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const rawSessionId = String(formData.get('embeddedSigningSessionId') ?? '');
  const sessionPath = /^[0-9a-fA-F-]{36}$/.test(rawSessionId) ? `/portal/agreements/sign/${rawSessionId}` : '/portal/agreements';
  const parsedResult = z.object({ embeddedSigningSessionId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(sessionPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  if (!affirmative(formData.get('signatureIntent')) || !affirmative(formData.get('identityAssertion'))) signingErrorRedirect(sessionPath, 'signature-intent-required');
  const capture = await requestCaptureEvidence();
  await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
    await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal/agreements?error=contractor-not-active');
    return completeContractorEmbeddedSigning(db, {
    embeddedSigningSessionId: parsed.embeddedSigningSessionId,
    typedLegalName: parsed.typedLegalName,
    affirmativeSignatureIntent: true,
    identityAssertion: true,
    ipAddress: capture.ipAddress,
    userAgent: capture.userAgent
    });
  }).catch(async (error: unknown) => {
    const errorCode = controlledContractorCompletionErrorCode(error);
    if (!errorCode) throw error;
    signingErrorRedirect(`/portal/agreements/sign/${parsed.embeddedSigningSessionId}`, errorCode);
  });
  revalidatePath('/portal/agreements');
  redirect('/portal/agreements');
}


export async function beginManagementCountersignAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const rawWorkflowId = String(formData.get('workflowInstanceId') ?? '');
  const workflowPath = /^[0-9a-fA-F-]{36}$/.test(rawWorkflowId) ? `/legal-workflows/${rawWorkflowId}` : '/legal-workflows';
  const parsedResult = z.object({ signatureEnvelopeRecipientId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180), workflowInstanceId: z.string().uuid() }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(workflowPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  if (!affirmative(formData.get('packageIntent')) || !affirmative(formData.get('identityAssertion'))) signingErrorRedirect(workflowPath, 'signature-intent-required');
  const capture = await requestCaptureEvidence();
  const session = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const recipient = await db.query<{ id: string; signatory_id: string; signature_envelope_id: string; signature_request_id: string; email: string }>(
      `select ser.id,ser.signatory_id,ser.signature_envelope_id,se.signature_request_id,ser.email
         from signature_envelope_recipients ser
         join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
        where ser.organization_id=$1 and ser.id=$2 and ser.recipient_role='carrier' and se.workflow_instance_id=$3`,
      [context.organizationId, parsed.signatureEnvelopeRecipientId, parsed.workflowInstanceId]
    );
    const row = recipient.rows[0];
    if (!row) redirect(`${workflowPath}?error=countersignature-recipient-not-found`);
    if (row.email.toLowerCase() !== context.session.email.toLowerCase()) redirect(`${workflowPath}?error=countersignature-signatory-mismatch`);
    const documents = await db.query<{ id: string }>(`select required_document_instance_id id from signature_envelope_documents where organization_id=$1 and signature_envelope_id=$2 order by required_document_instance_id`, [context.organizationId, row.signature_envelope_id]);
    await recordPackageIntent(db, {
      organizationId: context.organizationId,
      signatureRequestId: row.signature_request_id,
      signatoryId: row.signatory_id,
      documentInstanceIds: documents.rows.map((document) => document.id),
      typedLegalName: parsed.typedLegalName,
      affirmativePackageIntent: true,
      identityAssertion: true,
      intentTextVersion: 'synthetic-package-intent-v1',
      authenticationMethod: 'management_authenticated_session',
      actorType: 'management',
      actorUserId: context.session.userId,
      ipAddress: capture.ipAddress,
      userAgent: capture.userAgent
    });
    return createEmbeddedSigningSession(db, {
      organizationId: context.organizationId,
      signatureEnvelopeId: row.signature_envelope_id,
      signatureEnvelopeRecipientId: row.id,
      authenticatedUserId: context.session.userId
    });
  });
  redirect(`/legal-workflows/sign/${session.embeddedSigningSessionId}`);
}

export async function completeManagementSyntheticSigningAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const rawSessionId = String(formData.get('embeddedSigningSessionId') ?? '');
  const sessionPath = /^[0-9a-fA-F-]{36}$/.test(rawSessionId) ? `/legal-workflows/sign/${rawSessionId}` : '/legal-workflows';
  const parsedResult = z.object({ embeddedSigningSessionId: z.string().uuid(), workflowInstanceId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(sessionPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  if (!affirmative(formData.get('signatureIntent')) || !affirmative(formData.get('identityAssertion'))) signingErrorRedirect(sessionPath, 'signature-intent-required');
  const capture = await requestCaptureEvidence();
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => completeSyntheticEmbeddedSession(db, {
    organizationId: context.organizationId,
    embeddedSigningSessionId: parsed.embeddedSigningSessionId,
    typedLegalName: parsed.typedLegalName,
    affirmativeSignatureIntent: true,
    identityAssertion: true,
    authenticatedUserId: context.session.userId,
    actorType: 'management',
    ipAddress: capture.ipAddress,
    userAgent: capture.userAgent
  }));
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}


export async function declineSyntheticSigningAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const rawSessionId = String(formData.get('embeddedSigningSessionId') ?? '');
  const sessionPath = /^[0-9a-fA-F-]{36}$/.test(rawSessionId) ? `/portal/agreements/sign/${rawSessionId}` : '/portal/agreements';
  const parsedResult = z.object({ embeddedSigningSessionId: z.string().uuid(), declineReason: z.string().trim().min(5).max(1000) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(sessionPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  const result = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
    await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal/agreements?error=contractor-not-active');
    return declineContractorEmbeddedSigning(db, {
    embeddedSigningSessionId: parsed.embeddedSigningSessionId,
    declineReason: parsed.declineReason
    });
  });
  await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'legal.synthetic_signing_declined', entityType: 'embedded_signing_session', entityId: parsed.embeddedSigningSessionId, afterHash: objectHash(result) });
  revalidatePath('/portal/agreements');
  redirect('/portal/agreements');
}

export async function cancelSyntheticPackageAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const rawWorkflowId = String(formData.get('workflowInstanceId') ?? '');
  const workflowPath = /^[0-9a-fA-F-]{36}$/.test(rawWorkflowId) ? `/legal-workflows/${rawWorkflowId}` : '/legal-workflows';
  const parsedResult = z.object({ signatureEnvelopeId: z.string().uuid(), workflowInstanceId: z.string().uuid(), cancellationReason: z.string().trim().min(5).max(1000) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(workflowPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => cancelSyntheticSignatureEnvelope(db, {
    organizationId: context.organizationId,
    signatureEnvelopeId: parsed.signatureEnvelopeId,
    reason: parsed.cancellationReason,
    actorUserId: context.session.userId
  }));
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.synthetic_signature_package_cancelled', entityType: 'signature_envelope', entityId: parsed.signatureEnvelopeId, afterHash: objectHash(result) });
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}

const manualMethodSchema = z.enum(['wet_signature','notarized','government_form']);

export async function submitManualExecutionAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const rawWorkflowId = String(formData.get('workflowInstanceId') ?? '');
  const workflowPath = /^[0-9a-fA-F-]{36}$/.test(rawWorkflowId) ? `/legal-workflows/${rawWorkflowId}` : '/legal-workflows';
  const parsedResult = z.object({ workflowInstanceId: z.string().uuid(), requiredDocumentInstanceId: z.string().uuid(), executionMethod: manualMethodSchema }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(workflowPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  const file = formData.get('manualExecutionFile');
  if (!(file instanceof File) || file.size === 0) signingErrorRedirect(workflowPath, 'signing-input-invalid');
  const bytes = Buffer.from(await file.arrayBuffer());
  try {
    validateDocumentFile(file.type, bytes.byteLength, file.name, bytes);
  } catch {
    signingErrorRedirect(workflowPath, 'signing-input-invalid');
  }
  const stored = await storeDocumentBytes(context.organizationId, bytes);
  const scan = scanDocumentBytesLocally(file.type, bytes);
  // R5-1 retention-first commit (CTO-adjudicated Option A, documents.ts template):
  // compliance-mode retention attaches BEFORE the evidence commit point in the
  // transaction below, so a crash can never leave a committed-reference-but-
  // unretained object. If this throws, the object never carried retention and
  // cleanup remains valid; success-then-transaction-failure yields an
  // adjudicated-benign retained orphan that cleanup correctly refuses.
  try {
    await commitDocumentObjectRetention(stored.storageKey, stored.sha256);
  } catch (error) {
    await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
    await redirectOnEnforcementError(error, '/legal-workflows', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const workflow = await db.query<{ contractor_id: string }>(`select contractor_id from legal_workflow_instances where organization_id=$1 and id=$2`, [context.organizationId, parsed.workflowInstanceId]);
    if (!workflow.rows[0]) redirect('/legal-workflows?error=legal-workflow-not-found');
    const contractorId = workflow.rows[0].contractor_id;
    const documentObject = await db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,quarantined_at,scan_evidence_reference)
       values($1,$2,'contractor',$2,$3,$4,$5,$6,$7,'restricted',$8,$9,now(),case when $9 in ('suspicious','infected') then now() else null end,$10) returning id`,
      [context.organizationId,contractorId,stored.storageKey,file.name,file.type,bytes.byteLength,stored.sha256,context.session.userId,scan.status,scan.evidenceReference]
    );
    await db.query(
      `insert into document_scan_events(organization_id,document_object_id,scanner_adapter,scan_status,evidence_reference,detail,sha256)
       values($1,$2,'local_heuristic_development_scanner',$3,$4,$5,$6)`,
      [context.organizationId,documentObject.rows[0]!.id,scan.status,scan.evidenceReference,scan.detail,stored.sha256]
    );
    const manualExecutionRecordId = await recordManualExecution(db, {
      organizationId: context.organizationId,
      workflowInstanceId: parsed.workflowInstanceId,
      requiredDocumentInstanceId: parsed.requiredDocumentInstanceId,
      executionMethod: parsed.executionMethod,
      receivedDocumentObjectId: documentObject.rows[0]!.id,
      actorUserId: context.session.userId,
      evidence: { uploadedFilename: file.name, scanStatus: scan.status, scanEvidenceReference: scan.evidenceReference }
    });
    return { manualExecutionRecordId, documentObjectId: documentObject.rows[0]!.id, scanStatus: scan.status };
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.manual_execution_submitted', entityType: 'manual_execution_record', entityId: result.manualExecutionRecordId, afterHash: objectHash(result) });
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}

export async function verifyManualExecutionAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const rawWorkflowId = String(formData.get('workflowInstanceId') ?? '');
  const workflowPath = /^[0-9a-fA-F-]{36}$/.test(rawWorkflowId) ? `/legal-workflows/${rawWorkflowId}` : '/legal-workflows';
  const parsedResult = z.object({ manualExecutionRecordId: z.string().uuid(), workflowInstanceId: z.string().uuid(), verificationNotes: z.string().trim().max(1000).optional() }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) signingErrorRedirect(workflowPath, 'signing-input-invalid');
  const parsed = parsedResult.data;
  const result = await (async () => {
    try {
      return await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
        await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'legal_execution');
        return verifyManualExecution(db, {
          organizationId: context.organizationId,
          manualExecutionRecordId: parsed.manualExecutionRecordId,
          reviewerUserId: context.session.userId,
          ...(parsed.verificationNotes ? { verificationNotes: parsed.verificationNotes } : {})
        });
      });
    } catch (error) {
      if (error instanceof PrivilegedStepUpRequiredError) signingErrorRedirect(workflowPath, 'privileged-step-up-required');
      throw error;
    }
  })();
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.manual_execution_verified', entityType: 'manual_execution_record', entityId: parsed.manualExecutionRecordId, afterHash: objectHash(result) });
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}
