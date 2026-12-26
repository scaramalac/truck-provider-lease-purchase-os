/**
 * Automation recipe catalog — batch 001 (round-10, software-factory lane,
 * assignment 1). The first 25 recipe definitions toward the V5 100-recipe
 * target, five per domain across safety / compliance / dispatch / fuel /
 * maintenance.
 *
 * RECIPES ARE DEFINITIONS ONLY — no execution runtime exists here or
 * downstream of this module. Each definition is a declarative document that
 * must pass BOTH compose-time gates before it is catalog material:
 *
 *  1. Schema gate (PR178 machine): parseRecipeDescriptor — strict shape,
 *     forbidden action-classes unrepresentable and loudly refused, autonomy
 *     lattice observe/classify/recommend only, evidence requirements
 *     non-empty, classify/recommend carrying preconditions.
 *  2. Producibility gate (PR182 machine): bindRecipeEvidence — every
 *     evidence requirement must be producible by the ingestion plane;
 *     freshness demands stricter than a surface's cadence are arithmetic
 *     impossibilities and make the recipe unschedulable at compose-time.
 *
 * Authoring discipline: freshness demands in this batch are deliberately
 * conservative — every minFreshnessMs sits AT OR LOOSER than the surface's
 * registry cadence (the mutation matrix in the test suite proves the binder
 * kills the stricter species). Where a surface's cadence is unknown to the
 * recipe's purpose, the requirement carries NO freshness constraint rather
 * than a fabricated one — absent constraint is honest, fabricated constraint
 * is a producibility lie.
 */

import { parseRecipeDescriptor, type RecipeDescriptor } from '../recipe-schema';
import { bindRecipeEvidence, type RecipeBindingReport } from '../../evidence-binding/binder';

const HOUR = 3_600_000;
const DAY = 86_400_000;

type RawRecipe = {
  recipeId: string;
  title: string;
  domain: 'safety' | 'compliance' | 'dispatch' | 'fuel' | 'maintenance';
  trigger: unknown;
  preconditions: unknown[];
  actionClass: string;
  autonomyLevel: string;
  evidenceRequirements: unknown[];
};

const PROHIBITION =
  'never autonomously acts: no safety restrictions, no terminations, no ELD record mutation, no compensation deductions, no regulatory dispute actions — observe/classify/recommend only';

function def(raw: RawRecipe): unknown {
  return {
    recipeId: raw.recipeId,
    version: 1,
    title: raw.title,
    trigger: raw.trigger,
    preconditions: raw.preconditions,
    actionClass: raw.actionClass,
    autonomyLevel: raw.autonomyLevel,
    evidenceRequirements: raw.evidenceRequirements,
    prohibitedEffectStatement: `${PROHIBITION}; domain-specific: ${raw.domain}`
  };
}

function precondition(surface: string, requirement: string) {
  return { surface, requirement, failClosed: true };
}

function evidence(surface: string, descriptor: string, minFreshnessMs?: number) {
  return minFreshnessMs === undefined
    ? { surface, descriptor, required: true }
    : { surface, descriptor, required: true, minFreshnessMs };
}

const manual = { kind: 'manual' };
const daily = { kind: 'schedule', intervalMs: DAY };
const hourly = { kind: 'schedule', intervalMs: HOUR };

/**
 * The 25 definitions, grouped by domain. Ordering within the module is
 * authorship order, not semantic — ADJ-7 canonical ordering is applied by
 * the binder at compose time.
 */
export const BATCH_001_RAW_DEFINITIONS: readonly unknown[] = [
  // --- safety -----------------------------------------------------------------
  def({
    recipeId: 'safety-hos-risk-observer',
    title: 'Observe hours-of-service risk signals across the fleet slice',
    domain: 'safety',
    trigger: hourly,
    preconditions: [],
    actionClass: 'measurement',
    autonomyLevel: 'observe',
    evidenceRequirements: [
      evidence('eld-staleness', 'ELD extraction positions freshness-typed by the shared staleness machine', HOUR),
      evidence('safety-intelligence', 'safety read-model classification positions')
    ]
  }),
  def({
    recipeId: 'safety-document-lapse-classifier',
    title: 'Classify safety-critical document lapse exposure',
    domain: 'safety',
    trigger: daily,
    preconditions: [precondition('document-evidence', 'document evidence positions attributable')],
    actionClass: 'flagging',
    autonomyLevel: 'classify',
    evidenceRequirements: [
      evidence('document-evidence', 'document expiry positions with provenance envelopes', 2 * HOUR),
      evidence('safety-intelligence', 'safety read-model document-lapse signals')
    ]
  }),
  def({
    recipeId: 'safety-fault-code-attention-recommender',
    title: 'Recommend human review when active fault codes attest attention',
    domain: 'safety',
    trigger: hourly,
    preconditions: [
      precondition('safety-intelligence', 'fault-code signals attestable — fresh machine positions only'),
      precondition('eld-staleness', 'ELD extraction positions not stale')
    ],
    actionClass: 'recommendation',
    autonomyLevel: 'recommend',
    evidenceRequirements: [
      evidence('safety-intelligence', 'fault-code signal content within attestable positions', HOUR),
      evidence('eld-staleness', 'ELD freshness positions', HOUR)
    ]
  }),
  def({
    recipeId: 'safety-score-trend-reporter',
    title: 'Report safety classification trend positions for operator review',
    domain: 'safety',
    trigger: daily,
    preconditions: [],
    actionClass: 'reporting',
    autonomyLevel: 'observe',
    evidenceRequirements: [evidence('safety-intelligence', 'safety read-model classification history')]
  }),
  def({
    recipeId: 'safety-evidence-gap-signaler',
    title: 'Signal unattributable safety evidence positions loudly',
    domain: 'safety',
    trigger: hourly,
    preconditions: [],
    actionClass: 'data-quality-signal',
    autonomyLevel: 'observe',
    evidenceRequirements: [
      evidence('ingestion-reconciliation', 'reconciliation divergence positions over safety-relevant feeds', 2 * HOUR)
    ]
  }),

  // --- compliance ---------------------------------------------------------------
  def({
    recipeId: 'compliance-ifta-evidence-gap-flagger',
    title: 'Flag IFTA consumption attribution gaps in fuel evidence',
    domain: 'compliance',
    trigger: daily,
    preconditions: [precondition('fuel-adapter', 'fuel ingestion envelopes parse-attributable')],
    actionClass: 'flagging',
    autonomyLevel: 'classify',
    evidenceRequirements: [
      evidence('fuel-adapter', 'fuel transaction envelopes with jurisdiction attribution positions', 2 * DAY),
      evidence('ingestion-ledger', 'fuel ingestion receipt ledger positions', 2 * DAY)
    ]
  }),
  def({
    recipeId: 'compliance-document-expiry-warner',
    title: 'Warn operators of approaching document expiry positions',
    domain: 'compliance',
    trigger: daily,
    preconditions: [precondition('document-evidence', 'document expiry positions attributable')],
    actionClass: 'reminder',
    autonomyLevel: 'classify',
    evidenceRequirements: [evidence('document-evidence', 'document expiry positions with exact timestamps', 2 * HOUR)]
  }),
  def({
    recipeId: 'compliance-audit-readiness-reporter',
    title: 'Report audit-readiness positions composed from ingestion completeness',
    domain: 'compliance',
    trigger: daily,
    preconditions: [],
    actionClass: 'reporting',
    autonomyLevel: 'observe',
    evidenceRequirements: [
      evidence('ingestion-ledger', 'append-only ingestion receipt positions', 2 * HOUR),
      evidence('ingestion-reconciliation', 'control-total reconciliation positions', 2 * HOUR)
    ]
  }),
  def({
    recipeId: 'compliance-eld-staleness-alerter',
    title: 'Alert when ELD extraction positions cross staleness thresholds',
    domain: 'compliance',
    trigger: hourly,
    preconditions: [precondition('eld-staleness', 'staleness machine positions attributable')],
    actionClass: 'notification',
    autonomyLevel: 'classify',
    evidenceRequirements: [evidence('eld-staleness', 'ELD staleness machine positions with transition verdicts', HOUR)]
  }),
  def({
    recipeId: 'compliance-ingestion-divergence-signaler',
    title: 'Signal missing/conflicting/late divergence trichotomy positions',
    domain: 'compliance',
    trigger: hourly,
    preconditions: [],
    actionClass: 'data-quality-signal',
    autonomyLevel: 'observe',
    evidenceRequirements: [evidence('ingestion-reconciliation', 'divergence trichotomy positions per source system', 2 * HOUR)]
  }),

  // --- dispatch -----------------------------------------------------------------
  def({
    recipeId: 'dispatch-deadhead-ratio-observer',
    title: 'Observe deadhead ratio positions across dispatch slices',
    domain: 'dispatch',
    trigger: daily,
    preconditions: [],
    actionClass: 'measurement',
    autonomyLevel: 'observe',
    evidenceRequirements: [evidence('tms-provenance', 'TMS provenance envelopes carrying dispatch legs', 2 * HOUR)]
  }),
  def({
    recipeId: 'dispatch-lane-profitability-classifier',
    title: 'Classify lane-level profitability attribution positions',
    domain: 'dispatch',
    trigger: daily,
    preconditions: [
      precondition('profitability-intelligence', 'profitability read-model positions attestable'),
      precondition('tms-provenance', 'TMS positions freshness-typed')
    ],
    actionClass: 'annotation',
    autonomyLevel: 'classify',
    evidenceRequirements: [
      evidence('profitability-intelligence', 'profitability read-model lane attributions', 2 * DAY),
      evidence('tms-provenance', 'TMS lane assignment positions', 2 * HOUR)
    ]
  }),
  def({
    recipeId: 'dispatch-load-offer-recommender',
    title: 'Recommend load-offer review ordering for human dispatchers',
    domain: 'dispatch',
    trigger: manual,
    preconditions: [
      precondition('tms-provenance', 'load-offer positions attributable with provenance'),
      precondition('profitability-intelligence', 'lane profitability positions attestable')
    ],
    actionClass: 'recommendation',
    autonomyLevel: 'recommend',
    evidenceRequirements: [
      evidence('tms-provenance', 'load-offer envelopes with extraction provenance', HOUR),
      evidence('profitability-intelligence', 'lane profitability positions', 2 * DAY),
      evidence('settlement', 'settlement history positions for lane cost texture', 2 * DAY)
    ]
  }),
  def({
    recipeId: 'dispatch-stale-position-signaler',
    title: 'Signal stale TMS extraction positions degrading dispatch intelligence',
    domain: 'dispatch',
    trigger: hourly,
    preconditions: [],
    actionClass: 'data-quality-signal',
    autonomyLevel: 'observe',
    evidenceRequirements: [evidence('ingestion-reconciliation', 'TMS feed staleness aggregation positions', 2 * HOUR)]
  }),
  def({
    recipeId: 'dispatch-utilization-reporter',
    title: 'Report fleet utilization positions for weekly operator review',
    domain: 'dispatch',
    trigger: daily,
    preconditions: [],
    actionClass: 'reporting',
    autonomyLevel: 'observe',
    evidenceRequirements: [evidence('tms-provenance', 'TMS utilization positions', 2 * HOUR)]
  }),

  // --- fuel ---------------------------------------------------------------------
  def({
    recipeId: 'fuel-price-spread-observer',
    title: 'Observe fuel price-spread positions across stop networks',
    domain: 'fuel',
    trigger: daily,
    preconditions: [],
    actionClass: 'measurement',
    autonomyLevel: 'observe',
    evidenceRequirements: [evidence('fuel-adapter', 'fuel transaction envelopes with stop price positions', 2 * DAY)]
  }),
  def({
    recipeId: 'fuel-stop-optimization-recommender',
    title: 'Recommend fuel-stop review when price-spread opportunities attest',
    domain: 'fuel',
    trigger: daily,
    preconditions: [
      precondition('fuel-adapter', 'fuel positions freshness-typed within cadence'),
      precondition('ingestion-ledger', 'fuel ingestion receipts attributable')
    ],
    actionClass: 'recommendation',
    autonomyLevel: 'recommend',
    evidenceRequirements: [
      evidence('fuel-adapter', 'fuel purchase and price-observation positions', 2 * DAY),
      evidence('ingestion-ledger', 'fuel ingestion receipt positions', 2 * DAY)
    ]
  }),
  def({
    recipeId: 'fuel-consumption-attribution-classifier',
    title: 'Classify IFTA-relevant consumption attribution completeness',
    domain: 'fuel',
    trigger: daily,
    preconditions: [precondition('fuel-adapter', 'fuel envelopes carry jurisdiction attribution positions')],
    actionClass: 'annotation',
    autonomyLevel: 'classify',
    evidenceRequirements: [evidence('fuel-adapter', 'fuel purchase positions with jurisdiction fields', 2 * DAY)]
  }),
  def({
    recipeId: 'fuel-efficiency-degradation-classifier',
    title: 'Classify fuel-efficiency degradation signal positions',
    domain: 'fuel',
    trigger: daily,
    preconditions: [
      precondition('fuel-adapter', 'consumption positions attestable'),
      precondition('eld-staleness', 'ELD mileage positions freshness-typed')
    ],
    actionClass: 'flagging',
    autonomyLevel: 'classify',
    evidenceRequirements: [
      evidence('fuel-adapter', 'fuel consumption positions', 2 * DAY),
      evidence('eld-staleness', 'ELD mileage positions for efficiency ratios', 2 * DAY)
    ]
  }),
  def({
    recipeId: 'fuel-spend-trend-reporter',
    title: 'Report fuel spend trend positions composed with finance settlement texture',
    domain: 'fuel',
    trigger: daily,
    preconditions: [],
    actionClass: 'reporting',
    autonomyLevel: 'observe',
    evidenceRequirements: [
      evidence('fuel-adapter', 'fuel spend positions', 2 * DAY),
      evidence('finance-adapter', 'finance settlement positions for cost composition', 2 * DAY)
    ]
  }),

  // --- maintenance ----------------------------------------------------------------
  def({
    recipeId: 'maintenance-high-mileage-observer',
    title: 'Observe high-mileage unit positions across the fleet slice',
    domain: 'maintenance',
    trigger: daily,
    preconditions: [],
    actionClass: 'measurement',
    autonomyLevel: 'observe',
    evidenceRequirements: [
      evidence('eld-staleness', 'ELD odometer positions freshness-typed', 2 * DAY),
      evidence('tms-provenance', 'unit assignment positions', 2 * DAY)
    ]
  }),
  def({
    recipeId: 'maintenance-fault-code-classifier',
    title: 'Classify active fault-code attention positions',
    domain: 'maintenance',
    trigger: hourly,
    preconditions: [precondition('safety-intelligence', 'fault-code signals attestable')],
    actionClass: 'flagging',
    autonomyLevel: 'classify',
    evidenceRequirements: [evidence('safety-intelligence', 'fault-code signal positions', HOUR)]
  }),
  def({
    recipeId: 'maintenance-service-reminder',
    title: 'Remind operators of approaching service-threshold positions',
    domain: 'maintenance',
    trigger: daily,
    preconditions: [
      precondition('eld-staleness', 'odometer positions freshness-typed'),
      precondition('document-evidence', 'service-record positions attributable')
    ],
    actionClass: 'reminder',
    autonomyLevel: 'recommend',
    evidenceRequirements: [
      evidence('eld-staleness', 'odometer positions', 2 * DAY),
      evidence('document-evidence', 'service record positions', 2 * DAY)
    ]
  }),
  def({
    recipeId: 'maintenance-cost-trend-reporter',
    title: 'Report maintenance cost trend positions for operator review',
    domain: 'maintenance',
    trigger: daily,
    preconditions: [],
    actionClass: 'reporting',
    autonomyLevel: 'observe',
    evidenceRequirements: [
      evidence('settlement', 'maintenance-related settlement positions', 2 * DAY),
      evidence('finance-adapter', 'finance positions carrying maintenance charges', 2 * DAY)
    ]
  }),
  def({
    recipeId: 'maintenance-evidence-gap-signaler',
    title: 'Signal maintenance evidence positions that cannot attest freshness',
    domain: 'maintenance',
    trigger: hourly,
    preconditions: [],
    actionClass: 'data-quality-signal',
    autonomyLevel: 'observe',
    evidenceRequirements: [evidence('ingestion-reconciliation', 'staleness aggregation positions over maintenance-relevant feeds', 2 * HOUR)]
  })
] as const;

// --- composition entrypoint -------------------------------------------------------

export type BatchCompositionResult =
  | {
      ok: true;
      recipes: RecipeDescriptor[];
      bindings: RecipeBindingReport[];
    }
  | {
      ok: false;
      /** schema-gate refusals: recipeId-or-index plus issues — aggregated, never die-on-first */
      schemaRefusals: { index: number; issues: string[] }[];
      /** producibility-gate failures: recipes that parsed but cannot be evidenced */
      bindingFailures: { recipeId: string; detail: string }[];
    };

/**
 * composeBatch — the two-gate compose-time composition. Every definition in
 * the batch must pass BOTH gates; refusals aggregate across the batch rather
 * than dying on the first failure, because a catalog authoring session
 * should surface every defect in one pass.
 */
export function composeBatch(rawDefinitions: readonly unknown[]): BatchCompositionResult {
  const schemaRefusals: { index: number; issues: string[] }[] = [];
  const parsed: RecipeDescriptor[] = [];
  const seenIds = new Set<string>();
  rawDefinitions.forEach((raw, index) => {
    const result = parseRecipeDescriptor(raw);
    if (!result.ok) {
      schemaRefusals.push({ index, issues: result.issues });
      return;
    }
    if (seenIds.has(result.recipe.recipeId)) {
      schemaRefusals.push({ index, issues: [`duplicate recipeId '${result.recipe.recipeId}' — catalog identity must be unique`] });
      return;
    }
    seenIds.add(result.recipe.recipeId);
    parsed.push(result.recipe);
  });

  const bindingFailures: { recipeId: string; detail: string }[] = [];
  const bindings: RecipeBindingReport[] = [];
  for (const recipe of parsed) {
    const binding = bindRecipeEvidence(recipe);
    if (binding === null) {
      bindingFailures.push({ recipeId: recipe.recipeId, detail: 'binder refused fail-closed — registry corruption suspected' });
      continue;
    }
    bindings.push(binding);
    if (!binding.schedulable) {
      const reasons = binding.verdicts
        .filter((v) => v.verdict === 'unschedulable')
        .map((v) => `${v.surface}: ${v.reason} — ${v.detail}`)
        .join('; ');
      bindingFailures.push({ recipeId: recipe.recipeId, detail: reasons });
    }
  }

  if (schemaRefusals.length > 0 || bindingFailures.length > 0) {
    return { ok: false, schemaRefusals, bindingFailures };
  }
  bindings.sort((a, b) => (a.recipeId < b.recipeId ? -1 : a.recipeId > b.recipeId ? 1 : 0));
  return { ok: true, recipes: parsed, bindings };
}

/** The composed batch-001 catalog material — definitions gated at module use. */
export function composeBatch001(): BatchCompositionResult {
  return composeBatch(BATCH_001_RAW_DEFINITIONS);
}
