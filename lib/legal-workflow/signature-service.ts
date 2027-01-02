import type { PoolClient } from 'pg';
import { createHash, createHmac } from 'node:crypto';
import { createSignatureProviderAdapter, sha256Hex, SyntheticSignatureProviderAdapter, type ProviderWebhookInput, type SignatureEnvelopeInput, type SignatureProviderName } from './signature-provider';
import { activeEnvelopeStatuses, terminalEnvelopeStatuses } from './envelope-status';

type Db = Pick<PoolClient, 'query'>;

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>).sort(([left], [right]) => left.localeCompare(right)).map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function sortCanonically<T>(values: T[]) {
  return [...values].sort((left, right) => canonicalJson(left).localeCompare(canonicalJson(right)));
}

function hashJson(value: unknown) {
  return createHash('sha256').update(canonicalJson(value)).digest('hex');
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

  const idempotencyKey = hashJson({
    workflowInstanceId: input.workflowInstanceId,
    requestType: input.requestType,
    signingMode: input.signingMode,
    documentInstanceIds: [...input.documentInstanceIds].sort(),
    recipients: sortCanonically(input.recipients.map((recipient) => ({ email: recipient.email, role: recipient.role, signingOrder: recipient.signingOrder, authenticationLevel: recipient.authenticationLevel }))),
    fields: sortCanonically(input.fields.map((field) => ({ documentKey: field.documentKey, recipientKey: field.recipientKey, fieldType: field.fieldType, pageNumber: field.pageNumber, xPosition: field.xPosition, yPosition: field.yPosition, width: field.width, height: field.height, required: field.required }))),
    provider: input.provider
  });
  await db.query(
    `select id from legal_required_document_instances where organization_id=$1 and id=any($2::uuid[]) order by id for update`,
    [input.organizationId,input.documentInstanceIds]
  );
  const existingRequest = await db.query<{ id: string }>(
    `select id from signature_requests where organization_id=$1 and idempotency_key=$2`,
    [input.organizationId,idempotencyKey]
  );
  if (existingRequest.rows[0]) {
    const existingEnvelope = await db.query<{ id: string; provider: SignatureProviderName; provider_envelope_id: string; status: string; provider_status_payload: unknown }>(
      `select id,provider,provider_envelope_id,status,provider_status_payload from signature_envelopes where organization_id=$1 and signature_request_id=$2 order by created_at desc limit 1`,
      [input.organizationId,existingRequest.rows[0].id]
    );
    const existing = existingEnvelope.rows[0];
    if (existing && activeEnvelopeStatuses.includes(existing.status)) {
      return {
        signatureRequestId: existingRequest.rows[0].id,
        signatureEnvelopeId: existing.id,
        providerEnvelope: { provider: existing.provider, providerEnvelopeId: existing.provider_envelope_id, status: existing.status, raw: existing.provider_status_payload as Record<string, unknown> }
      };
    }
    if (existing) throw new Error('prior signature envelope is terminal; use the amendment/correction workflow rather than creating a replacement');
  }
  const overlappingActiveEnvelope = await db.query<{ id: string }>(
    `select se.id
       from signature_envelopes se
       join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
      where se.organization_id=$1 and se.workflow_instance_id=$2 and sed.required_document_instance_id=any($3::uuid[])
        and se.status=any($4::text[])
      limit 1`,
    [input.organizationId,input.workflowInstanceId,input.documentInstanceIds,activeEnvelopeStatuses]
  );
  if (overlappingActiveEnvelope.rows[0]) throw new Error('an active authoritative signature envelope already exists for one or more documents; use amendment/correction before replacement');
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
  for (const row of [...documents.rows].sort((left, right) => left.id.localeCompare(right.id))) {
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
  return { signatureRequestId: request.rows[0]!.id, signatureEnvelopeId: envelope.rows[0]!.id, providerEnvelope };

}

async function requireCurrentConsent(db: Db, organizationId: string, contractorId: string) {
  const consent = await db.query<{ action: string; intent_confirmed: boolean }>(
    `select action,intent_confirmed from electronic_consent_records where organization_id=$1 and contractor_id=$2 and consent_type='electronic_signatures' order by occurred_at desc,created_at desc limit 1`,
    [organizationId,contractorId]
  );
  if (consent.rows[0]?.action !== 'granted' || consent.rows[0]?.intent_confirmed !== true) throw new Error('current affirmative electronic signature consent and intent are required');
}

export async function recordPackageIntent(db: Db, input: {
  organizationId: string;
  signatureRequestId: string;
  signatoryId: string;
  documentInstanceIds: string[];
  typedLegalName: string;
  affirmativePackageIntent: boolean;
  identityAssertion: boolean;
  intentTextVersion: string;
  authenticationMethod: string;
  actorType: 'contractor' | 'management';
  actorUserId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  if (!input.affirmativePackageIntent || !input.identityAssertion) throw new Error('package-specific intent and identity assertion must be separate affirmative acts');
  if (!input.typedLegalName.trim() || input.typedLegalName.trim().length < 2) throw new Error('typed legal name is required for package intent');
  if (input.documentInstanceIds.length === 0) throw new Error('package intent requires at least one document');
  const request = await db.query<{ id: string; workflow_instance_id: string; contractor_id: string }>(
    `select sr.id,sr.workflow_instance_id,wi.contractor_id
       from signature_requests sr join legal_workflow_instances wi on wi.id=sr.workflow_instance_id and wi.organization_id=sr.organization_id
      where sr.organization_id=$1 and sr.id=$2`,
    [input.organizationId,input.signatureRequestId]
  );
  const row = request.rows[0];
  if (!row) throw new Error('signature request not found');
  await requireCurrentConsent(db, input.organizationId, row.contractor_id);
  const documents = await db.query<{ count: string }>(
    `select count(*)::text count from legal_required_document_instances where organization_id=$1 and workflow_instance_id=$2 and id=any($3::uuid[])`,
    [input.organizationId,row.workflow_instance_id,input.documentInstanceIds]
  );
  if (Number(documents.rows[0]!.count) !== input.documentInstanceIds.length) throw new Error('package intent documents do not belong to the signature workflow');
  const signatory = await db.query<{ id: string }>(`select id from legal_signatories where organization_id=$1 and id=$2`, [input.organizationId,input.signatoryId]);
  if (!signatory.rows[0]) throw new Error('signatory not found');
  const evidence = {
    syntheticSimulationBoundary: 'package intent evidence for nonbinding synthetic lifecycle validation only',
    typedLegalNameSha256: sha256Hex(input.typedLegalName.trim()),
    separateAffirmativeActs: { packageIntent: input.affirmativePackageIntent, identityAssertion: input.identityAssertion },
    capture: { ipAddressPresent: Boolean(input.ipAddress), userAgentHash: input.userAgent ? sha256Hex(input.userAgent) : null },
    exclusions: 'login, account creation, unrelated clicks, stored signature images, management actions and AI output are not signatures'
  };
  const inserted = await db.query<{ id: string }>(
    `insert into signature_package_intent_records(organization_id,workflow_instance_id,signature_request_id,signatory_id,document_instance_ids,intent_text_version,action,typed_name_sha256,authentication_method,evidence)
     values($1,$2,$3,$4,$5::uuid[],$6,'affirmed',$7,$8,$9::jsonb) returning id`,
    [input.organizationId,row.workflow_instance_id,input.signatureRequestId,input.signatoryId,input.documentInstanceIds,input.intentTextVersion,sha256Hex(input.typedLegalName.trim()),input.authenticationMethod,JSON.stringify(evidence)]
  );
  await db.query(
    `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
     values($1,$2,'signature_package_intent_recorded',$3,$4,$5::jsonb)`,
    [input.organizationId,row.workflow_instance_id,input.actorUserId ?? null,input.actorType,JSON.stringify({ packageIntentRecordId: inserted.rows[0]!.id, signatureRequestId: input.signatureRequestId })]
  );
  return inserted.rows[0]!.id;
}

export async function createEmbeddedSigningSession(db: Db, input: {
  organizationId: string;
  signatureEnvelopeId: string;
  signatureEnvelopeRecipientId: string;
  contractorId?: string | null;
  authenticatedUserId?: string | null;
  expiresMinutes?: number;
}) {
  const envelopeLock = await db.query<{ id: string }>(
    `select id from signature_envelopes where organization_id=$1 and id=$2 for update`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  if (!envelopeLock.rows[0]) throw new Error('signature envelope not found');
  const recipient = await db.query<{ id: string; signature_envelope_id: string; signatory_id: string; status: string; signature_request_id: string; workflow_instance_id: string; provider: string; envelope_status: string }>(
    `select ser.id,ser.signature_envelope_id,ser.signatory_id,ser.status,se.signature_request_id,se.workflow_instance_id,se.provider,se.status envelope_status
       from signature_envelope_recipients ser
       join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
      where ser.organization_id=$1 and ser.id=$2 and ser.signature_envelope_id=$3`,
    [input.organizationId,input.signatureEnvelopeRecipientId,input.signatureEnvelopeId]
  );
  const row = recipient.rows[0];
  if (!row) throw new Error('signature recipient does not belong to envelope');
  if (!['created','invited','viewed'].includes(row.status)) throw new Error('embedded signing session cannot be created for a terminal or signed recipient');
  if (!['draft','created','sent','delivered','partially_signed'].includes(row.envelope_status)) throw new Error('embedded signing session cannot be created for a terminal envelope');
  if (row.provider !== 'synthetic') throw new Error('embedded sessions are implemented only for the nonproduction synthetic provider until a real sandbox is authorized');
  const documents = await db.query<{ required_document_instance_id: string }>(
    `select required_document_instance_id from signature_envelope_documents where organization_id=$1 and signature_envelope_id=$2`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  const documentIds = documents.rows.map((document) => document.required_document_instance_id).sort();
  const intent = await db.query<{ id: string }>(
    `select id from signature_package_intent_records
      where organization_id=$1 and signature_request_id=$2 and signatory_id=$3 and action='affirmed'
        and (select array_agg(x order by x) from unnest(document_instance_ids) x) = $4::uuid[]
      order by occurred_at desc limit 1`,
    [input.organizationId,row.signature_request_id,row.signatory_id,documentIds]
  );
  if (!intent.rows[0]) throw new Error('current package-specific affirmative intent is required before exposing an embedded signing session');
  const session = await db.query<{ id: string; expires_at: string }>(
    `insert into embedded_signing_sessions(organization_id,signature_envelope_id,signature_envelope_recipient_id,signatory_id,authenticated_user_id,contractor_id,provider_session_identifier,status,expires_at,evidence)
     values($1,$2,$3,$4,$5,$6,$7,'created',now() + ($8 || ' minutes')::interval,$9::jsonb) returning id,expires_at`,
    [input.organizationId,input.signatureEnvelopeId,input.signatureEnvelopeRecipientId,row.signatory_id,input.authenticatedUserId ?? null,input.contractorId ?? null,`synthetic-session-${sha256Hex(`${input.signatureEnvelopeId}:${input.signatureEnvelopeRecipientId}:${Date.now()}`).slice(0,24)}`,String(input.expiresMinutes ?? 20),JSON.stringify({ nonbindingSynthetic: true, providerUrlNotPersisted: true, packageIntentRecordId: intent.rows[0]!.id })]
  );
  await db.query(`update signature_envelope_recipients set status='invited',updated_at=now() where organization_id=$1 and id=$2 and status='created'`, [input.organizationId,input.signatureEnvelopeRecipientId]);
  await db.query(`update signature_envelopes set status='sent',updated_at=now() where organization_id=$1 and id=$2 and status in ('draft','created')`, [input.organizationId,input.signatureEnvelopeId]);
  await db.query(`update signature_requests set status='sent',updated_at=now() where organization_id=$1 and id=(select signature_request_id from signature_envelopes where organization_id=$1 and id=$2) and status in ('draft','pending_internal_approval','ready_to_send')`, [input.organizationId,input.signatureEnvelopeId]);
  return { embeddedSigningSessionId: session.rows[0]!.id, expiresAt: session.rows[0]!.expires_at, syntheticPath: `/portal/agreements/sign/${session.rows[0]!.id}` };
}

async function finalizeSyntheticEnvelopeIfComplete(db: Db, input: { organizationId: string; signatureEnvelopeId: string; actorType: 'contractor' | 'management'; actorUserId?: string | null }) {
  const incomplete = await db.query<{ count: string }>(
    `select count(*)::text count from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and status <> 'signed'`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  if (Number(incomplete.rows[0]!.count) > 0) {
    const partial = await db.query<{ id: string }>(
      `update signature_envelopes set status='partially_signed',updated_at=now() where organization_id=$1 and id=$2 and status=any($3::text[]) returning id`,
      [input.organizationId,input.signatureEnvelopeId,activeEnvelopeStatuses]
    );
    if (!partial.rows[0]) throw new Error('signature envelope became terminal during completion');
    return { completed: false as const };
  }

  const completedEnvelope = await db.query<{ id: string }>(
    `update signature_envelopes set status='completed',updated_at=now() where organization_id=$1 and id=$2 and status=any($3::text[]) returning id`,
    [input.organizationId,input.signatureEnvelopeId,activeEnvelopeStatuses]
  );
  if (!completedEnvelope.rows[0]) throw new Error('signature envelope became terminal during completion');
  const envelope = await db.query<{ workflow_instance_id: string; provider_envelope_id: string }>(
    `select workflow_instance_id,provider_envelope_id from signature_envelopes where organization_id=$1 and id=$2`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  const documents = await db.query<{ id: string; required_document_instance_id: string; document_hash: string; document_identifier: string }>(
    `select sed.id, sed.required_document_instance_id, sed.document_hash, me.document_identifier
       from signature_envelope_documents sed
       join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
       join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
      where sed.organization_id=$1 and sed.signature_envelope_id=$2`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  // R-1 reconciliation-gate wiring: the synthetic completion is the simulated provider
  // confirmation; it must record the matched reconciliation honestly before any document
  // instance may cross into execution semantics (database trigger enforced).
  // Lane mediation (0258): signature_reconciliation_runs is system-write-only by design;
  // the honestly-marked synthetic confirmation is recorded through the security-definer
  // ceremony so the management countersign lane can complete finalization inside its own
  // transaction without table-privilege widening.
  await db.query(
    `select public.legal_record_synthetic_reconciliation_confirmation($1,$2,$3::jsonb)`,
    [input.organizationId,input.signatureEnvelopeId, JSON.stringify({ syntheticSimulation: true, nonbinding: true, simulatedProviderConfirmation: true, validationBoundary: 'deterministic internal synthetic lifecycle validation only; not real provider reconciliation evidence' })]
  );
  const signerEvidence = await db.query<{ id: string; signatory_id: string; recipient_role: string; email: string }>(
    `select id,signatory_id,recipient_role,email from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and status='signed'`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  const sessions = await db.query<{ id: string; signature_envelope_recipient_id: string }>(
    `select id,signature_envelope_recipient_id from embedded_signing_sessions where organization_id=$1 and signature_envelope_id=$2 and status='completed'`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  const intents = await db.query<{ id: string; signatory_id: string }>(
    `select id,signatory_id from signature_package_intent_records where organization_id=$1 and signature_request_id=(select signature_request_id from signature_envelopes where organization_id=$1 and id=$2) and action='affirmed'`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  const missingRecipientEvidence = signerEvidence.rows.filter((recipient) =>
    !sessions.rows.some((session) => session.signature_envelope_recipient_id === recipient.id)
    || !intents.rows.some((intentRecord) => intentRecord.signatory_id === recipient.signatory_id)
  );
  if (missingRecipientEvidence.length || sessions.rows.length < signerEvidence.rows.length || intents.rows.length < signerEvidence.rows.length) throw new Error('synthetic execution evidence is incomplete');
  new SyntheticSignatureProviderAdapter().markSyntheticEnvelopeCompleted(envelope.rows[0]!.provider_envelope_id);

  for (const document of documents.rows) {
    const evidence = {
      syntheticSimulation: true,
      nonbinding: true,
      validationBoundary: 'deterministic internal synthetic lifecycle validation only; not provider execution evidence, attorney approval, production signature validity, or external independent validation',
      originalGeneratedDocumentSha256: document.document_hash,
      providerEnvelopeId: envelope.rows[0]!.provider_envelope_id,
      recipients: signerEvidence.rows,
      completedSessionIds: sessions.rows.map((session) => session.id),
      packageIntentRecordIds: intents.rows.map((intentRecord) => intentRecord.id),
      artifactBytesBoundary: 'no real signed PDF bytes exist in synthetic simulation'
    };
    const executedHash = sha256Hex(JSON.stringify({ type: 'synthetic-executed-document', document: document.document_hash, envelope: envelope.rows[0]!.provider_envelope_id, recipients: signerEvidence.rows.map((recipient) => recipient.id).sort() }));
    const certificateHash = sha256Hex(JSON.stringify({ type: 'synthetic-completion-certificate', document: document.document_hash, evidence }));
    const executed = await db.query<{ id: string }>(
      `insert into executed_legal_documents(organization_id,workflow_instance_id,required_document_instance_id,signature_envelope_document_id,execution_method,executed_pdf_sha256,completion_certificate_sha256,execution_evidence,fully_executed_at,nonbinding_synthetic,independent_validation_status)
       values($1,$2,$3,$4,'synthetic_simulation',$5,$6,$7::jsonb,now(),true,'validated')
       on conflict(organization_id,required_document_instance_id,executed_pdf_sha256) do nothing returning id`,
      [input.organizationId,envelope.rows[0]!.workflow_instance_id,document.required_document_instance_id,document.id,executedHash,certificateHash,JSON.stringify(evidence)]
    );
    const executedId = executed.rows[0]?.id ?? (await db.query<{ id: string }>(`select id from executed_legal_documents where organization_id=$1 and required_document_instance_id=$2 and executed_pdf_sha256=$3`, [input.organizationId,document.required_document_instance_id,executedHash])).rows[0]!.id;
    for (const delivery of [
      { recipientType: 'contractor', recipientIdentifier: 'contractor_portal' },
      { recipientType: 'carrier_internal', recipientIdentifier: 'legal_command_center' }
    ]) {
      await db.query(
        `insert into legal_document_delivery_records(organization_id,executed_legal_document_id,recipient_type,recipient_identifier,delivery_method,status,delivered_at,evidence)
         values($1,$2,$3,$4,'synthetic_portal_record','delivered',now(),$5::jsonb)`,
        [input.organizationId,executedId,delivery.recipientType,delivery.recipientIdentifier,JSON.stringify({ syntheticSimulation: true, nonbinding: true })]
      );
    }
    await db.query(
      `update legal_required_document_instances set state='executed_copy_delivered',updated_at=now() where organization_id=$1 and id=$2`,
      [input.organizationId,document.required_document_instance_id]
    );
  }
  await db.query(
    `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
     values($1,$2,'synthetic_signature_package_completed',$3,$4,$5::jsonb)`,
    [input.organizationId,envelope.rows[0]!.workflow_instance_id,input.actorUserId ?? null,input.actorType,JSON.stringify({ signatureEnvelopeId: input.signatureEnvelopeId, nonbindingSynthetic: true })]
  );
  return { completed: true as const };
}

export async function completeSyntheticEmbeddedSession(db: Db, input: {
  organizationId: string;
  embeddedSigningSessionId: string;
  typedLegalName: string;
  affirmativeSignatureIntent: boolean;
  identityAssertion: boolean;
  contractorId?: string | null;
  authenticatedUserId?: string | null;
  actorType: 'contractor' | 'management';
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  if (!input.affirmativeSignatureIntent || !input.identityAssertion) throw new Error('signature intent and identity assertion must be separate affirmative acts at completion');
  const initialSession = await db.query<{ signature_envelope_id: string }>(
    `select signature_envelope_id from embedded_signing_sessions where organization_id=$1 and id=$2`,
    [input.organizationId,input.embeddedSigningSessionId]
  );
  if (!initialSession.rows[0]) throw new Error('embedded signing session not found');
  const lockedEnvelope = await db.query<{ id: string }>(
    `select id from signature_envelopes where organization_id=$1 and id=$2 for update`,
    [input.organizationId,initialSession.rows[0].signature_envelope_id]
  );
  if (!lockedEnvelope.rows[0]) throw new Error('signature envelope not found for embedded signing session');
  const session = await db.query<{
    id: string; status: string; expires_at: string; signatory_id: string; contractor_id: string | null; authenticated_user_id: string | null;
    signature_envelope_recipient_id: string; signature_envelope_id: string; signature_request_id: string; envelope_status: string; recipient_status: string; recipient_signing_order: number; signing_order_mode: string; evidence: { packageIntentRecordId?: string };
  }>(
    `select ess.id,ess.status,ess.expires_at,ess.signatory_id,ess.contractor_id,ess.authenticated_user_id,ess.signature_envelope_recipient_id,ess.signature_envelope_id,se.signature_request_id,se.status envelope_status,ser.status recipient_status,ser.signing_order recipient_signing_order,se.signing_order_mode,ess.evidence
       from embedded_signing_sessions ess join signature_envelopes se on se.id=ess.signature_envelope_id and se.organization_id=ess.organization_id
       join signature_envelope_recipients ser on ser.id=ess.signature_envelope_recipient_id and ser.organization_id=ess.organization_id
      where ess.organization_id=$1 and ess.id=$2`,
    [input.organizationId,input.embeddedSigningSessionId]
  );
  const row = session.rows[0];
  if (!row) throw new Error('embedded signing session not found');
  if (!['created','opened'].includes(row.status)) throw new Error('embedded signing session is not active');
  if (!['created','invited','viewed'].includes(row.recipient_status)) throw new Error('embedded signing session cannot be completed for a terminal or signed recipient');
  if (!['draft','created','sent','delivered','partially_signed'].includes(row.envelope_status)) throw new Error('embedded signing session cannot be completed for a terminal envelope');
  if (new Date(row.expires_at).getTime() <= Date.now()) throw new Error('embedded signing session expired');
  if (input.contractorId && row.contractor_id !== input.contractorId) throw new Error('embedded signing session does not belong to this contractor');
  if (input.authenticatedUserId && row.authenticated_user_id !== input.authenticatedUserId) throw new Error('embedded signing session does not belong to this authenticated user');
  const intent = await db.query<{ typed_name_sha256: string }>(
    `select typed_name_sha256 from signature_package_intent_records where organization_id=$1 and id=$2 and action='affirmed'`,
    [input.organizationId,row.evidence?.packageIntentRecordId ?? '']
  );
  if (!intent.rows[0] || intent.rows[0].typed_name_sha256 !== sha256Hex(input.typedLegalName.trim())) throw new Error('typed legal name does not match the package-specific intent evidence');
  if (row.signing_order_mode === 'sequential') {
    const priorIncomplete = await db.query<{ count: string }>(
      `select count(*)::text count from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and signing_order<$3 and status <> 'signed'`,
      [input.organizationId,row.signature_envelope_id,row.recipient_signing_order]
    );
    if (Number(priorIncomplete.rows[0]!.count) > 0) throw new Error('sequential signing order requires prior recipients to sign first');
  }

  const completedSession = await db.query<{ id: string }>(
    `update embedded_signing_sessions set status='completed',first_used_at=coalesce(first_used_at,now()),evidence=evidence||$3::jsonb where organization_id=$1 and id=$2 and status in ('created','opened') returning id`,
    [input.organizationId,input.embeddedSigningSessionId,JSON.stringify({ completedAt: new Date().toISOString(), completionActorType: input.actorType, capture: { ipAddressPresent: Boolean(input.ipAddress), userAgentHash: input.userAgent ? sha256Hex(input.userAgent) : null } })]
  );
  if (!completedSession.rows[0]) throw new Error('embedded signing session is no longer active');
  const signedRecipient = await db.query<{ id: string }>(
    `update signature_envelope_recipients set status='signed',updated_at=now() where organization_id=$1 and id=$2 and status in ('created','invited','viewed') returning id`,
    [input.organizationId,row.signature_envelope_recipient_id]
  );
  if (!signedRecipient.rows[0]) throw new Error('signature recipient is already terminal or signed');
  await db.query(
    `insert into signature_events(organization_id,signature_envelope_id,signature_envelope_recipient_id,provider,event_type,actor_type,actor_identifier,provider_event_identifier,payload_hash,occurred_at,synthetic)
     values($1,$2,$3,'synthetic','signed',$4,$5,$6,$7,now(),true)
     on conflict(organization_id,provider,event_type,provider_event_identifier) do nothing`,
    [input.organizationId,row.signature_envelope_id,row.signature_envelope_recipient_id,input.actorType,input.authenticatedUserId ?? input.contractorId ?? 'synthetic-signer',`synthetic-signed-${row.signature_envelope_recipient_id}`,sha256Hex(JSON.stringify({ session: input.embeddedSigningSessionId, recipient: row.signature_envelope_recipient_id }))]
  );
  return finalizeSyntheticEnvelopeIfComplete(db, { organizationId: input.organizationId, signatureEnvelopeId: row.signature_envelope_id, actorType: input.actorType, actorUserId: input.actorType === 'management' ? (input.authenticatedUserId ?? null) : null });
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
  return Object.fromEntries(Object.entries(headers).filter(([key]) => !/authorization|cookie|secret|token|api[-_]?key|signature|webhook[-_]?endpoint/i.test(key)).map(([key, value]) => [key.toLowerCase(), Array.isArray(value) ? value.join(',') : value ?? null]));
}

export const SIGNATURE_WEBHOOK_MAX_BODY_BYTES = 64 * 1024;

export async function consumeSignatureWebhookRateLimit(db: Db, rateKey: string, limit = 60) {
  await db.query(`delete from signature_webhook_rate_limits where updated_at < now() - interval '10 minutes'`);
  const hashedRateKey = sha256Hex(rateKey);
  const result = await db.query<{ request_count: string }>(
    `insert into signature_webhook_rate_limits(rate_key,window_started_at,request_count,updated_at)
     values($1,now(),1,now())
     on conflict(rate_key) do update set
       request_count=case when signature_webhook_rate_limits.window_started_at <= now() - interval '60 seconds' then 1 else signature_webhook_rate_limits.request_count + 1 end,
       window_started_at=case when signature_webhook_rate_limits.window_started_at <= now() - interval '60 seconds' then now() else signature_webhook_rate_limits.window_started_at end,
       updated_at=now()
     returning request_count`,
    [hashedRateKey]
  );
  return Number(result.rows[0]!.request_count) <= limit;
}

export async function getSignatureWebhookConfiguration(db: Db, input: { organizationId: string; provider: SignatureProviderName }) {
  const result = await db.query<{ id: string; status: string; webhook_secret_ref: string | null; webhook_endpoint_identifier: string | null; environment: string }>(
    `select id,status,webhook_secret_ref,webhook_endpoint_identifier,environment
       from signature_provider_configurations
      where organization_id=$1 and provider=$2 and environment=$3`,
    [input.organizationId,input.provider,input.provider === 'synthetic' ? 'synthetic' : 'sandbox']
  );
  return result.rows[0] ?? null;
}

const allowedWebhookSecretEnvironmentVariables: Record<SignatureProviderName, string> = {
  synthetic: 'SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET',
  esign_provider_a: 'ESIGN_PROVIDER_A_WEBHOOK_MASTER_SECRET',
  esign_provider_b: 'ESIGN_PROVIDER_B_WEBHOOK_MASTER_SECRET',
  esign_provider_c: 'ESIGN_PROVIDER_C_WEBHOOK_MASTER_SECRET',
  esign_provider_d: 'ESIGN_PROVIDER_D_WEBHOOK_MASTER_SECRET',
  esign_provider_e: 'ESIGN_PROVIDER_E_WEBHOOK_MASTER_SECRET',
  esign_provider_f: 'ESIGN_PROVIDER_F_WEBHOOK_MASTER_SECRET'
};

function deriveWebhookSecret(masterSecret: string, context: { organizationId: string; provider: SignatureProviderName; endpointIdentifier: string }) {
  return createHmac('sha256', masterSecret)
    .update(`${context.organizationId}:${context.provider}:${context.endpointIdentifier}`)
    .digest('hex');
}

export function resolveWebhookSecretReferences(secretRef: string | null | undefined, context: { organizationId: string; provider: SignatureProviderName; endpointIdentifier: string }) {
  if (!secretRef?.startsWith('secret:env:')) return [];
  const variableName = secretRef.slice('secret:env:'.length);
  if (variableName !== allowedWebhookSecretEnvironmentVariables[context.provider]) return [];
  return [process.env[variableName], process.env[`${variableName}_PREVIOUS`]]
    .filter((secret): secret is string => Boolean(secret))
    .map((secret) => deriveWebhookSecret(secret, context));
}

export function resolveWebhookSecretReference(secretRef: string | null | undefined, context: { organizationId: string; provider: SignatureProviderName; endpointIdentifier: string }) {
  return resolveWebhookSecretReferences(secretRef, context)[0] ?? null;
}

export const SIGNATURE_WEBHOOK_QUARANTINE_HOURLY_LIMIT = 200;

export async function purgeExpiredSignatureWebhookQuarantine(db: Db) {
  await db.query(`delete from signature_webhook_intake where processing_status='quarantined' and verification_status <> 'verified' and retention_expires_at is not null and retention_expires_at < now()`);
}

export async function ingestSignatureWebhook(db: Db, input: {
  organizationId: string;
  provider: SignatureProviderName;
  headers: ProviderWebhookInput['headers'];
  rawBody: string;
  secret?: string;
  secrets?: string[];
}) {
  const rawBodySha256 = sha256Hex(input.rawBody);
  const rawBodyBytes = Buffer.byteLength(input.rawBody, 'utf8');
  let parsedBody: Record<string, unknown> = {};
  let verificationStatus = 'malformed';
  let event: ReturnType<typeof validateProviderWebhook> | null = null;
  let validationError: string | null = null;
  if (rawBodyBytes > SIGNATURE_WEBHOOK_MAX_BODY_BYTES) {
    validationError = 'webhook body exceeds maximum size';
  } else {
    try { parsedBody = JSON.parse(input.rawBody) as Record<string, unknown>; } catch { validationError = 'webhook body is invalid JSON'; }
  }
  if (!validationError) {
    const candidateSecrets = input.secrets?.length ? input.secrets : input.secret ? [input.secret] : [];
    for (const candidateSecret of candidateSecrets) {
      try {
        event = validateProviderWebhook(input.provider, { headers: input.headers, rawBody: input.rawBody, secret: candidateSecret });
        verificationStatus = 'verified';
        validationError = null;
        break;
      } catch (error) {
        validationError = error instanceof Error ? error.message : 'webhook validation failed';
        verificationStatus = /signature/i.test(validationError) ? 'invalid_signature' : 'malformed';
      }
    }
    if (!candidateSecrets.length) {
      validationError = 'webhook secret reference cannot be resolved server-side';
      verificationStatus = 'invalid_signature';
    }
  }

  const envelope = event ? await db.query<{ id: string; status: string }>(
    `select id,status from signature_envelopes where organization_id=$1 and provider=$2 and provider_envelope_id=$3 for update`,
    [input.organizationId,input.provider,event.providerEnvelopeId]
  ) : { rows: [] as { id: string; status: string }[] };
  const envelopeRow = envelope.rows[0];
  const processingStatus = verificationStatus !== 'verified' ? 'quarantined' : envelopeRow ? 'pending' : 'quarantined';
  const deadLetterReason = verificationStatus !== 'verified' ? validationError : envelopeRow ? null : 'unknown provider envelope';

  await purgeExpiredSignatureWebhookQuarantine(db);
  if (processingStatus === 'quarantined') {
    const quarantineCount = await db.query<{ count: string }>(
      `select count(*)::text count from signature_webhook_intake
        where organization_id=$1 and provider=$2 and processing_status='quarantined' and received_at > now() - interval '1 hour'`,
      [input.organizationId,input.provider]
    );
    if (Number(quarantineCount.rows[0]!.count) >= SIGNATURE_WEBHOOK_QUARANTINE_HOURLY_LIMIT) {
      return { duplicate: false, accepted: false, reason: 'quarantined webhook evidence limit exceeded', evidenceDropped: true };
    }
  }

  const persistFullPayload = verificationStatus === 'verified' && Boolean(envelopeRow);
  const persistedBody = persistFullPayload ? parsedBody : {
    redacted: true,
    retentionClass: 'quarantined_metadata_only',
    rawBodySha256,
    rawBodyBytes,
    boundary: 'quarantined webhook payload bytes are not retained; verified matching-envelope payloads are retained for nonproduction audit evidence only'
  };
  const persistedEventIdentifier = event ? (persistFullPayload ? event.providerEventIdentifier : `sha256:${sha256Hex(event.providerEventIdentifier)}`) : null;
  const parsedEnvelopeIdentifier = typeof parsedBody.envelopeId === 'string' ? parsedBody.envelopeId : null;
  const persistedClaimedEnvelopeIdentifier = parsedEnvelopeIdentifier ? (persistFullPayload ? parsedEnvelopeIdentifier : `sha256:${sha256Hex(parsedEnvelopeIdentifier)}`) : null;
  const intake = await db.query<{ id: string }>(
    `insert into signature_webhook_intake(organization_id,provider,provider_event_identifier,signature_envelope_id,headers_redacted,raw_body,raw_body_sha256,verification_status,processing_status,dead_letter_reason,claimed_provider_envelope_id,retention_expires_at)
     values($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10,$11,case when $9='quarantined' then now() + interval '30 days' else null end)
     on conflict(organization_id,provider,provider_event_identifier) do nothing returning id`,
    [input.organizationId,input.provider,persistedEventIdentifier,envelopeRow?.id ?? null,JSON.stringify(redactHeaders(input.headers)),JSON.stringify(persistedBody),rawBodySha256,verificationStatus,processingStatus,deadLetterReason,persistedClaimedEnvelopeIdentifier]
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
    let statusApplication = 'not_applicable';
    if (normalizedStatus) {
      const latestEvent = await db.query<{ latest: string | null }>(
        `select max(occurred_at)::text latest from signature_events where organization_id=$1 and signature_envelope_id=$2 and provider=$3 and event_type in ('sent','delivered','signed','completed','declined','voided','expired','cancelled')`,
        [input.organizationId,envelopeRow.id,input.provider]
      );
      const staleEvent = latestEvent.rows[0]?.latest && new Date(event.occurredAt).getTime() < new Date(latestEvent.rows[0].latest).getTime();
      if (terminalEnvelopeStatuses.includes(envelopeRow.status)) {
        statusApplication = 'ignored_existing_terminal';
      } else if (staleEvent) {
        statusApplication = 'ignored_stale_event';
      } else if (terminalEnvelopeStatuses.includes(normalizedStatus)) {
        await db.query(`update signature_envelopes set status=$1,updated_at=now() where organization_id=$2 and id=$3 and status <> all($4::text[])`, [normalizedStatus,input.organizationId,envelopeRow.id,terminalEnvelopeStatuses]);
        statusApplication = 'terminal_applied';
      } else {
        const currentRank = envelopeStatusRank[envelopeRow.status] ?? 0;
        const nextRank = envelopeStatusRank[normalizedStatus] ?? 0;
        if (nextRank > currentRank || (nextRank === currentRank && normalizedStatus === 'partially_signed')) {
          await db.query(`update signature_envelopes set status=$1,updated_at=now() where organization_id=$2 and id=$3 and status <> all($4::text[])`, [normalizedStatus,input.organizationId,envelopeRow.id,terminalEnvelopeStatuses]);
          statusApplication = 'progress_applied';
        } else {
          statusApplication = 'ignored_nonprogressing_event';
        }
      }
    }
    await db.query(
      `insert into signature_reconciliation_runs(organization_id,signature_envelope_id,run_type,status,provider_payload,completed_at)
       values($1,$2,'webhook_confirmation','completed',$3::jsonb,now())`,
      [input.organizationId,envelopeRow.id,JSON.stringify({ providerEventIdentifier: event.providerEventIdentifier, eventType: event.eventType, statusApplication, requiresDirectProviderReconciliation: true })]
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
  const result = await db.query<{ provider: SignatureProviderName; provider_envelope_id: string; status: string }>(
    `select provider,provider_envelope_id,status from signature_envelopes where organization_id=$1 and id=$2`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  const row = result.rows[0];
  if (!row?.provider_envelope_id) throw new Error('signature envelope has no provider identifier');
  const run = await db.query<{ id: string }>(
    `insert into signature_reconciliation_runs(organization_id,signature_envelope_id,run_type,status,provider_payload)
     values($1,$2,'manual_review','running','{}'::jsonb) returning id`,
    [input.organizationId,input.signatureEnvelopeId]
  );
  try {
    const providerEnvelope = await createSignatureProviderAdapter(row.provider).reconcile(row.provider_envelope_id);
    const locked = await db.query<{ status: string }>(
      `select status from signature_envelopes where organization_id=$1 and id=$2 for update`,
      [input.organizationId,input.signatureEnvelopeId]
    );
    const current = locked.rows[0];
    if (!current) throw new Error('signature envelope disappeared during reconciliation');
    const currentIsTerminal = terminalEnvelopeStatuses.includes(current.status);
    const providerIsTerminal = terminalEnvelopeStatuses.includes(providerEnvelope.status);
    const currentRank = envelopeStatusRank[current.status] ?? 0;
    const providerRank = envelopeStatusRank[providerEnvelope.status] ?? 0;
    const applyProviderStatus = !currentIsTerminal && (providerIsTerminal || providerRank > currentRank || (providerRank === currentRank && providerEnvelope.status === 'partially_signed'));
    let runStatus = 'matched';
    let mismatchType: string | null = null;
    if (applyProviderStatus) {
      await db.query(
        `update signature_envelopes set status=$1,provider_status_payload=$2::jsonb,updated_at=now() where organization_id=$3 and id=$4 and status <> all($5::text[])`,
        [providerEnvelope.status,JSON.stringify(providerEnvelope.raw),input.organizationId,input.signatureEnvelopeId,terminalEnvelopeStatuses]
      );
      runStatus = 'completed';
    } else if (providerEnvelope.status !== current.status) {
      runStatus = 'mismatch';
      mismatchType = currentIsTerminal ? 'provider_conflicts_with_terminal_state' : 'provider_status_not_progressing';
    }
    await db.query(
      `update signature_reconciliation_runs set status=$1,mismatch_type=$2,provider_payload=$3::jsonb,completed_at=now() where organization_id=$4 and id=$5`,
      [runStatus,mismatchType,JSON.stringify({ providerStatus: providerEnvelope.status, localStatusBeforeProviderCall: row.status, localStatusAtApplication: current.status, applied: applyProviderStatus, raw: providerEnvelope.raw }),input.organizationId,run.rows[0]!.id]
    );
    return { providerEnvelope, reconciliationStatus: runStatus, applied: applyProviderStatus };
  } catch (error) {
    await db.query(
      `update signature_reconciliation_runs set status='provider_error',mismatch_type='provider_reconciliation_error',provider_payload=$1::jsonb,completed_at=now() where organization_id=$2 and id=$3`,
      [JSON.stringify({ errorType: error instanceof Error ? error.name : 'unknown_error' }),input.organizationId,run.rows[0]!.id]
    );
    return { providerEnvelope: null, reconciliationStatus: 'provider_error' as const, errorType: error instanceof Error ? error.name : 'unknown_error' };
  }
}
