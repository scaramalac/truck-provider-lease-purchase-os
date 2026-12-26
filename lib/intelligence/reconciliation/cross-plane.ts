// Cross-plane reconciliation intelligence (round-8 assignment 3).
//
// Intelligence-first overlay: OBSERVE and CLASSIFY only - no write paths, no
// mutation, no autonomous action. Extends the PR173 divergence trichotomy
// across plane boundaries: TMS-vs-fuel-vs-finance inconsistency detection.
//
// Doctrine bindings:
// - missing_correspondence is a SIGNAL classification, never an accusation:
//   absence of corroborating evidence is not evidence of wrongdoing - it is a
//   typed inconsistency surface for human review.
// - uncorrelatable records classify LOUDLY: a fuel purchase lacking unit
//   identity cannot be corroborated and must never count as consistent.
//   Unknown never reads as compliant (round-5 doctrine at analytics level).
// - Vacuity fail-closed: zero observations is no_evidence, never zero-
//   inconsistency. No evidence is not evidence of no divergence.
// - Canonical ordering ADJ-7: findings ordered ascending-by-stable-identity;
//   exact integer/count arithmetic; rollup input-permutation-invariant.
// - No duplicate engines: consumes provenance envelopes structurally; the
//   extraction layer is payload-key-explicit because the ingestion contracts
//   are provider-neutral - missing keys are extraction failures, loud.

export type PlaneEnvelope = {
  entityType: string;
  provenance: {
    sourceSystem: string;
    extractionTimestamp: string;
    ingestionTimestamp: string;
    recordIdentity: string;
  };
  payload: Record<string, unknown>;
};

export type CorrelationKeySpec = {
  unitKey: string;
  timestampKey: string;
};

export type PurchaseObservation = {
  recordIdentity: string;
  sourceSystem: string;
  unitIdentity: string;
  occurredAtMs: number;
};

export type MovementWindow = {
  recordIdentity: string;
  sourceSystem: string;
  unitIdentity: string;
  windowStartMs: number;
  windowEndMs: number;
};

export type ExtractionFailure = {
  recordIdentity: string;
  sourceSystem: string;
  missingKeys: string[];
};

function asEpochMs(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

/** Extracts typed purchase observations from fuel/finance envelopes. Records missing correlation keys surface as loud extraction failures - never silently dropped. */
export function extractPurchaseObservations(
  envelopes: readonly PlaneEnvelope[],
  entityType: string,
  keys: CorrelationKeySpec
): { observations: PurchaseObservation[]; failures: ExtractionFailure[] } {
  const observations: PurchaseObservation[] = [];
  const failures: ExtractionFailure[] = [];
  for (const envelope of envelopes) {
    if (envelope.entityType !== entityType) continue;
    const missingKeys: string[] = [];
    const unit = envelope.payload[keys.unitKey];
    const occurred = asEpochMs(envelope.payload[keys.timestampKey]);
    if (typeof unit !== 'string' || unit.length === 0) missingKeys.push(keys.unitKey);
    if (occurred === null) missingKeys.push(keys.timestampKey);
    if (missingKeys.length > 0 || typeof unit !== 'string' || occurred === null) {
      failures.push({ recordIdentity: envelope.provenance.recordIdentity, sourceSystem: envelope.provenance.sourceSystem, missingKeys });
      continue;
    }
    observations.push({
      recordIdentity: envelope.provenance.recordIdentity,
      sourceSystem: envelope.provenance.sourceSystem,
      unitIdentity: unit,
      occurredAtMs: occurred
    });
  }
  return { observations, failures };
}

/** Extracts typed movement windows from TMS envelopes with explicit start/end keys. */
export function extractMovementWindows(
  envelopes: readonly PlaneEnvelope[],
  entityTypes: readonly string[],
  keys: { unitKey: string; startKey: string; endKey: string }
): { windows: MovementWindow[]; failures: ExtractionFailure[] } {
  const windows: MovementWindow[] = [];
  const failures: ExtractionFailure[] = [];
  for (const envelope of envelopes) {
    if (!entityTypes.includes(envelope.entityType)) continue;
    const missingKeys: string[] = [];
    const unit = envelope.payload[keys.unitKey];
    const start = asEpochMs(envelope.payload[keys.startKey]);
    const end = asEpochMs(envelope.payload[keys.endKey]);
    if (typeof unit !== 'string' || unit.length === 0) missingKeys.push(keys.unitKey);
    if (start === null) missingKeys.push(keys.startKey);
    if (end === null) missingKeys.push(keys.endKey);
    if (missingKeys.length > 0) {
      failures.push({ recordIdentity: envelope.provenance.recordIdentity, sourceSystem: envelope.provenance.sourceSystem, missingKeys });
      continue;
    }
    if ((end as number) < (start as number)) {
      failures.push({ recordIdentity: envelope.provenance.recordIdentity, sourceSystem: envelope.provenance.sourceSystem, missingKeys: ['window_end_before_start'] });
      continue;
    }
    windows.push({
      recordIdentity: envelope.provenance.recordIdentity,
      sourceSystem: envelope.provenance.sourceSystem,
      unitIdentity: unit as string,
      windowStartMs: start as number,
      windowEndMs: end as number
    });
  }
  return { windows, failures };
}

export type CrossPlaneFinding = {
  purchaseRecordIdentity: string;
  purchaseSourceSystem: string;
  unitIdentity: string;
  classification: 'corroborated' | 'missing_correspondence';
  nearestWindowGapMs: number | null;
};

export type CrossPlaneReport = {
  verdict: 'computed' | 'no_evidence';
  corroboratedCount: number;
  missingCorrespondenceCount: number;
  uncorrelatableCount: number;
  extractionFailureCount: number;
  findings: CrossPlaneFinding[];
  orderingDeclaration: string;
  epistemicDeclaration: string;
};

/**
 * Classifies each purchase observation against movement windows for the same
 * unit. A purchase corroborates when its timestamp falls within a movement
 * window plus tolerance on either side. The nearest-window gap is reported
 * for missing correspondences so reviewers see HOW far outside evidence the
 * observation sits - distance information, not just classification.
 */
export function classifyCrossPlaneConsistency(
  purchases: readonly PurchaseObservation[],
  windows: readonly MovementWindow[],
  extractionFailureCount: number,
  toleranceMs: number
): CrossPlaneReport {
  if (!Number.isSafeInteger(toleranceMs) || toleranceMs < 0) throw new Error('tolerance must be nonnegative integer milliseconds');
  if (purchases.length === 0 && extractionFailureCount === 0) {
    return {
      verdict: 'no_evidence',
      corroboratedCount: 0,
      missingCorrespondenceCount: 0,
      uncorrelatableCount: 0,
      extractionFailureCount: 0,
      findings: [],
      orderingDeclaration: 'vacuous - no evidence; zero observations is never a zero-inconsistency verdict',
      epistemicDeclaration: 'no evidence is not evidence of no divergence'
    };
  }
  const findings: CrossPlaneFinding[] = [];
  let corroboratedCount = 0;
  let missingCorrespondenceCount = 0;
  for (const purchase of purchases) {
    let corroborated = false;
    let nearestGapMs: number | null = null;
    for (const window of windows) {
      if (window.unitIdentity !== purchase.unitIdentity) continue;
      if (purchase.occurredAtMs >= window.windowStartMs - toleranceMs && purchase.occurredAtMs <= window.windowEndMs + toleranceMs) {
        corroborated = true;
        nearestGapMs = 0;
        break;
      }
      const gap = purchase.occurredAtMs < window.windowStartMs
        ? window.windowStartMs - purchase.occurredAtMs
        : purchase.occurredAtMs - window.windowEndMs;
      if (nearestGapMs === null || gap < nearestGapMs) nearestGapMs = gap;
    }
    if (corroborated) {
      corroboratedCount += 1;
      findings.push({ purchaseRecordIdentity: purchase.recordIdentity, purchaseSourceSystem: purchase.sourceSystem, unitIdentity: purchase.unitIdentity, classification: 'corroborated', nearestWindowGapMs: 0 });
    } else {
      missingCorrespondenceCount += 1;
      findings.push({ purchaseRecordIdentity: purchase.recordIdentity, purchaseSourceSystem: purchase.sourceSystem, unitIdentity: purchase.unitIdentity, classification: 'missing_correspondence', nearestWindowGapMs: nearestGapMs });
    }
  }
  // Canonical ordering ADJ-7: ascending by stable composite identity.
  findings.sort((a, b) => {
    const aKey = `${a.purchaseSourceSystem}::${a.purchaseRecordIdentity}`;
    const bKey = `${b.purchaseSourceSystem}::${b.purchaseRecordIdentity}`;
    return aKey < bKey ? -1 : aKey > bKey ? 1 : 0;
  });
  return {
    verdict: 'computed',
    corroboratedCount,
    missingCorrespondenceCount,
    uncorrelatableCount: extractionFailureCount,
    extractionFailureCount,
    findings,
    orderingDeclaration: 'Canonical ordering ADJ-7: findings ascending-by-stable-composite-identity (sourceSystem::recordIdentity); counts exact integer, input-permutation-invariant.',
    epistemicDeclaration: 'missing_correspondence is a signal classification for human review, never an accusation - absence of corroborating evidence is not evidence of wrongdoing.'
  };
}
