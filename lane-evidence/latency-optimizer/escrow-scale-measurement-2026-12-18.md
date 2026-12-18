# Escrow-at-scale measurement — the worst absolute query in the program; §3.3 verdicts closed

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product/database surfaces frozen; measurement performed on a disposable clone (dropped afterward); source scratch never mutated
**Depends on:** `journal-reporting-rls-measurement-2026-12-18.md` (clone methodology), `rls-actor-class-gradient-2026-12-18.md` (mechanism), `post-freeze-patch-program-synthesis-2026-12-18.md` (ladder)

## 1. Why this measurement existed

§3.3 of `index-gap-analysis.md` flagged the escrow-reserves page as "structural aggregation" / "partial" on static analysis, but the synthetic fixture carried only 7 accounts / 15 transactions — trivially unmeasurable. This was the last surface in the application inventory carrying a static-only verdict. Measured now at scale.

**Method:** exact production query texts copied verbatim from `app/(authenticated)/escrow-reserves/page.tsx:20-36`; disposable clone of the hash-verified scratch; 6 non-internal triggers dropped **inside the clone only**; scaled fixture generated (38 contractors × 2 valid account types — note `security_escrow` was renamed `legacy_security_escrow_not_used` by a later migration, a fixture-generation gotcha worth recording); final scale **76 accounts / 27,615 transactions** (~363 txns/account over ~12 months); runtime `lpos_runtime_management` via `set session authorization` (plain `set role` does NOT work — `app_actor_type()` maps to `anonymous` when `current_user` differs from `session_user`, and transaction-local `set_config` evaporates in autocommit — both verified as measurement pitfalls); interleaved owner/management medians, 5 samples each. Clone dropped and verified gone.

## 2. Results

| query | management (runtime RLS) | owner (no RLS) | time multiplier | hits multiplier |
|---|---:|---:|---:|---:|
| **accounts balance aggregation** | **8,682.6ms / 56,551 hits** | 528.9ms / 568 hits | **16.4×** | **~100×** |
| transactions feed (limit 200) | 308.9ms / 1,113 hits | 11.0ms / 439 hits | 28× | 2.5× |
| interest periods feed | 56.2ms / 32 hits | 0.5ms / 10 hits | — | — |

Lane-host variance applies (accounts samples 5,915–14,139ms; owner samples 233–1,087ms) — read ratios and buffer counts, not exact milliseconds. Even the minimum management sample is ~6 seconds.

**The accounts aggregation is the worst absolute query measured anywhere in this program** — an order of magnitude beyond the journal aggregation (4.5s at 91k lines) at barely a quarter the row count. At production scale, where escrow transactions are **append-only and grow monotonically for the life of every account**, this query is a linearly-growing, unbounded per-page-view cost.

## 3. Plan-shape findings

1. **Accounts aggregation** (`page.tsx:20-28`): nested loop — per-account index scan over `escrow_transactions_escrow_account_id_sequence_number_key`, 363 rows/account average, ~2 hits per transaction row (the management 2-probe rate, exactly as the actor-gradient mechanism predicts). **Every transaction of every account is scanned on every page view** because every row genuinely contributes to a balance — the scan breadth is semantically irreducible.
2. **Transactions feed** (`page.tsx:29-33`): index-driven via `escrow_transactions_org_date_idx` — the §3.3 "partial" static verdict is **closed measured-covered**: the existing `(organization_id, transaction_date)` index serves the recency ordering; the limit-200 truncation bounds scan breadth at ~223 rows. No index work needed.
3. The contractors/accounts joins are memoized single-row lookups — trivial.

## 4. Verdicts

1. **§3.3 "structural aggregation" verdict REFINED and CLOSED.** Unlike the journal case — where aggregation geometry was cheap (138ms at owner cost) and the structural-rollup hypothesis was rejected — here the owner-level cost is *also* material (median 529ms at only 27k rows, albeit noise-affected) because the scan is semantically irreducible. Two independent levers therefore apply, and neither substitutes for the other:
   - **Scalar RLS (primary, evidence-decisive):** ~94% of the measured management cost is per-row policy evaluation (56,551 vs 568 hits on identical row work). This is the **fourth domain** confirming the systemic direct-form RLS pattern — performance reads 21.8×, journal 32.4×, actor-gradient mechanism exact 1:2:3, and now escrow at the worst absolute magnitude. Escrow is the strongest single pilot-motivating case measured.
   - **Incremental balance rollup (semantic, product-decision-gated):** uniquely on this surface, a maintained-per-account balance rollup has genuine owner-level cost justification — the only surface in the inventory where this is true. Even with perfect scalar RLS, the scan itself is ~0.5s at modest scale and grows linearly forever. Recorded as a Tier-5 semantic candidate in the patch program.
2. **No index intervention is warranted anywhere on the escrow surface.** A covering index cannot reduce rows scanned (every row contributes to the sum); the feed is already index-driven. Static §3.3 gap rows closed with measurement.
3. **Contractor-portal escrow surfaces remain healthy by construction** — contractor-scoped selective access (`app/portal/statement.csv/route.ts:11` per earlier measurement) — no action.

## 5. Effect on the capstone ladder

`post-freeze-patch-program-synthesis-2026-12-18.md` is updated as follows:

- **P1 evidence strengthened:** worst-case absolute query now measured — 8.7s single-query cost at modest scale, monotonically growing in production, on a management hot page.
- **P10 gains a second member:** escrow incremental balance rollup joins profitability rollup as a product-semantics-gated candidate — with the distinction that the escrow case has owner-level cost justification independent of RLS form.

## 6. Measurement-pitfall canon additions

Two runtime-actor emulation pitfalls verified empirically and recorded for future probe work:

1. `set role` is insufficient — `app_actor_type()` returns `anonymous` when `current_user` differs from `session_user` (the anti-privilege-escalation guard in the mapping function). Use `set session authorization`.
2. `set_config(..., is_local=true)` evaporates at autocommit transaction end — session-level (`false`) is required across separate statements.

A probe that misses both silently measures the zero-row plan shape (rows=0, hits≈78, noise timings) — the failure mode is invisible unless row counts are sanity-checked. Row-count sanity assertions are now mandatory in this lane's measurement harnesses.

## 7. Inventory closure statement

With escrow measured, **every surface in the application inventory now carries measurement evidence** — no static-only verdicts remain. The complete inventory outcome:

- **two** evidence-supported new indexes (freight statement-detail, equipment-assignments contractor)
- **one** dominant systemic lever (scalar-initplan RLS conversion, four domains of evidence, worst case 8.7s/query)
- byte-exact validated rewrites (scan lower-bound, driver prefetch, Q9 preaggregation, operations join-deferral)
- write-path structural levers with honest ceilings (batching 1.2–1.5×, incremental-window scheduling)
- **two** product-semantics-gated rollup candidates (profitability, escrow balances — only the latter owner-cost-justified)
- everything else closed with measurement-backed prohibitions (`post-freeze-patch-program-synthesis-2026-12-18.md` §3)
