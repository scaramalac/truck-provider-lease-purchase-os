// Dispatch-intelligence read model — phase-14 round-9 assignment 1.
//
// READ MODEL BY CONSTRUCTION: pure projection over ingestion-plane positions
// and settlement-canon surfaces. No write paths exist in this module.
// Intelligence-first overlay strictly: observe/classify/recommend — NEVER
// autonomously act on dispatch decisions, load acceptance, or carrier assignment.
//
// Doctrine bindings:
// - Absent/stale dispatch data classifies UNKNOWN, never favorable. Composition
//   order is the security property: freshness gates first, content second.
// - Exact integer arithmetic throughout: money in integer cents, distances in
//   integer miles, ratios in integer basis points. Optimism-bias doctrine on
//   every derived quantity: UNFAVORABLE metrics round toward the worse end
//   (deadhead ratio rounds UP — truncation would launder deadhead away);
//   FAVORABLE metrics round toward the worse end too (rate-per-mile rounds
//   DOWN — ceiling would inflate apparent earning power). Rounding never makes
//   the picture prettier than the integers allow.
// - Vacuity fail-closed: zero loads is NOT a zero-profit verdict.

import type { EldFeedMachine, EldFeedState } from '@/lib/integrations/eld/staleness';

export const DISPATCH_SIGNAL_THRESHOLDS = {
  /** deadhead ratio above twenty percent is attention-grade */
  deadheadAttentionBasisPoints: 2000,
  /** lane profitability negative means the lane loses money — attention at zero margin or worse */
  laneProfitAttentionFloorCents: 0,
} as const;

// --- inputs ----------------------------------------------------------------------

export type DispatchLoadOffer = {
  loadIdentity: string;
  revenueCents: number;
  loadedMiles: number;
  deadheadMiles: number;
  laneKey: string;
  /** fully-allocated cost in integer cents where canon-attributable; null means
      cost attribution unavailable — the offer cannot be profitability-classified */
  allocatedCostCents: number | null;
};

export type DispatchEvidenceFeed = {
  feedKey: string;
  machine: EldFeedMachine;
  /** typed dispatch content; null when payload absent — distinct from an
      empty-but-attested load list */
  content: { loadOffers: DispatchLoadOffer[] } | null;
};

// --- derived quantities, integer-exact ---------------------------------------------

// Rate per mile in cents, rounded DOWN (favorable metric rounds toward worse):
// floor division is exactly the conservative direction.
export function deriveRatePerLoadedMileCents(revenueCents: number, loadedMiles: number): number | null {
  if (loadedMiles <= 0) return null;
  return Math.floor(revenueCents / loadedMiles);
}

// Deadhead ratio in integer basis points, rounded UP (unfavorable metric rounds
// toward worse): ceiling division — never truncate deadhead away.
export function deriveDeadheadBasisPoints(deadheadMiles: number, totalMiles: number): number | null {
  if (totalMiles <= 0) return null;
  return Math.ceil((deadheadMiles * 10000) / totalMiles);
}

// --- classification output -----------------------------------------------------------

export type LoadOfferClassification = {
  loadIdentity: string;
  laneKey: string;
  ratePerLoadedMileCents: number | null;
  deadheadBasisPoints: number | null;
  profitabilityCents: number | null;
  classification: 'favorable' | 'marginal' | 'unfavorable' | 'unattributable-cost';
  detail: string;
};

export type DispatchClassification =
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
      kind: 'dispatch-attention-required';
      detail: string;
      unfavorableLoads: LoadOfferClassification[];
      fleetDeadheadBasisPoints: number | null;
      recommendation: 'human-review-required';
    }
  | {
      kind: 'dispatch-nominal';
      detail: string;
      fleetDeadheadBasisPoints: number | null;
      attestedFeeds: string[];
      recommendation: 'no-action-indicated';
    };

const STATE_SEVERITY: Record<EldFeedState, number> = { unknown: 3, stale: 2, aging: 1, fresh: 0 };

function classifyLoadOffer(offer: DispatchLoadOffer): LoadOfferClassification {
  const ratePerLoadedMileCents = deriveRatePerLoadedMileCents(offer.revenueCents, offer.loadedMiles);
  const totalMiles = offer.loadedMiles + offer.deadheadMiles;
  const deadheadBasisPoints = deriveDeadheadBasisPoints(offer.deadheadMiles, totalMiles);
  if (offer.allocatedCostCents === null) {
    return {
      loadIdentity: offer.loadIdentity,
      laneKey: offer.laneKey,
      ratePerLoadedMileCents,
      deadheadBasisPoints,
      profitabilityCents: null,
      classification: 'unattributable-cost',
      detail: `cost attribution unavailable for ${offer.loadIdentity} — profitability cannot be classified, never assumed favorable`,
    };
  }
  const profitabilityCents = offer.revenueCents - offer.allocatedCostCents;
  const deadheadAttention = deadheadBasisPoints !== null && deadheadBasisPoints > DISPATCH_SIGNAL_THRESHOLDS.deadheadAttentionBasisPoints;
  const losingMoney = profitabilityCents <= DISPATCH_SIGNAL_THRESHOLDS.laneProfitAttentionFloorCents;
  const classification = losingMoney ? 'unfavorable' : deadheadAttention ? 'marginal' : 'favorable';
  return {
    loadIdentity: offer.loadIdentity,
    laneKey: offer.laneKey,
    ratePerLoadedMileCents,
    deadheadBasisPoints,
    profitabilityCents,
    classification,
    detail: `${offer.loadIdentity}: profit ${profitabilityCents}¢, deadhead ${deadheadBasisPoints ?? 'n/a'}bp — ${classification}`,
  };
}

export function classifyDispatchEvidence(feeds: readonly DispatchEvidenceFeed[]): DispatchClassification {
  if (feeds.length === 0) {
    return {
      kind: 'unknown',
      detail: 'no evidence feeds configured — absent evidence is never a favorable dispatch verdict',
      unattributableFeeds: [],
      recommendation: 'evidence-acquisition-required',
    };
  }

  const unknownFeeds = feeds.filter((f) => f.machine.state === 'unknown').map((f) => f.feedKey);
  const staleFeeds = feeds.filter((f) => f.machine.state === 'stale').map((f) => f.feedKey);
  const payloadAbsentFeeds = feeds.filter((f) => f.content === null).map((f) => f.feedKey);

  if (unknownFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `feed position(s) unattributable for [${unknownFeeds.join(', ')}] — missing dispatch data is never favorable`,
      unattributableFeeds: unknownFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }
  if (payloadAbsentFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `dispatch content absent for [${payloadAbsentFeeds.join(', ')}] — position without content is still absent evidence`,
      unattributableFeeds: payloadAbsentFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }
  if (staleFeeds.length > 0) {
    return {
      kind: 'unattestable-stale',
      detail: `feed position(s) stale for [${staleFeeds.join(', ')}] — aged dispatch data cannot attest current lane economics`,
      staleFeeds,
      recommendation: 'evidence-refresh-required',
    };
  }

  const allOffers = feeds.flatMap((f) => f.content?.loadOffers ?? []);
  if (allOffers.length === 0) {
    return {
      kind: 'unknown',
      detail: 'zero load offers attested — vacuity is fail-closed, never a favorable verdict',
      unattributableFeeds: feeds.map((f) => f.feedKey),
      recommendation: 'evidence-acquisition-required',
    };
  }

  // Fleet deadhead ratio: exact integer aggregation first, ceiling division on
  // the TOTALS — never an average of per-load ratios (which would launder
  // large-deadhead small loads into noise).
  const totalDeadhead = allOffers.reduce((sum, o) => sum + o.deadheadMiles, 0);
  const totalMiles = allOffers.reduce((sum, o) => sum + o.loadedMiles + o.deadheadMiles, 0);
  const fleetDeadheadBasisPoints = deriveDeadheadBasisPoints(totalDeadhead, totalMiles);

  const classified = allOffers.map(classifyLoadOffer);
  const unfavorableLoads = classified.filter((c) => c.classification === 'unfavorable' || c.classification === 'unattributable-cost' || c.classification === 'marginal');
  const fleetDeadheadAttention = fleetDeadheadBasisPoints !== null && fleetDeadheadBasisPoints > DISPATCH_SIGNAL_THRESHOLDS.deadheadAttentionBasisPoints;

  if (unfavorableLoads.length > 0 || fleetDeadheadAttention) {
    return {
      kind: 'dispatch-attention-required',
      detail: `${unfavorableLoads.length} load(s) marginal-or-worse, fleet deadhead ${fleetDeadheadBasisPoints ?? 'n/a'}bp — human review required; the overlay NEVER acts on dispatch autonomously`,
      unfavorableLoads,
      fleetDeadheadBasisPoints,
      recommendation: 'human-review-required',
    };
  }

  const worstState = feeds.reduce<EldFeedState>(
    (worst, f) => (STATE_SEVERITY[f.machine.state] > STATE_SEVERITY[worst] ? f.machine.state : worst),
    'fresh'
  );
  return {
    kind: 'dispatch-nominal',
    detail: `all feeds attestable (worst position '${worstState}'), ${classified.length} load(s) favorable, fleet deadhead ${fleetDeadheadBasisPoints ?? 'n/a'}bp — observation only`,
    fleetDeadheadBasisPoints,
    attestedFeeds: feeds.map((f) => f.feedKey),
    recommendation: 'no-action-indicated',
  };
}
