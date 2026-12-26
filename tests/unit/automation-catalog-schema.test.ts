import { describe, expect, it } from 'vitest';
import {
  FORBIDDEN_ACTION_CLASSES,
  RECIPE_ACTION_CLASSES,
  AUTONOMY_LEVELS,
  proofForbiddenUnrepresentable,
  proofUnionsDisjoint,
  proofAutonomyLatticeCapped,
  proofAutonomyExact
} from '../../lib/automation/catalog/action-classes';
import { parseRecipeDescriptor, recipeDescriptorSchema } from '../../lib/automation/catalog/recipe-schema';

/**
 * Round-7 automation-catalog schema pins — software-factory.
 * The load-bearing property: forbidden action-classes are unrepresentable,
 * enforced at BOTH planes — compile-time never-proofs (tsc) and runtime
 * boundary refusal (zod). Schema-only surface: no database, no I/O.
 */

function validRecipe(overrides: Record<string, unknown> = {}) {
  return {
    recipeId: 'stale-ingestion-escalation',
    version: 1,
    title: 'Escalate stale ingestion feeds',
    trigger: { kind: 'schedule', intervalMs: 3_600_000 },
    preconditions: [
      { surface: 'ingestion-reconciliation', requirement: 'at least one source system is stale beyond its threshold', failClosed: true as const }
    ],
    actionClass: 'notification',
    autonomyLevel: 'recommend',
    evidenceRequirements: [
      { surface: 'ingestion-reconciliation', descriptor: 'per-source-system staleness aggregation rows', required: true as const, minFreshnessMs: 86_400_000 }
    ],
    prohibitedEffectStatement: 'This recipe never modifies, suspends, or terminates any integration, feed, employment relationship, or compensation state — it notifies and recommends only.',
    ...overrides
  };
}

describe('compile-time enforcement plane', () => {
  it('never-proofs exist and are true — tsc has verified the prohibition structurally', () => {
    // These constants only EXIST if compilation succeeded with the proofs intact:
    // a forbidden class entering the union, union overlap, or an executable
    // autonomy level appearing would have failed tsc before this test could run.
    expect(proofForbiddenUnrepresentable).toBe(true);
    expect(proofUnionsDisjoint).toBe(true);
    expect(proofAutonomyLatticeCapped).toBe(true);
    expect(proofAutonomyExact).toBe(true);
  });

  it('taxonomy inventories are exact — the lattice is the intelligence-first triad and nothing else', () => {
    expect([...AUTONOMY_LEVELS].sort()).toEqual(['classify', 'observe', 'recommend']);
    expect(AUTONOMY_LEVELS).not.toContain('act');
    expect(AUTONOMY_LEVELS).not.toContain('execute');
    expect(AUTONOMY_LEVELS).not.toContain('autonomous');
  });

  it('forbidden and representable class inventories are disjoint by runtime cross-check too', () => {
    for (const forbidden of FORBIDDEN_ACTION_CLASSES) {
      expect(RECIPE_ACTION_CLASSES).not.toContain(forbidden);
    }
  });
});

describe('runtime boundary enforcement', () => {
  it('accepts a fully-conformant recipe descriptor', () => {
    const result = parseRecipeDescriptor(validRecipe());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.recipe.recipeId).toBe('stale-ingestion-escalation');
      expect(result.recipe.autonomyLevel).toBe('recommend');
    }
  });

  it('every CO21-A forbidden action-class refuses LOUDLY with the prohibition named', () => {
    for (const forbidden of FORBIDDEN_ACTION_CLASSES) {
      const result = parseRecipeDescriptor(validRecipe({ actionClass: forbidden }));
      expect(result.ok, `forbidden class ${forbidden} must refuse`).toBe(false);
      if (!result.ok) {
        const text = result.issues.join(' ');
        expect(text).toContain('forbidden class');
        expect(text).toContain('CO21-A');
        expect(text).not.toContain('Invalid enum value'); // prohibition event, never generic shape error
      }
    }
  });

  it('unknown action-classes refuse as closed-union violations, distinctly from prohibition events', () => {
    const result = parseRecipeDescriptor(validRecipe({ actionClass: 'teleportation' }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.join(' ')).toContain('unknown action-class');
      expect(result.issues.join(' ')).not.toContain('CO21-A');
    }
  });

  it('evidence requirements are non-empty for every recipe — absent evidence never yields output', () => {
    const result = parseRecipeDescriptor(validRecipe({ evidenceRequirements: [] }));
    expect(result.ok).toBe(false);
  });

  it('evidence requirement with required:false is unrepresentable — optional evidence is a contradiction', () => {
    const result = parseRecipeDescriptor(
      validRecipe({ evidenceRequirements: [{ surface: 'settlement', descriptor: 'x', required: false }] })
    );
    expect(result.ok).toBe(false);
  });

  it('precondition with failClosed:false is unrepresentable — a precondition that fails open is not one', () => {
    const result = parseRecipeDescriptor(
      validRecipe({ preconditions: [{ surface: 'escrow', requirement: 'x', failClosed: false }] })
    );
    expect(result.ok).toBe(false);
  });

  it('classify/recommend recipes without preconditions refuse — ungated assertion is unjustified', () => {
    for (const level of ['classify', 'recommend']) {
      const result = parseRecipeDescriptor(validRecipe({ autonomyLevel: level, preconditions: [] }));
      expect(result.ok, `${level} without preconditions must refuse`).toBe(false);
      if (!result.ok) expect(result.issues.join(' ')).toContain('preconditions');
    }
  });

  it('observe-level recipes MAY carry empty preconditions — the observe tier is pure measurement', () => {
    const result = parseRecipeDescriptor(validRecipe({ autonomyLevel: 'observe', preconditions: [] }));
    expect(result.ok).toBe(true);
  });

  it('strict objects refuse unknown keys — silent drop is impossible', () => {
    const result = parseRecipeDescriptor(validRecipe({ unexpectedKey: 'drift' }));
    expect(result.ok).toBe(false);
  });

  it('trigger discrimination is exact — float intervals, negative intervals, unknown kinds all refuse', () => {
    expect(parseRecipeDescriptor(validRecipe({ trigger: { kind: 'schedule', intervalMs: 1.5 } })).ok).toBe(false);
    expect(parseRecipeDescriptor(validRecipe({ trigger: { kind: 'schedule', intervalMs: 0 } })).ok).toBe(false);
    expect(parseRecipeDescriptor(validRecipe({ trigger: { kind: 'schedule', intervalMs: -100 } })).ok).toBe(false);
    expect(parseRecipeDescriptor(validRecipe({ trigger: { kind: 'psychic' } })).ok).toBe(false);
    expect(parseRecipeDescriptor(validRecipe({ trigger: { kind: 'event', eventType: 'ingestion.receipt.recorded' } })).ok).toBe(true);
    expect(parseRecipeDescriptor(validRecipe({ trigger: { kind: 'manual' } })).ok).toBe(true);
  });

  it('recipeId must be kebab-case stable identity', () => {
    expect(parseRecipeDescriptor(validRecipe({ recipeId: 'Has_Capitals' })).ok).toBe(false);
    expect(parseRecipeDescriptor(validRecipe({ recipeId: '' })).ok).toBe(false);
    expect(parseRecipeDescriptor(validRecipe({ recipeId: 'clean-kebab-identity-7' })).ok).toBe(true);
  });

  it('prohibitedEffectStatement is mandatory — prohibition must be legible to humans', () => {
    expect(parseRecipeDescriptor(validRecipe({ prohibitedEffectStatement: '' })).ok).toBe(false);
    expect(parseRecipeDescriptor(validRecipe({ prohibitedEffectStatement: undefined })).ok).toBe(false);
  });

  it('batch ingestion aggregates refusals rather than dying on the first — parseRecipeDescriptor never throws', () => {
    const batch = [
      validRecipe({ recipeId: 'good-one' }),
      validRecipe({ recipeId: 'bad-one', actionClass: 'termination' }),
      'not-even-an-object',
      validRecipe({ recipeId: 'good-two' })
    ];
    const results = batch.map((entry) => parseRecipeDescriptor(entry));
    expect(results.map((r) => r.ok)).toEqual([true, false, false, true]);
  });

  it('canon read surfaces are a closed enum — surfaces outside canon cannot be read', () => {
    const result = parseRecipeDescriptor(
      validRecipe({ evidenceRequirements: [{ surface: 'the-internet', descriptor: 'x', required: true }] })
    );
    expect(result.ok).toBe(false);
  });

  it('schema surface exports the strict descriptor for composition', () => {
    expect(recipeDescriptorSchema.safeParse(validRecipe()).success).toBe(true);
  });
});
