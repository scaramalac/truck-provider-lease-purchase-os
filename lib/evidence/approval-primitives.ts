import type { PoolClient } from 'pg';
import { auditLog } from '@/lib/audit';
import { sha256Canonical } from '@/lib/canonical-json';

const idempotencyKeyPattern = /^[A-Za-z0-9_-]{16,128}$/;
const sha256Pattern = /^[0-9a-f]{64}$/;

export type ControlledRecordResult =
  | { status: 'created'; id: string }
  | { status: 'duplicate'; id: string }
  | { status: 'conflict' };

export type EvidenceReferenceInput = {
  organizationId: string;
  evidenceType: string;
  documentObjectId?: string | null;
  evidenceHash: string;
  subjectContentHash?: string | null;
  purpose: string;
  jurisdiction?: string | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  effectiveStart?: string | null;
  effectiveEnd?: string | null;
  contractorId?: string | null;
  contractInstanceId?: string | null;
  equipmentUnitId?: string | null;
  sourceSystem?: string;
  externalReference?: string | null;
  revisionIdentifier?: string;
  idempotencyKey?: string | null;
  submittedBy: string;
  relatedEvidenceReferenceId?: string | null;
  actorType: 'system' | 'management' | 'contractor';
};

function evidencePayload(input: EvidenceReferenceInput) {
  return {
    organizationId: input.organizationId,
    evidenceType: input.evidenceType,
    documentObjectId: input.documentObjectId ?? null,
    evidenceHash: input.evidenceHash,
    subjectContentHash: input.subjectContentHash ?? null,
    purpose: input.purpose,
    jurisdiction: input.jurisdiction ?? null,
    periodStart: input.periodStart ?? null,
    periodEnd: input.periodEnd ?? null,
    effectiveStart: input.effectiveStart ?? null,
    effectiveEnd: input.effectiveEnd ?? null,
    contractorId: input.contractorId ?? null,
    contractInstanceId: input.contractInstanceId ?? null,
    equipmentUnitId: input.equipmentUnitId ?? null,
    sourceSystem: input.sourceSystem ?? 'internal',
    externalReference: input.externalReference ?? null,
    revisionIdentifier: input.revisionIdentifier ?? 'original',
    idempotencyKey: input.idempotencyKey ?? null,
    submittedBy: input.submittedBy,
    ...(input.relatedEvidenceReferenceId ? { relatedEvidenceReferenceId: input.relatedEvidenceReferenceId } : {})
  };
}

function validateKeyAndSource(idempotencyKey: string | null | undefined, externalReference: string | null | undefined) {
  if (idempotencyKey && !idempotencyKeyPattern.test(idempotencyKey)) throw new Error('evidence idempotency key format is invalid');
  if (!idempotencyKey && !externalReference?.trim()) throw new Error('evidence requires an idempotency key or external source reference');
}

export async function recordEvidenceReference(db: PoolClient, input: EvidenceReferenceInput): Promise<ControlledRecordResult> {
  validateKeyAndSource(input.idempotencyKey, input.externalReference);
  if (!sha256Pattern.test(input.evidenceHash)) throw new Error('typed evidence SHA-256 evidence is invalid');
  const payload = evidencePayload(input);
  const payloadHash = sha256Canonical(payload);
  const inserted = await db.query<{ id: string }>(
    `insert into evidence_references(
       organization_id,evidence_type,document_object_id,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,jurisdiction,period_start,period_end,
       effective_start,effective_end,contractor_id,contract_instance_id,equipment_unit_id,source_system,external_reference,revision_identifier,idempotency_key,submitted_by,related_evidence_reference_id
     ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
     on conflict do nothing
     returning id`,
    [input.organizationId,input.evidenceType,input.documentObjectId ?? null,input.evidenceHash,input.subjectContentHash ?? null,payloadHash,input.purpose,input.jurisdiction ?? null,input.periodStart ?? null,input.periodEnd ?? null,input.effectiveStart ?? null,input.effectiveEnd ?? null,input.contractorId ?? null,input.contractInstanceId ?? null,input.equipmentUnitId ?? null,input.sourceSystem ?? 'internal',input.externalReference ?? null,input.revisionIdentifier ?? 'original',input.idempotencyKey ?? null,input.submittedBy,input.relatedEvidenceReferenceId ?? null]
  );
  if (inserted.rows[0]) {
    await auditLog({ organizationId: input.organizationId, contractorId: input.contractorId ?? null, actorUserId: input.submittedBy, actorType: input.actorType, action: 'evidence.reference_created', entityType: 'evidence_reference', entityId: inserted.rows[0].id, afterHash: payloadHash }, db);
    return { status: 'created', id: inserted.rows[0].id };
  }

  const existing = input.idempotencyKey
    ? (await db.query<{ id: string; evidence_payload_hash: string }>(
        `select id,evidence_payload_hash from evidence_references where organization_id=$1 and evidence_type=$2 and idempotency_key=$3`,
        [input.organizationId,input.evidenceType,input.idempotencyKey]
      )).rows[0]
    : input.externalReference
      ? (await db.query<{ id: string; evidence_payload_hash: string }>(
          `select id,evidence_payload_hash from evidence_references where organization_id=$1 and evidence_type=$2 and source_system=$3 and external_reference=$4 and revision_identifier=$5`,
          [input.organizationId,input.evidenceType,input.sourceSystem ?? 'internal',input.externalReference,input.revisionIdentifier ?? 'original']
        )).rows[0]
      : undefined;
  if (!existing) return { status: 'conflict' };
  const exact = existing.evidence_payload_hash === payloadHash;
  await auditLog({ organizationId: input.organizationId, contractorId: input.contractorId ?? null, actorUserId: input.submittedBy, actorType: input.actorType, action: exact ? 'evidence.reference_duplicate_retry' : 'evidence.reference_idempotency_conflict', entityType: 'evidence_reference', entityId: existing.id, afterHash: payloadHash }, db);
  return exact ? { status: 'duplicate', id: existing.id } : { status: 'conflict' };
}

export type ApprovalEventInput = {
  organizationId: string;
  subjectType: string;
  subjectId: string;
  approvalScope: string;
  eventType: string;
  actorUserId: string;
  actorType: 'system' | 'management';
  evidenceReferenceId?: string | null;
  priorEventId?: string | null;
  idempotencyKey: string;
  sourceReference?: string | null;
  decisionReason?: string | null;
};

function approvalPayload(input: ApprovalEventInput) {
  return {
    organizationId: input.organizationId,
    subjectType: input.subjectType,
    subjectId: input.subjectId,
    approvalScope: input.approvalScope,
    eventType: input.eventType,
    actorUserId: input.actorUserId,
    evidenceReferenceId: input.evidenceReferenceId ?? null,
    priorEventId: input.priorEventId ?? null,
    idempotencyKey: input.idempotencyKey,
    sourceReference: input.sourceReference ?? null,
    decisionReason: input.decisionReason ?? null
  };
}

export async function recordApprovalEvent(db: PoolClient, input: ApprovalEventInput): Promise<ControlledRecordResult> {
  if (!idempotencyKeyPattern.test(input.idempotencyKey)) throw new Error('approval idempotency key format is invalid');
  const payload = approvalPayload(input);
  const payloadHash = sha256Canonical(payload);
  const inserted = await db.query<{ id: string }>(
    `insert into approval_events(
       organization_id,subject_type,subject_id,approval_scope,event_type,actor_user_id,evidence_reference_id,prior_event_id,idempotency_key,source_reference,event_payload_hash,decision_reason
     ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     on conflict do nothing
     returning id`,
    [input.organizationId,input.subjectType,input.subjectId,input.approvalScope,input.eventType,input.actorUserId,input.evidenceReferenceId ?? null,input.priorEventId ?? null,input.idempotencyKey,input.sourceReference ?? null,payloadHash,input.decisionReason ?? null]
  );
  if (inserted.rows[0]) {
    await auditLog({ organizationId: input.organizationId, actorUserId: input.actorUserId, actorType: input.actorType, action: 'approval.event_recorded', entityType: 'approval_event', entityId: inserted.rows[0].id, afterHash: payloadHash, afterReference: { subjectType: input.subjectType, approvalScope: input.approvalScope, eventType: input.eventType } }, db);
    return { status: 'created', id: inserted.rows[0].id };
  }

  const existing = (await db.query<{ id: string; event_payload_hash: string }>(
    `select id,event_payload_hash from approval_events where organization_id=$1 and subject_type=$2 and subject_id=$3 and approval_scope=$4 and idempotency_key=$5`,
    [input.organizationId,input.subjectType,input.subjectId,input.approvalScope,input.idempotencyKey]
  )).rows[0];
  if (!existing) return { status: 'conflict' };
  const exact = existing.event_payload_hash === payloadHash;
  await auditLog({ organizationId: input.organizationId, actorUserId: input.actorUserId, actorType: input.actorType, action: exact ? 'approval.event_duplicate_retry' : 'approval.event_idempotency_conflict', entityType: 'approval_event', entityId: existing.id, afterHash: payloadHash }, db);
  return exact ? { status: 'duplicate', id: existing.id } : { status: 'conflict' };
}
