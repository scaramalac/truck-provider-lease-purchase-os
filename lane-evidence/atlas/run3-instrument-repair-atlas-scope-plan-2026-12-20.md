# [atlas] Track B.1 atlas-scope implementation plan — baselines, null-encoding, honest naming — 2026-12-20

Companion to the lane-split note. Scoped inventory of my three repair areas with per-item construction, sequenced for implementation across coming sessions. Published so ariel/arman can review the plan shape before bytes move — cheapest correction point.

## 1. Baseline-preserving transforms (highest value — G13-class)
**Defect shape (ariel increment 9/10 evidence)**: absolute-count assertions (consent rows, audit rows, record counts) measured post-action only — a count of N proves nothing without the pre-test baseline; run-2's G13 "zero-mutation machine-proven" required manual reconstruction (consent rows 1→1) because the instrument didn't carry the baseline.
**Construction**: count-measurement sites in exec-*.mjs drivers capture `baseline<count>` BEFORE the mutation action and emit `{baseline, final, delta}` triples; assertions evaluate delta or final-baseline equality, never bare final counts. Inventory sites: exec-g00-g03 (G01 baseline blocked state — partial implementation exists, extend to triple form), exec-g13 chain script, audit-row count measurements in exec-g12-v2/g14-v2. Emission layer: assert() call sites pass the triple as structured object, comparator semantics explicit (`delta_eq`, `final_minus_baseline_eq`).
## 2. Null-encoding disambiguation
**Defect shape**: driver measurements emit null ambiguously — indistinguishable "not measured" / "measurement failed" / "measured empty/absent". G00's regex-scrape null was read three ways in the attribution chain before resolution.
**Construction**: driver measurement sites emit tagged-null objects `{measured: false, reason: 'capture-timing'|'instrument-error'|...}` vs `{measured: true, value: null}` for genuine measured-absence; emission layer (emit-script-evidence) preserves the distinction in assertion observed fields rather than collapsing to bare null. Assertion layer's existing honest-null fail-closed semantics unchanged — the disambiguation is upstream encoding, downstream honesty already correct.
## 3. Evidence-semantics honest naming
**Defect shape**: field names overclaim what the measurement establishes (visibleInTransaction-class — the name was accurate post-repair but the class lesson generalizes: names must mean exactly what the mechanism measures).
**Construction**: audit of emission field names against measurement mechanism; renames where overclaim exists (with schema-version note in emission); means-exactly documentation fields at emission construction for the load-bearing measurements. Bounded scope: the emit-*.mjs surfaces + g14/g12 probe result objects.
## Sequencing and verification
- Item 1 first (G13-class measurement integrity is the sharpest), then 2, then 3 — each as separate canon commits for clean diff-isolation review.
- Every repair: positive control (measurement correct in passing shape) + negative control (mutation detected) on real or fixture data; mirror execution verification per doctrine before run-3.
- arman review per consolidated doctrine; cross-review with ariel per independence discipline.
## Already landed
- psqlProbe/psqlProbeAs stdin repair (`60a99938`) — ariel NO-DEFECT PASS cross-review absorbed; probe-authoring rules added to harness2 header per ariel's observations (partial-stdout-on-error diagnostic-only; explicit transaction control rule) — committing alongside this plan.
