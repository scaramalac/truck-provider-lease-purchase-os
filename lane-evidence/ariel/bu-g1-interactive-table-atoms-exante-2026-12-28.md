# BU-G1 InteractiveTable subset-semantics atoms — EX ANTE, pinned to CTO directive text

2026-12-28, ariel. CTO `directive-interactive-table-subset-semantics-2026-12-28.md` names
ariel ex-ante atoms as acceptance machinery. These atoms pin the EXACT copy and derivation
semantics from the directive BEFORE construction bytes exist — they sharpen (not replace)
the shape-independent BU-1..5 floors. Construction deviation from the directive text is
itself a finding regardless of test greenness.

## Copy-exactness atoms (rendered-plane or component-test plane)

**BU-G1-1 — footer subset truth**: with totalCount present and > rows.length, footer renders
`showing first {rows.length} by recency of {totalCount} organizational records` (recency
phrasing may adjust to actual ordering). NEGATIVE, load-bearing: footer must NEVER equate
subset length with universe size — any rendering where the second number equals rows.length
while totalCount exceeds it is the genus persisting.

**BU-G1-2 — loaded-records phrasing**: post-filter count renders
`{filteredRows.length} of {rows.length} loaded records`. Byte-negative: the word "loaded"
must be present; bare "records" against a capped subset FAILS. Probe: filter a capped subset,
inspect exact copy.

**BU-G1-3 — search-surface boundedness**: search input placeholder renders
`Search first {rows.length} of {totalCount} records`. The boundedness disclosure must exist
AT the search surface (G2) — footer-only disclosure FAILS regardless of footer correctness.

**BU-G1-4 — zero-result nonexistence refusal**: bounded search producing zero rows renders
`no match in the first {rows.length} of {totalCount} organizational records — the record may
exist beyond the loaded subset`. Byte-negative: any zero-result copy implying nonexistence
of the record FAILS — protected-party-critical on the disputes plane (a fabricated-absence
implication on a disputes register is litigation-grade false evidence).

**BU-G1-5 — true-completeness gate**: completeness copy (`{rows.length} of {totalCount}
records` without subset qualifiers) may render ONLY when totalCount === rows.length. Probe
the boundary: totalCount == rows.length must render the completeness form; totalCount ==
rows.length + 1 must NOT.

## Derivation atoms (behavioral, the honesty half)

**BU-G1-6 — count-derivation mutation sensitivity** (BU-2 sharpened): on the disputes
reference consumer, insert additional contractor_disputes rows beyond the cap in scratch;
totalCount must track the true organizational count. If totalCount is hard-coded, derived
from rows.length, or stale-cached across the mutation, the repair fabricates under honest
wording — FAIL regardless of copy exactness. Negative control: rows.length stays at cap.

**BU-G1-7 — count-query filter-shape exactness**: the count query's filtering must match the
capped query's filtering exactly (organization_id scoping byte-compared). A count query with
looser filtering over-counts the universe (dishonest in the safe direction — still dishonest);
stricter filtering under-counts and can re-fabricate false completeness when it coincides
with rows.length. Either mismatch FAILS.

## Regression-negative atoms

**BU-G1-8 — backwards compatibility**: absent the totalCount prop, rendering must be
byte-identical to pre-repair behavior on a consumer that does not pass it. Probe: pick an
unconverted DataTable consumer, snapshot-compare pre/post repair bytes. Any delta FAILS —
the directive's additive-only constraint is explicit.

**BU-G1-9 — wrapper pass-through**: DataTable wrapper in primitives.tsx must pass totalCount
through. Byte-verify the prop survives the wrapper — a swallowed prop would silently reproduce
the unbounded assumption on consumers believing themselves repaired (masked-repair species).

## Discipline notes

- Rendered-plane probes carry the standing login-erratum fallback; component-level or
  RSC-payload inspection are the registered alternatives, chosen at execution time by cost.
- transport-primary owns the disputes re-audit against FAIL-20/22; ariel's atoms are
  independent measurement, not duplication — convergence is the design.
- Wave-2b per-surface propagations each independently re-trigger BU-G1-6/7 at that surface.
