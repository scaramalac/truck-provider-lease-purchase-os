import { describe, expect, it } from 'vitest';
import { classificationTone, correspondenceTone, documentLapseTone, loadOfferTone } from '../../lib/intelligence/surfacing/classification-tone';
import { classifySafetyEvidence } from '../../lib/intelligence/safety/read-model';
import { classifyMaintenanceEvidence } from '../../lib/intelligence/maintenance/read-model';
import { classifyDispatchEvidence } from '../../lib/intelligence/dispatch/read-model';
import { classifyFuelOptimizationEvidence } from '../../lib/intelligence/fuel/read-model';
import { composeCompliancePosition } from '../../lib/intelligence/compliance/read-model';
import { classifyCrossPlaneConsistency, extractMovementWindows, extractPurchaseObservations } from '../../lib/intelligence/reconciliation/cross-plane';
import {
  SYNTHETIC_COMPLIANCE_WARNING_WINDOW_MS,
  SYNTHETIC_REFERENCE_NOW_MS,
  SYNTHETIC_RECONCILIATION_KEYS,
  SYNTHETIC_RECONCILIATION_TOLERANCE_MS,
  SYNTHETIC_RECONCILIATION_WINDOW_KEYS,
  syntheticComplianceDocuments,
  syntheticDispatchFeeds,
  syntheticFuelFeeds,
  syntheticMaintenanceFeeds,
  syntheticReconciliationEnvelopes,
  syntheticSafetyFeeds,
} from '../../lib/intelligence/synthetic/fixtures';

// Intelligence-surfacing verification matrix — round-10 assignment 2.
// The security property under test: UNKNOWN/unattributable/stale/vacuous
// positions NEVER receive favorable presentation. Green is reachable only
// through the narrow attested-clean terminal shapes. Mutation battery targets
// the tone-mapping boundary directly.

describe('classification-tone — the anti-laundering presentation boundary', () => {
  it('unknown family kinds are NEVER favorable and NEVER green', () => {
    const unknownFamily = ['unknown', 'unattestable-stale', 'vacuous_no_evidence', 'no_evidence'];
    for (const kind of unknownFamily) {
      const spec = classificationTone(kind);
      expect(spec.favorable).toBe(false);
      expect(spec.tone).not.toBe('green');
      expect(spec.tone).toBe('red');
    }
  });

  it('attention-signal kinds are never favorable and never green', () => {
    const attentionFamily = ['signal-adverse', 'maintenance-attention-required', 'dispatch-attention-required', 'optimization-opportunity-attested'];
    for (const kind of attentionFamily) {
      const spec = classificationTone(kind);
      expect(spec.favorable).toBe(false);
      expect(spec.tone).not.toBe('green');
    }
  });

  it('green is reachable ONLY through the narrow attested-clean kinds', () => {
    const allKinds = [
      'signal-clean', 'no-signal-attested', 'dispatch-nominal', 'no-opportunity-attested',
      'signal-adverse', 'maintenance-attention-required', 'dispatch-attention-required', 'optimization-opportunity-attested',
      'unknown', 'unattestable-stale', 'vacuous_no_evidence', 'no_evidence', 'computed',
    ];
    const greenKinds = allKinds.filter((kind) => classificationTone(kind).tone === 'green');
    expect(greenKinds.sort()).toEqual(['dispatch-nominal', 'no-opportunity-attested', 'no-signal-attested', 'signal-clean'].sort());
  });

  it('FORWARD-SAFE DEFAULT: unrecognized kinds render as loud unknown, never favorable', () => {
    const spec = classificationTone('hypothetical-future-clean-kind');
    expect(spec.tone).toBe('red');
    expect(spec.favorable).toBe(false);
    expect(spec.label).toContain('UNRECOGNIZED');
  });

  it('computed kinds are neutral violet and never favorable-by-kind', () => {
    const spec = classificationTone('computed');
    expect(spec.tone).toBe('violet');
    expect(spec.favorable).toBe(false);
  });

  it('labels of unknown-family kinds are explicit about non-favorability', () => {
    expect(classificationTone('unknown').label).toContain('NOT a clean verdict');
    expect(classificationTone('vacuous_no_evidence').label).toContain('never');
  });
});

describe('per-item tone mappings', () => {
  it('unattributable-cost load offers are NEVER favorable-colored', () => {
    const spec = loadOfferTone('unattributable-cost');
    expect(spec.tone).toBe('red');
    expect(spec.favorable).toBe(false);
  });

  it('only favorable load offers are green', () => {
    expect(loadOfferTone('favorable').tone).toBe('green');
    expect(loadOfferTone('marginal').tone).not.toBe('green');
    expect(loadOfferTone('unfavorable').tone).not.toBe('green');
  });

  it('expiry_unattested documents render loud — undocumented expiry is not valid', () => {
    const spec = documentLapseTone('expiry_unattested');
    expect(spec.tone).toBe('red');
    expect(spec.favorable).toBe(false);
    expect(documentLapseTone('current').tone).toBe('green');
  });

  it('missing correspondence is amber signal — loud but never accusation', () => {
    const spec = correspondenceTone('missing_correspondence');
    expect(spec.tone).toBe('amber');
    expect(spec.favorable).toBe(false);
    expect(spec.label).toContain('never accusation');
    expect(correspondenceTone('corroborated').tone).toBe('green');
  });
});

describe('synthetic fixture scenario — terminal shapes exercise the rendering paths', () => {
  it('safety fixture classifies signal-adverse (attention rendering path)', () => {
    expect(classifySafetyEvidence(syntheticSafetyFeeds()).kind).toBe('signal-adverse');
  });

  it('maintenance fixture classifies no-signal-attested (nominal rendering path)', () => {
    expect(classifyMaintenanceEvidence(syntheticMaintenanceFeeds()).kind).toBe('no-signal-attested');
  });

  it('dispatch fixture classifies attention-required (weakest-link composition)', () => {
    expect(classifyDispatchEvidence(syntheticDispatchFeeds()).kind).toBe('dispatch-attention-required');
  });

  it('fuel fixture classifies UNKNOWN — the security-property rendering path', () => {
    const classification = classifyFuelOptimizationEvidence(syntheticFuelFeeds());
    expect(classification.kind).toBe('unknown');
    // and the tone mapping renders it red and unfavorable — never clean
    const spec = classificationTone(classification.kind);
    expect(spec.tone).toBe('red');
    expect(spec.favorable).toBe(false);
  });

  it('compliance composite is capped — audit readiness score is null, never fabricated', () => {
    const position = composeCompliancePosition({
      safety: classifySafetyEvidence(syntheticSafetyFeeds()),
      documents: syntheticComplianceDocuments(),
      nowMs: SYNTHETIC_REFERENCE_NOW_MS,
      warningWindowMs: SYNTHETIC_COMPLIANCE_WARNING_WINDOW_MS,
    });
    // the unattested-expiry document caps the composite
    expect(position.unattestedCount).toBe(1);
    expect(position.compositeCapped).toBe(true);
    expect(position.auditReadiness.scoreBasisPoints).toBeNull();
  });

  it('reconciliation exercises corroborated, missing-correspondence, and extraction-failure positions', () => {
    const envelopes = syntheticReconciliationEnvelopes();
    const purchases = extractPurchaseObservations(envelopes, 'fuel_purchase', SYNTHETIC_RECONCILIATION_KEYS);
    const windows = extractMovementWindows(envelopes, ['eld_movement'], SYNTHETIC_RECONCILIATION_WINDOW_KEYS);
    const report = classifyCrossPlaneConsistency(
      purchases.observations,
      windows.windows,
      purchases.failures.length + windows.failures.length,
      SYNTHETIC_RECONCILIATION_TOLERANCE_MS,
    );
    expect(report.verdict).toBe('computed');
    expect(report.corroboratedCount).toBe(2);
    expect(report.missingCorrespondenceCount).toBe(1);
    expect(report.extractionFailureCount).toBeGreaterThan(0);
  });
});

describe('fixture determinism — byte-reproducible rendering inputs', () => {
  it('fixtures are deterministic across invocations', () => {
    expect(JSON.stringify(syntheticSafetyFeeds())).toBe(JSON.stringify(syntheticSafetyFeeds()));
    expect(JSON.stringify(syntheticDispatchFeeds())).toBe(JSON.stringify(syntheticDispatchFeeds()));
    expect(JSON.stringify(syntheticReconciliationEnvelopes())).toBe(JSON.stringify(syntheticReconciliationEnvelopes()));
  });

  it('reference instant is the fixed synthetic anchor', () => {
    expect(new Date(SYNTHETIC_REFERENCE_NOW_MS).toISOString()).toBe('2027-01-04T12:00:00.000Z');
  });

  it('fuel fixture machine is unknown-position with null extraction', () => {
    const feed = syntheticFuelFeeds()[0]!;
    expect(feed.machine.state).toBe('unknown');
    expect(feed.machine.extractionTimestamp).toBeNull();
  });
});
