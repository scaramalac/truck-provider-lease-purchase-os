import '../load-env-helper';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  ControlTotalMismatchError,
  IngestionHashCollisionError,
  ingestionContentHash,
  runIngestionBatch,
  type IngestionBatchInput
} from '@/lib/integrations/ingestion-ledger';

// DB-backed against the lane verify database (AGENTS.md recipe): the semantics
// under test — transactionality, trigger-level append-only, unique-constraint
// idempotency — are database behaviors; a mock pool proves nothing about them.
// Organization context uses the system-lane escape (app.actor_type GUC), exactly
// the lane adapters will run in.

// non-vacuity discipline (the PR162 genus): an absent credential FAILS the suite
// loudly rather than skipping it — a skipped pin proves nothing, and skip-in-CI
// is exactly how vacuous pins ship. the semantics under test are database
// behaviors; there is no meaningful offline form of this suite.
const connectionString = process.env.DATABASE_URL_SYSTEM ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('ingestion-ledger tests require DATABASE_URL_SYSTEM or DATABASE_URL — refusing to skip into vacuity');
}
const pool = new Pool({ connectionString, max: 2 });

let organizationId: string;

async function systemClient() {
  const client = await pool.connect();
  await client.query("set app.actor_type = 'system'");
  return client;
}

async function insertReceiptTestOrganization(): Promise<string> {
  const client = await systemClient();
  try {
    const result = await client.query(
      `insert into organizations (name) values ('ingestion-ledger-test-org') returning id`
    ).catch(async () => {
      // organizations may require more columns in this chain — fall back to any existing org
      const existing = await client.query('select id from organizations limit 1');
      if (existing.rowCount && existing.rowCount > 0) return existing;
      throw new Error('no organization fixture available');
    });
    return result.rows[0].id;
  } finally {
    client.release();
  }
}

function batchInput(overrides: Partial<IngestionBatchInput> = {}): IngestionBatchInput {
  return {
    organizationId,
    adapterScope: 'tms-synthetic',
    sourceSystem: 'synthetic-tms-fixture-v1',
    contentBytes: `batch-bytes-${Math.random()}`,
    extractionOccurredAt: new Date('2026-12-25T00:00:00Z'),
    recordCount: 3,
    declaredControlTotals: { totalCents: 3000, recordCount: 3 },
    actualControlTotals: { totalCents: 3000, recordCount: 3 },
    ...overrides
  };
}

describe('ingestion receipt ledger', () => {
  beforeAll(async () => {
    organizationId = await insertReceiptTestOrganization();
  });
  afterAll(async () => {
    await pool.end();
  });

  it('records a receipt and runs effects exactly once for a fresh batch', async () => {
    let effectRuns = 0;
    const input = batchInput();
    const result = await runIngestionBatch(pool, input, async () => { effectRuns += 1; });
    expect(result.replayed).toBe(false);
    expect(effectRuns).toBe(1);
    expect(result.receipt.contentHash).toBe(ingestionContentHash(input.contentBytes));
    expect(result.receipt.controlTotals).toEqual({ totalCents: 3000, recordCount: 3 });
  });

  it('control-total mismatch refuses the batch — zero state, effects never run', async () => {
    let effectRuns = 0;
    const input = batchInput({ actualControlTotals: { totalCents: 2999, recordCount: 3 } });
    await expect(runIngestionBatch(pool, input, async () => { effectRuns += 1; }))
      .rejects.toBeInstanceOf(ControlTotalMismatchError);
    expect(effectRuns).toBe(0);
    // refusal means NO receipt row — mutation pin: remove the mismatch check and
    // this assertion fails because the row exists
    const client = await systemClient();
    try {
      const rows = await client.query(
        'select count(*)::int as n from integration_ingestion_receipts where adapter_scope = $1 and content_hash = $2',
        [input.adapterScope, ingestionContentHash(input.contentBytes)]
      );
      expect(rows.rows[0].n).toBe(0);
    } finally {
      client.release();
    }
  });

  it('identical re-import is idempotent — same receipt, effects do not re-run', async () => {
    let effectRuns = 0;
    const input = batchInput();
    const first = await runIngestionBatch(pool, input, async () => { effectRuns += 1; });
    const second = await runIngestionBatch(pool, input, async () => { effectRuns += 1; });
    expect(first.replayed).toBe(false);
    expect(second.replayed).toBe(true);
    expect(second.receipt.id).toBe(first.receipt.id);
    expect(effectRuns).toBe(1);
  });

  it('same hash with divergent metadata is a loud collision refusal', async () => {
    const input = batchInput();
    await runIngestionBatch(pool, input);
    const mutated = batchInput({ contentBytes: input.contentBytes, recordCount: 99 });
    await expect(runIngestionBatch(pool, mutated)).rejects.toBeInstanceOf(IngestionHashCollisionError);
  });

  it('effect failure rolls back the receipt — no half-applied state', async () => {
    const input = batchInput();
    await expect(runIngestionBatch(pool, input, async () => { throw new Error('effect exploded'); }))
      .rejects.toThrow('effect exploded');
    const client = await systemClient();
    try {
      const rows = await client.query(
        'select count(*)::int as n from integration_ingestion_receipts where content_hash = $1',
        [ingestionContentHash(input.contentBytes)]
      );
      expect(rows.rows[0].n).toBe(0);
    } finally {
      client.release();
    }
  });

  it('receipts are append-only at the database layer — update and delete both refuse', async () => {
    const input = batchInput();
    const { receipt } = await runIngestionBatch(pool, input);
    const client = await systemClient();
    try {
      await expect(client.query('update integration_ingestion_receipts set record_count = 0 where id = $1', [receipt.id]))
        .rejects.toThrow();
      await expect(client.query('delete from integration_ingestion_receipts where id = $1', [receipt.id]))
        .rejects.toThrow();
    } finally {
      client.release();
    }
  });
});
