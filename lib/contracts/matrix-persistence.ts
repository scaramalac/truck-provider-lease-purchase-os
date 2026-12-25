// Persistence helpers for the transaction-scoped TP-LP-048 matrix artifact (H0-R2).
// Artifacts are immutable once written: a corrected matrix is a new version row whose
// content hash is recomputed and verified at write time. Nothing here mutates existing rows.

import type { PoolClient } from 'pg';
import {
  buildMatrixArtifactContent,
  executionBlockingReasons,
  matrixArtifactSha256,
  serializeMatrixArtifact,
  verifyMatrixArtifactHash,
  type MatrixArtifactContent,
  type MatrixRow
} from '@/lib/contracts/related-party-matrix';

export type PersistedMatrixArtifact = {
  id: string;
  version: number;
  canonicalJson: string;
  contentSha256: string;
  counselReviewStatus: string;
  executionBlocking: boolean;
};

export async function persistMatrixArtifact(
  db: PoolClient,
  input: { organizationId: string; contractInstanceId: string; rows: MatrixRow[]; createdBy: string | null }
): Promise<PersistedMatrixArtifact> {
  const content = buildMatrixArtifactContent({ contractInstanceId: input.contractInstanceId, rows: input.rows });
  const canonicalJson = serializeMatrixArtifact(content);
  const contentSha256 = matrixArtifactSha256(content);
  if (!verifyMatrixArtifactHash(canonicalJson, contentSha256)) throw new Error('matrix artifact hash self-verification failed at write time');
  const blocking = executionBlockingReasons(content).length > 0;
  const counselStatus = input.rows.every((row) => row.counselReviewStatus === 'approved_with_controls') && input.rows.length > 0 ? 'approved_with_controls' : input.rows.some((row) => row.counselReviewStatus === 'rejected') ? 'rejected' : input.rows.some((row) => row.counselReviewStatus === 'under_review') ? 'under_review' : 'unreviewed';
  const versionRow = await db.query<{ next: number }>(
    `select coalesce(max(version),0)+1 next from transaction_related_party_matrix_artifacts where organization_id=$1 and contract_instance_id=$2`,
    [input.organizationId, input.contractInstanceId]
  );
  const inserted = await db.query<{ id: string; version: number }>(
    `insert into transaction_related_party_matrix_artifacts(organization_id,contract_instance_id,version,canonical_json,content_sha256,counsel_review_status,execution_blocking,created_by)
     values($1,$2,$3,$4,$5,$6,$7,$8) returning id,version`,
    [input.organizationId, input.contractInstanceId, versionRow.rows[0]!.next, canonicalJson, contentSha256, counselStatus, blocking, input.createdBy]
  );
  return { id: inserted.rows[0]!.id, version: inserted.rows[0]!.version, canonicalJson, contentSha256, counselReviewStatus: counselStatus, executionBlocking: blocking };
}

export async function loadLatestMatrixArtifact(
  db: PoolClient,
  input: { organizationId: string; contractInstanceId: string }
): Promise<(PersistedMatrixArtifact & { content: MatrixArtifactContent }) | null> {
  const row = await db.query<{ id: string; version: number; canonical_json: string; content_sha256: string; counsel_review_status: string; execution_blocking: boolean }>(
    `select id,version,canonical_json,content_sha256,counsel_review_status,execution_blocking from transaction_related_party_matrix_artifacts where organization_id=$1 and contract_instance_id=$2 order by version desc limit 1`,
    [input.organizationId, input.contractInstanceId]
  );
  if (!row.rows[0]) return null;
  const stored = row.rows[0];
  // H0-R2: the hash is reverified on every load — a tampered artifact can never render.
  if (!verifyMatrixArtifactHash(stored.canonical_json, stored.content_sha256)) throw new Error(`matrix artifact ${stored.id} content hash mismatch — artifact integrity failure`);
  return {
    id: stored.id,
    version: stored.version,
    canonicalJson: stored.canonical_json,
    contentSha256: stored.content_sha256,
    counselReviewStatus: stored.counsel_review_status,
    executionBlocking: stored.execution_blocking,
    content: JSON.parse(stored.canonical_json) as MatrixArtifactContent
  };
}
