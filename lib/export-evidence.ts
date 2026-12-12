import type { PoolClient } from 'pg';
import { auditLog, objectHash } from '@/lib/audit';

export function exportPurpose(value: unknown, fallback = 'management_review') {
  const text = String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  return text || fallback;
}

export async function recordExportEvidence(db: PoolClient, input: {
  organizationId: string;
  actorUserId: string;
  artifact: string;
  format: string;
  purpose: string;
  rowCount?: number;
  byteLength?: number;
  artifactHash?: string;
}) {
  await auditLog({
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    actorType: 'management',
    action: `${input.artifact}.${input.format}_exported`,
    entityType: 'controlled_export',
    afterHash: input.artifactHash ?? objectHash({ artifact: input.artifact, format: input.format, purpose: input.purpose, rowCount: input.rowCount ?? null, byteLength: input.byteLength ?? null }),
    afterReference: { artifact: input.artifact, format: input.format, purpose: input.purpose, rowCount: input.rowCount ?? null, byteLength: input.byteLength ?? null }
  }, db);
}
