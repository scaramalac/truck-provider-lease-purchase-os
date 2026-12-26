/**
 * Automation-catalog recipe descriptor schema (round-7, software-factory lane,
 * assignment 2). Schema only — NO execution runtime exists here or anywhere
 * in this round's scope. A recipe descriptor is a declarative document: what
 * triggers it, what must be true before it may produce output, what class of
 * output it may produce, at what autonomy level, and what evidence must
 * substantiate it.
 *
 * Runtime-plane enforcement composition (compile-time plane lives in
 * action-classes.ts):
 *  - strict objects everywhere — unknown keys refuse, never silently drop
 *  - forbidden action classes refuse LOUDLY with the prohibition named —
 *    distinct from generic enum failure, because a forbidden-class attempt is
 *    a prohibition event, not a shape error
 *  - evidence requirements are non-empty for every recipe — a recipe with no
 *    evidence requirements cannot justify any output (round-5 doctrine:
 *    absent evidence can never yield a verdict)
 *  - integer-millisecond exactness; floats and non-positive durations refuse
 */

import { z } from 'zod';
import {
  AUTONOMY_LEVELS,
  FORBIDDEN_ACTION_CLASSES,
  RECIPE_ACTION_CLASSES,
  isForbiddenActionClassName
} from './action-classes';

const integerMs = z.number().int().nonnegative().safe();
const positiveIntegerMs = z.number().int().positive().safe();

/**
 * Trigger — discriminated union. 'event' fires on a named canon event type;
 * 'schedule' fires on an integer-ms cadence; 'manual' produces output only on
 * explicit operator invocation. No webhook/external trigger kinds exist in
 * the schema round — the catalog is a document foundation, not a live bus.
 */
export const recipeTriggerSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('event'),
    eventType: z.string().min(1)
  }).strict(),
  z.object({
    kind: z.literal('schedule'),
    intervalMs: positiveIntegerMs
  }).strict(),
  z.object({
    kind: z.literal('manual')
  }).strict()
]);

export type RecipeTrigger = z.infer<typeof recipeTriggerSchema>;

/**
 * Canon surfaces a recipe may read — the intelligence overlay composes over
 * canon planes; it never reaches outside them. Extending this enum is a
 * conscious catalog decision, never drift.
 */
export const CANON_READ_SURFACES = [
  'ingestion-ledger',
  'ingestion-reconciliation',
  'eld-staleness',
  'tms-provenance',
  'fuel-adapter',
  'finance-adapter',
  'settlement',
  'escrow',
  'document-evidence',
  'safety-intelligence',
  'profitability-intelligence'
] as const;

export type CanonReadSurface = (typeof CANON_READ_SURFACES)[number];

/**
 * Precondition — a typed requirement over a canon surface that must hold
 * before the recipe may produce output. Preconditions are declarative: the
 * schema carries WHAT must hold, not how it is evaluated (no execution
 * runtime this round). failClosed is literal-true by schema — a precondition
 * that fails open is not a precondition.
 */
export const recipePreconditionSchema = z.object({
  surface: z.enum(CANON_READ_SURFACES),
  requirement: z.string().min(1),
  failClosed: z.literal(true)
}).strict();

export type RecipePrecondition = z.infer<typeof recipePreconditionSchema>;

/**
 * Evidence requirement — what evidence must substantiate the recipe's output.
 * required is literal-true by schema: an optional evidence requirement is a
 * contradiction — output asserted without evidence is exactly the shape the
 * intelligence-first doctrine forbids. minFreshnessMs binds the requirement
 * to the ingestion-plane staleness doctrine when present: evidence older
 * than the window cannot substantiate output.
 */
export const evidenceRequirementSchema = z.object({
  surface: z.enum(CANON_READ_SURFACES),
  descriptor: z.string().min(1),
  required: z.literal(true),
  minFreshnessMs: positiveIntegerMs.optional()
}).strict();

export type EvidenceRequirement = z.infer<typeof evidenceRequirementSchema>;

const forbiddenClassMessage = (value: string) =>
  `automation recipe REFUSED: action-class '${value}' is a forbidden class (CO21-A) — intelligence overlay observes, classifies, and recommends; it NEVER acts on safety restrictions, terminations, ELD records, compensation deductions, or regulatory disputes. This class is unrepresentable in the catalog type system`;

/**
 * Recipe action-class refinement: z.enum alone would reject forbidden values
 * with a generic shape error — unacceptable, because a forbidden-class
 * attempt is a prohibition event and must be named as one. The refinement
 * detects forbidden names explicitly before the enum check, so prohibition
 * events and shape errors are distinguishable in every log and test.
 */
const actionClassWithProhibitionRefusal = z.string().superRefine((value, ctx) => {
  if (isForbiddenActionClassName(value)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: forbiddenClassMessage(value)
    });
    return;
  }
  if (!(RECIPE_ACTION_CLASSES as readonly string[]).includes(value)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `unknown action-class '${value}' — the catalog union is closed; extending it is a conscious decision, never drift`
    });
  }
}).pipe(z.enum(RECIPE_ACTION_CLASSES));

/**
 * The recipe descriptor — the complete catalog entry shape.
 */
export const recipeDescriptorSchema = z.object({
  /** stable catalog identity — kebab-case, unique across the catalog */
  recipeId: z.string().min(1).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'recipeId must be kebab-case'),
  /** schema version of the descriptor itself — integer, monotonic per recipe */
  version: z.number().int().positive(),
  title: z.string().min(1),
  trigger: recipeTriggerSchema,
  /** preconditions may be empty ONLY for observe-level recipes — see refinement */
  preconditions: z.array(recipePreconditionSchema),
  actionClass: actionClassWithProhibitionRefusal,
  autonomyLevel: z.enum(AUTONOMY_LEVELS),
  /**
   * evidence requirements are NON-EMPTY for every recipe — a recipe with no
   * evidence requirements cannot justify any output. This is the schema-level
   * binding of the round-5 doctrine: absent evidence can never yield a verdict.
   */
  evidenceRequirements: z.array(evidenceRequirementSchema).min(1),
  /**
   * operator-facing statement of what the recipe may NOT do — required prose,
   * because the prohibition must be legible to the humans composing the
   * catalog, not only to the type system enforcing it
   */
  prohibitedEffectStatement: z.string().min(1)
}).strict().superRefine((recipe, ctx) => {
  if (recipe.autonomyLevel !== 'observe' && recipe.preconditions.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `recipe '${recipe.recipeId}' at autonomy level '${recipe.autonomyLevel}' must declare preconditions — classify and recommend output without gate conditions is unjustified assertion`,
      path: ['preconditions']
    });
  }
});

export type RecipeDescriptor = z.infer<typeof recipeDescriptorSchema>;

/**
 * parseRecipeDescriptor — the boundary function. Never throws into callers:
 * returns the discriminated result so catalog ingestion can aggregate
 * refusals across a batch rather than dying on the first.
 */
export function parseRecipeDescriptor(
  input: unknown
): { ok: true; recipe: RecipeDescriptor } | { ok: false; issues: string[] } {
  const result = recipeDescriptorSchema.safeParse(input);
  if (result.success) return { ok: true, recipe: result.data };
  return {
    ok: false,
    issues: result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
  };
}
