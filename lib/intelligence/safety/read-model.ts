// Safety-intelligence read model — phase-14 round-7 assignment 1.
//
// READ MODEL BY CONSTRUCTION: pure projection over ingestion-plane positions.
// No mutation paths exist in this module — there is no write function, no
// side effect, no action dispatch. The intelligence-overlay doctrine is
// observe/classify/recommend, NEVER autonomously act on safety restrictions,
// terminations, ELD records, compensation deductions, or regulatory disputes.
//
// Central invariant (round-5 doctrine carried into the intelligence plane):
// missing or stale data classifies as UNKNOWN-never-compliant. Absent evidence
// can never yield a clean-safety verdict — and the COMPOSITION ORDER is the
// security property: freshness typing is consulted FIRST, payload content is
// consulted only within an attestable freshness position. A payload, however
// clean-looking, can never rescue an unattributable feed position.

import type { EldFeedMachine, EldFeedState } from '@/lib/integrations/eld/staleness';

// --- inputs -------------------------------------------------------------------
// Each evidence feed enters as its typed machine position plus optional payload
// content. payload null means the content itself is absent or unreadable —
// distinct from a payload reporting zero adverse events.

export type SafetyEvidenceFeed = {
  feedKey: string;
  machine: EldFeedMachine;
  /** adverse-event count attested by the payload; null when payload absent */
  adverseEventCount: number | null;
};

// --- classification output ------------------------------------------------------
// Exactly four terminal shapes. 'signal-clean' is reachable ONLY through the
// narrow gate: every required feed fresh-or-aging AND payload present AND zero
// adverse events attested. Every absent-evidence shape falls to unknown or
// unattestable — never to clean.

export type SafetyClassification =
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
      kind: 'signal-adverse';
      detail: string;
      adverseFeeds: string[];
      totalAdverseEvents: number;
      recommendation: 'human-review-required';
    }
  | {
      kind: 'signal-clean';
      detail: string;
      attestedFeeds: string[];
      recommendation: 'no-action-indicated';
    };

// Weakest-link ordering over feed states for composition. The joint position
// of a safety surface is only ever as strong as its weakest required feed —
// aggregation must never average attribution away.
const STATE_SEVERITY: Record<EldFeedState, number> = { unknown: 3, stale: 2, aging: 1, fresh: 0 };

export function classifySafetyEvidence(feeds: readonly SafetyEvidenceFeed[]): SafetyClassification {
  if (feeds.length === 0) {
    return {
      kind: 'unknown',
      detail: 'no evidence feeds configured — absent evidence is never a clean-safety verdict',
      unattributableFeeds: [],
      recommendation: 'evidence-acquisition-required',
    };
  }

  const unknownFeeds = feeds.filter((f) => f.machine.state === 'unknown').map((f) => f.feedKey);
  const staleFeeds = feeds.filter((f) => f.machine.state === 'stale').map((f) => f.feedKey);
  const payloadAbsentFeeds = feeds.filter((f) => f.adverseEventCount === null).map((f) => f.feedKey);

  // Gate 1: any unattributable feed position poisons the whole surface to
  // unknown. Payload content is NEVER consulted here — a clean-looking payload
  // cannot rescue an unattributable position.
  if (unknownFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `feed position(s) unattributable for [${unknownFeeds.join(', ')}] — absent evidence never yields clean-safety`,
      unattributableFeeds: unknownFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }

  // Gate 2: payload absence on any feed is an attribution gap even when the
  // machine position is fresh — the feed is fresh but the CONTENT is missing.
  if (payloadAbsentFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `payload content absent for [${payloadAbsentFeeds.join(', ')}] — fresh position without content is still absent evidence`,
      unattributableFeeds: payloadAbsentFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }

  // Gate 3: stale positions are unattestable — aged evidence cannot attest
  // current safety, though it is not fabrication-shaped like absent evidence.
  if (staleFeeds.length > 0) {
    return {
      kind: 'unattestable-stale',
      detail: `feed position(s) stale for [${staleFeeds.join(', ')}] — aged evidence cannot attest current safety`,
      staleFeeds,
      recommendation: 'evidence-refresh-required',
    };
  }

  // Attestable zone: every feed is fresh or aging with payload present.
  const adverseFeeds = feeds.filter((f) => (f.adverseEventCount ?? 0) > 0).map((f) => f.feedKey);
  const totalAdverseEvents = feeds.reduce((sum, f) => sum + (f.adverseEventCount ?? 0), 0);
  if (adverseFeeds.length > 0) {
    return {
      kind: 'signal-adverse',
      detail: `${totalAdverseEvents} adverse event(s) attested across [${adverseFeeds.join(', ')}] — human review required; the overlay NEVER acts autonomously`,
      adverseFeeds,
      totalAdverseEvents,
      recommendation: 'human-review-required',
    };
  }

  const worstState = feeds.reduce<EldFeedState>(
    (worst, f) => (STATE_SEVERITY[f.machine.state] > STATE_SEVERITY[worst] ? f.machine.state : worst),
    'fresh'
  );
  return {
    kind: 'signal-clean',
    detail: `all feeds attestable (worst position '${worstState}'), zero adverse events attested — observation only, never autonomous action`,
    attestedFeeds: feeds.map((f) => f.feedKey),
    recommendation: 'no-action-indicated',
  };
}
