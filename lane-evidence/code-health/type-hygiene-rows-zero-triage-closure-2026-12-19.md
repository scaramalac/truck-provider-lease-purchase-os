# rows[0]! triage final closure — case-reading inverts the residual finding (2026-12-19, code-health)

Terminal entry of the rows[0]! triage series (triage → refinement → closure). Case-reading
of every firm candidate completed; the residual finding **inverts**. Published per erratum
discipline — the series now carries its honest terminal state.

## Case-reading verdicts — every firm candidate is guarded

| candidate | verdict |
|---|---|
| settlements.ts:915 (reversal lookup) | **guarded** — `if (!existingReversal.rows[0]) redirect(…)` one line above the use; Next.js redirect never returns |
| lifecycle.ts:302 region | **guarded** — the actual `rows[0]!` use (`acquisition.rows[0]!.total_landed_cost_cents`) is preceded by `if (!acquisition.rows[0]) throw`; the contract fetch uses safe `rows[0]?.contractor_id ?? null` |
| equipment-group-accounting.ts:20 | **guarded** — `if (!account.rows[0]) throw` directly above |
| equipment-group-accounting.ts:30 | **guarded** — `if (!actor.rows[0]) throw` directly above |

Classifier false-positive mechanism documented: the regex matched the `rows[0]!.field`
line without checking for guard statements in the 1–3 lines above it. Every firm candidate
fell to this mechanism.

## Terminal finding — guard discipline is systematic, not incidental

The inversion is itself the valuable evidence: across money-math server actions the corpus
**consistently** applies the correct shapes — throw-guards (`if (!rows[0]) throw`), redirect-
guards in action contexts, optional-chaining-with-fallback where absence is legitimate, and
the idempotent-insert re-select idiom. Combined with the 83% query-shape-safe majority, the
type-hygiene exposure implied by the raw inventory (2,286 assertions / 837 financial) does
not survive triage for this pattern class: **zero exposed instances found**.

## Honest residual (small, stylistic, post-verdict optional)

1. Implicitness remains: nothing at the type level forces the guard — the discipline is
   convention, not enforcement. A lint rule or a `requireRow(rows, errorMsg)` helper would
   convert convention to mechanism. Low priority precisely because the convention holds.
2. `recognitionBatch.rows[0].approved_by` in settlements.ts:918 is technically reachable
   unguarded only in a pathological edge (prepared_by present but rows[0] undefined —
   impossible in practice since both read the same row). Not a defect; noted for completeness.
3. This closure covers the `rows[0]!` class only — the broader non-null-assertion inventory
   (other shapes) is not triaged by this series and the raw count should not be cited as
   if it were.

## Series summary (for consumers citing any entry)

- Entry 1 (triage): classification structure correct; firm-candidate count overstated
- Entry 2 (refinement): classifier corrected (83% safe-by-construction); guard idioms surfaced
- Entry 3 (this closure): all firm candidates guarded; zero exposed instances; residual is
  convention-vs-enforcement only. **Cite this entry for the terminal verdict.**

