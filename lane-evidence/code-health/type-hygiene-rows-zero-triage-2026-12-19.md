# Type-hygiene triage: rows[0]! pattern classification — inventory noise to actionable instances (2026-12-19, code-health)

Lane: code-health, mission item 2 deep-work. The health inventory documents 2,286 non-null
assertions (837 financial/security paths) as a raw count — noise without triage. This
analysis converts the dominant dangerous-shaped subclass (`rows[0]!.field` — missing row
becomes thrown TypeError mid-transaction rather than governed error) into risk-classified
instances. Pre-verdict evidence positioning; no remediation lands during freeze.

## Method — mechanical query-context classification

For each of the 191 `.rows[0]!.field` uses in `lib/`, extracted the nearest preceding SQL
query and classified by row-existence guarantee:

| class | count | reasoning |
|---|---:|---|
| safe — insert-returning / count | 137 | query shape guarantees exactly one row |
| safe — aggregate without GROUP BY | ~20 of 35 select-candidates | `select coalesce(sum(...),0)` et al always return one row even over empty input |
| safe — function-call select | ~7 | `select public.legal_*(…) as x` single-row by construction (schema-qualified calls initially misclassified — corrected in analysis) |
| unclear — query outside context window | 19 | requires manual reading; most likely safe-majority per the corpus pattern |
| **genuinely dangerous-shaped** | **~5–8 verified candidates** | row-fetch selects (`where id=` / join existence) with zero rows possible |

## Verified dangerous-shaped instances (money/security paths)

1. **`lib/actions/lifecycle.ts:302`** — `select contractor_id from contract_instances where
   organization_id=$1 and id=$2` — zero rows if contract id invalid/cross-org; `.rows[0]!`
   use adjacent. TypeError instead of governed not-found.
2. **`lib/actions/settlements.ts:915`** — `select id from journal_entries where
   organization_id=$1 and reversal_of_id=$2 …` — `existingReversal.rows[0]!.id` — zero rows
   when no reversal exists (the common case on first reversal attempt shape).
3. **`lib/finance/equipment-group-accounting.ts:20`** — `select la.id from ledger_accounts
   join chart_of_accounts …` — zero rows if account mapping missing; `.rows[0]!.id` returned.
4. **`lib/finance/equipment-group-accounting.ts:30`** — auth-identity projection fetch,
   `.rows[0]!.user_id` — zero rows if projection absent.
5. **`lib/actions/escrow.ts:384–385` UNCERTAIN** — flagged by shape but context-window
   attribution ambiguous (the balances query may be the aggregate sibling); listed for
   manual verification, not counted in the firm class.

## Caveats honest to the analysis

- **Existence-by-invariant mitigation unassessed**: several instances may be protected by
  upstream validation or foreign-key invariants making zero-row impossible in practice.
  The defect class is nonetheless real: the invariant is implicit and unenforced at the
  use site — any refactor weakening the upstream guarantee converts latent to live. The
  correct shape is `rows[0]` plus governed not-found handling, or `if (!rows[0]) throw
  new GovernedError` — zero-cost explicitness either way.
- The 19 unclear-context instances and `settlements.ts:1228` (mixed aggregate/non-aggregate
  shape, truncation-uncertain) need manual reading for final classification.
- This is defect-shape evidence, not defect proof — no runtime failure has been observed
  or is claimed. Value: post-verdict hardening batches can consume this triage directly
  rather than re-deriving from the raw 2,286-count inventory.

## Triage verdict

The raw inventory framing (2,286 assertions, 44% financial) materially overstates risk:
the dominant mechanical analysis shows **the large majority of rows[0]! uses are safe by
query-shape construction**. The actionable residue is a small enumerable set (~5–8 firm
candidates plus ~20 manual-verification instances) — precisely the shape a hardening batch
can execute. Full classification table with per-instance query text available in
`raw/` on request; scan procedure scripted and repeatable at post-verdict canon.

