import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { IntegrationProviderKey } from '@/lib/integrations/contracts';
import { eldGpsProjectionReferenceMapping, validateEldGpsReferenceConformance } from '@/lib/integrations/eld-gps-reference-mapping';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '@/lib/integrations/mock-providers';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

function request(provider: IntegrationProviderKey, operation: 'pull' | 'reconcile') {
  return { provider, operation, environment: 'development' as const, idempotencyKey: `edge-${provider}-${operation}` };
}

function cloneFixture() {
  return structuredClone(fixture) as MockProviderFixture;
}

function matchedEldProjection(overrides: Record<string, unknown> = {}) {
  return {
    eldStatusExternalRecordId: 'eld-phase14-status-001',
    equipmentExternalRecordId: 'truck-phase14-001',
    operationalStatus: 'driving',
    occurredAt: '2026-01-05T14:00:00.000Z',
    ...overrides
  };
}

function matchedGpsProjection(overrides: Record<string, unknown> = {}) {
  return {
    locationEventExternalRecordId: 'gps-phase14-location-001',
    equipmentExternalRecordId: 'truck-phase14-001',
    generalizedLocation: 'synthetic-region-a',
    occurredAt: '2026-01-05T14:05:00.000Z',
    ...overrides
  };
}

async function reconcileEld(projection: unknown, mutableFixture?: MockProviderFixture) {
  const adapter = createMockIntegrationProviderAdapter('eld_provider', mutableFixture ?? fixture);
  const result = await adapter.reconcile({ ...request('eld_provider', 'reconcile'), payload: { hoursOfServiceProjection: projection } });
  if (result.outcome !== 'success') throw new Error(`expected reconcile success, got ${result.failure.code}`);
  return result.value;
}

async function reconcileGps(projection: unknown, mutableFixture?: MockProviderFixture) {
  const adapter = createMockIntegrationProviderAdapter('gps_provider', mutableFixture ?? fixture);
  const result = await adapter.reconcile({ ...request('gps_provider', 'reconcile'), payload: { positionProjection: projection } });
  if (result.outcome !== 'success') throw new Error(`expected reconcile success, got ${result.failure.code}`);
  return result.value;
}

describe('ELD hours-of-service projection reconciliation', () => {
  it('reconciles an exact projection clean with zero diffs', async () => {
    const result = await reconcileEld([matchedEldProjection()]);
    expect(result.matched).toBe(true);
    expect(result.differences).toEqual([]);
  });

  it('falls through to control-totals-only reconciliation when no projection key is supplied', async () => {
    const adapter = createMockIntegrationProviderAdapter('eld_provider', fixture);
    const result = await adapter.reconcile({ ...request('eld_provider', 'reconcile') });
    expect(result.outcome).toBe('permanent_failure');
    if (result.outcome !== 'success') expect(result.failure.code).toBe('control_totals_required');
  });

  it('reports malformed projection rows fail-closed', async () => {
    for (const projection of ['not-an-array', [null], [[ 'array-row' ]], [42]]) {
      const result = await reconcileEld(projection);
      expect(result.matched).toBe(false);
      expect(result.differences.some((diff) => diff.includes('malformed'))).toBe(true);
    }
  });

  it('reports duplicate projection rows and excludes the ambiguous id from pairwise comparison', async () => {
    const duplicate = matchedEldProjection({ operationalStatus: 'off-duty' });
    const result = await reconcileEld([matchedEldProjection(), duplicate]);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff === 'hours-of-service event eld-phase14-status-001 has duplicate projection rows')).toBe(true);
    // Ambiguity exclusion: no pairwise status diff is reported atop the duplicate.
    expect(result.differences.some((diff) => diff.includes('operational status differs'))).toBe(false);
  });

  it('reports duplicate provider states from a mutated fixture', async () => {
    const mutated = cloneFixture();
    const original = mutated.providers.eld_provider!.records[0]!;
    mutated.providers.eld_provider!.records.push({ ...original, payload: { ...original.payload } });
    const result = await reconcileEld([matchedEldProjection()], mutated);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff.includes('duplicate provider states'))).toBe(true);
  });

  it('reports projection rows missing the external record id', async () => {
    const result = await reconcileEld([matchedEldProjection({ eldStatusExternalRecordId: undefined })]);
    expect(result.matched).toBe(false);
    expect(result.differences).toContain('hours-of-service projection row missing external record id');
  });

  it('reports revision drift between projection and provider', async () => {
    const result = await reconcileEld([matchedEldProjection({ revisionIdentifier: 'rev-9' })]);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff.includes('revision differs') && diff.includes('projection=rev-9') && diff.includes('provider=missing'))).toBe(true);
  });

  it('reports equipment linkage drift', async () => {
    const result = await reconcileEld([matchedEldProjection({ equipmentExternalRecordId: 'truck-phase14-other' })]);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff.includes('equipment linkage differs'))).toBe(true);
  });

  it('reports operational status drift', async () => {
    const result = await reconcileEld([matchedEldProjection({ operationalStatus: 'sleeper-berth' })]);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff.includes('operational status differs'))).toBe(true);
  });

  it('reports occurred-at drift', async () => {
    const result = await reconcileEld([matchedEldProjection({ occurredAt: '2026-01-05T15:00:00.000Z' })]);
    expect(result.matched).toBe(false);
    expect(result.differences.some((diff) => diff.includes('occurred-at differs'))).toBe(true);
  });

  it('reports projection rows with no provider event and provider events with no projection row', async () => {
    const missing = await reconcileEld([matchedEldProjection({ eldStatusExternalRecordId: 'eld-phase14-status-absent' })]);
    expect(missing.differences.some((diff) => diff === 'hours-of-service projection row eld-phase14-status-absent has no provider event')).toBe(true);
    expect(missing.differences.some((diff) => diff === 'provider hours-of-service event eld-phase14-status-001 has no projection row')).toBe(true);
  });

  it('merges projection diffs with control-total diffs when both are supplied — never silently ignoring either', async () => {
    const adapter = createMockIntegrationProviderAdapter('eld_provider', fixture);
    const pull = await adapter.pull(request('eld_provider', 'pull'));
    if (pull.outcome !== 'success') throw new Error('expected pull success');
    const result = await adapter.reconcile({
      ...request('eld_provider', 'reconcile'),
      expectedControlTotals: { ...pull.value.controlTotals, recordCount: 99 },
      payload: { hoursOfServiceProjection: [matchedEldProjection({ operationalStatus: 'off-duty' })] }
    });
    if (result.outcome !== 'success') throw new Error('expected reconcile success');
    expect(result.value.matched).toBe(false);
    expect(result.value.differences.some((diff) => diff.includes('recordCount'))).toBe(true);
    expect(result.value.differences.some((diff) => diff.includes('operational status differs'))).toBe(true);
  });

  it('combines cleanly when projection and control totals both match', async () => {
    const adapter = createMockIntegrationProviderAdapter('eld_provider', fixture);
    const pull = await adapter.pull(request('eld_provider', 'pull'));
    if (pull.outcome !== 'success') throw new Error('expected pull success');
    const result = await adapter.reconcile({
      ...request('eld_provider', 'reconcile'),
      expectedControlTotals: pull.value.controlTotals,
      payload: { hoursOfServiceProjection: [matchedEldProjection()] }
    });
    if (result.outcome !== 'success') throw new Error('expected reconcile success');
    expect(result.value.matched).toBe(true);
    expect(result.value.differences).toEqual([]);
  });

  it('null-normalizes revision/occurred-at identically on both sides — undefined or empty provider values never false-positive', async () => {
    const mutable = cloneFixture();
    for (const providerKey of ['eld_provider', 'gps_provider'] as const) {
      const records = (mutable.providers as Record<string, { records: Array<Record<string, unknown>> }>)[providerKey]!.records;
      for (const record of records) {
        if (providerKey === 'eld_provider' && record.entityType === 'eld_status') {
          delete record.revisionIdentifier;
          record.occurredAt = '';
        }
        if (providerKey === 'gps_provider' && record.entityType === 'location_event') {
          delete record.revisionIdentifier;
          record.occurredAt = '';
        }
      }
    }
    const eldResult = await reconcileEld([matchedEldProjection({ occurredAt: undefined })], mutable);
    expect(eldResult.differences.filter((diff) => diff.includes('revision') || diff.includes('occurred'))).toEqual([]);
    const gpsResult = await reconcileGps([matchedGpsProjection({ occurredAt: undefined })], mutable);
    expect(gpsResult.differences.filter((diff) => diff.includes('revision') || diff.includes('occurred'))).toEqual([]);
  });

  it('still diffs genuine one-sided revision presence — normalization introduces no false negatives', async () => {
    const mutable = cloneFixture();
    const records = (mutable.providers as Record<string, { records: Array<Record<string, unknown>> }>).eld_provider!.records;
    for (const record of records) {
      if (record.entityType === 'eld_status') record.revisionIdentifier = 'rev-present-only-provider';
    }
    const result = await reconcileEld([matchedEldProjection()], mutable);
    expect(result.differences.some((diff) => diff.includes('revision differs'))).toBe(true);
  });

  it('never mutates provider fixture state — reconciliation is read-only even when diffs exist', async () => {
    const mutated = cloneFixture();
    const before = JSON.stringify(mutated.providers.eld_provider!.records);
    await reconcileEld([matchedEldProjection({ operationalStatus: 'off-duty' })], mutated);
    expect(JSON.stringify(mutated.providers.eld_provider!.records)).toBe(before);
  });
});

describe('GPS position projection reconciliation', () => {
  it('reconciles an exact projection clean with zero diffs', async () => {
    const result = await reconcileGps([matchedGpsProjection()]);
    expect(result.matched).toBe(true);
    expect(result.differences).toEqual([]);
  });

  it('reports malformed projection rows fail-closed', async () => {
    for (const projection of [null, [null], ['string-row']]) {
      const result = await reconcileGps(projection);
      expect(result.matched).toBe(false);
      expect(result.differences.some((diff) => diff.includes('malformed'))).toBe(true);
    }
  });

  it('reports duplicate projection rows and duplicate provider states', async () => {
    const result = await reconcileGps([matchedGpsProjection(), matchedGpsProjection({ generalizedLocation: 'synthetic-region-b' })]);
    expect(result.differences.some((diff) => diff === 'position event gps-phase14-location-001 has duplicate projection rows')).toBe(true);

    const mutated = cloneFixture();
    const original = mutated.providers.gps_provider!.records[0]!;
    mutated.providers.gps_provider!.records.push({ ...original, payload: { ...original.payload } });
    const providerDup = await reconcileGps([matchedGpsProjection()], mutated);
    expect(providerDup.differences.some((diff) => diff.includes('duplicate provider states'))).toBe(true);
  });

  it('reports generalized-location, equipment-linkage, occurred-at, and revision drift distinctly', async () => {
    const location = await reconcileGps([matchedGpsProjection({ generalizedLocation: 'synthetic-region-b' })]);
    expect(location.differences.some((diff) => diff.includes('generalized location differs'))).toBe(true);
    expect(location.differences).toHaveLength(1);

    const equipment = await reconcileGps([matchedGpsProjection({ equipmentExternalRecordId: 'truck-phase14-other' })]);
    expect(equipment.differences.some((diff) => diff.includes('equipment linkage differs'))).toBe(true);

    const occurred = await reconcileGps([matchedGpsProjection({ occurredAt: '2026-01-05T14:06:00.000Z' })]);
    expect(occurred.differences.some((diff) => diff.includes('occurred-at differs'))).toBe(true);

    const revision = await reconcileGps([matchedGpsProjection({ revisionIdentifier: 'rev-2' })]);
    expect(revision.differences.some((diff) => diff.includes('revision differs'))).toBe(true);
  });

  it('reports orphan rows in both directions', async () => {
    const result = await reconcileGps([matchedGpsProjection({ locationEventExternalRecordId: 'gps-phase14-location-absent' })]);
    expect(result.differences.some((diff) => diff === 'position projection row gps-phase14-location-absent has no provider event')).toBe(true);
    expect(result.differences.some((diff) => diff === 'provider position event gps-phase14-location-001 has no projection row')).toBe(true);
  });

  it('merges projection diffs with control-total diffs when both are supplied', async () => {
    const adapter = createMockIntegrationProviderAdapter('gps_provider', fixture);
    const pull = await adapter.pull(request('gps_provider', 'pull'));
    if (pull.outcome !== 'success') throw new Error('expected pull success');
    const result = await adapter.reconcile({
      ...request('gps_provider', 'reconcile'),
      expectedControlTotals: { ...pull.value.controlTotals, recordCount: 42 },
      payload: { positionProjection: [matchedGpsProjection({ generalizedLocation: 'synthetic-region-b' })] }
    });
    if (result.outcome !== 'success') throw new Error('expected reconcile success');
    expect(result.value.differences.some((diff) => diff.includes('recordCount'))).toBe(true);
    expect(result.value.differences.some((diff) => diff.includes('generalized location differs'))).toBe(true);
  });

  it('never mutates provider fixture state — reconciliation is read-only even when diffs exist', async () => {
    const mutated = cloneFixture();
    const before = JSON.stringify(mutated.providers.gps_provider!.records);
    await reconcileGps([matchedGpsProjection({ generalizedLocation: 'synthetic-region-b' })], mutated);
    expect(JSON.stringify(mutated.providers.gps_provider!.records)).toBe(before);
  });
});

describe('ELD/GPS reference-mapping conformance', () => {
  const capabilities = {
    eld_provider: ['eld_status', 'mileage'],
    gps_provider: ['location_event']
  };
  const fixtureEntityTypes = {
    eld_provider: (fixture.providers.eld_provider?.records ?? []).map((record) => record.entityType),
    gps_provider: (fixture.providers.gps_provider?.records ?? []).map((record) => record.entityType)
  } as const;

  it('validates the projection surface against declared capabilities and governed fixtures with zero violations', () => {
    expect(validateEldGpsReferenceConformance({ providerCapabilities: capabilities, fixtureEntityTypes })).toEqual([]);
  });

  it('fails closed when a declared capability drops the reconciled entity type', () => {
    const violations = validateEldGpsReferenceConformance({ providerCapabilities: { ...capabilities, eld_provider: ['mileage'] }, fixtureEntityTypes });
    expect(violations.some((violation) => violation.includes('eld_provider') && violation.includes('eld_status'))).toBe(true);
  });

  it('fails closed when fixtures carry no reference rows for the reconciled entity type', () => {
    const violations = validateEldGpsReferenceConformance({ providerCapabilities: capabilities, fixtureEntityTypes: { ...fixtureEntityTypes, gps_provider: [] } });
    expect(violations.some((violation) => violation.includes('gps_provider') && violation.includes('location_event'))).toBe(true);
  });

  it('pins the exact projection surface keys consumed by the reconcilers', () => {
    expect(eldGpsProjectionReferenceMapping.eld_provider.projectionPayloadKey).toBe('hoursOfServiceProjection');
    expect(eldGpsProjectionReferenceMapping.eld_provider.reconciledEntityType).toBe('eld_status');
    expect(eldGpsProjectionReferenceMapping.gps_provider.projectionPayloadKey).toBe('positionProjection');
    expect(eldGpsProjectionReferenceMapping.gps_provider.reconciledEntityType).toBe('location_event');
  });

  it('carries no vendor identifiers anywhere in the mapping surface', () => {
    const serialized = JSON.stringify(eldGpsProjectionReferenceMapping).toLowerCase();
    for (const vendorish of ['samsara', 'motive', 'keeptruckin', 'verizon', 'geotab', 'omnitracs', 'datatruck']) {
      expect(serialized.includes(vendorish)).toBe(false);
    }
  });
});
