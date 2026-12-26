// Fuel-optimization intelligence read model — phase-14 round-9 assignment 2.
//
// READ MODEL BY CONSTRUCTION: pure projection over ingestion-plane positions.
// No mutation paths exist in this module. Intelligence-first overlay strictly:
// observe/classify/recommend — NEVER autonomously act on purchasing, card
// controls, routing, or carrier communication. Fuel-stop output is a
// RECOMMENDATION surface only; no execution runtime exists here or downstream
// of this module.
//
// Standing doctrine carried into the fuel plane: missing fuel-card evidence
// never yields a clean-efficiency verdict. The composition order is the
// security property — freshness typing is consulted FIRST; signal content
// only within attestable positions. A clean-looking purchase history can
// never rescue an unattributable feed position, and a fresh position without
// payload content is still absent evidence.
//
// Freshness typing is the SHARED staleness machine parameter-bound by the
// fuel adapter (lib/integrations/fuel/staleness.ts) — this module consumes
// machine positions and never implements freshness logic of its own.
//
// Arithmetic doctrine: integer cents and integer thousandths-of-gallon
// end-to-end; all money division rounds sign-aware half away from zero per
// the fleet rounding canon (PR177/PR180 genus). ADJ-7: outputs ascending by
// stable identity, permutation-invariant by construction.

import type { EldFeedMachine } from '@/lib/integrations/eld/staleness';

// --- typed fuel signals ---------------------------------------------------------

/**
 * One fuel purchase within the observation slice. Prices are integer cents
 * per gallon; quantities integer thousandths of a gallon — exactness is a
 * construction property, never a display concern.
 */
export type FuelPurchase = {
  purchaseKey: string;
  stopKey: string;
  pricePerGallonCents: number;
  quantityThousandthsGallon: number;
  /** jurisdiction for IFTA attribution; null is an evidence gap, never
      silently allocated */
  jurisdiction: string | null;
};

/** A price observation at a stop — including stops where no purchase was made. */
export type FuelPriceObservation = {
  stopKey: string;
  pricePerGallonCents: number;
};

export type FuelSignalContent = {
  purchases?: FuelPurchase[];
  priceObservations?: FuelPriceObservation[];
};

export type FuelEvidenceFeed = {
  feedKey: string;
  machine: EldFeedMachine;
  /** typed signal content; null when payload absent or unreadable — distinct
      from a payload attesting zero purchases */
  signals: FuelSignalContent | null;
};

export const FUEL_OPTIMIZATION_THRESHOLDS = {
  /** price spread below this band is noise, not optimization signal —
      sub-threshold spreads never classify as opportunities */
  spreadSignalFloorCentsPerGallon: 10,
} as const;

// --- exact integer arithmetic ---------------------------------------------------

function requireSafeInteger(value: number, label: string): number {
  if (!Number.isSafeInteger(value)) throw new Error(`${label} must be a safe integer — exactness is a construction property`);
  return value;
}

/**
 * cents-per-gallon delta times thousandths-of-gallon quantity, rounded
 * sign-aware half away from zero to integer cents — the fleet rounding canon
 * shape (PR180 genus): BigInt division truncates toward zero, so the half
 * correction flips sign with the numerator. Mirror symmetry is a pin, not a
 * hope.
 */
function spreadCostCents(deltaCentsPerGallon: number, quantityThousandthsGallon: number): number {
  const numerator = BigInt(deltaCentsPerGallon) * BigInt(quantityThousandthsGallon);
  const adjusted = numerator >= 0n ? numerator + 500n : numerator - 500n;
  return Number(adjusted / 1000n);
}

// --- classification output --------------------------------------------------------

export type FuelStopOpportunity = {
  purchaseKey: string;
  stopKey: string;
  bestStopKey: string;
  paidPriceCentsPerGallon: number;
  bestPriceCentsPerGallon: number;
  overpaidCents: number;
};

export type IftaConsumptionAttribution = {
  jurisdiction: string;
  quantityThousandthsGallon: number;
};

export type FuelOptimizationClassification =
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
      kind: 'optimization-opportunity-attested';
      detail: string;
      opportunities: FuelStopOpportunity[];
      totalOverpaidCents: number;
      spreadCentsPerGallon: number;
      iftaAttribution: IftaConsumptionAttribution[];
      unattributedPurchaseKeys: string[];
      recommendation: 'human-review-required';
    }
  | {
      kind: 'no-opportunity-attested';
      detail: string;
      attestedFeeds: string[];
      spreadCentsPerGallon: number;
      iftaAttribution: IftaConsumptionAttribution[];
      unattributedPurchaseKeys: string[];
      recommendation: 'no-action-indicated';
    };

function validatePurchase(purchase: FuelPurchase): void {
  requireSafeInteger(purchase.pricePerGallonCents, `purchase ${purchase.purchaseKey} pricePerGallonCents`);
  requireSafeInteger(purchase.quantityThousandthsGallon, `purchase ${purchase.purchaseKey} quantityThousandthsGallon`);
  if (purchase.pricePerGallonCents < 0) throw new Error(`purchase ${purchase.purchaseKey} price cannot be negative — negative fuel prices are not a domain shape`);
  if (purchase.quantityThousandthsGallon < 0) throw new Error(`purchase ${purchase.purchaseKey} quantity cannot be negative — returns/reversals are a distinct entity, not negative purchase quantity`);
}

function compareStableIdentity(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * classifyFuelOptimizationEvidence — the composition entrypoint. Pure, total
 * over well-formed typed inputs, deterministic. Malformed numeric content is
 * a construction violation and throws loudly — silent coercion would be the
 * exact species this plane exists to refuse.
 */
export function classifyFuelOptimizationEvidence(feeds: readonly FuelEvidenceFeed[]): FuelOptimizationClassification {
  if (feeds.length === 0) {
    return {
      kind: 'unknown',
      detail: 'no evidence feeds configured — absent fuel evidence is never a clean-efficiency verdict',
      unattributableFeeds: [],
      recommendation: 'evidence-acquisition-required',
    };
  }

  const unknownFeeds = feeds.filter((f) => f.machine.state === 'unknown').map((f) => f.feedKey).sort(compareStableIdentity);
  const staleFeeds = feeds.filter((f) => f.machine.state === 'stale').map((f) => f.feedKey).sort(compareStableIdentity);
  const payloadAbsentFeeds = feeds.filter((f) => f.signals === null).map((f) => f.feedKey).sort(compareStableIdentity);

  // Gate 1: unattributable machine positions poison the surface — signal
  // content is NEVER consulted for them.
  if (unknownFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `feed position(s) unattributable for [${unknownFeeds.join(', ')}] — missing fuel-card evidence never yields a clean-efficiency verdict`,
      unattributableFeeds: unknownFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }

  // Gate 2: stale positions cannot attest current prices — fuel prices move
  // daily; a stale position is evidence OF THE PAST, never of the slice.
  if (staleFeeds.length > 0) {
    return {
      kind: 'unattestable-stale',
      detail: `feed position(s) stale for [${staleFeeds.join(', ')}] — stale prices cannot attest current optimization positions`,
      staleFeeds,
      recommendation: 'evidence-refresh-required',
    };
  }

  // Gate 3: fresh/aging positions with absent payload are still absent
  // evidence — a machine position without content attests nothing.
  if (payloadAbsentFeeds.length > 0) {
    return {
      kind: 'unknown',
      detail: `feed position(s) present but payload absent for [${payloadAbsentFeeds.join(', ')}] — a fresh position without signal content is still absent evidence`,
      unattributableFeeds: payloadAbsentFeeds,
      recommendation: 'evidence-acquisition-required',
    };
  }

  // Attestable positions only from here. Aggregate purchases and price
  // observations across all feeds.
  const purchases: FuelPurchase[] = [];
  const observations = new Map<string, number>();
  for (const feed of feeds) {
    for (const purchase of feed.signals?.purchases ?? []) {
      validatePurchase(purchase);
      purchases.push(purchase);
      observations.set(purchase.stopKey, purchase.pricePerGallonCents);
    }
    for (const observation of feed.signals?.priceObservations ?? []) {
      requireSafeInteger(observation.pricePerGallonCents, `price observation at ${observation.stopKey}`);
      if (observation.pricePerGallonCents < 0) throw new Error(`price observation at ${observation.stopKey} cannot be negative`);
      // best price per stop wins if duplicated — the spread computation is
      // over stop positions, never over observation counts
      const existing = observations.get(observation.stopKey);
      if (existing === undefined || observation.pricePerGallonCents < existing) {
        observations.set(observation.stopKey, observation.pricePerGallonCents);
      }
    }
  }

  // Price-spread observation: max minus best across observed stop positions.
  const observedPrices = [...observations.values()];
  const bestPrice = observedPrices.length > 0 ? Math.min(...observedPrices) : null;
  const worstPrice = observedPrices.length > 0 ? Math.max(...observedPrices) : null;
  const spreadCentsPerGallon = bestPrice !== null && worstPrice !== null ? worstPrice - bestPrice : 0;

  // Best-price stop identity: ascending stable identity on ties — ADJ-7.
  const bestStopKey = bestPrice !== null
    ? [...observations.entries()].filter(([, price]) => price === bestPrice).map(([stop]) => stop).sort(compareStableIdentity)[0] ?? null
    : null;

  // Fuel-stop opportunities: purchases priced above the best observed price.
  const opportunities: FuelStopOpportunity[] = [];
  let totalOverpaidCents = 0;
  if (bestPrice !== null && bestStopKey !== null) {
    for (const purchase of purchases) {
      const delta = purchase.pricePerGallonCents - bestPrice;
      if (delta > 0) {
        const overpaidCents = spreadCostCents(delta, purchase.quantityThousandthsGallon);
        totalOverpaidCents += overpaidCents;
        opportunities.push({
          purchaseKey: purchase.purchaseKey,
          stopKey: purchase.stopKey,
          bestStopKey,
          paidPriceCentsPerGallon: purchase.pricePerGallonCents,
          bestPriceCentsPerGallon: bestPrice,
          overpaidCents,
        });
      }
    }
  }
  opportunities.sort((a, b) => compareStableIdentity(a.purchaseKey, b.purchaseKey));

  // IFTA-relevant consumption attribution: exact per-jurisdiction totals.
  // Purchases with null jurisdiction are evidence gaps — loudly listed, never
  // silently allocated across jurisdictions.
  const iftaTotals = new Map<string, number>();
  const unattributedPurchaseKeys: string[] = [];
  for (const purchase of purchases) {
    if (purchase.jurisdiction === null) {
      unattributedPurchaseKeys.push(purchase.purchaseKey);
    } else {
      iftaTotals.set(purchase.jurisdiction, (iftaTotals.get(purchase.jurisdiction) ?? 0) + purchase.quantityThousandthsGallon);
    }
  }
  unattributedPurchaseKeys.sort(compareStableIdentity);
  const iftaAttribution: IftaConsumptionAttribution[] = [...iftaTotals.entries()]
    .map(([jurisdiction, quantityThousandthsGallon]) => ({ jurisdiction, quantityThousandthsGallon }))
    .sort((a, b) => compareStableIdentity(a.jurisdiction, b.jurisdiction));

  // Verdict: evidence gaps in IFTA attribution never block the opportunity
  // classification itself, but they are loud on every verdict. A clean
  // verdict requires BOTH no opportunity above the noise floor AND zero
  // unattributed purchases — partial evidence never certifies efficiency.
  const opportunityGrade = spreadCentsPerGallon >= FUEL_OPTIMIZATION_THRESHOLDS.spreadSignalFloorCentsPerGallon && opportunities.length > 0;
  const attestedFeeds = feeds.map((f) => f.feedKey).sort(compareStableIdentity);

  if (opportunityGrade || unattributedPurchaseKeys.length > 0) {
    const reasons: string[] = [];
    if (opportunityGrade) {
      reasons.push(`price spread ${spreadCentsPerGallon} cents/gallon exceeds the ${FUEL_OPTIMIZATION_THRESHOLDS.spreadSignalFloorCentsPerGallon}-cent noise floor with ${opportunities.length} purchase(s) above best-price — total overpayment ${totalOverpaidCents} cents attested`);
    }
    if (unattributedPurchaseKeys.length > 0) {
      reasons.push(`${unattributedPurchaseKeys.length} purchase(s) carry no jurisdiction — IFTA attribution incomplete; partial evidence never certifies efficiency`);
    }
    return {
      kind: 'optimization-opportunity-attested',
      detail: `${reasons.join('; ')} — recommendation-only surface; no autonomous action exists on this plane`,
      opportunities,
      totalOverpaidCents,
      spreadCentsPerGallon,
      iftaAttribution,
      unattributedPurchaseKeys,
      recommendation: 'human-review-required',
    };
  }

  return {
    kind: 'no-opportunity-attested',
    detail: `spread ${spreadCentsPerGallon} cents/gallon within noise floor across ${purchases.length} attested purchase(s) — no optimization signal; jurisdiction attribution complete`,
    attestedFeeds,
    spreadCentsPerGallon,
    iftaAttribution,
    unattributedPurchaseKeys,
    recommendation: 'no-action-indicated',
  };
}
