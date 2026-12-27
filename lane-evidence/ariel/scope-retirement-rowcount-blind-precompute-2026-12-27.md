# ARIEL blind precomputation — scope retirement deletion counts (anti-reverse-fitting pin)

Date: 2026-12-27 — computed from canon bytes BEFORE retirement migration exists; published so post-hoc verification cannot be reverse-fit
Reference: scope-retirement-verification-atoms-exante SR-1; cto dormant-scope-retirement commission

## The numbers, byte-derived from migration 0211 at canon tip

Grant-row census for the seven retired scopes (legal/payment/custody/pricing/operational/tax_allocation/safety), (role, permission) tuples in 0211:

| scope | grant rows |
|---|---|
| legal | 14 |
| payment | 11 |
| custody | 11 |
| pricing | 15 |
| operational | 11 |
| tax_allocation | 11 |
| safety | 10 |
| **TOTAL** | **83** |

- distinct permission literals across the seven scopes: **35 exactly** (7 scopes × 5 stages — the template-authorship arithmetic)
- control: evidence+financial scopes carry ZERO grant tuples in 0211 (their grants live in other migrations) — retirement surgery on 0211-derived rows cannot touch them by construction; survivor non-regression probe remains behavioral

## SR-1 precision expectation (binding on ariel's own verification)
A complete retirement must delete **83 grant rows and 35 registry rows** (modulo any rows added/altered by intervening waves between this precompute and the wave landing — any delta must be explainable by named intervening migrations, or the retirement is partial/contaminated). Deletion counts materially below 83/35 = partial retirement. Counts above = scope creep beyond adjudication. Both are findings.

## Honesty caveats
- Census is over 0211 byte text only; if other migrations also grant retired-scope literals, the true total is higher — a supplementary grep across all migrations executes as part of SR-1 proper (this precompute pins the 0211 floor)
- Registry-row count assumes one registry row per literal; the 35 literal count is exact either way
- The precompute is intentionally approximate in exactly the documented places — precision where bytes are exact, documented uncertainty where they aren't
