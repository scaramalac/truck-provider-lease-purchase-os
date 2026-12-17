'use server';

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
import { scanDocumentBytesLocally, storeDocumentBytes, validateDocumentFile } from '@/lib/storage';
import { cancelSyntheticSignatureEnvelope, recordManualExecution, verifyManualExecution } from '@/lib/legal-workflow/lifecycle-operations';
import { beginContractorEmbeddedSigning, completeContractorEmbeddedSigning, declineContractorEmbeddedSigning, recordContractorElectronicConsent } from '@/lib/legal-workflow/contractor-signing';
import { controlledContractorCompletionErrorCode, controlledPrepareSigningErrorCode } from '@/lib/legal-workflow/signing-action-errors';
import { assertCanonicalArtifactsApprovedForSigning, generateLifecycleTriggeredContractDocuments, verifyCanonicalPackageManifestEvidence, verifyCanonicalTransactionArtifacts, verifyRenderedCanonicalArtifactReferences } from '@/lib/contracts/generation';
import { validateContractTransactionPayload, type ContractTransactionPayload } from '@/lib/contracts/field-dictionary';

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
    const lifecycleGeneration = row.contract_instance_id
      ? await generateLifecycleTriggeredContractDocuments(db, { organizationId: context.organizationId, contractInstanceId: row.contract_instance_id, userId: context.session.userId })
      : null;
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'manual_checklist_recalculation_requested',$3,'management',$4::jsonb)`,
      [context.organizationId, parsed.workflowInstanceId, context.session.userId, JSON.stringify({ resolutionHash: synced.resolution.resolutionHash, lifecycleGeneration })]
    );
    return { contractorId: row.contractor_id, resolutionHash: synced.resolution.resolutionHash, lifecycleGeneration };
  });
  await auditLog({ organizationId: context.organizationId, contractorId: result.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.workflow_recalculated', entityType: 'legal_workflow_instance', entityId: parsed.workflowInstanceId, afterHash: objectHash({ resolutionHash: result.resolutionHash, lifecycleGeneration: result.lifecycleGeneration }) });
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
  const parsed = z.object({ typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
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


export async function approveGeneratedDocumentForPresentationAction(formData: FormData) {
  const context = await requirePermission('legal.workflow.manage');
  const parsed = z.object({ workflowInstanceId: z.string().uuid(), requiredDocumentInstanceId: z.string().uuid(), returnPath: z.string().optional() }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('businessPresentationApproval'))) throw new Error('business presentation approval attestation is required');
  if (!affirmative(formData.get('counselPresentationApproval'))) throw new Error('counsel presentation approval attestation is required');

  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const document = await db.query<{
      id: string;
      state: string;
      execution_blocked: boolean;
      blocking_exceptions: unknown;
      generated_document_id: string | null;
      document_identifier: string;
      slug: string;
      unresolved_fields: Array<{ classification?: string; line?: string }> | null;
      html_sha256: string | null;
      template_snapshot_id: string | null;
    }>(
      `select rdi.id,rdi.state,rdi.execution_blocked,rdi.blocking_exceptions,rdi.generated_document_id,me.document_identifier,cgd.slug,cgd.unresolved_fields,cgd.html_sha256,cgd.template_snapshot_id
         from legal_required_document_instances rdi
         join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
         join contract_generated_documents cgd on cgd.id=rdi.generated_document_id and cgd.organization_id=rdi.organization_id
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2 and rdi.id=$3
        for update of rdi`,
      [context.organizationId, parsed.workflowInstanceId, parsed.requiredDocumentInstanceId]
    );
    const row = document.rows[0];
    if (!row) throw new Error('generated required document not found for presentation approval');
    if (row.state !== 'awaiting_internal_approval') throw new Error('only generated documents awaiting internal approval may be approved for presentation');
    const materialUnresolved = (Array.isArray(row.unresolved_fields) ? row.unresolved_fields : [])
      .filter((entry) => entry.classification !== 'future_event_or_signature_completion' && entry.classification !== 'reference_only_nonoperative')
      .map((entry) => entry.line ?? 'unresolved material field');
    if (materialUnresolved.length > 0) throw new Error(`material unresolved generated-document fields block presentation approval: ${materialUnresolved.slice(0, 5).join(' | ')}`);

    if (!row.generated_document_id || !row.html_sha256 || !row.template_snapshot_id) throw new Error('generated artifact hash and template snapshot are required for presentation approval');
    await db.query(
      `update legal_required_document_instances set state='approved_for_presentation',updated_at=now() where organization_id=$1 and id=$2`,
      [context.organizationId, row.id]
    );
    const unresolvedFieldCertification = {
      classificationBasis: 'contract_generated_documents.unresolved_fields',
      preSigningMaterialCount: 0,
      counselOrBusinessDecisionBlockerCount: 0,
      permittedResidualClassifications: ['future_event_or_signature_completion', 'reference_only_nonoperative']
    };
    await db.query(
      `insert into generated_document_presentation_approvals(
         organization_id,workflow_instance_id,required_document_instance_id,generated_document_id,template_snapshot_id,generated_html_sha256,
         decision,actor_user_id,actor_type,business_presentation_approval,counsel_presentation_approval,unresolved_field_certification,approval_payload
       ) values($1,$2,$3,$4,$5,$6,'approved_for_presentation',$7,'management',true,true,$8::jsonb,$9::jsonb)`,
      [
        context.organizationId,
        parsed.workflowInstanceId,
        row.id,
        row.generated_document_id,
        row.template_snapshot_id,
        row.html_sha256,
        context.session.userId,
        JSON.stringify(unresolvedFieldCertification),
        JSON.stringify({ synthetic: true, presentationApprovalOnly: true, notLegalEffectivenessApproval: true, documentIdentifier: row.document_identifier, slug: row.slug })
      ]
    );
    const evidence = {
      documentIdentifier: row.document_identifier,
      slug: row.slug,
      generatedDocumentId: row.generated_document_id,
      generatedHtmlSha256: row.html_sha256,
      templateSnapshotId: row.template_snapshot_id,
      businessPresentationApproval: true,
      counselPresentationApproval: true,
      presentationApprovalOnly: true,
      synthetic: true,
      notLegalEffectivenessApproval: true,
      executionRemainsBlocked: row.execution_blocked,
      manifestBlockingExceptionCount: Array.isArray(row.blocking_exceptions) ? row.blocking_exceptions.length : 0,
      unresolvedMaterialFieldCount: 0,
      unresolvedFieldCertification: 'no pre-signing material or counsel/business decision blocker fields; intentional future/signature blanks only'
    };
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,required_document_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,$3,'generated_document_approved_for_presentation',$4,'management',$5::jsonb)`,
      [context.organizationId, parsed.workflowInstanceId, row.id, context.session.userId, JSON.stringify(evidence)]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.generated_document_approved_for_presentation', entityType: 'legal_required_document_instance', entityId: row.id, afterHash: objectHash(evidence) }, db);
    return evidence;
  });
  revalidatePath('/legal-workflows');
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(safeReturnPath(formData.get('returnPath')));
}

export async function prepareSyntheticSigningPackageAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const parsed = z.object({ workflowInstanceId: z.string().uuid() }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('syntheticReadinessAcknowledgment'))) throw new Error('synthetic readiness acknowledgement is required');

  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const workflow = await db.query<{ contractor_id: string; contractor_email: string | null; contractor_name: string; status: string; contract_instance_id: string | null }>(
      `select wi.contractor_id,c.email::text contractor_email,c.legal_name contractor_name,wi.status,wi.contract_instance_id
         from legal_workflow_instances wi join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id
        where wi.organization_id=$1 and wi.id=$2`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    const row = workflow.rows[0];
    if (!row) throw new Error('legal workflow not found');
    if (!row.contract_instance_id) throw new Error('generated transaction-specific signature readiness requires a contract instance');
    const transaction = await db.query<{ id: string; contractor_id: string; tractor_equipment_unit_id: string; payload: ContractTransactionPayload; locked_at: Date | null }>(
      `select id,contractor_id,tractor_equipment_unit_id,payload,locked_at
         from contract_transaction_inputs
        where organization_id=$1 and contract_instance_id=$2
        for update`,
      [context.organizationId, row.contract_instance_id]
    );
    const transactionInput = transaction.rows[0];
    if (!transactionInput?.locked_at) throw new Error('locked canonical transaction input is required before signing readiness');
    const payloadErrors = validateContractTransactionPayload(transactionInput.payload);
    if (payloadErrors.length) throw new Error(`canonical transaction payload fails signing-readiness validation: ${payloadErrors.join('; ')}`);
    const canonicalArtifacts = await verifyCanonicalTransactionArtifacts(db, {
      organizationId: context.organizationId,
      contractInstanceId: row.contract_instance_id,
      contractorId: transactionInput.contractor_id,
      tractorEquipmentUnitId: transactionInput.tractor_equipment_unit_id,
      payload: transactionInput.payload
    });
    assertCanonicalArtifactsApprovedForSigning({ financingElection: canonicalArtifacts.election, relatedPartyMatrix: canonicalArtifacts.matrix, payload: transactionInput.payload });
    await verifyRenderedCanonicalArtifactReferences(db, {
      organizationId: context.organizationId,
      contractInstanceId: row.contract_instance_id,
      contractorId: transactionInput.contractor_id,
      payload: transactionInput.payload
    });
    const documents = await db.query<{ id: string; document_identifier: string; slug: string; unresolved_fields: Array<{ classification?: string; line?: string }>; template_id: string; version_id: string; blocking_exceptions: unknown; presentation_approval_id: string | null; package_assembly_id: string | null }>(
      `select rdi.id,me.document_identifier,cgd.slug,cgd.unresolved_fields,cts.template_id,cts.version_id,rdi.blocking_exceptions,gpa.id presentation_approval_id,cgd.package_assembly_id
         from legal_required_document_instances rdi
         join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
         join contract_generated_documents cgd on cgd.id=rdi.generated_document_id and cgd.organization_id=rdi.organization_id
         join contract_template_version_snapshots cts on cts.id=cgd.template_snapshot_id and cts.organization_id=cgd.organization_id
         left join generated_document_presentation_approvals gpa
           on gpa.organization_id=rdi.organization_id
          and gpa.required_document_instance_id=rdi.id
          and gpa.generated_document_id=cgd.id
          and gpa.template_snapshot_id=cgd.template_snapshot_id
          and gpa.generated_html_sha256=cgd.html_sha256
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2
          and rdi.generated_document_id is not null
          and rdi.requirement_status in ('required','conditionally_required','optional')
          and me.signature_requirement in ('required','conditional')
          and me.electronic_signature_eligibility like 'provisional_eligible%'
          and rdi.state in ('approved_for_presentation','ready_for_signature')
        order by me.document_identifier`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    if (documents.rows.length === 0) throw new Error('no generated transaction-specific signature-ready documents exist for this workflow');
    if (documents.rows.some((document) => !document.package_assembly_id)) throw new Error('every signature-ready generated document must remain bound to an immutable package assembly');
    const packageAssemblyIds = [...new Set(documents.rows.map((document) => document.package_assembly_id as string))];
    const packageAssemblies = await db.query<{ id: string; transaction_input_id: string | null; package_name: string; manifest: unknown }>(
      `select id,transaction_input_id,package_name,manifest
         from contract_package_assemblies
        where organization_id=$1 and id=any($2::uuid[])
        for update`,
      [context.organizationId, packageAssemblyIds]
    );
    if (packageAssemblies.rows.length !== packageAssemblyIds.length) throw new Error('signature-ready generated documents reference missing package assembly evidence');
    for (const packageAssembly of packageAssemblies.rows) {
      if (packageAssembly.transaction_input_id !== transactionInput.id) throw new Error(`package assembly ${packageAssembly.id} is not bound to the locked canonical transaction input`);
      verifyCanonicalPackageManifestEvidence(packageAssembly.manifest, transactionInput.payload, `${packageAssembly.package_name} (${packageAssembly.id})`);
    }
    const missingPresentationApprovals = documents.rows.filter((document) => !document.presentation_approval_id);
    if (missingPresentationApprovals.length) throw new Error(`artifact-hash-bound presentation approval evidence is required before signing readiness: ${missingPresentationApprovals.slice(0, 5).map((document) => `${document.document_identifier}/${document.slug}`).join(' | ')}`);
    const materialUnresolved = documents.rows.flatMap((document) => (Array.isArray(document.unresolved_fields) ? document.unresolved_fields : [])
      .filter((entry) => entry.classification !== 'future_event_or_signature_completion' && entry.classification !== 'reference_only_nonoperative')
      .map((entry) => `${document.slug}: ${entry.line ?? 'unresolved material field'}`));
    if (materialUnresolved.length > 0) throw new Error(`material unresolved generated-document fields hard-block signing preparation: ${materialUnresolved.slice(0, 5).join(' | ')}`);
    const versionIds = [...new Set(documents.rows.map((document) => document.version_id))];
    const approvals = versionIds.length
      ? await db.query<{ version_id: string; status: string }>(
          `select version_id,status from legal_document_approvals
            where organization_id=$1 and version_id=any($2::uuid[]) and approval_type='attorney'`,
          [context.organizationId, versionIds]
        )
      : { rows: [] as Array<{ version_id: string; status: string }> };
    const approvedVersionIds = new Set(approvals.rows.filter((approval) => approval.status === 'approved').map((approval) => approval.version_id));
    const rejectedVersionIds = new Set(approvals.rows.filter((approval) => approval.status === 'rejected').map((approval) => approval.version_id));
    const approvalBlockers = documents.rows.filter((document) => !approvedVersionIds.has(document.version_id) || rejectedVersionIds.has(document.version_id));
    if (approvalBlockers.length) throw new Error(`template/version attorney approval evidence is required before signing readiness: ${approvalBlockers.slice(0, 5).map((document) => `${document.document_identifier}/${document.slug}`).join(' | ')}`);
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
  }).catch((error: unknown) => {
    const errorCode = controlledPrepareSigningErrorCode(error);
    if (!errorCode) throw error;
    redirect(`/legal-workflows/${parsed.workflowInstanceId}?signing_error=${errorCode}`);
  });
  await auditLog({ organizationId: context.organizationId, contractorId: result.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.synthetic_signature_package_created', entityType: 'signature_envelope', entityId: result.envelope.signatureEnvelopeId });
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}

export async function beginSyntheticSigningAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const parsed = z.object({ signatureEnvelopeRecipientId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('packageIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('package intent and identity assertion are required');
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
  const parsed = z.object({ embeddedSigningSessionId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('signatureIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('signature intent and identity assertion are required');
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
  }).catch((error: unknown) => {
    const errorCode = controlledContractorCompletionErrorCode(error);
    if (!errorCode) throw error;
    redirect(`/portal/agreements/sign/${parsed.embeddedSigningSessionId}?signing_error=${errorCode}`);
  });
  revalidatePath('/portal/agreements');
  redirect('/portal/agreements');
}


export async function beginManagementCountersignAction(formData: FormData) {
  const context = await requirePermission('legal.signature.manage');
  const parsed = z.object({ signatureEnvelopeRecipientId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180), workflowInstanceId: z.string().uuid() }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('packageIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('package intent and identity assertion are required');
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
  const parsed = z.object({ embeddedSigningSessionId: z.string().uuid(), workflowInstanceId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
  if (!affirmative(formData.get('signatureIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('signature intent and identity assertion are required');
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
  const parsed = z.object({ embeddedSigningSessionId: z.string().uuid(), declineReason: z.string().trim().min(5).max(1000) }).parse(Object.fromEntries(formData));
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
  const parsed = z.object({ signatureEnvelopeId: z.string().uuid(), workflowInstanceId: z.string().uuid(), cancellationReason: z.string().trim().min(5).max(1000) }).parse(Object.fromEntries(formData));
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
  const parsed = z.object({ workflowInstanceId: z.string().uuid(), requiredDocumentInstanceId: z.string().uuid(), executionMethod: manualMethodSchema }).parse(Object.fromEntries(formData));
  const file = formData.get('manualExecutionFile');
  if (!(file instanceof File)) throw new Error('signed manual execution file is required');
  const bytes = Buffer.from(await file.arrayBuffer());
  validateDocumentFile(file.type, bytes.byteLength, file.name, bytes);
  const stored = await storeDocumentBytes(context.organizationId, bytes);
  const scan = scanDocumentBytesLocally(file.type, bytes);
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const workflow = await db.query<{ contractor_id: string }>(`select contractor_id from legal_workflow_instances where organization_id=$1 and id=$2`, [context.organizationId, parsed.workflowInstanceId]);
    if (!workflow.rows[0]) throw new Error('legal workflow not found');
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
  const parsed = z.object({ manualExecutionRecordId: z.string().uuid(), workflowInstanceId: z.string().uuid(), verificationNotes: z.string().trim().max(1000).optional() }).parse(Object.fromEntries(formData));
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => verifyManualExecution(db, {
    organizationId: context.organizationId,
    manualExecutionRecordId: parsed.manualExecutionRecordId,
    reviewerUserId: context.session.userId,
    ...(parsed.verificationNotes ? { verificationNotes: parsed.verificationNotes } : {})
  }));
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.manual_execution_verified', entityType: 'manual_execution_record', entityId: parsed.manualExecutionRecordId, afterHash: objectHash(result) });
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(`/legal-workflows/${parsed.workflowInstanceId}`);
}
