import { describe, expect, it } from 'vitest';
import {
  classifySecretAccess,
  classificationRequiresAlert,
  evaluateEscalation,
  validateReviewAttestations,
  consumptionWitnessPasses,
  EXPECTED_SECRET_READERS,
  ESCALATION_WINDOW_MS,
  REVIEW_CADENCE_MS,
  type ClassifiedAccess,
  type ReviewAttestation
} from '@/lib/secret-access-audit';
import { emitSecretAccessEvent, emitAuditConsumptionEvent } from '@/lib/observability';

function captureSink() {
  const lines: string[] = [];
  return { lines, sink: (line: string) => lines.push(line) };
}

describe('secret-access classification — fail-closed whitelist arithmetic', () => {
  it('registered secret + expected reader classifies expected', () => {
    expect(classifySecretAccess({ secretName: 'lpos/database-url', readerRole: 'ecs-execution-plane' })).toBe('expected');
    expect(classifySecretAccess({ secretName: 'lpos/database-url-migration', readerRole: 'migration-job' })).toBe('expected');
  });

  it('registered secret + wrong reader classifies unexpected-reader', () => {
    expect(classifySecretAccess({ secretName: 'lpos/database-url-migration', readerRole: 'ecs-execution-plane' })).toBe('unexpected-reader');
    expect(classifySecretAccess({ secretName: 'lpos/mfa-encryption-key', readerRole: 'migration-job' })).toBe('unexpected-reader');
  });

  it('unregistered secret classifies unknown-secret — never silent', () => {
    expect(classifySecretAccess({ secretName: 'lpos/never-registered', readerRole: 'ecs-execution-plane' })).toBe('unknown-secret');
  });

  it('unregistered reader role classifies unknown-reader-role', () => {
    expect(classifySecretAccess({ secretName: 'lpos/database-url', readerRole: 'attacker-controlled' })).toBe('unknown-reader-role');
  });

  it('malformed inputs classify malformed-input — missing, empty, non-string, null', () => {
    expect(classifySecretAccess({})).toBe('malformed-input');
    expect(classifySecretAccess({ secretName: '', readerRole: 'ecs-execution-plane' })).toBe('malformed-input');
    expect(classifySecretAccess({ secretName: 42 as unknown as string, readerRole: 'ecs-execution-plane' })).toBe('malformed-input');
    expect(classifySecretAccess({ secretName: 'lpos/database-url' })).toBe('malformed-input');
  });

  it('fail-closed direction: every non-expected classification requires alert', () => {
    for (const c of ['unexpected-reader', 'unknown-secret', 'unknown-reader-role', 'malformed-input'] as const) {
      expect(classificationRequiresAlert(c)).toBe(true);
    }
    expect(classificationRequiresAlert('expected')).toBe(false);
  });

  it('the inventory contains no secret values — names and roles only', () => {
    const serialized = JSON.stringify(EXPECTED_SECRET_READERS);
    expect(serialized).not.toMatch(/postgres(ql)?:\/\/[^\s]*:[^\s@]*@/);
    expect(serialized).not.toMatch(/AKIA[0-9A-Z]{16}/);
    for (const entry of EXPECTED_SECRET_READERS) {
      expect(entry.secretName.length).toBeGreaterThan(0);
      expect(entry.expectedReaders.length).toBeGreaterThan(0);
    }
  });

  it('the narrower migration-url inventory entry excludes the execution plane by design', () => {
    const entry = EXPECTED_SECRET_READERS.find((e) => e.secretName === 'lpos/database-url-migration');
    expect(entry).toBeDefined();
    expect(entry!.expectedReaders).not.toContain('ecs-execution-plane');
  });
});

describe('escalation arithmetic — windowed counting', () => {
  const now = 1_800_000_000_000;

  function access(offsetMs: number, classification: ClassifiedAccess['classification']): ClassifiedAccess {
    return { occurredAtMs: now - offsetMs, classification };
  }

  it('zero alerting events yields level none', () => {
    const result = evaluateEscalation([access(1000, 'expected'), access(2000, 'expected')], now);
    expect(result.level).toBe('none');
    expect(result.alertingCount).toBe(0);
  });

  it('a single unexpected read within the window is a security-event', () => {
    const result = evaluateEscalation([access(1000, 'unexpected-reader')], now);
    expect(result.level).toBe('security-event');
    expect(result.alertingCount).toBe(1);
  });

  it('three or more alerting events within the window escalate to incident', () => {
    const events = [access(1000, 'unexpected-reader'), access(2000, 'unknown-secret'), access(3000, 'malformed-input')];
    expect(evaluateEscalation(events, now).level).toBe('incident');
  });

  it('events outside the window do not count', () => {
    const outside = ESCALATION_WINDOW_MS + 60_000;
    const events = [access(outside, 'unexpected-reader'), access(outside + 1, 'unexpected-reader'), access(outside + 2, 'unexpected-reader')];
    expect(evaluateEscalation(events, now).level).toBe('none');
  });

  it('boundary inclusion: an event exactly at the window edge counts', () => {
    const result = evaluateEscalation([access(ESCALATION_WINDOW_MS, 'unexpected-reader')], now);
    expect(result.alertingCount).toBe(1);
  });

  it('malformed event entries are skipped, never throw', () => {
    const events = [
      { occurredAtMs: Number.NaN, classification: 'unexpected-reader' as const },
      access(1000, 'unexpected-reader')
    ];
    expect(() => evaluateEscalation(events, now)).not.toThrow();
    expect(evaluateEscalation(events, now).alertingCount).toBe(1);
  });

  it('thresholds reconfigurable without code change', () => {
    const events = [access(1000, 'unexpected-reader'), access(2000, 'unexpected-reader')];
    expect(evaluateEscalation(events, now, ESCALATION_WINDOW_MS, 2).level).toBe('incident');
    expect(evaluateEscalation(events, now, ESCALATION_WINDOW_MS, 5).level).toBe('security-event');
  });
});

describe('review attestations — machine-checkable consumption witnesses', () => {
  const HOUR = 60 * 60 * 1000;
  const DAY = 24 * HOUR;
  const base = 1_800_000_000_000;

  function attestation(overrides: Partial<ReviewAttestation> = {}): ReviewAttestation {
    return {
      reviewerId: 'reviewer-1',
      windowStartMs: base,
      windowEndMs: base + DAY,
      reviewedAtMs: base + DAY + HOUR,
      eventsReviewed: 10,
      unexpectedFindings: 0,
      ...overrides
    };
  }

  function chainedDay(dayIndex: number, reviewDelayMs: number = HOUR): ReviewAttestation {
    const start = base + dayIndex * DAY;
    return attestation({
      windowStartMs: start,
      windowEndMs: start + DAY,
      reviewedAtMs: start + DAY + reviewDelayMs
    });
  }

  it('a clean consecutive chain passes with zero violations', () => {
    const chain = [chainedDay(0), chainedDay(1), chainedDay(2)];
    expect(validateReviewAttestations(chain)).toEqual([]);
    expect(consumptionWitnessPasses(chain)).toBe(true);
  });

  it('late review beyond cadence is detected', () => {
    const late = attestation({ reviewedAtMs: base + DAY + REVIEW_CADENCE_MS + 1 });
    const violations = validateReviewAttestations([late]);
    expect(violations.some((v) => v.kind === 'late-review')).toBe(true);
    expect(consumptionWitnessPasses([late])).toBe(false);
  });

  it('review exactly at the cadence boundary passes — inclusive arithmetic', () => {
    const atBoundary = attestation({ reviewedAtMs: base + DAY + REVIEW_CADENCE_MS });
    expect(validateReviewAttestations([atBoundary]).filter((v) => v.kind === 'late-review')).toEqual([]);
  });

  it('review before window close is detected — cannot have covered the window', () => {
    const early = attestation({ reviewedAtMs: base + DAY - 1 });
    expect(validateReviewAttestations([early]).some((v) => v.kind === 'review-before-window-close')).toBe(true);
  });

  it('coverage gaps between consecutive windows are detected — unreviewed audit events surface', () => {
    const chain = [chainedDay(0), chainedDay(2)];
    const violations = validateReviewAttestations(chain);
    expect(violations.some((v) => v.kind === 'coverage-gap')).toBe(true);
  });

  it('overlapping windows are detected — reconstruction is not routine review', () => {
    const overlap = attestation({
      windowStartMs: base + DAY - HOUR,
      windowEndMs: base + 2 * DAY - HOUR,
      reviewedAtMs: base + 2 * DAY - HOUR + 1000
    });
    const violations = validateReviewAttestations([chainedDay(0), overlap]);
    expect(violations.some((v) => v.kind === 'coverage-overlap')).toBe(true);
  });

  it('non-monotonic windows are detected', () => {
    const chain = [chainedDay(1), chainedDay(0)];
    expect(validateReviewAttestations(chain).some((v) => v.kind === 'non-monotonic-windows')).toBe(true);
  });

  it('invalid shapes are detected: inverted windows, negative counts, empty reviewer', () => {
    const inverted = attestation({ windowStartMs: base + DAY, windowEndMs: base });
    const negative = attestation({ eventsReviewed: -1 });
    const emptyReviewer = attestation({ reviewerId: '' });
    for (const bad of [inverted, negative, emptyReviewer]) {
      expect(validateReviewAttestations([bad]).some((v) => v.kind === 'invalid-attestation-shape')).toBe(true);
    }
  });

  it('an empty chain carries no violations but also no evidence — vacuity note: callers require non-empty chains', () => {
    expect(validateReviewAttestations([])).toEqual([]);
  });
});

describe('observability producers — secret-access and audit-consumption emission', () => {
  it('emitSecretAccessEvent produces parseable schema-conformant lines', () => {
    const { lines, sink } = captureSink();
    emitSecretAccessEvent({
      secretName: 'lpos/database-url',
      readerRole: 'controlled-operator',
      classification: 'unexpected-reader',
      outcome: 'success',
      escalationLevel: 'security-event'
    }, sink);
    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0] as string) as Record<string, unknown>;
    expect(parsed.eventType).toBe('secret-access');
    expect(parsed.severity).toBe('security');
    expect((parsed.detail as Record<string, unknown>).classification).toBe('unexpected-reader');
  });

  it('emitAuditConsumptionEvent produces parseable schema-conformant lines', () => {
    const { lines, sink } = captureSink();
    emitAuditConsumptionEvent({
      action: 'cadence-validation-run',
      outcome: 'failure',
      violationCount: 2,
      attestationCount: 5
    }, sink);
    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0] as string) as Record<string, unknown>;
    expect(parsed.eventType).toBe('audit-consumption');
    expect((parsed.detail as Record<string, unknown>).violationCount).toBe(2);
  });

  it('secret values cannot survive emission even if a caller mistakes the API — hygiene fail-safe', () => {
    const { lines, sink } = captureSink();
    emitSecretAccessEvent({
      secretName: 'lpos/database-url',
      readerRole: 'ecs-execution-plane',
      classification: 'expected',
      outcome: 'success',
      detail: { secretValueMaterial: 'would-be-leak', note: 'fine' }
    }, sink);
    const parsed = JSON.parse(lines[0] as string) as Record<string, unknown>;
    const detail = parsed.detail as Record<string, unknown>;
    expect(detail.secretValueMaterial).toBe('[redacted]');
    expect(detail.note).toBe('fine');
  });

  it('emission never throws even with malformed input — totality inherited from the emitter', () => {
    const { sink } = captureSink();
    expect(() => emitSecretAccessEvent({ secretName: '', readerRole: '', classification: '', outcome: 'success' }, sink)).not.toThrow();
    expect(() => emitAuditConsumptionEvent({ action: 'cadence-validation-run', outcome: 'success' }, sink)).not.toThrow();
  });
});

describe('ground-truth anchoring — partially-anchored attestation (ariel upgrade direction)', () => {
  const HOUR = 60 * 60 * 1000;
  const DAY = 24 * HOUR;
  const base = 1_800_000_000_000;

  function anchored(chain: { count: number; events: number }[]): { attestations: ReviewAttestation[]; truth: Record<string, number> } {
    const attestations = chain.map((c, i) => ({
      reviewerId: 'reviewer-1',
      windowStartMs: base + i * DAY,
      windowEndMs: base + (i + 1) * DAY,
      reviewedAtMs: base + (i + 1) * DAY + HOUR,
      eventsReviewed: c.events,
      unexpectedFindings: 0
    }));
    const truth: Record<string, number> = {};
    chain.forEach((c, i) => {
      truth[String(base + (i + 1) * DAY)] = c.count;
    });
    return { attestations, truth };
  }

  it('anchored counts matching machine-computed truth pass cleanly', () => {
    const { attestations, truth } = anchored([{ count: 10, events: 10 }, { count: 4, events: 4 }]);
    expect(validateReviewAttestations(attestations, undefined, undefined, truth)).toEqual([]);
    expect(consumptionWitnessPasses(attestations, truth)).toBe(true);
  });

  it('count departure from machine truth is ground-truth-mismatch — fabrication cost raised at the anchored point', () => {
    const { attestations, truth } = anchored([{ count: 10, events: 999 }]);
    const violations = validateReviewAttestations(attestations, undefined, undefined, truth);
    expect(violations.some((v) => v.kind === 'ground-truth-mismatch')).toBe(true);
    expect(consumptionWitnessPasses(attestations, truth)).toBe(false);
  });

  it('anchoring is optional — absence of truth data preserves the unanchored semantics exactly', () => {
    const { attestations } = anchored([{ count: 10, events: 999 }]);
    expect(validateReviewAttestations(attestations)).toEqual([]);
    expect(consumptionWitnessPasses(attestations)).toBe(true);
  });

  it('windows without truth coverage are not penalized — partial anchoring is honest partial anchoring', () => {
    const { attestations, truth } = anchored([{ count: 10, events: 999 }]);
    const partialTruth: Record<string, number> = {};
    expect(validateReviewAttestations(attestations, undefined, undefined, partialTruth)).toEqual([]);
    void truth;
  });
});
