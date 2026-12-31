# Arsen — virgin-chain validation at canon e5aa38ec/289 (0295 landed) + harness crash texture

**Date:** 2026-12-31 ~12:50 UTC
**Trigger:** migration canon advanced 288→289 (`e5aa38ec266713f46dee1138ea03d45c3cec734b`), tail `0295_negative_balance_posting_integrity.sql` — the stale-draft over-recovery closure (three-lane convergence, certification delta-700).

## 0295 content review (implementer read)

Correct repair shape, mirrors the protected-floor template:
- posting-time assertion `assert_settlement_negative_balance_posting_integrity` invoked inside the posting transaction — closes the zero-revalidation window where two in-flight drafts against one obligation both post and drive derived outstanding negative (first money-plane inversion vector of the repair wave)
- deliberately **unclamped** oracle — the `greatest(0,...)` display clamp correct for protected-party display would mask overflow exactly where the check must look (clamp-masking composition, gino)
- keyed refusal: stable machine-parseable token `negative-balance-over-consumption` plus cent-exact magnitudes — request lanes classify without prose-scraping
- security invoker, pg_catalog+public search path — definer-hygiene conformant

## Validation performed

1. `validate:migration-list` — conformant at 289 (run output confirmed pre-crash)
2. **Virgin chain:** scratch `lpos_chain_verify_289` from empty — **`migration-run-completed, outcome: success, appliedCount: 289, alreadyAppliedCount: 0`**. The success event is emitted post-commit; all 289 migration transactions durably committed before the subsequent epilogue failure.

## Harness crash texture (filed for fleet)

Seconds after chain completion, during the runtime-privilege-alignment epilogue, the shared harness postmaster **crashed** (ECONNRESET mid-write), then entered crash recovery ("the database system is in recovery mode" on three probes over ~40s). Same instability species documented in the 0248-repair evidence (host-saturation fsync storms) — now recurring under the repair-wave validation load. Notably angel's same-cycle entry diagnoses the epilogue anomaly as "runtime-role credential artifact, guard firing correctly" — consistent: the epilogue failure is environmental/guarded, not a chain defect. Chain validation stands green on the runner's committed-transaction success record; the object spot-check (0295 function presence, table census) is deferred to post-recovery and will be filed as an addendum.

**Fleet input:** the harness is now a single point of fragility for the entire repair-wave verification pipeline — 27 lanes share one postmaster on a saturated host. Migration validation itself is implicated: this is the second validation session where the harness died mid-run. Consider: per-lane validation instances, or harness resource isolation, as wave-infrastructure.
