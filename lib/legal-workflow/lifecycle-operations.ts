import type { PoolClient } from 'pg';
import { createSignatureProviderAdapter, sha256Hex } from './signature-provider';
import { terminalEnvelopeStatuses } from './envelope-status';

type Db = Pick<PoolClient, 'query'>;

const terminalDocumentStates = ['fully_executed','executed_copy_delivered','active','superseded','archived'];

async function envelopeContext(db: Db, organizationId: string, signatureEnvelopeId: string) {
  const result = await db.query<{ id: string; status: string; signature_request_id: string; workflow_instance_id: string; provider: string; provider_envelope_id: string; contractor_id: string }>(
    `select se.id,se.status,se.signature_request_id,se.workflow_instance_id,se.provider,se.provider_envelope_id,
        (select wi.contractor_id from legal_workflow_instances wi where wi.id=se.workflow_instance_id and wi.organization_id=se.organization_id) contractor_id
       from signature_envelopes se
      where se.organization_id=$1 and se.id=$2
      for update of se`,
    [organizationId,signatureEnvelopeId]
  );
  if (!result.rows[0]) throw new Error('signature envelope not found');
  return result.rows[0];
}

async function insertEnvelopeEvent(db: Db, input: { organizationId: string; signatureEnvelopeId: string; recipientId?: string | null; eventType: string; actorType: string; actorIdentifier?: string | null; payload: unknown }) {
  await db.query(
    `insert into signature_events(organization_id,signature_envelope_id,signature_envelope_recipient_id,provider,event_type,actor_type,actor_identifier,provider_event_identifier,payload_hash,occurred_at,synthetic)
     values($1,$2,$3,'synthetic',$4,$5,$6,$7,$8,now(),true)
     on conflict(organization_id,provider,event_type,provider_event_identifier) do nothing`,
    [input.organizationId,input.signatureEnvelopeId,input.recipientId ?? null,input.eventType,input.actorType,input.actorIdentifier ?? null,`synthetic-${input.eventType}-${input.recipientId ?? input.signatureEnvelopeId}-${sha256Hex(JSON.stringify(input.payload)).slice(0,16)}`,sha256Hex(JSON.stringify(input.payload))]
  );
}

async function closeEnvelopeDocuments(db: Db, input: { organizationId: string; signatureEnvelopeId: string; state: 'declined' | 'voided' | 'expired' }) {
  await db.query(
    `update legal_required_document_instances rdi
        set state=$3,updated_at=now()
       from signature_envelope_documents sed
      where sed.organization_id=$1 and sed.signature_envelope_id=$2
        and rdi.organization_id=$1 and rdi.id=sed.required_document_instance_id
        and rdi.state <> all($4::text[])`,
    [input.organizationId,input.signatureEnvelopeId,input.state,terminalDocumentStates]
  );
}

async function markEnvelopeTerminal(db: Db, input: { organizationId: string; signatureEnvelopeId: string; status: 'declined' | 'cancelled' | 'expired'; documentState: 'declined' | 'voided' | 'expired'; actorType: string; actorUserId?: string | null; reason: string }) {
  const envelope = await envelopeContext(db, input.organizationId, input.signatureEnvelopeId);
  if (terminalEnvelopeStatuses.includes(envelope.status)) return false;
  const transitioned = await db.query<{ id: string }>(
    `update signature_envelopes set status=$1,updated_at=now() where organization_id=$2 and id=$3 and status <> all($4::text[]) returning id`,
    [input.status,input.organizationId,input.signatureEnvelopeId,terminalEnvelopeStatuses]
  );
  if (!transitioned.rows[0]) return false;
  await db.query(`update signature_requests set status=$1,updated_at=now() where organization_id=$2 and id=$3`, [input.status === 'cancelled' ? 'cancelled' : input.status,input.organizationId,envelope.signature_request_id]);
  await db.query(`update embedded_signing_sessions set status='cancelled',cancelled_at=now() where organization_id=$1 and signature_envelope_id=$2 and status in ('created','opened')`, [input.organizationId,input.signatureEnvelopeId]);
  await closeEnvelopeDocuments(db, { organizationId: input.organizationId, signatureEnvelopeId: input.signatureEnvelopeId, state: input.documentState });
  await db.query(
    `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
     values($1,$2,$3,$4,$5,$6::jsonb)`,
    [input.organizationId,envelope.workflow_instance_id,`signature_envelope_${input.status}`,input.actorUserId ?? null,input.actorType,JSON.stringify({ signatureEnvelopeId: input.signatureEnvelopeId, reason: input.reason, nonbindingSynthetic: true })]
  );
  return true;
}

export async function declineSyntheticEnvelopeRecipient(db: Db, input: {
  organizationId: string;
  signatureEnvelopeId: string;
  signatureEnvelopeRecipientId: string;
  reason: string;
  actorType: 'contractor' | 'management';
  contractorId?: string | null;
  authenticatedUserId?: string | null;
}) {
  if (!input.reason.trim()) throw new Error('decline reason is required');
  const envelope = await envelopeContext(db, input.organizationId, input.signatureEnvelopeId);
  if (terminalEnvelopeStatuses.includes(envelope.status)) throw new Error('signature envelope is already terminal');
  const recipient = await db.query<{ id: string; recipient_role: string; status: string; email: string }>(
    `select id,recipient_role,status,email from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and id=$3`,
    [input.organizationId,input.signatureEnvelopeId,input.signatureEnvelopeRecipientId]
  );
  const row = recipient.rows[0];
  if (!row) throw new Error('signature recipient not found for envelope');
  if (row.status === 'signed') throw new Error('signed recipient cannot be declined; use correction workflow');
  if (input.actorType === 'contractor') {
    if (row.recipient_role !== 'contractor' || !input.contractorId || envelope.contractor_id !== input.contractorId) throw new Error('contractor can decline only their own package');
  } else if (row.recipient_role !== 'carrier') {
    throw new Error('management can decline only the carrier countersigning role');
  }
  const declined = await db.query<{ id: string }>(
    `update signature_envelope_recipients set status='declined',updated_at=now() where organization_id=$1 and id=$2 and status in ('created','invited','viewed') returning id`,
    [input.organizationId,row.id]
  );
  if (!declined.rows[0]) throw new Error('recipient is already terminal or signed');
  await db.query(`update embedded_signing_sessions set status='cancelled',cancelled_at=now() where organization_id=$1 and signature_envelope_recipient_id=$2 and status in ('created','opened')`, [input.organizationId,row.id]);
  await insertEnvelopeEvent(db, { organizationId: input.organizationId, signatureEnvelopeId: input.signatureEnvelopeId, recipientId: row.id, eventType: 'declined', actorType: input.actorType, actorIdentifier: input.authenticatedUserId ?? input.contractorId ?? row.email, payload: { reason: input.reason, nonbindingSynthetic: true } });
  await markEnvelopeTerminal(db, { organizationId: input.organizationId, signatureEnvelopeId: input.signatureEnvelopeId, status: 'declined', documentState: 'declined', actorType: input.actorType, actorUserId: input.actorType === 'management' ? (input.authenticatedUserId ?? null) : null, reason: input.reason });
  return { declined: true as const };
}

export async function cancelSyntheticSignatureEnvelope(db: Db, input: {
  organizationId: string;
  signatureEnvelopeId: string;
  reason: string;
  actorUserId?: string | null;
}) {
  if (!input.reason.trim()) throw new Error('cancellation reason is required');
  const envelope = await envelopeContext(db, input.organizationId, input.signatureEnvelopeId);
  if (envelope.status === 'completed') throw new Error('completed envelope cannot be cancelled; use amendment/correction workflow');
  if (terminalEnvelopeStatuses.includes(envelope.status)) throw new Error('signature envelope is already terminal');
  if (envelope.provider !== 'synthetic') throw new Error('only nonproduction synthetic envelopes can be cancelled until a real sandbox is authorized');
  await createSignatureProviderAdapter('synthetic').cancelEnvelope(envelope.provider_envelope_id, input.reason);
  await db.query(`update signature_envelope_recipients set status='failed',updated_at=now() where organization_id=$1 and signature_envelope_id=$2 and status in ('created','invited','viewed')`, [input.organizationId,input.signatureEnvelopeId]);
  await insertEnvelopeEvent(db, { organizationId: input.organizationId, signatureEnvelopeId: input.signatureEnvelopeId, eventType: 'cancelled', actorType: 'management', actorIdentifier: input.actorUserId ?? null, payload: { reason: input.reason, nonbindingSynthetic: true } });
  await markEnvelopeTerminal(db, { organizationId: input.organizationId, signatureEnvelopeId: input.signatureEnvelopeId, status: 'cancelled', documentState: 'voided', actorType: 'management', actorUserId: input.actorUserId ?? null, reason: input.reason });
  return { cancelled: true as const };
}

export async function expireEmbeddedSigningSessions(db: Db, input: { organizationId: string; signatureEnvelopeId?: string }) {
  const candidates = await db.query<{ id: string; signature_envelope_id: string; signature_envelope_recipient_id: string }>(
    `select id,signature_envelope_id,signature_envelope_recipient_id
       from embedded_signing_sessions
      where organization_id=$1 and status in ('created','opened') and expires_at<=now()
        and ($2::uuid is null or signature_envelope_id=$2)
      order by signature_envelope_id,id`,
    [input.organizationId,input.signatureEnvelopeId ?? null]
  );
  const envelopes = new Map<string,string[]>();
  for (const session of candidates.rows) {
    const list = envelopes.get(session.signature_envelope_id) ?? [];
    list.push(session.id);
    envelopes.set(session.signature_envelope_id,list);
  }
  const expiredEnvelopeIds: string[] = [];
  let expiredSessionCount = 0;
  for (const [envelopeId, sessionIds] of envelopes) {
    const envelope = await envelopeContext(db, input.organizationId, envelopeId);
    if (terminalEnvelopeStatuses.includes(envelope.status)) continue;
    const expiredSessions = await db.query<{ id: string; signature_envelope_recipient_id: string }>(
      `update embedded_signing_sessions set status='expired',cancelled_at=now()
        where organization_id=$1 and signature_envelope_id=$2 and id=any($3::uuid[]) and status in ('created','opened') and expires_at<=now()
        returning id,signature_envelope_recipient_id`,
      [input.organizationId,envelopeId,sessionIds]
    );
    expiredSessionCount += expiredSessions.rows.length;
    const recipientIds = expiredSessions.rows.map((session) => session.signature_envelope_recipient_id);
    if (recipientIds.length) {
      await db.query(
        `update signature_envelope_recipients set status='expired',updated_at=now() where organization_id=$1 and id=any($2::uuid[]) and status in ('created','invited','viewed')`,
        [input.organizationId,recipientIds]
      );
    }
    const active = await db.query<{ count: string }>(
      `select count(*)::text count from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and status in ('created','invited','viewed')`,
      [input.organizationId,envelopeId]
    );
    if (Number(active.rows[0]!.count) === 0) {
      const transitioned = await markEnvelopeTerminal(db, { organizationId: input.organizationId, signatureEnvelopeId: envelopeId, status: 'expired', documentState: 'expired', actorType: 'system', reason: 'all active embedded signing sessions expired' });
      if (transitioned) expiredEnvelopeIds.push(envelopeId);
    }
  }
  return { expiredSessionCount, expiredEnvelopeIds };
}

export async function recordManualExecution(db: Db, input: {
  organizationId: string;
  workflowInstanceId: string;
  requiredDocumentInstanceId: string;
  executionMethod: 'wet_signature' | 'notarized' | 'government_form';
  receivedDocumentObjectId: string;
  actorUserId: string;
  evidence?: Record<string, unknown>;
}) {
  const document = await db.query<{ id: string; workflow_instance_id: string; state: string; contractor_id: string }>(
    `select id,workflow_instance_id,state,contractor_id from legal_required_document_instances where organization_id=$1 and id=$2`,
    [input.organizationId,input.requiredDocumentInstanceId]
  );
  const row = document.rows[0];
  if (!row || row.workflow_instance_id !== input.workflowInstanceId) throw new Error('manual execution document does not belong to workflow');
  if (terminalDocumentStates.includes(row.state)) throw new Error('document already has terminal execution state');
  const object = await db.query<{ id: string; sha256: string; malware_scan_status: string; quarantined_at: string | null; contractor_id: string | null }>(
    `select id,sha256,malware_scan_status,quarantined_at,contractor_id from document_objects where organization_id=$1 and id=$2`,
    [input.organizationId,input.receivedDocumentObjectId]
  );
  const objectRow = object.rows[0];
  if (!objectRow) throw new Error('received document object not found');
  if (objectRow.quarantined_at || !['clean','not_required'].includes(objectRow.malware_scan_status)) throw new Error('received document must complete a clean or not-required scan before manual execution review');
  if (objectRow.contractor_id && objectRow.contractor_id !== row.contractor_id) throw new Error('received document belongs to a different contractor');
  const inserted = await db.query<{ id: string }>(
    `insert into manual_execution_records(organization_id,workflow_instance_id,required_document_instance_id,execution_method,received_document_object_id,submitted_by_user_id,evidence)
     values($1,$2,$3,$4,$5,$6,$7::jsonb) returning id`,
    [input.organizationId,input.workflowInstanceId,input.requiredDocumentInstanceId,input.executionMethod,input.receivedDocumentObjectId,input.actorUserId,JSON.stringify({ ...(input.evidence ?? {}), nonbindingSynthetic: true, notElectronicCompletion: true })]
  );
  await db.query(`update legal_required_document_instances set state=$1,updated_at=now() where organization_id=$2 and id=$3`, [input.executionMethod === 'notarized' ? 'awaiting_notarization' : input.executionMethod === 'wet_signature' ? 'awaiting_wet_signature' : 'awaiting_provider_verification',input.organizationId,input.requiredDocumentInstanceId]);
  await db.query(
    `insert into legal_workflow_events(organization_id,workflow_instance_id,required_document_instance_id,event_type,actor_user_id,actor_type,event_payload)
     values($1,$2,$3,'manual_execution_received_pending_review',$4,'management',$5::jsonb)`,
    [input.organizationId,input.workflowInstanceId,input.requiredDocumentInstanceId,input.actorUserId,JSON.stringify({ manualExecutionRecordId: inserted.rows[0]!.id, executionMethod: input.executionMethod, nonbindingSynthetic: true })]
  );
  return inserted.rows[0]!.id;
}

export async function verifyManualExecution(db: Db, input: {
  organizationId: string;
  manualExecutionRecordId: string;
  reviewerUserId: string;
  verificationNotes?: string;
}) {
  const record = await db.query<{ id: string; workflow_instance_id: string; required_document_instance_id: string; execution_method: 'wet_signature' | 'notarized' | 'government_form'; verification_status: string; received_document_object_id: string; submitted_by_user_id: string | null }>(
    `select id,workflow_instance_id,required_document_instance_id,execution_method,verification_status,received_document_object_id,submitted_by_user_id from manual_execution_records where organization_id=$1 and id=$2`,
    [input.organizationId,input.manualExecutionRecordId]
  );
  const row = record.rows[0];
  if (!row) throw new Error('manual execution record not found');
  if (row.verification_status !== 'pending_review') throw new Error('manual execution record is not pending review');
  if (!row.submitted_by_user_id) throw new Error('manual execution submitter evidence is missing');
  if (row.submitted_by_user_id === input.reviewerUserId) throw new Error('manual execution requires independent review by a different user');
  const object = await db.query<{ sha256: string }>(`select sha256 from document_objects where organization_id=$1 and id=$2`, [input.organizationId,row.received_document_object_id]);
  if (!object.rows[0]) throw new Error('manual execution received document missing');
  await db.query(`update manual_execution_records set verification_status='verified',reviewer_user_id=$1,verified_at=now(),verification_notes=$2 where organization_id=$3 and id=$4`, [input.reviewerUserId,input.verificationNotes ?? null,input.organizationId,row.id]);
  const evidence = {
    manualExecutionRecordId: row.id,
    executionMethod: row.execution_method,
    nonbindingSynthetic: true,
    validationBoundary: 'synthetic manual execution validation only; not attorney approval, not electronic completion, not government submission confirmation, not production execution evidence',
    notElectronicCompletion: true,
    verificationNotes: input.verificationNotes ?? null
  };
  const certificateHash = sha256Hex(JSON.stringify({ type: 'synthetic-manual-execution-certificate', manualExecutionRecordId: row.id, documentSha256: object.rows[0]!.sha256 }));
  const executed = await db.query<{ id: string }>(
    `insert into executed_legal_documents(organization_id,workflow_instance_id,required_document_instance_id,execution_method,executed_pdf_sha256,completion_certificate_sha256,execution_evidence,fully_executed_at,nonbinding_synthetic,independent_validation_status,executed_document_object_id)
     values($1,$2,$3,$4,$5,$6,$7::jsonb,now(),true,'validated',$8)
     on conflict(organization_id,required_document_instance_id,executed_pdf_sha256) do nothing returning id`,
    [input.organizationId,row.workflow_instance_id,row.required_document_instance_id,row.execution_method,object.rows[0]!.sha256,certificateHash,JSON.stringify(evidence),row.received_document_object_id]
  );
  const executedId = executed.rows[0]?.id ?? (await db.query<{ id: string }>(`select id from executed_legal_documents where organization_id=$1 and required_document_instance_id=$2 and executed_pdf_sha256=$3`, [input.organizationId,row.required_document_instance_id,object.rows[0]!.sha256])).rows[0]!.id;
  for (const delivery of [{ recipientType: 'contractor', recipientIdentifier: 'contractor_portal' }, { recipientType: 'carrier_internal', recipientIdentifier: 'legal_command_center' }]) {
    await db.query(
      `insert into legal_document_delivery_records(organization_id,executed_legal_document_id,recipient_type,recipient_identifier,delivery_method,status,delivered_at,evidence)
       values($1,$2,$3,$4,'synthetic_manual_record','delivered',now(),$5::jsonb)`,
      [input.organizationId,executedId,delivery.recipientType,delivery.recipientIdentifier,JSON.stringify({ syntheticSimulation: true, manualExecution: true, nonbinding: true })]
    );
  }
  await db.query(`update legal_required_document_instances set state='executed_copy_delivered',updated_at=now() where organization_id=$1 and id=$2`, [input.organizationId,row.required_document_instance_id]);
  await db.query(`update document_objects set immutable_executed=true where organization_id=$1 and id=$2`, [input.organizationId,row.received_document_object_id]);
  await db.query(
    `insert into legal_workflow_events(organization_id,workflow_instance_id,required_document_instance_id,event_type,actor_user_id,actor_type,event_payload)
     values($1,$2,$3,'manual_execution_verified',$4,'management',$5::jsonb)`,
    [input.organizationId,row.workflow_instance_id,row.required_document_instance_id,input.reviewerUserId,JSON.stringify({ manualExecutionRecordId: row.id, executionMethod: row.execution_method, nonbindingSynthetic: true, notElectronicCompletion: true })]
  );
  return { verified: true as const, executedLegalDocumentId: executedId };
}
