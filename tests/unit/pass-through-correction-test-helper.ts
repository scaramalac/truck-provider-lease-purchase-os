import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { recordApprovalEvent, recordEvidenceReference } from '@/lib/evidence/approval-primitives';
import { hash64 } from './helpers';

export async function createPassThroughCorrectionApprovalFixture(db: PoolClient, input: {
  organizationId: string;
  chargeEventId: string;
  cycleNumber: number;
  settlementStatementId: string;
  preparedBy: string;
  reviewedBy: string;
  approvedBy: string;
  tag: string;
}) {
  const settlementLine = await db.query<{ id: string }>(
    `select settlement_line_id id from ancillary_charge_ledger_links where organization_id=$1 and charge_event_id=$2 and link_type='settlement_line' and cycle_number=$3`,
    [input.organizationId, input.chargeEventId, input.cycleNumber]
  );
  if (!settlementLine.rows[0]) throw new Error('pass-through correction settlement link fixture missing');
  const sourceReference = `pass-through-correction:${input.chargeEventId}:${input.cycleNumber}:${input.settlementStatementId}`;
  const evidence = await recordEvidenceReference(db, {
    organizationId: input.organizationId,
    evidenceType: 'bank_reconciliation',
    evidenceHash: hash64(`${sourceReference}:${input.tag}`),
    purpose: 'Synthetic reconciliation evidence for pass-through settlement correction approval',
    sourceSystem: 'synthetic_financial_review',
    externalReference: sourceReference,
    idempotencyKey: randomUUID(),
    submittedBy: input.preparedBy,
    actorType: 'management'
  });
  if (evidence.status === 'conflict') throw new Error('pass-through correction evidence fixture conflict');
  const base = {
    organizationId: input.organizationId,
    subjectType: 'other',
    subjectId: settlementLine.rows[0]!.id,
    approvalScope: 'financial',
    sourceReference,
    actorType: 'management' as const
  };
  const prepared = await recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: input.preparedBy, idempotencyKey: randomUUID() });
  const reviewed = await recordApprovalEvent(db, { ...base, eventType: 'reviewed', actorUserId: input.reviewedBy, priorEventId: prepared.status === 'conflict' ? '' : prepared.id, evidenceReferenceId: evidence.id, decisionReason: 'pass-through correction reviewed', idempotencyKey: randomUUID() });
  const approved = await recordApprovalEvent(db, { ...base, eventType: 'approved', actorUserId: input.approvedBy, priorEventId: reviewed.status === 'conflict' ? '' : reviewed.id, evidenceReferenceId: evidence.id, decisionReason: 'pass-through correction approved', idempotencyKey: randomUUID() });
  if (prepared.status === 'conflict' || reviewed.status === 'conflict' || approved.status === 'conflict') throw new Error('pass-through correction approval fixture conflict');
  return { evidenceReferenceId: evidence.id, approvalEventId: approved.id, sourceReference };
}

export async function createClassificationConfirmationApprovalFixture(db: PoolClient, input: {
  organizationId: string;
  chargeEventId: string;
  preparedBy: string;
  reviewedBy: string;
  approvedBy: string;
  tag: string;
}) {
  const sourceReference = `classification-confirmation:${input.chargeEventId}`;
  const evidence = await recordEvidenceReference(db, {
    organizationId: input.organizationId,
    evidenceType: 'bank_reconciliation',
    evidenceHash: hash64(`${sourceReference}:${input.tag}`),
    purpose: 'Synthetic reconciliation evidence for ancillary classification confirmation',
    sourceSystem: 'synthetic_financial_review',
    externalReference: sourceReference,
    idempotencyKey: randomUUID(),
    submittedBy: input.preparedBy,
    actorType: 'management'
  });
  if (evidence.status === 'conflict') throw new Error('classification confirmation evidence fixture conflict');
  const base = {
    organizationId: input.organizationId,
    subjectType: 'other',
    subjectId: input.chargeEventId,
    approvalScope: 'financial',
    sourceReference,
    actorType: 'management' as const
  };
  const prepared = await recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: input.preparedBy, idempotencyKey: randomUUID() });
  const reviewed = await recordApprovalEvent(db, { ...base, eventType: 'reviewed', actorUserId: input.reviewedBy, priorEventId: prepared.status === 'conflict' ? '' : prepared.id, evidenceReferenceId: evidence.id, decisionReason: 'classification confirmation reviewed', idempotencyKey: randomUUID() });
  const approved = await recordApprovalEvent(db, { ...base, eventType: 'approved', actorUserId: input.approvedBy, priorEventId: reviewed.status === 'conflict' ? '' : reviewed.id, evidenceReferenceId: evidence.id, decisionReason: 'classification confirmation approved', idempotencyKey: randomUUID() });
  if (prepared.status === 'conflict' || reviewed.status === 'conflict' || approved.status === 'conflict') throw new Error('classification confirmation approval fixture conflict');
  return { evidenceReferenceId: evidence.id, approvalEventId: approved.id, sourceReference };
}
