// Maintenance-intelligence read model — phase-14 round-8 assignment 1.
//
// READ MODEL BY CONSTRUCTION: pure projection over ingestion-plane positions.
// No mutation paths exist in this module. Intelligence-first overlay strictly:
// observe/classify/recommend — NEVER autonomously act on maintenance holds,
// equipment grounding, or carrier communication.
//
// Standing doctrine carried into the maintenance plane: absent data classifies
// UNKNOWN-never-compliant. The composition order is the security property —
// freshness typing is consulted FIRST; signal content only within attestable
// positions. A clean-looking signal payload can never rescue an unattributable
// feed position, and a fresh position without signal content is still absent
// evidence.

import type { EldFeedMachine, EldFeedState } from '@/lib/integrations/eld/staleness';

// --- typed maintenance signals --------------------------------------------------
// The three maintenance signal kinds the ingestion plane can attest. All
// thresholds are explicit typed constants — no magic numbers inside logic.

export type MaintenanceSignalContent = {
  /** units (trucks/tractors) reported over their high-mileage service threshold */
  highMileageUnitCount?: number;
  /** active unresolved fault codes across the fleet slice */
  activeFaultCodeCount?: number;
  /** fleet fuel-efficiency degradation versus baseline, integer percent */
  fuelEfficiencyDegradationPercent?: number;
};

export const MAINTENANCE_SIGNAL_THRESHOLDS = {
  /** fault codes are never ignorable — even one active fault attests attention */
  activeFaultCodeAttentionFloor: 1,
  /** high-mileage units tolerate zero only */
  highMileageAttentionFloor: 1,
  /** fuel efficiency degradation attention at five percent — sub-threshold
      degradation is noise-band, not signal */
  fuelDegradationAttentionPercent: 5,
} as const;

export type MaintenanceEvidenceFeed = {
  feedKey: string;
  machine: EldFeedMachine;
  /** typed signal content; null when payload absent or unreadable — distinct
      from a payload attesting zero signals */
  signals: MaintenanceSignalContent | null;
};

// --- classification output --------------------------------------------------------

export type AttestedMaintenanceSignal = {
  signalKind: 'high-mileage' | 'fault-code' | 'fuel-efficiency-degradation';
  feedKey: string;
  magnitude: number;
  detail: string;
};

export type MaintenanceClassification =
  | {
      kind: 'unknown';
      detail: string;
      unattributableFeeds: string[];
      recommendation: 'evidence-acquisition-required';
    }
  | {
      kind: 'unattestable-stale';
      detail: string;
      staleFeeds: string[];
      recommendation: 'evidence-refresh-required';
    }
  | {
      kind: 'maintenance-attention-required';
      detail: string;
      attestedSignals: AttestedMaintenanceSignal[];
      recommendation: 'human-review-required';
    }
  | {
      kind: 'no-signal-attested';
      detail: string;
      attestedFeeds: string[];
      recommendation: 'no-action-indicated';
    };

const STATE_SEVERITY: Record<EldFeedState, number> = { unknown: 3, stale: 2, aging: 1, fresh: 0 };

function collectSignals(feed: MaintenanceEvidenceFeed): AttestedMaintenanceSignal[] {
  const signals = feed.signals;
  if (!signals) return [];
  const attested: AttestedMaintenanceSignal[] = [];
  if ((signals.activeFaultCodeCount ?? 0) >= MAINTENANCE_SIGNAL_THRESHOLDS.activeFaultCodeAttentionFloor) {
    attested.push({
      signalKind: 'fault-code',
      feedKey: feed.feedKey,
      magnitude: signals.activeFaultCodeCount ?? 0,
      detail: `${signals.activeFaultCodeCount} active fault code(s) — even one is attention-grade`,
    });
  }
  if ((signals.highMileageUnitCount ?? 0) >= MAINTENANCE_SIGNAL_THRESHOLDS.highMileageAttentionFloor) {
    attested.push({
      signalKind: 'high-mileage',
      feedKey: feed.feedKey,
      magnitude: signals.highMileageUnitCount ?? 0,
      detail: `${signals.highMileageUnitCount} unit(s) past high-mileage service threshold`,
    });
  }
  if ((signals.fuelEfficiencyDegradationPercent ?? 0) >= MAINTENANCE_SIGNAL_THRESHOLDS.fuelDegradationAttentionPercent) {
    attested.push({
      signalKind: 'fuel-efficiency-degradation',
      feedKey: feed.feedKey,
      magnitude: signals.fuelEfficiencyDegradationPercent ?? 0,
      detail: `fuel efficiency degraded ${signals.fuelEfficiencyDegradationPercent}% versus baseline — possible equipment degradation or route-anomaly evidence`,
    });
  }
  return attested;
}

export function classifyMaintenanceEvidence(feeds: readonly MaintenanceEvidenceFeed[]): MaintenanceClassification {
  if (feeds.length === 0) {
    return {
      kind: 'unknown',
      detail: 'no evidence feeds configured — absent evidence is never a clean-maintenance verdict',
      unattributableFeeds: [],
      recommendation: 'evidence-acquisition-required',
    };
  }

  const unknownFeeds = feeds.filter((f) => f.machine.state === 'unknown').map((f) => f.feedKey);
  const staleFeeds = feeds.filter((f) => f.machine.state === 'stale').map((f) => f.feedKey);
  const payloadAbsentFeeds = feeds.filter((f) => f.signals === null).map((f) => f.feedKey);

  // Gate 1: unattributable machine positions poison the surface — signal
  // content is NEVER consulted for them.
  if (unknownFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `feed position(s) unattributable for [${unknownFeeds.join(', ')}] — absent evidence never yields clean-maintenance`,
      unattributableFeeds: unknownFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }

  // Gate 2: fresh position without signal content is still absent evidence.
  if (payloadAbsentFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `signal content absent for [${payloadAbsentFeeds.join(', ')}] — position without content is still absent evidence`,
      unattributableFeeds: payloadAbsentFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }

  // Gate 3: stale positions are unattestable — aged telemetry cannot attest
  // current equipment state.
  if (staleFeeds.length > 0) {
    return {
      kind: 'unattestable-stale',
      detail: `feed position(s) stale for [${staleFeeds.join(', ')}] — aged telemetry cannot attest current equipment state`,
      staleFeeds,
      recommendation: 'evidence-refresh-required',
    };
  }

  // Attestable zone: content speaks, in exact typed shapes.
  const attestedSignals = feeds.flatMap(collectSignals);
  if (attestedSignals.length > 0) {
    return {
      kind: 'maintenance-attention-required',
      detail: `${attestedSignals.length} maintenance signal(s) attested — human review required; the overlay NEVER acts autonomously on equipment state`,
      attestedSignals,
      recommendation: 'human-review-required',
    };
  }

  const worstState = feeds.reduce<EldFeedState>(
    (worst, f) => (STATE_SEVERITY[f.machine.state] > STATE_SEVERITY[worst] ? f.machine.state : worst),
    'fresh'
  );
  return {
    kind: 'no-signal-attested',
    detail: `all feeds attestable (worst position '${worstState}'), zero attention-grade maintenance signals — observation only`,
    attestedFeeds: feeds.map((f) => f.feedKey),
    recommendation: 'no-action-indicated',
  };
}
