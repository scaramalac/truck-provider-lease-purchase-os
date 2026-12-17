'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { syncLegalWorkflowChecklistFromAuthoritativeFacts } from '@/lib/legal-workflow/persistence';
import { completeSyntheticEmbeddedSession, createEmbeddedSigningSession, createNonproductionSignatureEnvelope, recordAffirmativeElectronicConsent, recordPackageIntent } from '@/lib/legal-workflow/signature-service';
import { systemDb } from '@/lib/db';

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
    if (!row) throw new Error('legal workflow not found');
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

export async function grantElectronicConsentAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const parsed = z.object({ typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
  const consentId = await systemDb(async (db) => recordAffirmativeElectronicConsent(db, {
    organizationId: context.organizationId,
    contractorId: context.contractorId,
    consentDocumentVersion: 'synthetic-electronic-consent-v1',
    typedLegalName: parsed.typedLegalName,
    affirmativeConsent: affirmative(formData.get('electronicConsent')),
    affirmativeIntent: affirmative(formData.get('signatureIntent')),
    identityAssertion: affirmative(formData.get('identityAssertion')),
    userAgent: 'server-action'
  }));
  await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'legal.electronic_consent_granted', entityType: 'electronic_consent_record', entityId: consentId });
  revalidatePath('/portal/agreements');
  redirect('/portal/agreements');
}

export async function prepareSyntheticSigningPackageAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const parsed = z.object({ workflowInstanceId: z.string().uuid() }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('syntheticReadinessAcknowledgment'))) throw new Error('synthetic readiness acknowledgement is required');

  const result = await systemDb(async (db) => {
    const workflow = await db.query<{ contractor_id: string; contractor_email: string | null; contractor_name: string; status: string }>(
      `select wi.contractor_id,c.email::text contractor_email,c.legal_name contractor_name,wi.status
         from legal_workflow_instances wi join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id
        where wi.organization_id=$1 and wi.id=$2`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    const row = workflow.rows[0];
    if (!row) throw new Error('legal workflow not found');
    const documents = await db.query<{ id: string; document_identifier: string }>(
      `select rdi.id,me.document_identifier
         from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2
          and rdi.generated_document_id is not null
          and rdi.requirement_status in ('required','conditionally_required','optional')
          and me.signature_requirement in ('required','conditional')
          and me.electronic_signature_eligibility like 'provisional_eligible%'
          and rdi.state in ('awaiting_internal_approval','approved_for_presentation','ready_for_signature')
        order by me.document_identifier`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    if (documents.rows.length === 0) throw new Error('no generated transaction-specific signature-ready documents exist for this workflow');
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
  });
  await auditLog({ organizationId: context.organizationId, contractorId: result.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.synthetic_signature_package_created', entityType: 'signature_envelope', entityId: result.envelope.signatureEnvelopeId });
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}

export async function beginSyntheticSigningAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const parsed = z.object({ signatureEnvelopeRecipientId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('packageIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('package intent and identity assertion are required');
  const session = await systemDb(async (db) => {
    const recipient = await db.query<{ id: string; signatory_id: string; signature_envelope_id: string; signature_request_id: string; contractor_id: string }>(
      `select ser.id,ser.signatory_id,ser.signature_envelope_id,se.signature_request_id,wi.contractor_id
         from signature_envelope_recipients ser
         join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
         join legal_workflow_instances wi on wi.id=se.workflow_instance_id and wi.organization_id=se.organization_id
        where ser.organization_id=$1 and ser.id=$2 and ser.recipient_role='contractor'`,
      [context.organizationId, parsed.signatureEnvelopeRecipientId]
    );
    const row = recipient.rows[0];
    if (!row || row.contractor_id !== context.contractorId) throw new Error('signature recipient not found for this contractor');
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
      authenticationMethod: 'contractor_portal_authenticated_session',
      actorType: 'contractor',
      userAgent: 'server-action'
    });
    return createEmbeddedSigningSession(db, {
      organizationId: context.organizationId,
      signatureEnvelopeId: row.signature_envelope_id,
      signatureEnvelopeRecipientId: row.id,
      contractorId: context.contractorId,
      authenticatedUserId: context.session.userId
    });
  });
  revalidatePath('/portal/agreements');
  redirect(session.syntheticPath);
}

export async function completeSyntheticSigningAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const parsed = z.object({ embeddedSigningSessionId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('signatureIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('signature intent and identity assertion are required');
  await systemDb(async (db) => completeSyntheticEmbeddedSession(db, {
    organizationId: context.organizationId,
    embeddedSigningSessionId: parsed.embeddedSigningSessionId,
    typedLegalName: parsed.typedLegalName,
    affirmativeSignatureIntent: true,
    identityAssertion: true,
    contractorId: context.contractorId,
    authenticatedUserId: context.session.userId,
    actorType: 'contractor'
  }));
  revalidatePath('/portal/agreements');
  redirect('/portal/agreements');
}


export async function beginManagementCountersignAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const parsed = z.object({ signatureEnvelopeRecipientId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180), workflowInstanceId: z.string().uuid() }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('packageIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('package intent and identity assertion are required');
  const session = await systemDb(async (db) => {
    const recipient = await db.query<{ id: string; signatory_id: string; signature_envelope_id: string; signature_request_id: string; email: string }>(
      `select ser.id,ser.signatory_id,ser.signature_envelope_id,se.signature_request_id,ser.email
         from signature_envelope_recipients ser
         join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
        where ser.organization_id=$1 and ser.id=$2 and ser.recipient_role='carrier' and se.workflow_instance_id=$3`,
      [context.organizationId, parsed.signatureEnvelopeRecipientId, parsed.workflowInstanceId]
    );
    const row = recipient.rows[0];
    if (!row) throw new Error('carrier countersignature recipient not found');
    if (row.email.toLowerCase() !== context.session.email.toLowerCase()) throw new Error('countersignature session must belong to the authenticated management signatory');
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
      userAgent: 'server-action'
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
  const parsed = z.object({ embeddedSigningSessionId: z.string().uuid(), workflowInstanceId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('signatureIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('signature intent and identity assertion are required');
  await systemDb(async (db) => completeSyntheticEmbeddedSession(db, {
    organizationId: context.organizationId,
    embeddedSigningSessionId: parsed.embeddedSigningSessionId,
    typedLegalName: parsed.typedLegalName,
    affirmativeSignatureIntent: true,
    identityAssertion: true,
    authenticatedUserId: context.session.userId,
    actorType: 'management'
  }));
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}
