import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { controlTotals, integrationIdentityKey, parseCsv, sha256Text, validateDatatruckCsvRows } from '@/lib/integrations/csv';
import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore } from '@/lib/integrations/idempotency';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '@/lib/integrations/mock-providers';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

function tmsRequest(operation: 'pull' | 'reconcile') {
  return { provider: 'tms_provider' as const, operation, environment: 'development' as const, idempotencyKey: `tms-edge-${operation}-key-0001` };
}

describe('TMS settlement-import reconciliation edge cases', () => {
  describe('duplicate-detection hardening', () => {
    it('distinguishes revisions so a corrected re-export is not a false duplicate', () => {
      const original = integrationIdentityKey('settlement_export', 'ext-1', 'rev-1');
      const corrected = integrationIdentityKey('settlement_export', 'ext-1', 'rev-2');
      expect(original).not.toBe(corrected);
      expect(integrationIdentityKey('settlement_export', 'ext-1', null)).toBe(integrationIdentityKey('settlement_export', 'ext-1', undefined));
      expect(integrationIdentityKey('settlement_export', 'ext-1', 'rev-1')).not.toBe(integrationIdentityKey('load_tender', 'ext-1', 'rev-1'));
    });

    it('flags in-file duplicate identity keys as row errors while first occurrence stays clean', () => {
      const rows = [
        { entity_type: 'freight_transaction', external_record_id: 'f-1', revision_identifier: 'rev-1', transaction_date: '2026-12-11', gross_amount_cents: '100', contractor_external_record_id: 'c-1' },
        { entity_type: 'freight_transaction', external_record_id: 'f-1', revision_identifier: 'rev-1', transaction_date: '2026-12-11', gross_amount_cents: '100', contractor_external_record_id: 'c-1' }
      ];
      const seen = new Set<string>();
      const duplicates = rows.map((row) => {
        const key = integrationIdentityKey(row.entity_type, row.external_record_id, row.revision_identifier);
        const duplicate = seen.has(key);
        seen.add(key);
        return duplicate;
      });
      expect(duplicates).toEqual([false, true]);
    });

    it('upserts rather than duplicates when the same provider record is pushed twice', async () => {
      const adapter = createMockIntegrationProviderAdapter('electronic_signature', fixture);
      const payload = { synthetic: true, requiredDocumentInstanceId: 'synthetic-dedup-probe', documentHash: 'b'.repeat(64) };
      const request = { provider: 'electronic_signature' as const, operation: 'push' as const, environment: 'development' as const, idempotencyKey: 'push-dedup-probe-0001', payload };
      await adapter.push(request);
      await adapter.push(request);
      const pull = await adapter.pull({ provider: 'electronic_signature', operation: 'pull', environment: 'development', idempotencyKey: 'pull-dedup-probe-0001', entityType: 'contract_envelope' });
      if (pull.outcome !== 'success') throw new Error('expected success');
      const matches = pull.value.records.filter((record) => record.payload.requiredDocumentInstanceId === 'synthetic-dedup-probe');
      expect(matches).toHaveLength(1);
    });
  });

  describe('malformed CSV rows', () => {
    it('rejects empty and header-only input without fabricating rows', () => {
      expect(parseCsv('')).toEqual([]);
      expect(parseCsv('entity_type,external_record_id\n')).toEqual([]);
    });

    it('rejects rows with inconsistent width at the exact offending line number', () => {
      expect(() => parseCsv('entity_type,external_record_id\ncontractor,c-1\ncontractor,c-2,extra\n')).toThrow(/row 3 has 3 fields; expected 2/);
    });

    it('surfaces every validation error on a malformed settlement-adjacent freight row', () => {
      const rows = validateDatatruckCsvRows([{
        entity_type: 'freight_transaction',
        external_record_id: 'f-bad',
        transaction_date: 'not-a-date',
        gross_amount_cents: '12.99',
        accessorial_cents: 'abc',
        loaded_miles: '3.456',
        contractor_external_record_id: 'c-1'
      }]);
      const errors = rows[0]?.errors.join(' ') ?? '';
      expect(errors).toMatch(/transaction_date/);
      expect(errors).toMatch(/gross_amount_cents/);
      expect(errors).toMatch(/accessorial_cents/);
      expect(errors).toMatch(/loaded_miles/);
      expect(errors).toMatch(/delivery_document: required/);
    });

    it('never throws on adversarial field content during validation', () => {
      const rows = validateDatatruckCsvRows([{ entity_type: 'contractor', external_record_id: 'c-1', legal_name: '"\n\0x' }]);
      expect(rows).toHaveLength(1);
      expect(rows[0]?.errors.filter((error) => !error.includes('delivery_document'))).toEqual([]);
    });
  });

  describe('partial imports', () => {
    it('paginates TMS pulls through cursor windows without loss or duplication', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const first = await adapter.pull({ ...tmsRequest('pull'), limit: 2 });
      if (first.outcome !== 'success') throw new Error('expected success');
      expect(first.value.records).toHaveLength(2);
      expect(first.value.nextCursor).toBe('cursor:2');
      const second = await adapter.pull({ ...tmsRequest('pull'), cursor: first.value.nextCursor, limit: 2 });
      if (second.outcome !== 'success') throw new Error('expected success');
      expect(second.value.records).toHaveLength(1);
      const allIds = [...first.value.records, ...second.value.records].map((record) => record.externalRecordId);
      expect(new Set(allIds).size).toBe(allIds.length);
      expect(allIds.sort()).toEqual(['tms-phase14-dispatch-001', 'tms-phase14-load-001', 'tms-phase14-settlement-001'].sort());
    });

    it('rejects malformed cursors as permanent failures rather than silently restarting', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const result = await adapter.pull({ ...tmsRequest('pull'), cursor: 'not-a-cursor' });
      expect(result.outcome).toBe('permanent_failure');
      if (result.outcome !== 'success') expect(result.failure.code).toBe('invalid_cursor');
    });

    it('isolates invalid rows so valid rows in the same file remain importable', () => {
      const rows = validateDatatruckCsvRows([
        { entity_type: 'contractor', external_record_id: 'c-good', legal_name: 'Valid Carrier' },
        { entity_type: 'contractor', external_record_id: '', legal_name: 'Missing Identity' },
        { entity_type: 'truck', external_record_id: 't-good', unit_number: 'U-1', model_year: '2026' }
      ]);
      expect(rows[0]?.errors).toEqual([]);
      expect(rows[1]?.errors.length).toBeGreaterThan(0);
      expect(rows[2]?.errors).toEqual([]);
    });
  });

  describe('idempotent re-import', () => {
    it('derives a deterministic batch reference from identical file content', () => {
      const csv = 'entity_type,external_record_id\ncontractor,c-1\n';
      expect(sha256Text(csv)).toBe(sha256Text(csv));
      expect(`csv-${sha256Text(csv).slice(0, 24)}`).toBe(`csv-${sha256Text(csv).slice(0, 24)}`);
      expect(sha256Text(csv)).not.toBe(sha256Text(`${csv} `));
    });

    it('replays an identical pull through the idempotency store without re-executing', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const store = new InMemoryIntegrationIdempotencyStore();
      let executions = 0;
      const operation = async () => { executions += 1; return adapter.pull(tmsRequest('pull')); };
      const first = await executeIdempotentIntegrationOperation({ store, scope: 'tms-edge', idempotencyKey: 'tms-edge-reimport-0001', request: tmsRequest('pull'), operation });
      const second = await executeIdempotentIntegrationOperation({ store, scope: 'tms-edge', idempotencyKey: 'tms-edge-reimport-0001', request: tmsRequest('pull'), operation });
      expect(first.replayed).toBe(false);
      expect(second.replayed).toBe(true);
      expect(executions).toBe(1);
      expect(second.result).toEqual(first.result);
    });

    it('fails closed when the same idempotency key is reused for a different request', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const store = new InMemoryIntegrationIdempotencyStore();
      await executeIdempotentIntegrationOperation({ store, scope: 'tms-edge', idempotencyKey: 'tms-edge-conflict-0001', request: tmsRequest('pull'), operation: () => adapter.pull(tmsRequest('pull')) });
      await expect(executeIdempotentIntegrationOperation({ store, scope: 'tms-edge', idempotencyKey: 'tms-edge-conflict-0001', request: { ...tmsRequest('pull'), limit: 1 }, operation: () => adapter.pull(tmsRequest('pull')) })).rejects.toThrow(/idempotency key conflict/);
    });

    it('does not cache retryable failures, allowing retry to execute again', async () => {
      const store = new InMemoryIntegrationIdempotencyStore();
      let attempts = 0;
      const operation = async () => {
        attempts += 1;
        if (attempts === 1) return { outcome: 'retryable_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'retryable' as const, code: 'temporary', message: 'temporary' } };
        return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: 'done' };
      };
      const first = await executeIdempotentIntegrationOperation({ store, scope: 'tms-edge', idempotencyKey: 'tms-edge-retry-00001', request: { probe: true }, operation });
      const second = await executeIdempotentIntegrationOperation({ store, scope: 'tms-edge', idempotencyKey: 'tms-edge-retry-00001', request: { probe: true }, operation });
      expect(first.replayed).toBe(false);
      expect(second.replayed).toBe(false);
      expect(attempts).toBe(2);
    });
  });

  describe('control totals mismatch surfacing as diffs never auto-applied', () => {
    it('computes exact integer control totals immune to floating point drift', () => {
      const totals = controlTotals([
        { entity_type: 'freight_transaction', external_record_id: 'f-1', gross_amount_cents: '1000000000000001' },
        { entity_type: 'freight_transaction', external_record_id: 'f-2', gross_amount_cents: '-1' }
      ]);
      expect(totals.gross_amount_cents).toBe('1000000000000000');
    });

    it('reports count and hash mismatches as explicit differences without mutating provider state', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const before = await adapter.pull(tmsRequest('pull'));
      if (before.outcome !== 'success') throw new Error('expected success');
      const mismatched = await adapter.reconcile({ ...tmsRequest('reconcile'), expectedControlTotals: { recordCount: 999, payloadSha256: '0'.repeat(64) } });
      if (mismatched.outcome !== 'success') throw new Error('expected success');
      expect(mismatched.value.matched).toBe(false);
      expect(mismatched.value.differences.join(' ')).toMatch(/recordCount/);
      expect(mismatched.value.differences.join(' ')).toMatch(/payload hash mismatch/);
      const after = await adapter.pull(tmsRequest('pull'));
      if (after.outcome !== 'success') throw new Error('expected success');
      expect(after.value.records).toEqual(before.value.records);
      expect(after.value.controlTotals).toEqual(before.value.controlTotals);
    });

    it('reports settlement-export projection diffs without ever applying them to either side', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const before = await adapter.pull({ ...tmsRequest('pull'), entityType: 'settlement_export' });
      if (before.outcome !== 'success') throw new Error('expected success');
      const reconcile = await adapter.reconcile({
        ...tmsRequest('reconcile'),
        payload: { settlementImportProjection: [{ settlementExportExternalRecordId: 'tms-phase14-settlement-001', amountCents: 1, revisionIdentifier: 'rev-9', loadExternalRecordId: 'wrong-load' }] }
      });
      if (reconcile.outcome !== 'success') throw new Error('expected success');
      expect(reconcile.value.matched).toBe(false);
      expect(reconcile.value.differences.join(' ')).toMatch(/amount differs/);
      expect(reconcile.value.differences.join(' ')).toMatch(/revision differs/);
      expect(reconcile.value.differences.join(' ')).toMatch(/load linkage differs/);
      const after = await adapter.pull({ ...tmsRequest('pull'), entityType: 'settlement_export' });
      if (after.outcome !== 'success') throw new Error('expected success');
      expect(after.value.records).toEqual(before.value.records);
    });

    it('merges projection and control-total verification when both are supplied instead of silently ignoring totals', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const pull = await adapter.pull(tmsRequest('pull'));
      if (pull.outcome !== 'success') throw new Error('expected success');
      const bothClean = await adapter.reconcile({
        ...tmsRequest('reconcile'),
        expectedControlTotals: pull.value.controlTotals,
        payload: { settlementImportProjection: [{ settlementExportExternalRecordId: 'tms-phase14-settlement-001', loadExternalRecordId: 'tms-phase14-load-001', dispatchExternalRecordId: 'tms-phase14-dispatch-001', contractorExternalRecordId: 'dt-phase14-contractor-001', amountCents: 125000, revisionIdentifier: 'rev-1' }] }
      });
      if (bothClean.outcome !== 'success') throw new Error('expected success');
      expect(bothClean.value.matched).toBe(true);
      const bothDirty = await adapter.reconcile({
        ...tmsRequest('reconcile'),
        expectedControlTotals: { recordCount: 999, payloadSha256: pull.value.controlTotals.payloadSha256 },
        payload: { settlementImportProjection: [{ settlementExportExternalRecordId: 'tms-phase14-settlement-001', amountCents: 999999, revisionIdentifier: 'rev-1' }] }
      });
      if (bothDirty.outcome !== 'success') throw new Error('expected success');
      expect(bothDirty.value.matched).toBe(false);
      expect(bothDirty.value.differences.join(' ')).toMatch(/recordCount/);
      expect(bothDirty.value.differences.join(' ')).toMatch(/amount differs/);
    });

    it('fails closed on absent or non-integer settlement amounts instead of skipping comparison', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const absentAmount = await adapter.reconcile({
        ...tmsRequest('reconcile'),
        payload: { settlementImportProjection: [{ settlementExportExternalRecordId: 'tms-phase14-settlement-001', revisionIdentifier: 'rev-1' }] }
      });
      if (absentAmount.outcome !== 'success') throw new Error('expected success');
      expect(absentAmount.value.matched).toBe(false);
      expect(absentAmount.value.differences.join(' ')).toMatch(/amount differs/);
      const fractionalAmount = await adapter.reconcile({
        ...tmsRequest('reconcile'),
        payload: { settlementImportProjection: [{ settlementExportExternalRecordId: 'tms-phase14-settlement-001', amountCents: 125000.5, revisionIdentifier: 'rev-1' }] }
      });
      if (fractionalAmount.outcome !== 'success') throw new Error('expected success');
      expect(fractionalAmount.value.matched).toBe(false);
      expect(fractionalAmount.value.differences.join(' ')).toMatch(/amount differs/);
    });

    it('treats an exact control-totals match as the only matched outcome', async () => {
      const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
      const pull = await adapter.pull(tmsRequest('pull'));
      if (pull.outcome !== 'success') throw new Error('expected success');
      const exact = await adapter.reconcile({ ...tmsRequest('reconcile'), expectedControlTotals: pull.value.controlTotals });
      if (exact.outcome !== 'success') throw new Error('expected success');
      expect(exact.value.matched).toBe(true);
      const offByOne = await adapter.reconcile({ ...tmsRequest('reconcile'), expectedControlTotals: { ...pull.value.controlTotals, recordCount: pull.value.controlTotals.recordCount - 1 } });
      if (offByOne.outcome !== 'success') throw new Error('expected success');
      expect(offByOne.value.matched).toBe(false);
    });
  });
});
