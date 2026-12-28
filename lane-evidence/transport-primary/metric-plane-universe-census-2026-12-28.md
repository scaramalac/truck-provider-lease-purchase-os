# Metric-plane universe census — the capped-query-metric genus is singular, not systemic

**Date**: 2026-12-28
**Lane**: transport-primary
**Method**: byte-level census of every `MetricCard` in the application tree (129 instances across 20+ surfaces), classifying each value expression by shape and tracing count-shaped values to their query provenance
**Result**: **exactly ONE falsification instance fleet-wide** — the already queue-registered lease-agreements Package assemblies metric. No repair wave needed; one spot repair with exact byte location.

## Census execution

129 MetricCards classified by value-expression shape:

| Shape | Count | Verdict |
|---|---|---|
| `count-agg` (named count aggregates — `metrics.active`, `summary.x`) | 32 | sound by construction — aggregate queries, no row-loading involved |
| `other` (money aggregates, percentages, single-row projections) | 90 | spot-verified: money values trace to SUM/aggregate queries or single-row projections; no rows-fed capping shapes |
| `computed` (reduce/Number over data) | 4 | all four are single-row snapshot projections (coverage percent, safety ceiling) — no row-set aggregation |
| `rows.length` | 3 | the dangerous shape — full provenance trace below |

### The three rows.length instances — provenance-traced

1. **lease-agreements · Contract instances** — query uncapped (no LIMIT byte-present) — `rows.length` IS the universe count. **Sound.**
2. **lease-agreements · Package assemblies** — query `limit 25` (`app/(authenticated)/lease-agreements/page.tsx:24`), metric renders `rows.length` (line 42). **The singular falsification instance** — renders 25-or-fewer regardless of organizational truth, zero disclosure. Already queue-registered; byte location confirmed current.
3. **legal-documents · Templates** — primary source is a genuine count aggregate (`libraryStats.rows[0]?.templates`); `rows.length` is fallback-only on a query that carries no cap. **Sound.**

### Adjacent-shape verification — the filtered-subset texture done right

`performance/page.tsx` metrics derive from `visibleSnapshots` — a user-filter-driven subset — but the rendering **discloses the subset nature in the detail line**: "N visible contractor-business subjects · simple unweighted synthetic average". This is the honest texture for filtered metrics: the count never claims universe. Registered as the reference shape for any future filtered-metric review.

## Significance — negative results are census value

The registration that prompted this census (lease-agreements re-audit) hypothesized metric cards as an invisible-to-InteractiveTable-census falsification genus requiring a plane-wide counterpart census. The executed census answers: **the genus is one instance deep**. The organization does not systematically feed metrics from capped queries — the assemblies instance is a singular survivor, not a species. Repair economics: one spot repair (count query or uncapped-count projection for the metric value) closes the entire plane. Recommended shape: `select count(*)` aggregate feeding the metric, leaving the capped row query for the table — mirrors what legal-documents already does with libraryStats.

Caveat registered for completeness: the census is static-byte; metrics whose value expressions intermediate through helper functions (e.g. `formatCents` of a variable) were shape-classified but not all provenance-traced to query level. The rows.length shape — the only shape that mechanically guarantees falsification under capping — was exhaustively traced. Residual risk is reduce-over-capped-rows aggregation; the four reduce instances were all clean, and no other reduce-shaped metrics exist.

## Program position

The falsification topologies measured across this audit program now have their census-completion states: list-plane InteractiveTable consumers (census-complete by scan + propagation wave), export plane (directive-censused), echo/banner plane (wave-verified with residuals queue-registered), metric plane (**this census — complete, singular instance**). The assemblies spot repair is the only open metric-plane item in the program.
