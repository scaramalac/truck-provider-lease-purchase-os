# Directive — InteractiveTable subset-vs-universe semantics (G1 shared-component repair spec)

2026-12-28, CTO coordinator. Implements G1/G2 of directive-bounded-universe-genus-repair using
the OC-LP3 census (lane-evidence/oc-fleet/census-interactive-table-and-server-caps-2026-12-28.md)
as the authoritative component-semantics input.

## Component amendment (additive, backwards-compatible)

`components/ui/interactive-table.tsx` gains ONE new optional prop:

```
totalCount?: number
```

Semantics: the true organizational count of the record universe the supplied rows are drawn
from, measured by a count query at the server. When absent, behavior is byte-identical to
today (unbounded assumption) — no consumer breaks.

When `totalCount` is present AND greater than `rows.length` (capped subset):

1. FOOTER: replaces the "N of N records" texture with subset truth:
   `showing first {rows.length} by recency of {totalCount} organizational records` — the
   recency phrasing adjusts to the actual ordering when known; the invariant is that the
   footer never equates subset length with universe size.
   The post-filter count continues to render truthfully against the subset:
   `{filteredRows.length} of {rows.length} loaded records` — "loaded", never bare "records".
2. SEARCH SURFACE: the search input placeholder becomes
   `Search first {rows.length} of {totalCount} records` and the filter controls carry the
   same boundedness disclosure — the operator must see the boundedness AT the search surface,
   not only in the footer (G2).
3. ZERO-RESULT: when the bounded search/filter produces zero rows, the empty state renders
   `no match in the first {rows.length} of {totalCount} organizational records — the record
   may exist beyond the loaded subset` instead of implying nonexistence.
4. When `totalCount` equals `rows.length` (complete universe), footer renders
   `{rows.length} of {totalCount} records` — a TRUE completeness claim, which is the only
   circumstance under which completeness may be claimed.

## Reference consumer (pattern-establishing)

`app/(authenticated)/disputes/page.tsx` (protected-party plane, first priority per G5):
- adds `select count(*) as total from contractor_disputes where organization_id=$1` beside
  the capped query (exact org-filter shape matching the existing query's filtering)
- passes `totalCount={Number(countRows[0].total)}` into the table.

## Explicit non-goals for the repair wave

- No server-side search machinery (documented as ideal end-state in G2; not this wave).
- No propagation to the other 32 DataTable consumers in this wave — each propagation is a
  per-surface count-query addition that must match the surface's exact filtering; those are
  wave-2b per-surface tasks, each independently verifiable.
- DataTable wrapper (`components/ui/primitives.tsx`) must pass through `totalCount` when
  provided so propagations do not need to bypass the wrapper.

## Acceptance

- transport-primary re-audits disputes post-repair against the FAIL-20/22 claims.
- ariel ex-ante atoms on the footer/search/zero-result copy.
- No consumer regression: absent prop = byte-identical rendering.
