/**
 * Automation-recipe evidence-requirement binder (round-8, software-factory
 * lane, assignment 2). The catalog schema (PR178) declares evidence
 * requirements abstractly; this module is the compose-time oracle that
 * type-checks whether each requirement is actually producible by the
 * ingestion plane. A recipe requiring evidence the plane cannot produce is
 * UNSCHEDULABLE — the bind fails at compose-time, never discovered at runtime.
 *
 * What producibility IS (structural, machine-checkable):
 *  1. SURFACE-BACKEDNESS — a producer must exist for the canon surface. A
 *     surface with no registered producer cannot produce evidence for anyone;
 *     requirements against it are unschedulable regardless of merit.
 *  2. FRESHNESS FEASIBILITY — a minFreshnessMs demand stricter than the
 *     surface's best-achievable cadence is unschedulable by arithmetic: a
 *     one-minute freshness demand against a daily feed cannot be satisfied
 *     by any operational diligence. This is not a judgment call; it is a
 *     numeric impossibility the binder refuses.
 *
 * What producibility is NOT: descriptor semantics. Descriptors are operator
 * prose; no machine check can verify that prose matches intent. The binder
 * honestly scopes itself to the structural axes and says so in its output.
 *
 * Evidence-kind honesty: derived read models inherit the freshness ceiling
 * of their inputs — the capability registry records evidenceKind so derived
 * evidence never launders into primary authority. A derived surface's
 * best-achievable freshness is its own declared floor, which honest producers
 * set no stricter than their inputs allow; the registry is the catalog of
 * those declarations, and this module treats it as the authoritative
 * capability document (extending it is a conscious decision, never drift).
 *
 * Doctrine carried: pure functions, no I/O/clock/db; integer-ms exactness,
 * floats refused; fail-closed nulls on invalid input; ADJ-7 canonical order —
 * outputs ascending by stable identity, permutation-invariant by construction.
 */

import type { CanonReadSurface, EvidenceRequirement, RecipeDescriptor } from '../catalog/recipe-schema';
import { CANON_READ_SURFACES } from '../catalog/recipe-schema';

// ---------------------------------------------------------------------------
// Capability registry — the authoritative producibility document
// ---------------------------------------------------------------------------

export type EvidenceKind = 'primary-ingestion' | 'derived-read-model' | 'canonical-ledger';

export type SurfaceCapability = {
  surface: CanonReadSurface;
  evidenceKind: EvidenceKind;
  /**
   * the freshest evidence this surface can achieve in integer ms — the feed
   * cadence for primary ingestion, the input-inherited ceiling for derived
   * read models, the write cadence for canonical ledgers. A requirement
   * demanding strictly fresher evidence is arithmetically unschedulable.
   */
  bestAchievableFreshnessMs: number;
  /** operator-facing statement of what produces this surface's evidence */
  producerStatement: string;
};

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

/**
 * The round-8 capability registry. Entries are declarations by the surfaces'
 * owning lanes as canonized in the round-5/6/7 implementation evidence:
 * ELD continuous-cadence telematics, TMS/fuel/finance batch feeds, the
 * ingestion ledger as canonical write-plane, derived intelligence read models
 * inheriting input ceilings. Extending or tightening is a conscious catalog
 * decision — drift here is a producibility lie.
 */
export const SURFACE_CAPABILITY_REGISTRY: readonly SurfaceCapability[] = [
  {
    surface: 'ingestion-ledger',
    evidenceKind: 'canonical-ledger',
    bestAchievableFreshnessMs: HOUR_MS,
    producerStatement: 'append-only ingestion receipt ledger (0260) — receipts written per adapter extraction batch'
  },
  {
    surface: 'ingestion-reconciliation',
    evidenceKind: 'derived-read-model',
    bestAchievableFreshnessMs: HOUR_MS,
    producerStatement: 'reconciliation analytics over ledger receipts — freshness inherited from ledger write cadence'
  },
  {
    surface: 'eld-staleness',
    evidenceKind: 'primary-ingestion',
    bestAchievableFreshnessMs: 15 * 60 * 1000,
    producerStatement: 'ELD continuous telematics extraction — quarter-hour cadence per the round-5 adapter evidence'
  },
  {
    surface: 'tms-provenance',
    evidenceKind: 'primary-ingestion',
    bestAchievableFreshnessMs: HOUR_MS,
    producerStatement: 'TMS provenance-typed envelopes — hourly batch extraction per the round-5 adapter evidence'
  },
  {
    surface: 'fuel-adapter',
    evidenceKind: 'primary-ingestion',
    bestAchievableFreshnessMs: DAY_MS,
    producerStatement: 'fuel-card transaction feed — daily settlement-file cadence per the round-6 adapter evidence (24h/3d thresholds)'
  },
  {
    surface: 'finance-adapter',
    evidenceKind: 'primary-ingestion',
    bestAchievableFreshnessMs: 12 * HOUR_MS,
    producerStatement: 'finance/factoring settlement feed — twice-daily cadence per the round-6 adapter evidence (12h/2d thresholds)'
  },
  {
    surface: 'settlement',
    evidenceKind: 'canonical-ledger',
    bestAchievableFreshnessMs: DAY_MS,
    producerStatement: 'settlement composition plane — statements close on the settlement cadence, not continuous'
  },
  {
    surface: 'escrow',
    evidenceKind: 'canonical-ledger',
    bestAchievableFreshnessMs: DAY_MS,
    producerStatement: 'escrow accounting plane — daily balance/interest accrual cadence'
  },
  {
    surface: 'document-evidence',
    evidenceKind: 'canonical-ledger',
    bestAchievableFreshnessMs: HOUR_MS,
    producerStatement: 'document evidence plane — event-driven on document lifecycle, effectively hourly'
  },
  {
    surface: 'safety-intelligence',
    evidenceKind: 'derived-read-model',
    bestAchievableFreshnessMs: 15 * 60 * 1000,
    producerStatement: 'safety read model over ELD/TMS ingestion — inherits the strictest input ceiling'
  },
  {
    surface: 'profitability-intelligence',
    evidenceKind: 'derived-read-model',
    bestAchievableFreshnessMs: DAY_MS,
    producerStatement: 'profitability read model over settlement/escrow canon — inherits the daily ledger cadence'
  }
];

// ---------------------------------------------------------------------------
// Binder
// ---------------------------------------------------------------------------

export type RequirementBindingVerdict = {
  /** stable identity of the requirement within the recipe: surface + index */
  requirementKey: string;
  surface: CanonReadSurface;
  verdict: 'producible' | 'unschedulable';
  /** machine-stable reason code when unschedulable */
  reason:
    | 'surface-not-backed'
    | 'freshness-infeasible'
    | null;
  detail: string;
};

export type RecipeBindingReport = {
  recipeId: string;
  schedulable: boolean;
  verdicts: RequirementBindingVerdict[];
  /** count summary — exact integer tallies, never derived ad hoc by consumers */
  counts: { producible: number; unschedulable: number };
};

function isPositiveIntegerMs(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && Number.isSafeInteger(value);
}

function capabilityValid(capability: unknown): capability is SurfaceCapability {
  if (!capability || typeof capability !== 'object') return false;
  const c = capability as SurfaceCapability;
  if (!(CANON_READ_SURFACES as readonly string[]).includes(c.surface)) return false;
  if (c.evidenceKind !== 'primary-ingestion' && c.evidenceKind !== 'derived-read-model' && c.evidenceKind !== 'canonical-ledger') return false;
  if (!isPositiveIntegerMs(c.bestAchievableFreshnessMs)) return false;
  if (typeof c.producerStatement !== 'string' || c.producerStatement.length === 0) return false;
  return true;
}

/**
 * bindRecipeEvidence — the compose-time oracle. Given a validated recipe
 * descriptor and the capability registry, verdicts every evidence requirement
 * for producibility. Pure, total, deterministic: returns null on invalid
 * registry input (fail-closed — a corrupt capability document must not
 * produce plausible-looking schedulability).
 *
 * Verdict ordering is ascending-by-stable-identity (requirementKey) per
 * ADJ-7; the input order of evidenceRequirements within the recipe is
 * preserved in requirementKey indexing but the REPORT output order is
 * canonical — permutation of the registry never affects output bytes.
 */
export function bindRecipeEvidence(
  recipe: RecipeDescriptor,
  capabilities: readonly SurfaceCapability[] = SURFACE_CAPABILITY_REGISTRY
): RecipeBindingReport | null {
  if (!recipe || typeof recipe !== 'object') return null;
  if (typeof recipe.recipeId !== 'string' || recipe.recipeId.length === 0) return null;
  if (!Array.isArray(recipe.evidenceRequirements)) return null;
  if (!Array.isArray(capabilities)) return null;
  const seenSurfaces = new Set<string>();
  for (const capability of capabilities) {
    if (!capabilityValid(capability)) return null;
    if (seenSurfaces.has(capability.surface)) return null; // duplicate capability declaration — registry corrupt
    seenSurfaces.add(capability.surface);
  }

  const verdicts: RequirementBindingVerdict[] = recipe.evidenceRequirements.map((requirement: EvidenceRequirement, index: number) => {
    const requirementKey = `${requirement.surface}#${index}`;
    const capability = capabilities.find((c) => c.surface === requirement.surface);
    if (!capability) {
      return {
        requirementKey,
        surface: requirement.surface,
        verdict: 'unschedulable' as const,
        reason: 'surface-not-backed' as const,
        detail: `no producer registered for surface '${requirement.surface}' — evidence cannot be produced by any plane the catalog knows; the recipe is unschedulable regardless of merit`
      };
    }
    if (requirement.minFreshnessMs !== undefined && requirement.minFreshnessMs < capability.bestAchievableFreshnessMs) {
      return {
        requirementKey,
        surface: requirement.surface,
        verdict: 'unschedulable' as const,
        reason: 'freshness-infeasible' as const,
        detail: `freshness demand ${requirement.minFreshnessMs}ms is stricter than the surface's best-achievable ${capability.bestAchievableFreshnessMs}ms (${capability.evidenceKind}) — arithmetic impossibility, not operational diligence: no feed can produce evidence fresher than its own cadence`
      };
    }
    return {
      requirementKey,
      surface: requirement.surface,
      verdict: 'producible' as const,
      reason: null,
      detail: `producible — ${capability.evidenceKind} evidence at best-achievable ${capability.bestAchievableFreshnessMs}ms satisfies the requirement${requirement.minFreshnessMs !== undefined ? ` (demand ${requirement.minFreshnessMs}ms)` : ' (no freshness constraint)'}`
    };
  });

  verdicts.sort((a, b) => (a.requirementKey < b.requirementKey ? -1 : a.requirementKey > b.requirementKey ? 1 : 0));
  const unschedulable = verdicts.filter((v) => v.verdict === 'unschedulable').length;
  return {
    recipeId: recipe.recipeId,
    schedulable: unschedulable === 0,
    verdicts,
    counts: { producible: verdicts.length - unschedulable, unschedulable }
  };
}

/**
 * bindCatalog — batch composition: every recipe in a catalog, verdicts
 * ascending by recipeId per ADJ-7. A catalog is compose-valid only when
 * every recipe is schedulable; individual reports carry the detail either way.
 */
export function bindCatalog(
  recipes: readonly RecipeDescriptor[],
  capabilities: readonly SurfaceCapability[] = SURFACE_CAPABILITY_REGISTRY
): { catalogValid: boolean; reports: RecipeBindingReport[] } | null {
  if (!Array.isArray(recipes)) return null;
  const seenIds = new Set<string>();
  const reports: RecipeBindingReport[] = [];
  for (const recipe of recipes) {
    const report = bindRecipeEvidence(recipe, capabilities);
    if (report === null) return null;
    if (seenIds.has(report.recipeId)) return null; // duplicate recipe identity — catalog corrupt
    seenIds.add(report.recipeId);
    reports.push(report);
  }
  reports.sort((a, b) => (a.recipeId < b.recipeId ? -1 : a.recipeId > b.recipeId ? 1 : 0));
  return { catalogValid: reports.every((r) => r.schedulable), reports };
}
