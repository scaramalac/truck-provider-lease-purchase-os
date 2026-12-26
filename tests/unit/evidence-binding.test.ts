import { describe, expect, it } from 'vitest';
import {
  SURFACE_CAPABILITY_REGISTRY,
  bindCatalog,
  bindRecipeEvidence,
  type SurfaceCapability
} from '../../lib/automation/evidence-binding/binder';
import { parseRecipeDescriptor } from '../../lib/automation/catalog/recipe-schema';
import { CANON_READ_SURFACES } from '../../lib/automation/catalog/recipe-schema';

/**
 * Round-8 evidence-requirement binder pins — software-factory.
 * Compose-time oracle surface: no database, no I/O, no clock.
 */

const HOUR = 3_600_000;
const DAY = 86_400_000;

function recipeWithEvidence(evidenceRequirements: unknown[], recipeId = 'test-recipe') {
  const parsed = parseRecipeDescriptor({
    recipeId,
    version: 1,
    title: 'test recipe',
    trigger: { kind: 'manual' },
    preconditions: [{ surface: 'ingestion-ledger', requirement: 'x', failClosed: true }],
    actionClass: 'notification',
    autonomyLevel: 'recommend',
    evidenceRequirements,
    prohibitedEffectStatement: 'never acts'
  });
  if (!parsed.ok) throw new Error(`fixture recipe invalid: ${parsed.issues.join('; ')}`);
  return parsed.recipe;
}

describe('bindRecipeEvidence', () => {
  it('producible when no freshness constraint exists — any cadence satisfies', () => {
    const recipe = recipeWithEvidence([{ surface: 'fuel-adapter', descriptor: 'fuel transactions', required: true }]);
    const report = bindRecipeEvidence(recipe)!;
    expect(report.schedulable).toBe(true);
    expect(report.counts).toEqual({ producible: 1, unschedulable: 0 });
    expect(report.verdicts[0]!.verdict).toBe('producible');
    expect(report.verdicts[0]!.reason).toBeNull();
  });

  it('producible when freshness demand is looser than best-achievable', () => {
    const recipe = recipeWithEvidence([{ surface: 'eld-staleness', descriptor: 'x', required: true, minFreshnessMs: HOUR }]);
    const report = bindRecipeEvidence(recipe)!;
    expect(report.verdicts[0]!.verdict).toBe('producible'); // eld best is 15min; demand is 1h — loose
  });

  it('UNSCHEDULABLE when freshness demand is stricter than the surface cadence — arithmetic impossibility', () => {
    // fuel-adapter is daily-cadence; demanding 1-hour freshness can never be satisfied
    const recipe = recipeWithEvidence([{ surface: 'fuel-adapter', descriptor: 'x', required: true, minFreshnessMs: HOUR }]);
    const report = bindRecipeEvidence(recipe)!;
    expect(report.schedulable).toBe(false);
    expect(report.verdicts[0]!.verdict).toBe('unschedulable');
    expect(report.verdicts[0]!.reason).toBe('freshness-infeasible');
    expect(report.verdicts[0]!.detail).toContain('arithmetic impossibility');
    expect(report.counts).toEqual({ producible: 0, unschedulable: 1 });
  });

  it('boundary exact: demand EQUAL to best-achievable is producible (stricter-than, not stricter-or-equal)', () => {
    const capability = SURFACE_CAPABILITY_REGISTRY.find((c) => c.surface === 'fuel-adapter')!;
    const recipe = recipeWithEvidence([{ surface: 'fuel-adapter', descriptor: 'x', required: true, minFreshnessMs: capability.bestAchievableFreshnessMs }]);
    const report = bindRecipeEvidence(recipe)!;
    expect(report.verdicts[0]!.verdict).toBe('producible');
    // one millisecond stricter flips the verdict — the boundary is exact, not approximate
    const stricter = recipeWithEvidence([{ surface: 'fuel-adapter', descriptor: 'x', required: true, minFreshnessMs: capability.bestAchievableFreshnessMs - 1 }]);
    expect(bindRecipeEvidence(stricter)!.verdicts[0]!.verdict).toBe('unschedulable');
  });

  it('UNSCHEDULABLE when the surface has no registered producer — surface-not-backed', () => {
    const recipe = recipeWithEvidence([{ surface: 'eld-staleness', descriptor: 'x', required: true }]);
    const registryWithoutEld = SURFACE_CAPABILITY_REGISTRY.filter((c) => c.surface !== 'eld-staleness');
    const report = bindRecipeEvidence(recipe, registryWithoutEld)!;
    expect(report.schedulable).toBe(false);
    expect(report.verdicts[0]!.reason).toBe('surface-not-backed');
  });

  it('mixed requirements verdict independently — schedulable only when ALL producible', () => {
    const recipe = recipeWithEvidence([
      { surface: 'eld-staleness', descriptor: 'a', required: true, minFreshnessMs: HOUR },
      { surface: 'fuel-adapter', descriptor: 'b', required: true, minFreshnessMs: HOUR }, // infeasible
      { surface: 'settlement', descriptor: 'c', required: true }
    ]);
    const report = bindRecipeEvidence(recipe)!;
    expect(report.schedulable).toBe(false);
    expect(report.counts).toEqual({ producible: 2, unschedulable: 1 });
    const byVerdict = report.verdicts.map((v) => v.verdict);
    expect(byVerdict.filter((v) => v === 'unschedulable')).toHaveLength(1);
  });

  it('registry covers every canon read surface — the capability document is complete for the closed enum', () => {
    for (const surface of CANON_READ_SURFACES) {
      expect(
        SURFACE_CAPABILITY_REGISTRY.some((c) => c.surface === surface),
        `surface ${surface} must carry a capability declaration`
      ).toBe(true);
    }
  });

  it('ADJ-7 permutation-invariance: registry order never affects output bytes', () => {
    const recipe = recipeWithEvidence([
      { surface: 'eld-staleness', descriptor: 'a', required: true },
      { surface: 'settlement', descriptor: 'b', required: true }
    ]);
    const forward = JSON.stringify(bindRecipeEvidence(recipe, SURFACE_CAPABILITY_REGISTRY));
    const reversed = JSON.stringify(bindRecipeEvidence(recipe, [...SURFACE_CAPABILITY_REGISTRY].reverse()));
    expect(forward).toBe(reversed);
  });

  it('refuses corrupt registry input fail-closed — duplicates, invalid cadences, unknown surfaces', () => {
    const recipe = recipeWithEvidence([{ surface: 'settlement', descriptor: 'x', required: true }]);
    const duplicate = [...SURFACE_CAPABILITY_REGISTRY, SURFACE_CAPABILITY_REGISTRY[0]!];
    expect(bindRecipeEvidence(recipe, duplicate)).toBeNull();
    const badCadence = SURFACE_CAPABILITY_REGISTRY.map((c) =>
      c.surface === 'settlement' ? { ...c, bestAchievableFreshnessMs: 1.5 } : c
    );
    expect(bindRecipeEvidence(recipe, badCadence)).toBeNull();
    const unknownSurface = [{ surface: 'the-internet', evidenceKind: 'primary-ingestion', bestAchievableFreshnessMs: 1000, producerStatement: 'x' } as unknown as SurfaceCapability];
    expect(bindRecipeEvidence(recipe, unknownSurface)).toBeNull();
  });

  it('derived read models honestly carry their input-inherited ceilings in the registry', () => {
    const profitability = SURFACE_CAPABILITY_REGISTRY.find((c) => c.surface === 'profitability-intelligence')!;
    const settlement = SURFACE_CAPABILITY_REGISTRY.find((c) => c.surface === 'settlement')!;
    expect(profitability.evidenceKind).toBe('derived-read-model');
    // derived evidence cannot be fresher than its input plane — the ceiling inheritance is structural
    expect(profitability.bestAchievableFreshnessMs).toBeGreaterThanOrEqual(settlement.bestAchievableFreshnessMs);
  });
});

describe('bindCatalog', () => {
  it('catalog valid only when every recipe is schedulable', () => {
    const good = recipeWithEvidence([{ surface: 'settlement', descriptor: 'x', required: true }], 'good-recipe');
    const bad = recipeWithEvidence([{ surface: 'fuel-adapter', descriptor: 'x', required: true, minFreshnessMs: 60_000 }], 'bad-recipe');
    expect(bindCatalog([good])!.catalogValid).toBe(true);
    const mixed = bindCatalog([good, bad])!;
    expect(mixed.catalogValid).toBe(false);
    expect(mixed.reports).toHaveLength(2);
    // reports ascending by recipeId per ADJ-7
    expect(mixed.reports.map((r) => r.recipeId)).toEqual(['bad-recipe', 'good-recipe']);
  });

  it('ADJ-7 permutation-invariance at catalog level — input order never affects output bytes', () => {
    const a = recipeWithEvidence([{ surface: 'settlement', descriptor: 'x', required: true }], 'alpha');
    const b = recipeWithEvidence([{ surface: 'escrow', descriptor: 'x', required: true }], 'beta');
    const forward = JSON.stringify(bindCatalog([a, b]));
    const reversed = JSON.stringify(bindCatalog([b, a]));
    expect(forward).toBe(reversed);
  });

  it('duplicate recipe identities refuse the catalog — corrupt input is never half-validated', () => {
    const a = recipeWithEvidence([{ surface: 'settlement', descriptor: 'x', required: true }], 'same-id');
    const b = recipeWithEvidence([{ surface: 'escrow', descriptor: 'x', required: true }], 'same-id');
    expect(bindCatalog([a, b])).toBeNull();
  });

  it('empty catalog is trivially valid — vacuous composition is not a defect here', () => {
    expect(bindCatalog([])).toEqual({ catalogValid: true, reports: [] });
  });
});
