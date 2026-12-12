import type { PoolClient } from 'pg';
import { createHash } from 'node:crypto';
import { createSignatureProviderAdapter, sha256Hex, type ProviderWebhookInput, type SignatureEnvelopeInput, type SignatureProviderName } from './signature-provider';

type Db = Pick<PoolClient, 'query'>;

function hashJson(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export async function recordAffirmativeElectronicConsent(db: Db, input: {
  organizationId: string;
  contractorId: string;
  signatoryId?: string | null;
  consentDocumentVersion: string;
  typedLegalName: string;
  affirmativeConsent: boolean;
  affirmativeIntent: boolean;
  identityAssertion: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
  occurredAt?: Date;
}) {
  if (!input.affirmativeConsent || !input.affirmativeIntent || !input.identityAssertion) throw new Error('consent, signing intent and identity assertion must be separate affirmative acts');
  if (!input.typedLegalName.trim() || input.typedLegalName.trim().length < 2) throw new Error('typed legal name is required for intent evidence');
  const evidence = {
    separateAffirmativeActs: {
      electronicConsent: input.affirmativeConsent,
      signingIntent: input.affirmativeIntent,
      identityAssertion: input.identityAssertion
    },
    typedLegalNameSha256: sha256Hex(input.typedLegalName.trim()),
    capture: {
      ipAddressPresent: Boolean(input.ipAddress),
      userAgentHash: input.userAgent ? sha256Hex(input.userAgent) : null
    },
    exclusions: 'login, account creation, unrelated clicks, stored signature images, management actions and AI output are not signatures'
  };
  const result = await db.query<{ id: string }>(
    `insert into electronic_consent_records(organization_id,contractor_id,signatory_id,consent_type,consent_document_version,action,consent_method,intent_confirmed,evidence,occurred_at)
     values($1,$2,$3,'electronic_signatures',$4,'granted','typed_name_plus_separate_checkboxes',true,$5::jsonb,coalesce($6,now()))
     returning id`,
    [input.organizationId,input.contractorId,input.signatoryId ?? null,input.consentDocumentVersion,JSON.stringify(evidence),input.occurredAt ?? null]
  );
  await db.query(
    `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_type,event_payload)
     select $1,wi.id,'electronic_consent_recorded','contractor',$2::jsonb
       from legal_workflow_instances wi where wi.organization_id=$1 and wi.contractor_id=$3 order by wi.created_at desc limit 1`,
    [input.organizationId, JSON.stringify({ consentRecordId: result.rows[0]!.id, consentVersion: input.consentDocumentVersion }), input.contractorId]
  );
  return result.rows[0]!.id;
}

async function createOrReuseSignatory(db: Db, input: {
  organizationId: string;
  contractorId: string | null;
  recipient: SignatureEnvelopeInput['recipients'][number];
}) {
  const existing = await db.query<{ id: string }>(
    `select id from legal_signatories where organization_id=$1 and coalesce(contractor_id,'00000000-0000-0000-0000-000000000000'::uuid)=coalesce($2,'00000000-0000-0000-0000-000000000000'::uuid) and lower(email)=lower($3) and signatory_role=$4 limit 1`,
    [input.organizationId,input.contractorId,input.recipient.email,input.recipient.role]
  );
  if (existing.rows[0]) return existing.rows[0].id;
  const inserted = await db.query<{ id: string }>(
    `insert into legal_signatories(organization_id,contractor_id,full_name,email,signatory_role,authority_status,synthetic)
     values($1,$2,$3,$4,$5,'pending_verification',true) returning id`,
    [input.organizationId,input.contractorId,input.recipient.fullName,input.recipient.email,input.recipient.role]
  );
  return inserted.rows[0]!.id;
}

export async function createNonproductionSignatureEnvelope(db: Db, input: {
  organizationId: string;
  workflowInstanceId: string;
  requestType: 'synthetic_preview' | 'sandbox';
  provider: SignatureProviderName;
  signingMode: 'embedded' | 'remote';
  documentInstanceIds: string[];
  recipients: SignatureEnvelopeInput['recipients'];
  fields: SignatureEnvelopeInput['fields'];
  createdBy?: string | null;
}) {
  const workflow = await db.query<{ id: string; contractor_id: string; contract_instance_id: string | null }>(
    `select id,contractor_id,contract_instance_id from legal_workflow_instances where organization_id=$1 and id=$2`,
    [input.organizationId,input.workflowInstanceId]
  );
  const workflowRow = workflow.rows[0];
  if (!workflowRow) throw new Error('legal workflow not found');
  if (!workflowRow.contract_instance_id) throw new Error('signing requires a transaction-specific contract instance');
  if (input.documentInstanceIds.length === 0) throw new Error('at least one required document is required');

  const documents = await db.query<{ id: string; document_identifier: string; title: string; state: string; generated_document_id: string | null; generated_contract_instance_id: string | null; rendered_hash: string | null }>(
    `select rdi.id,me.document_identifier,me.title,rdi.state,rdi.generated_document_id,cgd.contract_instance_id generated_contract_instance_id,cgd.pdf_sha256 rendered_hash
       from legal_required_document_instances rdi
       join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       left join contract_generated_documents cgd on cgd.id=rdi.generated_document_id and cgd.organization_id=rdi.organization_id
      where rdi.organization_id=$1 and rdi.workflow_instance_id=$2 and rdi.id=any($3::uuid[])`,
    [input.organizationId,input.workflowInstanceId,input.documentInstanceIds]
  );
  if (documents.rows.length !== input.documentInstanceIds.length) throw new Error('one or more documents do not belong to this workflow');
  const notReady = documents.rows.filter((row) => !row.generated_document_id || !row.rendered_hash || !['ready_for_signature','approved_for_presentation'].includes(row.state));
  if (notReady.length > 0) throw new Error(`documents are not immutable signature-ready artifacts: ${notReady.map((row) => row.document_identifier).join(', ')}`);
  const inconsistent = documents.rows.filter((row) => row.generated_contract_instance_id !== workflowRow.contract_instance_id);
  if (inconsistent.length > 0) throw new Error(`generated artifacts do not belong to the workflow contract instance: ${inconsistent.map((row) => row.document_identifier).join(', ')}`);

  const consent = await db.query<{ action: string; intent_confirmed: boolean }>(
    `select action,intent_confirmed from electronic_consent_records where organization_id=$1 and contractor_id=$2 and consent_type='electronic_signatures' order by occurred_at desc,created_at desc limit 1`,
    [input.organizationId,workflowRow.contractor_id]
  );
  if (consent.rows[0]?.action !== 'granted' || consent.rows[0]?.intent_confirmed !== true) throw new Error('current affirmative electronic signature consent and intent are required before creating a signing envelope');

  const idempotencyKey = hashJson({ workflowInstanceId: input.workflowInstanceId, documentInstanceIds: [...input.documentInstanceIds].sort(), recipients: input.recipients.map((recipient) => recipient.email).sort(), provider: input.provider });
  const adapter = createSignatureProviderAdapter(input.provider);
  const providerInput: SignatureEnvelopeInput = {
    idempotencyKey,
    signingMode: input.signingMode,
    signingOrderMode: input.recipients.some((recipient, index) => recipient.signingOrder !== input.recipients[0]?.signingOrder && index > 0) ? 'sequential' : 'parallel',
    subject: `Synthetic legal document package ${input.workflowInstanceId}`,
    documents: documents.rows.map((row) => ({ key: row.id, title: `${row.document_identifier} ${row.title}`, sha256: row.rendered_hash! })),
    recipients: input.recipients,
    fields: input.fields,
    metadata: { nonbindingSynthetic: true, requestType: input.requestType, workflowInstanceId: input.workflowInstanceId }
  };
  const providerEnvelope = await adapter.createEnvelope(providerInput);

  return db.query('select 1').then(async () => {
    await db.query('begin');
    try {
      const request = await db.query<{ id: string }>(
        `insert into signature_requests(organization_id,workflow_instance_id,request_type,status,nonbinding_synthetic,idempotency_key,blocked_reason,created_by)
         values($1,$2,$3,'draft',true,$4,'created for nonproduction preview only; internal approval and counsel authorization still required before any send',$5)
         on conflict(organization_id,idempotency_key) do update set updated_at=now() returning id`,
        [input.organizationId,input.workflowInstanceId,input.requestType,idempotencyKey,input.createdBy ?? null]
      );
      const envelope = await db.query<{ id: string }>(
        `insert into signature_envelopes(organization_id,signature_request_id,provider,provider_envelope_id,status,signing_order_mode,provider_status_payload)
         values($1,$2,$3,$4,$5,$6,$7::jsonb) returning id`,
        [input.organizationId,request.rows[0]!.id,input.provider,providerEnvelope.providerEnvelopeId,providerEnvelope.status,providerInput.signingOrderMode,JSON.stringify(providerEnvelope.raw)]
      );
      const documentIds = new Map<string,string>();
      for (const row of documents.rows) {
        const inserted = await db.query<{ id: string }>(
          `insert into signature_envelope_documents(organization_id,signature_envelope_id,required_document_instance_id,generated_document_id,provider_document_id,document_hash)
           values($1,$2,$3,$4,$5,$6) returning id`,
          [input.organizationId,envelope.rows[0]!.id,row.id,row.generated_document_id,`synthetic-doc-${row.id}`,row.rendered_hash]
        );
        documentIds.set(row.id, inserted.rows[0]!.id);
      }
      const recipientIds = new Map<string,string>();
      for (const recipient of input.recipients) {
        const signatoryId = await createOrReuseSignatory(db, { organizationId: input.organizationId, contractorId: workflowRow.contractor_id, recipient });
        const inserted = await db.query<{ id: string }>(
          `insert into signature_envelope_recipients(organization_id,signature_envelope_id,signatory_id,recipient_role,full_name,email,signing_order,authentication_level,status,provider_recipient_id)
           values($1,$2,$3,$4,$5,$6,$7,$8,'created',$9) returning id`,
          [input.organizationId,envelope.rows[0]!.id,signatoryId,recipient.role,recipient.fullName,recipient.email,recipient.signingOrder,recipient.authenticationLevel,`synthetic-recipient-${recipient.key}`]
        );
        recipientIds.set(recipient.key, inserted.rows[0]!.id);
      }
      for (const field of input.fields) {
        const documentId = documentIds.get(field.documentKey);
        const recipientId = recipientIds.get(field.recipientKey);
        if (!documentId || !recipientId) throw new Error('signature field does not match envelope document/recipient keys');
        await db.query(
          `insert into signature_fields(organization_id,signature_envelope_document_id,signature_envelope_recipient_id,field_type,page_number,x_position,y_position,width,height,required,validation_status)
           values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending_render_validation')`,
          [input.organizationId,documentId,recipientId,field.fieldType,field.pageNumber,field.xPosition,field.yPosition,field.width,field.height,field.required]
        );
      }
      await db.query(
        `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
         values($1,$2,'nonproduction_signature_envelope_created',$3,'management',$4::jsonb)`,
        [input.organizationId,input.workflowInstanceId,input.createdBy ?? null,JSON.stringify({ signatureRequestId: request.rows[0]!.id, provider: input.provider, providerEnvelopeId: providerEnvelope.providerEnvelopeId })]
      );
      await db.query('commit');
      return { signatureRequestId: request.rows[0]!.id, signatureEnvelopeId: envelope.rows[0]!.id, providerEnvelope };
    } catch (error) {
      await db.query('rollback');
      throw error;
    }
  });
}

export function validateProviderWebhook(provider: SignatureProviderName, input: ProviderWebhookInput) {
  return createSignatureProviderAdapter(provider).validateWebhook(input);
}

const envelopeStatusRank: Record<string, number> = {
  draft: 0,
  created: 1,
  sent: 2,
  delivered: 3,
  partially_signed: 4,
  completed: 5,
  declined: 5,
  voided: 5,
  expired: 5,
  failed: 5,
  cancelled: 5
};

function redactHeaders(headers: ProviderWebhookInput['headers']) {
  return Object.fromEntries(Object.entries(headers).filter(([key]) => !/authorization|cookie|secret|token|api[-_]?key/i.test(key)).map(([key, value]) => [key.toLowerCase(), Array.isArray(value) ? value.join(',') : value ?? null]));
}

export async function ingestSignatureWebhook(db: Db, input: {
  organizationId: string;
  provider: SignatureProviderName;
  headers: ProviderWebhookInput['headers'];
  rawBody: string;
  secret?: string;
}) {
  const rawBodySha256 = sha256Hex(input.rawBody);
  let parsedBody: Record<string, unknown> = {};
  let verificationStatus = 'malformed';
  let event: ReturnType<typeof validateProviderWebhook> | null = null;
  let validationError: string | null = null;
  try { parsedBody = JSON.parse(input.rawBody) as Record<string, unknown>; } catch { validationError = 'webhook body is invalid JSON'; }
  if (!validationError) {
    try {
      event = validateProviderWebhook(input.provider, { headers: input.headers, rawBody: input.rawBody, secret: input.secret });
      verificationStatus = 'verified';
    } catch (error) {
      validationError = error instanceof Error ? error.message : 'webhook validation failed';
      verificationStatus = /signature/i.test(validationError) ? 'invalid_signature' : 'malformed';
    }
  }

  const envelope = event ? await db.query<{ id: string; status: string }>(
    `select id,status from signature_envelopes where organization_id=$1 and provider=$2 and provider_envelope_id=$3`,
    [input.organizationId,input.provider,event.providerEnvelopeId]
  ) : { rows: [] as { id: string; status: string }[] };
  const envelopeRow = envelope.rows[0];
  const processingStatus = verificationStatus !== 'verified' ? 'quarantined' : envelopeRow ? 'pending' : 'quarantined';
  const deadLetterReason = verificationStatus !== 'verified' ? validationError : envelopeRow ? null : 'unknown provider envelope';

  const intake = await db.query<{ id: string }>(
    `insert into signature_webhook_intake(organization_id,provider,provider_event_identifier,signature_envelope_id,headers_redacted,raw_body,raw_body_sha256,verification_status,processing_status,dead_letter_reason,claimed_provider_envelope_id)
     values($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10,$11)
     on conflict(organization_id,provider,provider_event_identifier) do nothing returning id`,
    [input.organizationId,input.provider,event?.providerEventIdentifier ?? null,envelopeRow?.id ?? null,JSON.stringify(redactHeaders(input.headers)),JSON.stringify(parsedBody),rawBodySha256,verificationStatus,processingStatus,deadLetterReason,typeof parsedBody.envelopeId === 'string' ? parsedBody.envelopeId : null]
  );
  if (!intake.rows[0]) return { duplicate: true, accepted: false, reason: 'duplicate provider event identifier' };
  const intakeId = intake.rows[0].id;

  if (verificationStatus === 'verified' && envelopeRow && event) {
    await db.query(
      `insert into signature_events(organization_id,signature_envelope_id,provider,event_type,actor_type,provider_event_identifier,payload_hash,occurred_at,synthetic)
       values($1,$2,$3,$4,'provider',$5,$6,$7,true)
       on conflict(organization_id,provider,event_type,provider_event_identifier) do nothing`,
      [input.organizationId,envelopeRow.id,input.provider,event.eventType,event.providerEventIdentifier,event.payloadHash,event.occurredAt]
    );
    const normalizedStatus = ['sent','delivered','completed','declined','voided','expired','cancelled'].includes(event.eventType) ? event.eventType : event.eventType === 'signed' ? 'partially_signed' : null;
    if (normalizedStatus) {
      const currentRank = envelopeStatusRank[envelopeRow.status] ?? 0;
      const nextRank = envelopeStatusRank[normalizedStatus] ?? 0;
      if (nextRank > currentRank || (nextRank === currentRank && normalizedStatus === 'partially_signed' && envelopeRow.status !== 'completed')) {
        await db.query(`update signature_envelopes set status=$1,updated_at=now() where organization_id=$2 and id=$3`, [normalizedStatus,input.organizationId,envelopeRow.id]);
      }
    }
    await db.query(
      `insert into signature_reconciliation_runs(organization_id,signature_envelope_id,run_type,status,provider_payload,completed_at)
       values($1,$2,'webhook_confirmation','running',$3::jsonb,null)`,
      [input.organizationId,envelopeRow.id,JSON.stringify({ providerEventIdentifier: event.providerEventIdentifier, eventType: event.eventType })]
    );
    await db.query(`update signature_webhook_intake set processing_status='processed',processed_at=now() where organization_id=$1 and id=$2`, [input.organizationId,intakeId]);
    await db.query(
      `insert into signature_webhook_processing_events(organization_id,signature_webhook_intake_id,event_type,status,details)
       values($1,$2,'verified_webhook_accepted','processed',$3::jsonb)`,
      [input.organizationId,intakeId,JSON.stringify({ eventType: event.eventType, requiresDirectProviderReconciliation: true })]
    );
    return { duplicate: false, accepted: true, intakeId, requiresDirectProviderReconciliation: true };
  }

  await db.query(
    `insert into signature_webhook_processing_events(organization_id,signature_webhook_intake_id,event_type,status,details)
     values($1,$2,'webhook_quarantined','quarantined',$3::jsonb)`,
    [input.organizationId,intakeId,JSON.stringify({ reason: deadLetterReason })]
  );
  return { duplicate: false, accepted: false, intakeId, reason: deadLetterReason };
}

export async function reconcileSignatureEnvelope(db: Db, input: { organizationId: string; signatureEnvelopeId: string }) {
  const result = await db.query<{ provider: SignatureProviderName; provider_envelope_id: string }>(
    `select provider,provider_envelope_id from signature_envelopes where organization_id=$1 and id=$2`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  const row = result.rows[0];
  if (!row?.provider_envelope_id) throw new Error('signature envelope has no provider identifier');
  const providerEnvelope = await createSignatureProviderAdapter(row.provider).reconcile(row.provider_envelope_id);
  await db.query(
    `update signature_envelopes set status=$1,provider_status_payload=$2::jsonb,updated_at=now() where organization_id=$3 and id=$4`,
    [providerEnvelope.status,JSON.stringify(providerEnvelope.raw),input.organizationId,input.signatureEnvelopeId]
  );
  return providerEnvelope;
}
