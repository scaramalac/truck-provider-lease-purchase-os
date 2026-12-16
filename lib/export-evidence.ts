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
  actorType?: 'management' | 'contractor';
  contractorId?: string;
  grain?: 'organization' | 'contractor' | 'record';
  rowCount?: number;
  byteLength?: number;
  artifactHash?: string;
}) {
  const reference = {
    artifact: input.artifact,
    format: input.format,
    purpose: input.purpose,
    grain: input.grain ?? 'organization',
    rowCount: input.rowCount ?? null,
    byteLength: input.byteLength ?? null,
    // artifactHash is the sha256 of the exact exported bytes when supplied by
    // the export site — the content fingerprint binding this evidence event to
    // the disclosed artifact. The fallback object hash binds metadata only.
    contentFingerprinted: typeof input.artifactHash === 'string'
  };
  await auditLog({
    organizationId: input.organizationId,
    contractorId: input.contractorId ?? null,
    actorUserId: input.actorUserId,
    actorType: input.actorType ?? 'management',
    action: `${input.artifact}.${input.format}_exported`,
    entityType: 'controlled_export',
    afterHash: input.artifactHash ?? objectHash(reference),
    afterReference: reference
  }, db);
}
