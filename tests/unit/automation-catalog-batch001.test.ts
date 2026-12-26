import { describe, expect, it } from 'vitest';
import {
  BATCH_001_RAW_DEFINITIONS,
  composeBatch,
  composeBatch001
} from '../../lib/automation/catalog/recipes/batch-001';
import { parseRecipeDescriptor } from '../../lib/automation/catalog/recipe-schema';
import { bindRecipeEvidence } from '../../lib/automation/evidence-binding/binder';

/**
 * Round-10 catalog batch-001 pins — software-factory.
 * The mutation matrix is directive-mandated: recipes requiring unproducible
 * evidence MUST fail compose-time binding — both mutation species pinned.
 */

describe('batch-001 composition — the two compose-time gates', () => {
  it('all 25 definitions pass BOTH gates — schema then producibility', () => {
    const result = composeBatch001();
    if (!result.ok) {
      throw new Error(
        `batch must compose clean — schema refusals: ${JSON.stringify(result.schemaRefusals)}; binding failures: ${JSON.stringify(result.bindingFailures)}`
      );
    }
    expect(result.recipes).toHaveLength(25);
    expect(result.bindings).toHaveLength(25);
    expect(result.bindings.every((b) => b.schedulable)).toBe(true);
  });

  it('domain coverage exactly five per domain across the five assigned domains', () => {
    const result = composeBatch001();
    if (!result.ok) throw new Error('batch must compose');
    const counts = new Map<string, number>();
    for (const recipe of result.recipes) {
      const domain = recipe.recipeId.split('-')[0]!;
      counts.set(domain, (counts.get(domain) ?? 0) + 1);
    }
    expect(Object.fromEntries(counts)).toEqual({
      safety: 5,
      compliance: 5,
      dispatch: 5,
      fuel: 5,
      maintenance: 5
    });
  });

  it('every recipe carries non-empty evidence requirements with required literal-true (schema-level doctrine)', () => {
    const result = composeBatch001();
    if (!result.ok) throw new Error('batch must compose');
    for (const recipe of result.recipes) {
      expect(recipe.evidenceRequirements.length).toBeGreaterThan(0);
      for (const requirement of recipe.evidenceRequirements) {
        expect(requirement.required).toBe(true);
      }
    }
  });

  it('every classify/recommend recipe carries preconditions — unjustified assertion unrepresentable', () => {
    const result = composeBatch001();
    if (!result.ok) throw new Error('batch must compose');
    for (const recipe of result.recipes) {
      if (recipe.autonomyLevel !== 'observe') {
        expect(recipe.preconditions.length, `${recipe.recipeId} at ${recipe.autonomyLevel}`).toBeGreaterThan(0);
      }
    }
  });

  it('autonomy lattice respected — no recipe exceeds recommend', () => {
    const result = composeBatch001();
    if (!result.ok) throw new Error('batch must compose');
    expect(result.recipes.every((r) => ['observe', 'classify', 'recommend'].includes(r.autonomyLevel))).toBe(true);
  });

  it('every freshness demand in the batch is producible — conservative authoring verified by the binder, not by assertion', () => {
    const result = composeBatch001();
    if (!result.ok) throw new Error('batch must compose');
    for (const binding of result.bindings) {
      const infeasible = binding.verdicts.filter((v) => v.reason === 'freshness-infeasible');
      expect(infeasible, `${binding.recipeId}`).toHaveLength(0);
    }
  });
});

describe('MUTATION MATRIX — unproducible evidence must fail compose-time binding', () => {
  it('mutation species 1: freshness demand stricter than surface cadence kills composition (freshness-infeasible)', () => {
    // take the batch and mutate one recipe's fuel-adapter freshness demand to
    // one hour — fuel is daily-cadence; the demand is arithmetically impossible
    const mutated = BATCH_001_RAW_DEFINITIONS.map((raw) => JSON.parse(JSON.stringify(raw)) as Record<string, unknown>);
    const fuelObserver = mutated.find((r) => r.recipeId === 'fuel-price-spread-observer')!;
    (fuelObserver.evidenceRequirements as Record<string, unknown>[])[0]!.minFreshnessMs = 3_600_000;
    const result = composeBatch(mutated);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const failure = result.bindingFailures.find((f) => f.recipeId === 'fuel-price-spread-observer');
      expect(failure).toBeDefined();
      expect(failure!.detail).toContain('freshness-infeasible');
      // the rest of the batch is not the point — the mutation kills composition, period
    }
  });

  it('mutation species 1b: exactly one millisecond stricter than cadence flips producible to unschedulable', () => {
    // settlement is daily-cadence; demand exactly cadence-1ms
    const raw = {
      recipeId: 'probe-freshness-boundary',
      version: 1,
      title: 'probe',
      trigger: { kind: 'manual' },
      preconditions: [],
      actionClass: 'measurement',
      autonomyLevel: 'observe',
      evidenceRequirements: [{ surface: 'settlement', descriptor: 'probe', required: true, minFreshnessMs: 86_400_000 - 1 }],
      prohibitedEffectStatement: 'never acts'
    };
    const parsed = parseRecipeDescriptor(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      const binding = bindRecipeEvidence(parsed.recipe)!;
      expect(binding.schedulable).toBe(false);
    }
    // at exactly the cadence the same shape is producible — boundary is exact
    const atCadence = JSON.parse(JSON.stringify(raw)) as Record<string, unknown>;
    (atCadence.evidenceRequirements as Record<string, unknown>[])[0]!.minFreshnessMs = 86_400_000;
    const parsed2 = parseRecipeDescriptor(atCadence);
    if (parsed2.ok) {
      expect(bindRecipeEvidence(parsed2.recipe)!.schedulable).toBe(true);
    }
  });

  it('mutation species 2: forbidden action-class injection refuses at the SCHEMA gate with the prohibition named', () => {
    const mutated = BATCH_001_RAW_DEFINITIONS.map((raw) => JSON.parse(JSON.stringify(raw)) as Record<string, unknown>);
    const target = mutated.find((r) => r.recipeId === 'fuel-stop-optimization-recommender')!;
    target.actionClass = 'compensation-deduction';
    const result = composeBatch(mutated);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const refusal = result.schemaRefusals.find((r) => r.issues.some((i) => i.includes('compensation-deduction')));
      expect(refusal).toBeDefined();
      expect(refusal!.issues.join('; ')).toContain('forbidden class');
      expect(refusal!.issues.join('; ')).toContain('NEVER acts');
    }
  });

  it('mutation species 3: unknown surface cannot even parse — schema strictness is the first wall', () => {
    const raw = {
      recipeId: 'probe-unknown-surface',
      version: 1,
      title: 'probe',
      trigger: { kind: 'manual' },
      preconditions: [],
      actionClass: 'measurement',
      autonomyLevel: 'observe',
      evidenceRequirements: [{ surface: 'the-internet', descriptor: 'probe', required: true }],
      prohibitedEffectStatement: 'never acts'
    };
    expect(parseRecipeDescriptor(raw).ok).toBe(false);
  });

  it('duplicate recipeId refuses composition — catalog identity unique by construction', () => {
    const duplicated = [BATCH_001_RAW_DEFINITIONS[0], BATCH_001_RAW_DEFINITIONS[0]];
    const result = composeBatch(duplicated);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.schemaRefusals.some((r) => r.issues.some((i) => i.includes('duplicate recipeId')))).toBe(true);
    }
  });

  it('empty evidence requirements refuse at schema gate — output without evidence is the forbidden shape', () => {
    const raw = JSON.parse(JSON.stringify(BATCH_001_RAW_DEFINITIONS[0])) as Record<string, unknown>;
    raw.evidenceRequirements = [];
    expect(parseRecipeDescriptor(raw).ok).toBe(false);
  });

  it('ADJ-7: batch definition order never affects binding report bytes', () => {
    const forward = composeBatch001();
    const reversed = composeBatch([...BATCH_001_RAW_DEFINITIONS].reverse());
    if (!forward.ok || !reversed.ok) throw new Error('both must compose');
    expect(JSON.stringify(forward.bindings)).toBe(JSON.stringify(reversed.bindings));
  });

  it('aggregation-not-die-on-first: multiple defective definitions all surface in one composition pass', () => {
    const mutated = BATCH_001_RAW_DEFINITIONS.slice(0, 3).map((raw) => JSON.parse(JSON.stringify(raw)) as Record<string, unknown>);
    mutated[0]!.actionClass = 'termination';
    mutated[1]!.actionClass = 'eld-record-mutation';
    const result = composeBatch(mutated);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.schemaRefusals.length).toBe(2); // both surfaced, not just the first
    }
  });
});
