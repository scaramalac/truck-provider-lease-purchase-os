import { describe, expect, it } from 'vitest';
import {
  classifyCrossPlaneConsistency,
  extractMovementWindows,
  extractPurchaseObservations,
  type PlaneEnvelope
} from '../../lib/intelligence/reconciliation/cross-plane';

// Cross-plane reconciliation witnesses (round-8 assignment 3).
// Signal classification honesty, loud uncorrelatability, vacuity fail-closed,
// permutation invariance, canonical ordering.

function envelope(entityType: string, recordIdentity: string, payload: Record<string, unknown>, sourceSystem = 'testplane'): PlaneEnvelope {
  return {
    entityType,
    provenance: {
      sourceSystem,
      extractionTimestamp: '2026-01-10T00:00:00Z',
      ingestionTimestamp: '2026-01-10T00:01:00Z',
      recordIdentity
    },
    payload
  };
}

const HOUR = 3600000;

describe('extractPurchaseObservations', () => {
  it('extracts typed observations for correctly-keyed records', () => {
    const envelopes = [envelope('fuel_transaction', 'ft-1', { unitId: 'unit-a', occurredAt: '2026-01-05T10:00:00Z', amountCents: 15000 })];
    const { observations, failures } = extractPurchaseObservations(envelopes, 'fuel_transaction', { unitKey: 'unitId', timestampKey: 'occurredAt' });
    expect(observations.length).toEqual(1);
    expect(observations[0]!.unitIdentity).toEqual('unit-a');
    expect(failures.length).toEqual(0);
  });

  it('missing correlation keys are loud extraction failures, never silent drops', () => {
    const envelopes = [envelope('fuel_transaction', 'ft-nokey', { amountCents: 15000 })];
    const { observations, failures } = extractPurchaseObservations(envelopes, 'fuel_transaction', { unitKey: 'unitId', timestampKey: 'occurredAt' });
    expect(observations.length).toEqual(0);
    expect(failures.length).toEqual(1);
    expect(failures[0]!.missingKeys).toContain('unitId');
    expect(failures[0]!.missingKeys).toContain('occurredAt');
  });

  it('skips non-matching entity types silently - entity filtering is not extraction failure', () => {
    const envelopes = [envelope('card_unit_mapping', 'cm-1', {})];
    const { observations, failures } = extractPurchaseObservations(envelopes, 'fuel_transaction', { unitKey: 'unitId', timestampKey: 'occurredAt' });
    expect(observations.length).toEqual(0);
    expect(failures.length).toEqual(0);
  });
});

describe('extractMovementWindows', () => {
  it('extracts windows and refuses end-before-start loudly', () => {
    const good = envelope('dispatch_order', 'do-1', { unitId: 'unit-a', windowStart: '2026-01-05T08:00:00Z', windowEnd: '2026-01-05T18:00:00Z' });
    const inverted = envelope('dispatch_order', 'do-bad', { unitId: 'unit-a', windowStart: '2026-01-05T18:00:00Z', windowEnd: '2026-01-05T08:00:00Z' });
    const { windows, failures } = extractMovementWindows([good, inverted], ['dispatch_order'], { unitKey: 'unitId', startKey: 'windowStart', endKey: 'windowEnd' });
    expect(windows.length).toEqual(1);
    expect(failures.length).toEqual(1);
    expect(failures[0]!.missingKeys).toContain('window_end_before_start');
  });
});

describe('classifyCrossPlaneConsistency', () => {
  const purchaseInWindow = { recordIdentity: 'ft-1', sourceSystem: 'fuel', unitIdentity: 'unit-a', occurredAtMs: Date.parse('2026-01-05T10:00:00Z') };
  const purchaseOutside = { recordIdentity: 'ft-2', sourceSystem: 'fuel', unitIdentity: 'unit-a', occurredAtMs: Date.parse('2026-01-08T10:00:00Z') };
  const purchaseOrphanUnit = { recordIdentity: 'ft-3', sourceSystem: 'fuel', unitIdentity: 'unit-z', occurredAtMs: Date.parse('2026-01-05T10:00:00Z') };
  const windowJan5 = { recordIdentity: 'do-1', sourceSystem: 'tms', unitIdentity: 'unit-a', windowStartMs: Date.parse('2026-01-05T08:00:00Z'), windowEndMs: Date.parse('2026-01-05T18:00:00Z') };

  it('corroborates purchases inside movement windows', () => {
    const report = classifyCrossPlaneConsistency([purchaseInWindow], [windowJan5], 0, 2 * HOUR);
    expect(report.corroboratedCount).toEqual(1);
    expect(report.missingCorrespondenceCount).toEqual(0);
    expect(report.findings[0]!.classification).toEqual('corroborated');
  });

  it('the directive witness: fuel purchase with no corresponding TMS movement classifies missing_correspondence', () => {
    const report = classifyCrossPlaneConsistency([purchaseOutside], [windowJan5], 0, 2 * HOUR);
    expect(report.missingCorrespondenceCount).toEqual(1);
    const finding = report.findings.find((f) => f.purchaseRecordIdentity === 'ft-2');
    expect(finding?.classification).toEqual('missing_correspondence');
    expect(typeof finding?.nearestWindowGapMs).toEqual('number');
    expect(finding!.nearestWindowGapMs!).toBeGreaterThan(0);
  });

  it('units with no windows at all classify missing with null gap - never silently corroborated', () => {
    const report = classifyCrossPlaneConsistency([purchaseOrphanUnit], [windowJan5], 0, 2 * HOUR);
    const finding = report.findings.find((f) => f.purchaseRecordIdentity === 'ft-3');
    expect(finding?.classification).toEqual('missing_correspondence');
    expect(finding?.nearestWindowGapMs).toBeNull();
  });

  it('tolerance window corroborates near-boundary purchases exactly at the boundary', () => {
    const justOutside = { ...purchaseInWindow, occurredAtMs: windowJan5.windowEndMs + 2 * HOUR };
    const report = classifyCrossPlaneConsistency([justOutside], [windowJan5], 0, 2 * HOUR);
    expect(report.corroboratedCount).toEqual(1);
    const beyond = { ...purchaseInWindow, occurredAtMs: windowJan5.windowEndMs + 2 * HOUR + 1 };
    const reportBeyond = classifyCrossPlaneConsistency([beyond], [windowJan5], 0, 2 * HOUR);
    expect(reportBeyond.missingCorrespondenceCount).toEqual(1);
  });

  it('vacuity fail-closed: zero observations and zero failures is no_evidence, never zero-inconsistency', () => {
    const report = classifyCrossPlaneConsistency([], [], 0, HOUR);
    expect(report.verdict).toEqual('no_evidence');
  });

  it('extraction failures count loudly as uncorrelatable, never as consistent', () => {
    const report = classifyCrossPlaneConsistency([purchaseInWindow], [windowJan5], 3, HOUR);
    expect(report.uncorrelatableCount).toEqual(3);
    expect(report.corroboratedCount + report.uncorrelatableCount).toBeGreaterThan(report.corroboratedCount);
  });

  it('rollup is input-permutation-invariant and findings canonically ordered', () => {
    const purchases = [purchaseOutside, purchaseOrphanUnit, purchaseInWindow];
    const reversed = [...purchases].reverse();
    const a = classifyCrossPlaneConsistency(purchases, [windowJan5], 0, HOUR);
    const b = classifyCrossPlaneConsistency(reversed, [windowJan5], 0, HOUR);
    expect(a.findings.map((f) => f.purchaseRecordIdentity)).toEqual(b.findings.map((f) => f.purchaseRecordIdentity));
    expect(a.findings.map((f) => f.purchaseRecordIdentity)).toEqual(['ft-1', 'ft-2', 'ft-3']);
    expect(a.corroboratedCount).toEqual(b.corroboratedCount);
    expect(a.missingCorrespondenceCount).toEqual(b.missingCorrespondenceCount);
  });

  it('epistemic declaration travels in the artifact - signal never accusation', () => {
    const report = classifyCrossPlaneConsistency([purchaseOutside], [windowJan5], 0, HOUR);
    expect(report.epistemicDeclaration).toContain('never an accusation');
  });

  it('rejects invalid tolerance fail-closed', () => {
    expect(() => classifyCrossPlaneConsistency([purchaseInWindow], [windowJan5], 0, -1)).toThrow();
  });
});
