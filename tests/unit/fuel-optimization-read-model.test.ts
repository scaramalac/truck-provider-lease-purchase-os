import { describe, expect, it } from 'vitest';
import {
  FUEL_OPTIMIZATION_THRESHOLDS,
  classifyFuelOptimizationEvidence,
  type FuelEvidenceFeed,
  type FuelSignalContent
} from '../../lib/intelligence/fuel/read-model';
import { initialEldFeedMachine, type EldFeedMachine } from '../../lib/integrations/eld/staleness';

/**
 * Round-9 fuel-optimization read model pins — software-factory.
 * Adversarial matrix over corner cases per the directive: composition-order
 * gates, exact integer arithmetic with mirror symmetry, noise-floor boundary,
 * ADJ-7 permutation invariance, missing-evidence-never-clean doctrine.
 */

function machineAt(state: 'fresh' | 'aging' | 'stale' | 'unknown'): EldFeedMachine {
  return { ...initialEldFeedMachine(), state } as EldFeedMachine;
}

function feed(feedKey: string, state: 'fresh' | 'aging' | 'stale' | 'unknown', signals: FuelSignalContent | null): FuelEvidenceFeed {
  return { feedKey, machine: machineAt(state), signals };
}

const purchase = (over: Partial<{
  purchaseKey: string; stopKey: string; pricePerGallonCents: number; quantityThousandthsGallon: number; jurisdiction: string | null;
}> = {}) => ({
  purchaseKey: 'p1',
  stopKey: 'stop-a',
  pricePerGallonCents: 350,
  quantityThousandthsGallon: 100_000, // 100 gallons
  jurisdiction: 'IL',
  ...over
});

describe('composition-order gates — missing evidence never yields clean', () => {
  it('empty feed set classifies unknown, never clean', () => {
    const verdict = classifyFuelOptimizationEvidence([]);
    expect(verdict.kind).toBe('unknown');
    expect(verdict.recommendation).toBe('evidence-acquisition-required');
  });

  it('unknown machine position poisons the surface even with pristine prices elsewhere', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('good', 'fresh', { purchases: [purchase()] }),
      feed('bad', 'unknown', { purchases: [purchase({ purchaseKey: 'p2' })] })
    ]);
    expect(verdict.kind).toBe('unknown');
    if (verdict.kind === 'unknown') expect(verdict.unattributableFeeds).toEqual(['bad']);
  });

  it('stale position classifies unattestable-stale — stale prices cannot attest the current slice', () => {
    const verdict = classifyFuelOptimizationEvidence([feed('old', 'stale', { purchases: [purchase()] })]);
    expect(verdict.kind).toBe('unattestable-stale');
    expect(verdict.recommendation).toBe('evidence-refresh-required');
  });

  it('fresh position with null payload is absent evidence — gate 3', () => {
    const verdict = classifyFuelOptimizationEvidence([feed('empty', 'fresh', null)]);
    expect(verdict.kind).toBe('unknown');
    if (verdict.kind === 'unknown') expect(verdict.detail).toContain('payload absent');
  });

  it('gate precedence: unknown outranks stale — composition order is the security property', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('s', 'stale', null),
      feed('u', 'unknown', null)
    ]);
    expect(verdict.kind).toBe('unknown'); // unknown is evaluated before stale
  });
});

describe('price-spread observation and opportunity classification', () => {
  it('purchase above best observed price attests an opportunity with exact overpayment', () => {
    // best observed 300cpg at stop-b; purchase at stop-a 350cpg × 100gal → delta 50cpg × 100,000 thousandths / 1000 = 5000 cents
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [purchase()],
        priceObservations: [{ stopKey: 'stop-b', pricePerGallonCents: 300 }]
      })
    ]);
    expect(verdict.kind).toBe('optimization-opportunity-attested');
    if (verdict.kind === 'optimization-opportunity-attested') {
      expect(verdict.totalOverpaidCents).toBe(5000);
      expect(verdict.spreadCentsPerGallon).toBe(50);
      expect(verdict.opportunities).toHaveLength(1);
      expect(verdict.opportunities[0]!.bestStopKey).toBe('stop-b');
      expect(verdict.opportunities[0]!.overpaidCents).toBe(5000);
    }
    expect(verdict.recommendation).toBe('human-review-required');
  });

  it('noise-floor boundary exact: spread below 10cpg never classifies opportunity', () => {
    // spread exactly floor-1 = 9cpg; purchase at the high — within noise
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [purchase({ pricePerGallonCents: 309 })],
        priceObservations: [{ stopKey: 'stop-b', pricePerGallonCents: 300 }]
      })
    ]);
    expect(verdict.kind).toBe('no-opportunity-attested');
  });

  it('noise-floor boundary exact: spread at exactly 10cpg WITH above-best purchase classifies opportunity', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [purchase({ pricePerGallonCents: 310 })],
        priceObservations: [{ stopKey: 'stop-b', pricePerGallonCents: 300 }]
      })
    ]);
    expect(verdict.kind).toBe('optimization-opportunity-attested');
  });

  it('purchase AT best price never generates an opportunity even when spread is wide', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [purchase({ pricePerGallonCents: 300 })],
        priceObservations: [
          { stopKey: 'stop-b', pricePerGallonCents: 300 },
          { stopKey: 'stop-c', pricePerGallonCents: 399 }
        ]
      })
    ]);
    // spread is 99cpg but the purchase is at best-price → zero opportunities → clean
    expect(verdict.kind).toBe('no-opportunity-attested');
    if (verdict.kind === 'no-opportunity-attested') expect(verdict.spreadCentsPerGallon).toBe(99);
  });

  it('exact-half rounding: 1cpg delta × 500 thousandths (half gallon) rounds half away from zero', () => {
    // delta must clear noise floor: use spread construction where delta large enough
    // better: direct half-tie — delta 15cpg, qty such that product is X.5 exactly
    // delta 1cpg × 500 = 500/1000 = 0.5 → rounds to 1 (positive half away from zero)
    // construct: purchase 301 vs best 300 — but delta 1cpg with spread 1cpg is sub-noise-floor.
    // noise floor gates classification kind, not arithmetic — use larger spread via third stop
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [purchase({ pricePerGallonCents: 301, quantityThousandthsGallon: 500 })],
        priceObservations: [
          { stopKey: 'stop-b', pricePerGallonCents: 300 },
          { stopKey: 'stop-c', pricePerGallonCents: 400 } // widens spread to 100cpg so classification fires
        ]
      })
    ]);
    expect(verdict.kind).toBe('optimization-opportunity-attested');
    if (verdict.kind === 'optimization-opportunity-attested') {
      // delta = 1cpg, qty 500 thousandths → 0.5 cents → half away from zero → 1 cent
      expect(verdict.opportunities[0]!.overpaidCents).toBe(1);
    }
  });
});

describe('IFTA consumption attribution', () => {
  it('per-jurisdiction totals aggregate exactly, ascending identity order', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [
          purchase({ purchaseKey: 'p2', jurisdiction: 'IN', quantityThousandthsGallon: 40_000 }),
          purchase({ purchaseKey: 'p1', jurisdiction: 'IL', quantityThousandthsGallon: 60_000 }),
          purchase({ purchaseKey: 'p3', jurisdiction: 'IL', quantityThousandthsGallon: 5_000 })
        ]
      })
    ]);
    expect(verdict.kind).toBe('no-opportunity-attested');
    if (verdict.kind === 'no-opportunity-attested') {
      expect(verdict.iftaAttribution).toEqual([
        { jurisdiction: 'IL', quantityThousandthsGallon: 65_000 },
        { jurisdiction: 'IN', quantityThousandthsGallon: 40_000 }
      ]);
    }
  });

  it('null jurisdiction is a loud evidence gap — never silently allocated, and poisons the clean verdict', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [
          purchase({ purchaseKey: 'p1', jurisdiction: 'IL' }),
          purchase({ purchaseKey: 'p2', jurisdiction: null })
        ]
      })
    ]);
    // no price opportunity exists — but the attribution gap means partial evidence never certifies efficiency
    expect(verdict.kind).toBe('optimization-opportunity-attested');
    if (verdict.kind === 'optimization-opportunity-attested') {
      expect(verdict.unattributedPurchaseKeys).toEqual(['p2']);
      expect(veriftaGapDetail(verdict.detail)).toBe(true);
    }
    expect(verdict.recommendation).toBe('human-review-required');
  });

  it('zero purchases with zero gaps yields clean verdict — empty slice is not itself a gap', () => {
    const verdict = classifyFuelOptimizationEvidence([feed('f', 'fresh', { purchases: [] })]);
    expect(verdict.kind).toBe('no-opportunity-attested');
  });
});

describe('ADJ-7 ordering and construction discipline', () => {
  it('permutation-invariance: feed order never affects output bytes', () => {
    const mk = () => [
      feed('alpha', 'fresh', {
        purchases: [purchase({ purchaseKey: 'p1' })],
        priceObservations: [{ stopKey: 'stop-b', pricePerGallonCents: 300 }]
      }),
      feed('beta', 'aging', {
        purchases: [purchase({ purchaseKey: 'p2', stopKey: 'stop-c', pricePerGallonCents: 360, jurisdiction: 'IN' })]
      })
    ];
    const forward = JSON.stringify(classifyFuelOptimizationEvidence(mk()));
    const reversed = JSON.stringify(classifyFuelOptimizationEvidence(mk().reverse()));
    expect(forward).toBe(reversed);
  });

  it('opportunities output ascending by purchaseKey regardless of input order', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [
          purchase({ purchaseKey: 'zz9', pricePerGallonCents: 350 }),
          purchase({ purchaseKey: 'aa1', pricePerGallonCents: 350 })
        ],
        priceObservations: [{ stopKey: 'stop-b', pricePerGallonCents: 300 }]
      })
    ]);
    if (verdict.kind === 'optimization-opportunity-attested') {
      expect(verdict.opportunities.map((o) => o.purchaseKey)).toEqual(['aa1', 'zz9']);
    } else {
      throw new Error('expected opportunity verdict');
    }
  });

  it('non-integer arithmetic content throws loudly — silent coercion is the refused species', () => {
    expect(() => classifyFuelOptimizationEvidence([
      feed('f', 'fresh', { purchases: [purchase({ pricePerGallonCents: 350.5 })] })
    ])).toThrow(/safe integer/);
    expect(() => classifyFuelOptimizationEvidence([
      feed('f', 'fresh', { purchases: [purchase({ quantityThousandthsGallon: 1.5 })] })
    ])).toThrow(/safe integer/);
  });

  it('negative prices and quantities are construction violations, never domain shapes', () => {
    expect(() => classifyFuelOptimizationEvidence([
      feed('f', 'fresh', { purchases: [purchase({ pricePerGallonCents: -1 })] })
    ])).toThrow(/negative/);
    expect(() => classifyFuelOptimizationEvidence([
      feed('f', 'fresh', { purchases: [purchase({ quantityThousandthsGallon: -100 })] })
    ])).toThrow(/negative/);
  });

  it('duplicate price observations at a stop take the best price — positions not counts', () => {
    const verdict = classifyFuelOptimizationEvidence([
      feed('f', 'fresh', {
        purchases: [purchase({ pricePerGallonCents: 350 })],
        priceObservations: [
          { stopKey: 'stop-b', pricePerGallonCents: 320 },
          { stopKey: 'stop-b', pricePerGallonCents: 300 }
        ]
      })
    ]);
    if (verdict.kind === 'optimization-opportunity-attested') {
      expect(verdict.opportunities[0]!.bestPriceCentsPerGallon).toBe(300);
    } else {
      throw new Error('expected opportunity verdict');
    }
  });
});

function veriftaGapDetail(detail: string): boolean {
  return detail.includes('IFTA attribution incomplete');
}
