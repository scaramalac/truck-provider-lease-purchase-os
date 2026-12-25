import { createHash } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';

/**
 * Provider-neutral ingestion receipt ledger (round-5, phase-14 adapter era).
 *
 * Semantics, machine-pinned:
 *  - every adapter extraction is recorded exactly once per (organization, scope,
 *    content hash): re-import of identical bytes is idempotent — the SAME receipt
 *    is returned and the effect callback NEVER runs twice
 *  - control-total mismatch refuses the batch BEFORE any write — a refused batch
 *    leaves zero state (transactional per batch, no half-applied effects)
 *  - hash collision handling is explicit: identical hash with differing byte size,
 *    source system, record count, or control totals is a loud collision refusal,
 *    never a silent merge
 *  - receipts are append-only at the database layer (trigger + privilege policy,
 *    migration 0260) — the library never updates or deletes, and CANNOT
 */

export type IngestionControlTotals = Record<string, number>;

export type IngestionBatchInput = {
  organizationId: string;
  adapterScope: string;
  sourceSystem: string;
  contentBytes: Buffer | string;
  extractionOccurredAt: Date;
  recordCount: number;
  /** totals the adapter DECLARES the batch represents (e.g. sum of monetary fields) */
  declaredControlTotals: IngestionControlTotals;
  /** totals recomputed from the parsed records — must equal declared exactly */
  actualControlTotals: IngestionControlTotals;
};

export type IngestionReceipt = {
  id: string;
  organizationId: string;
  adapterScope: string;
  sourceSystem: string;
  contentHash: string;
  byteSize: number;
  recordCount: number;
  controlTotals: IngestionControlTotals;
  extractionOccurredAt: Date;
};

export class ControlTotalMismatchError extends Error {
  readonly kind = 'control-total-mismatch';
  constructor(readonly divergentKeys: string[]) {
    super(`ingestion batch REFUSED: control-total mismatch on [${divergentKeys.join(', ')}] — declared totals do not match recomputed totals; no state written`);
    this.name = 'ControlTotalMismatchError';
  }
}

export class IngestionHashCollisionError extends Error {
  readonly kind = 'ingestion-hash-collision';
  constructor(contentHash: string) {
    super(`ingestion hash collision or mutated content REFUSED: receipt exists for ${contentHash} with different batch metadata — explicit review required, never silent merge`);
    this.name = 'IngestionHashCollisionError';
  }
}

export function ingestionContentHash(contentBytes: Buffer | string): string {
  return `sha256:${createHash('sha256').update(contentBytes).digest('hex')}`;
}

function totalsEqual(a: IngestionControlTotals, b: IngestionControlTotals): { equal: boolean; divergentKeys: string[] } {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const divergentKeys: string[] = [];
  for (const key of keys) {
    if (a[key] !== b[key]) divergentKeys.push(key);
  }
  return { equal: divergentKeys.length === 0, divergentKeys };
}

/**
 * Records the receipt and runs the batch effects atomically inside the caller's
 * transaction. The caller MUST have begun the transaction on this client —
 * transactional-per-batch is enforced by composition: effects and receipt insert
 * share the client's transaction, so any failure rolls both back together.
 * Use runIngestionBatch for the self-contained form.
 */
export async function recordIngestionReceiptInTransaction(
  client: PoolClient,
  input: IngestionBatchInput,
  applyEffects?: (client: PoolClient, receipt: IngestionReceipt) => Promise<void>
): Promise<{ receipt: IngestionReceipt; replayed: boolean }> {
  // pin 1 — control totals must match BEFORE any write touches the database
  const comparison = totalsEqual(input.declaredControlTotals, input.actualControlTotals);
  if (!comparison.equal) throw new ControlTotalMismatchError(comparison.divergentKeys);

  const contentHash = ingestionContentHash(input.contentBytes);
  const byteSize = typeof input.contentBytes === 'string' ? Buffer.byteLength(input.contentBytes) : input.contentBytes.byteLength;

  // pin 2 — idempotent re-import: identical bytes yield the SAME receipt and no
  // repeated effects. Distinct metadata under an identical hash is pin 3 —
  // explicit collision refusal.
  const existing = await client.query(
    `select id, organization_id, adapter_scope, source_system, content_hash, byte_size, record_count, control_totals, extraction_occurred_at
       from integration_ingestion_receipts
      where organization_id = $1 and adapter_scope = $2 and content_hash = $3`,
    [input.organizationId, input.adapterScope, contentHash]
  );
  if (existing.rowCount && existing.rowCount > 0) {
    const row = existing.rows[0];
    const metadataMatches =
      row.source_system === input.sourceSystem &&
      Number(row.byte_size) === byteSize &&
      row.record_count === input.recordCount &&
      totalsEqual(row.control_totals as IngestionControlTotals, input.actualControlTotals).equal;
    if (!metadataMatches) throw new IngestionHashCollisionError(contentHash);
    return { receipt: rowToReceipt(row), replayed: true };
  }

  const inserted = await client.query(
    `insert into integration_ingestion_receipts
       (organization_id, adapter_scope, source_system, content_hash, byte_size, record_count, control_totals, extraction_occurred_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning id, organization_id, adapter_scope, source_system, content_hash, byte_size, record_count, control_totals, extraction_occurred_at`,
    [
      input.organizationId,
      input.adapterScope,
      input.sourceSystem,
      contentHash,
      byteSize,
      input.recordCount,
      JSON.stringify(input.actualControlTotals),
      input.extractionOccurredAt
    ]
  );
  const receipt = rowToReceipt(inserted.rows[0]);
  if (applyEffects) await applyEffects(client, receipt);
  return { receipt, replayed: false };
}

/**
 * Self-contained transactional form: begins, records receipt + effects, commits.
 * ANY failure — mismatch, collision, effect error — rolls back the whole batch:
 * no half-applied state is representable.
 */
export async function runIngestionBatch(
  pool: Pool,
  input: IngestionBatchInput,
  applyEffects?: (client: PoolClient, receipt: IngestionReceipt) => Promise<void>
): Promise<{ receipt: IngestionReceipt; replayed: boolean }> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const result = await recordIngestionReceiptInTransaction(client, input, applyEffects);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

function rowToReceipt(row: Record<string, unknown>): IngestionReceipt {
  return {
    id: row.id as string,
    organizationId: row.organization_id as string,
    adapterScope: row.adapter_scope as string,
    sourceSystem: row.source_system as string,
    contentHash: row.content_hash as string,
    byteSize: Number(row.byte_size),
    recordCount: row.record_count as number,
    controlTotals: row.control_totals as IngestionControlTotals,
    extractionOccurredAt: row.extraction_occurred_at as Date
  };
}
