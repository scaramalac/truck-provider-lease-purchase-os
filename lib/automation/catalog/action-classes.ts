/**
 * Automation-catalog action-class taxonomy (round-7, software-factory lane,
 * assignment 2) — the type foundation for the 100-recipe automation catalog.
 *
 * CO21-A verbatim constraint, binding: intelligence-first overlay — observe,
 * classify, recommend; NEVER autonomously act on safety restrictions,
 * terminations, ELD records, compensation deductions, or regulatory disputes.
 *
 * Enforcement is TWO-PLANE by design (pre-registered in the round-7 pickup):
 *  1. COMPILE-TIME — the recipe action-class union contains ONLY intelligence-
 *     overlay classes. Forbidden classes are named in their own type so the
 *     prohibition is explicit and machine-checked: the never-proofs at the
 *     bottom of this module fail compilation if any forbidden class ever
 *     enters the recipe-representable union. Type erasure means this plane
 *     cannot defend runtime data boundaries — which is why
 *  2. RUNTIME — the zod schemas in recipe-schema.ts refuse forbidden and
 *     unknown action classes loudly at every ingestion boundary.
 * Either plane alone is partial; the enforcement is the composition.
 */

/**
 * Action classes representable in a recipe — every one is an intelligence-
 * overlay effect: the recipe may observe, classify, annotate, flag, notify,
 * remind, measure, report, or recommend. None of these mutate safety,
 * employment, ELD, compensation, or regulatory state.
 */
export const RECIPE_ACTION_CLASSES = [
  'notification',
  'annotation',
  'flagging',
  'recommendation',
  'reporting',
  'measurement',
  'reminder',
  'data-quality-signal'
] as const;

export type RecipeActionClass = (typeof RECIPE_ACTION_CLASSES)[number];

/**
 * Forbidden action classes — the CO21-A prohibition surface named explicitly.
 * These are NOT a deprecation list or a validation-error vocabulary: they are
 * action-classes the catalog type system refuses to represent. Naming them
 * here makes the prohibition machine-checkable (see never-proofs below)
 * rather than implicit in the absence of a union member.
 */
export const FORBIDDEN_ACTION_CLASSES = [
  'safety-restriction',
  'termination',
  'eld-record-mutation',
  'compensation-deduction',
  'regulatory-dispute-action'
] as const;

export type ForbiddenActionClass = (typeof FORBIDDEN_ACTION_CLASSES)[number];

/**
 * Autonomy levels — the lattice is capped at 'recommend'. There is no act or
 * execute level: escalation beyond recommendation is unrepresentable, not
 * merely prohibited. Ordering: observe < classify < recommend in output
 * assertiveness; a recipe declares the highest level it may produce.
 */
export const AUTONOMY_LEVELS = ['observe', 'classify', 'recommend'] as const;

export type AutonomyLevel = (typeof AUTONOMY_LEVELS)[number];

export function isForbiddenActionClassName(value: string): value is ForbiddenActionClass {
  return (FORBIDDEN_ACTION_CLASSES as readonly string[]).includes(value);
}

// ---------------------------------------------------------------------------
// Compile-time never-proofs — machine-checked prohibition enforcement.
// These proofs fail COMPILATION if the taxonomy ever drifts: a forbidden
// class entering the representable union, or an executable autonomy level
// appearing, breaks the build at tsc — before any test runs.
// ---------------------------------------------------------------------------

type AssertExact<T extends true> = T;

// proof 1: no forbidden action class is assignable to the recipe union
type _ProofForbiddenUnrepresentable = AssertExact<
  ForbiddenActionClass extends RecipeActionClass ? false : true
>;
export const proofForbiddenUnrepresentable: _ProofForbiddenUnrepresentable = true;

// proof 2: the unions are disjoint — nothing is both representable and forbidden
type _ProofUnionsDisjoint = AssertExact<
  Extract<RecipeActionClass, ForbiddenActionClass> extends never ? true : false
>;
export const proofUnionsDisjoint: _ProofUnionsDisjoint = true;

// proof 3: no executable autonomy level exists — the lattice is exactly three members
type _ProofAutonomyLatticeCapped = AssertExact<
  'act' extends AutonomyLevel ? false : 'execute' extends AutonomyLevel ? false : 'autonomous' extends AutonomyLevel ? false : true
>;
export const proofAutonomyLatticeCapped: _ProofAutonomyLatticeCapped = true;

// proof 4: the lattice is exactly the intelligence-first triad, no more and no less
type _ProofAutonomyExact = AssertExact<
  AutonomyLevel extends 'observe' | 'classify' | 'recommend'
    ? 'observe' | 'classify' | 'recommend' extends AutonomyLevel
      ? true
      : false
    : false
>;
export const proofAutonomyExact: _ProofAutonomyExact = true;
