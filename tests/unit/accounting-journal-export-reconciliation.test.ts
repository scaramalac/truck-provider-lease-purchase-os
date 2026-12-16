import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createIntegrationRecord, integrationControlTotals, type IntegrationProviderKey } from '@/lib/integrations/contracts';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '@/lib/integrations/mock-providers';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

function request(provider: IntegrationProviderKey, operation: 'pull' | 'reconcile') {
  return { provider, operation, environment: 'development' as const, idempotencyKey: `edge-${provider}-${operation}` };
}

function cloneFixture() {
  return structuredClone(fixture) as MockProviderFixture;
}

function matchedEntryOne(overrides: Record<string, unknown> = {}) {
  return {
    entryExternalRecordId: 'acct-phase14-entry-001',
    entryDate: '2026-01-05',
    sourceReference: 'settlement-export-phase14-001',
    memo: 'synthetic settlement export receivable accrual',
    revisionIdentifier: 'rev-1',
    lines: [
      { accountCode: '1310', debitCents: 125000, contractorExternalRecordId: 'dt-phase14-contractor-001', memo: 'synthetic financing receivable accrual' },
      { accountCode: '4320', creditCents: 125000, memo: 'synthetic contract revenue recognition' }
    ],
    ...overrides
  };
}

function matchedEntryTwo(overrides: Record<string, unknown> = {}) {
  return {
    entryExternalRecordId: 'acct-phase14-entry-002',
    entryDate: '2026-01-05',
    sourceReference: 'settlement-export-phase14-001',
    memo: 'synthetic settlement export disbursement',
    revisionIdentifier: 'rev-1',
    lines: [
      { accountCode: '2010', debitCents: 125000, contractorExternalRecordId: 'dt-phase14-contractor-001', memo: 'synthetic contractor settlement payable relief' },
      { accountCode: '1010', creditCents: 125000, memo: 'synthetic cash disbursement' }
    ],
    ...overrides
  };
}

function matchedProjection(overrides: Record<string, unknown> = {}) {
  return [{
    batchExternalRecordId: 'acct-phase14-batch-001',
    entries: [matchedEntryOne(), matchedEntryTwo()],
    ...overrides
  }];
}

async function reconcileAccounting(projection: unknown, mutableFixture?: MockProviderFixture, expectedControlTotals?: { recordCount: number; payloadSha256: string }) {
  const adapter = createMockIntegrationProviderAdapter('accounting_system', mutableFixture ?? fixture);
  const result = await adapter.reconcile({
    ...request('accounting_system', 'reconcile'),
    ...(expectedControlTotals ? { expectedControlTotals } : {}),
    payload: { journalExportProjection: projection }
  });
  if (result.outcome !== 'success') throw new Error(`expected reconcile success, got ${result.failure.code}`);
  return result.value;
}

describe('accounting journal-export reconciliation', () => {
  it('reconciles an exact double-entry projection clean with zero diffs', async () => {
    const result = await reconcileAccounting(matchedProjection());
    expect(result.matched).toBe(true);
    expect(result.differences).toEqual([]);
  });

  it('falls through to control-totals-only reconciliation when no projection key is supplied', async () => {
    const adapter = createMockIntegrationProviderAdapter('accounting_system', fixture);
    const result = await adapter.reconcile({ ...request('accounting_system', 'reconcile') });
    expect(result.outcome).toBe('permanent_failure');
    if (result.outcome !== 'success') expect(result.failure.code).toBe('control_totals_required');
  });

  it('reports malformed projections and malformed batch entry structure fail-closed', async () => {
    for (const projection of ['not-an-array', [null], [42]]) {
      const result = await reconcileAccounting(projection);
      expect(result.matched).toBe(false);
      expect(result.differences.some((diff) => diff.includes('malformed'))).toBe(true);
    }
    const malformedEntries = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: 'not-an-array' }]);
    expect(malformedEntries.differences.some((diff) => diff.includes('malformed entries'))).toBe(true);
  });

  it('reports missing batch and entry external record ids', async () => {
    const noBatch = await reconcileAccounting([{ entries: [matchedEntryOne()] }]);
    expect(noBatch.differences.some((diff) => diff.includes('batch missing batch external record id'))).toBe(true);
    const noEntry = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [matchedEntryOne({ entryExternalRecordId: undefined })] }]);
    expect(noEntry.differences.some((diff) => diff.includes('missing batch or entry external record id'))).toBe(true);
  });

  it('rejects double-entry-imbalanced projection entries — unbalanced exports violate ledger doctrine', async () => {
    const imbalanced = matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: 125000, memo: 'x' },
      { accountCode: '4320', creditCents: 124999, memo: 'y' }
    ] });
    const result = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [imbalanced] }]);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff.includes('not double-entry balanced') && diff.includes('125000') && diff.includes('124999'))).toBe(true);
  });

  it('rejects lines violating the single-sided debit/credit doctrine in both directions', async () => {
    const bothSides = matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: 125000, creditCents: 125000, memo: 'x' },
      { accountCode: '4320', creditCents: 125000, memo: 'y' }
    ] });
    const both = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [bothSides] }]);
    expect(both.differences.some((diff) => diff.includes('violates single-sided debit/credit doctrine'))).toBe(true);

    const neither = matchedEntryOne({ lines: [
      { accountCode: '1310', memo: 'x' },
      { accountCode: '4320', creditCents: 125000, memo: 'y' }
    ] });
    const neitherResult = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [neither] }]);
    expect(neitherResult.differences.some((diff) => diff.includes('violates single-sided debit/credit doctrine'))).toBe(true);
  });

  it('fails closed on non-integer and negative amounts rather than skipping comparison', async () => {
    const fractional = matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: 125000.5, memo: 'x' },
      { accountCode: '4320', creditCents: 125000.5, memo: 'y' }
    ] });
    const result = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [fractional] }]);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff.includes('not a non-negative integer'))).toBe(true);

    const negative = matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: -125000, memo: 'x' },
      { accountCode: '4320', creditCents: 125000, memo: 'y' }
    ] });
    const negativeResult = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [negative] }]);
    expect(negativeResult.differences.some((diff) => diff.includes('not a non-negative integer'))).toBe(true);
  });

  it('reports batch entry-count and amount-hash control-total diffs', async () => {
    const countOnly = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [matchedEntryOne()] }]);
    expect(countOnly.differences.some((diff) => diff.includes('entry count differs') && diff.includes('projection=1') && diff.includes('provider=2'))).toBe(true);

    const amountDrift = matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: 126000, memo: 'synthetic financing receivable accrual' },
      { accountCode: '4320', creditCents: 126000, memo: 'synthetic contract revenue recognition' }
    ] });
    const hashOnly = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [amountDrift, matchedEntryTwo()] }]);
    expect(hashOnly.differences.some((diff) => diff === 'journal batch acct-phase14-batch-001 amount hash differs')).toBe(true);
    expect(hashOnly.differences.some((diff) => diff.includes('entry count differs'))).toBe(false);
  });

  it('reports entry-level revision, date, source-reference, account, amount, contractor, and memo drift', async () => {
    const base = (entry: Record<string, unknown>) => [{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [entry, matchedEntryTwo()] }];

    const revision = await reconcileAccounting(base(matchedEntryOne({ revisionIdentifier: 'rev-2' })));
    expect(revision.differences.some((diff) => diff.includes('revision differs'))).toBe(true);

    const date = await reconcileAccounting(base(matchedEntryOne({ entryDate: '2026-01-06' })));
    expect(date.differences.some((diff) => diff.includes('entry date differs'))).toBe(true);

    const source = await reconcileAccounting(base(matchedEntryOne({ sourceReference: 'settlement-export-other' })));
    expect(source.differences.some((diff) => diff.includes('source reference differs'))).toBe(true);

    const account = await reconcileAccounting(base(matchedEntryOne({ lines: [
      { accountCode: '1320', debitCents: 125000, contractorExternalRecordId: 'dt-phase14-contractor-001', memo: 'synthetic financing receivable accrual' },
      { accountCode: '4320', creditCents: 125000, memo: 'synthetic contract revenue recognition' }
    ] })));
    expect(account.differences.some((diff) => diff.includes('line account code differs'))).toBe(true);

    const contractor = await reconcileAccounting(base(matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: 125000, contractorExternalRecordId: 'dt-phase14-contractor-other', memo: 'synthetic financing receivable accrual' },
      { accountCode: '4320', creditCents: 125000, memo: 'synthetic contract revenue recognition' }
    ] })));
    expect(contractor.differences.some((diff) => diff.includes('line contractor linkage differs'))).toBe(true);

    const memo = await reconcileAccounting(base(matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: 125000, contractorExternalRecordId: 'dt-phase14-contractor-001', memo: 'drifted memo' },
      { accountCode: '4320', creditCents: 125000, memo: 'synthetic contract revenue recognition' }
    ] })));
    expect(memo.differences.some((diff) => diff.includes('line memo differs'))).toBe(true);
  });

  it('treats absent and explicit-zero amounts as semantically identical per ledger zero-fill doctrine', async () => {
    const explicitZero = matchedEntryOne({ lines: [
      { accountCode: '1310', debitCents: 125000, creditCents: 0, contractorExternalRecordId: 'dt-phase14-contractor-001', memo: 'synthetic financing receivable accrual' },
      { accountCode: '4320', debitCents: 0, creditCents: 125000, memo: 'synthetic contract revenue recognition' }
    ] });
    const result = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [explicitZero, matchedEntryTwo()] }]);
    expect(result.differences.some((diff) => diff.includes('line amount differs'))).toBe(false);
  });

  it('reports duplicates on both sides with ambiguity exclusion from pairwise comparison', async () => {
    const duplicate = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [matchedEntryOne(), matchedEntryOne({ memo: 'variant' }), matchedEntryTwo()] }]);
    expect(duplicate.differences.some((diff) => diff === 'journal entry acct-phase14-batch-001/acct-phase14-entry-001 has duplicate projection rows')).toBe(true);

    const mutated = cloneFixture();
    const original = mutated.providers.accounting_system!.records[0]!;
    mutated.providers.accounting_system!.records.push({ ...original, payload: structuredClone(original.payload) });
    const providerDup = await reconcileAccounting(matchedProjection(), mutated);
    expect(providerDup.differences.some((diff) => diff.includes('duplicate provider states'))).toBe(true);
  });

  it('keys entry identity composite on batch and entry — the same entry id in a different batch is not a match', async () => {
    const wrongBatch = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-other', entries: [matchedEntryOne(), matchedEntryTwo()] }]);
    expect(wrongBatch.matched).toBe(false);
    expect(wrongBatch.differences.some((diff) => diff.includes('has no provider journal entry'))).toBe(true);
    expect(wrongBatch.differences.some((diff) => diff.includes('has no projection row'))).toBe(true);
  });

  it('reports orphan rows in both directions', async () => {
    const result = await reconcileAccounting([]);
    expect(result.differences.some((diff) => diff === 'provider journal entry acct-phase14-batch-001/acct-phase14-entry-001 has no projection row')).toBe(true);
    const extra = await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [matchedEntryOne(), matchedEntryTwo(), matchedEntryOne({ entryExternalRecordId: 'acct-phase14-entry-absent' })] }]);
    expect(extra.differences.some((diff) => diff.includes('acct-phase14-entry-absent') && diff.includes('has no provider journal entry'))).toBe(true);
  });

  it('diffs provider journal entries missing batch linkage — null-key provider rows never escape the orphan check', async () => {
    const mutated = cloneFixture();
    const records = (mutated.providers as Record<string, { records: Array<Record<string, unknown>> }>).accounting_system!.records;
    let stripped = 0;
    for (const record of records) {
      if (record.entityType === 'journal_entry' && record.externalRecordId === 'acct-phase14-entry-001') {
        delete (record.payload as Record<string, unknown>).batchExternalRecordId;
        stripped += 1;
      }
    }
    expect(stripped).toBe(1);
    const result = await reconcileAccounting(matchedProjection(), mutated);
    expect(result.matched).toBe(false);
    expect(result.differences).toContain('provider journal entry missing batch or entry external record id');
  });

  it('merges projection diffs with control-total diffs when both are supplied — never silently ignoring either', async () => {
    // accounting_system is outbound — read-back happens inside reconciliation
    // itself, so expected control totals are computed exactly as the adapter
    // computes them internally over the fixture records.
    const fixtureTotals = integrationControlTotals(
      (fixture.providers.accounting_system?.records ?? []).map((record) => createIntegrationRecord({
        entityType: record.entityType,
        externalRecordId: record.externalRecordId,
        revisionIdentifier: record.revisionIdentifier ?? null,
        occurredAt: record.occurredAt,
        payload: record.payload
      }))
    );
    const both = await reconcileAccounting(
      [{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [matchedEntryOne({ entryDate: '2026-01-06' }), matchedEntryTwo()] }],
      undefined,
      { ...fixtureTotals, recordCount: 99 }
    );
    expect(both.differences.some((diff) => diff.includes('recordCount'))).toBe(true);
    expect(both.differences.some((diff) => diff.includes('entry date differs'))).toBe(true);

    const clean = await reconcileAccounting(matchedProjection(), undefined, fixtureTotals);
    expect(clean.matched).toBe(true);
    expect(clean.differences).toEqual([]);
  });

  it('never mutates provider fixture state — reconciliation is read-only even when diffs exist', async () => {
    const mutated = cloneFixture();
    const before = JSON.stringify(mutated.providers.accounting_system!.records);
    await reconcileAccounting([{ batchExternalRecordId: 'acct-phase14-batch-001', entries: [matchedEntryOne({ entryDate: '2026-01-06' })] }], mutated);
    expect(JSON.stringify(mutated.providers.accounting_system!.records)).toBe(before);
  });

  it('fixture journal entries are themselves double-entry balanced integer-cent reference rows', () => {
    const records = fixture.providers.accounting_system?.records ?? [];
    expect(records.length).toBeGreaterThan(0);
    for (const record of records) {
      const lines = (record.payload.lines ?? []) as { debitCents?: number; creditCents?: number }[];
      const debits = lines.reduce((sum, line) => sum + (line.debitCents ?? 0), 0);
      const credits = lines.reduce((sum, line) => sum + (line.creditCents ?? 0), 0);
      expect(debits).toBe(credits);
      for (const line of lines) {
        if (line.debitCents !== undefined) expect(Number.isInteger(line.debitCents)).toBe(true);
        if (line.creditCents !== undefined) expect(Number.isInteger(line.creditCents)).toBe(true);
      }
    }
  });
});
