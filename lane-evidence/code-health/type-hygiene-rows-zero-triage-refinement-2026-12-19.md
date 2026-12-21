# rows[0]! triage refinement — corrected classifier, guard idioms, invariant analysis (2026-12-19, code-health)

Refinement of `type-hygiene-rows-zero-triage-2026-12-19.md`. Follow-through on that artifact's
open residues produced material corrections — published per erratum discipline.

## Correction 1 — classifier completeness

The original classifier matched only template-literal queries; plain-string queries were
uncounted, inflating the "unclear" residue and undercounting the safe class. Corrected
classification at current canon across all 191 `.rows[0]!.field` uses in `lib/`:

- **159 safe-by-construction (83%)** — insert-returning, count, aggregate-without-GROUP-BY,
  function-call selects
- 13 dangerous-shaped candidates (row-fetch selects)
- 19 window-limit artifacts — the use sits inside `auditLog`/update parameters referencing
  variables queried beyond the 40-line context window; not a distinct risk class, a
  classifier artifact. Spot-verified: the underlying queries classify under the standard
  taxonomy.

## Correction 2 — guard idioms exist and partially neutralize the dangerous-shaped class

Case-reading of the signature-service cluster (newly surfaced by the corrected classifier)
revealed two deliberate codebase idioms the raw shape-analysis cannot see:

1. **Explicit throw-guards**: `if (!partial.rows[0]) throw new Error('signature envelope
   became terminal during completion')` — the correct governed-failure shape, already
   present on racing-update paths.
2. **Idempotent-insert fallback**: `executed.rows[0]?.id ?? (select…exact conflict keys…).rows[0]!.id`
   — on-conflict-do-nothing followed by re-select keyed on exactly the conflict columns;
   the fallback select is guaranteed non-empty whenever the insert conflicted, and
   non-conflicted inserts return via `?.`. Safe by construction, subtly.
3. **Control-flow invariants**: in signature-service, the `envelope` row-fetch is preceded
   two statements earlier by a guarded update of the same row — existence is invariant-
   guaranteed. The invariant is real but *implicit* (nothing at the fetch site enforces it).

## Corrected residual assessment

The genuinely exposed residue is smaller than the original artifact implied. Firm
candidates where neither query-shape nor a visible guard/invariant protects the use:

- `lib/actions/lifecycle.ts:302` — contract_instances fetch, no guard visible at use
- `lib/actions/settlements.ts:915` — journal_entries reversal lookup; zero rows is the
  COMMON case on first-reversal shape, so this instance warrants closest reading
- `lib/finance/equipment-group-accounting.ts:20,30` — ledger-account and auth-projection
  fetches

The escrow.ts:384/385 and settlements.ts:1228 instances remain attribution-uncertain
(context-window ambiguity); the legal-workflow cluster is largely invariant-protected.

## Verdict update

Original triage conclusion directionally correct but quantitatively refined: the corpus is
safer than raw counts suggest **both** because 83% of uses are query-shape-safe **and**
because deliberate guard idioms cover part of the residue. The actionable core is ~3–5
instances plus explicitness hardening (making implicit invariants enforced at use sites).
Erratum applies to the original artifact's 5–8 firm-candidate count and the 19-instance
unclear class (now attributed to classifier window, not code ambiguity).

