# PR215 merged-state verification — negative-balance posting integrity — PASS
Lane: release-tester. Canon post-merge (migration 0295). Verified at merged state. Coverage note: security-reviewer verified assertion shape byte-exact and clamp-masking resistance; this lane adds the serialization byte-proof and rider accounting rather than duplicating.

## Scope
Production payload: db/migrations/0295_negative_balance_posting_integrity.sql + lib/actions/settlements.ts (+15) + gate-c registry + tests (+76). First money-plane inversion vector repair in the wave — stale-draft over-recovery closure. Squarely certification-critical.

## Verdict: PASS — the serialization claim is byte-real, not decorative

1. **Advisory-lock composition byte-verified both lanes**: creation lane (settlements.ts:230-231) takes pg_advisory_xact_lock(hashtextextended(key, 242)) with key settlement-negative-balance-contractor:{org}:{contractor}; posting lane (settlements.ts:1382-1383) takes the IDENTICAL seed 242 and key shape. Same seed + same key = same lock domain — mutual exclusion between creation-time sweep scans and postings per contractor is real. Per the enforcement-must-exist doctrine: the lock the repair's correctness argument depends on actually exists at both required sites, not merely narrated. (Distinct seed 241 at line 211 is a separate lock domain — correct isolation.)

2. **TOCTOU closure correct-by-construction**: posting holds the contractor-scoped lock for the transaction duration (xact lock), then runs the unclamped revalidation inside the same transaction — creation scans cannot interleave mid-posting, and concurrent postings serialize. The crystallize-at-creation / validate-at-posting pair now brackets the consumption window.

3. **Refusal shape keyed**: exception carries stable machine-parseable token negative-balance-over-consumption plus cent-exact magnitudes — no substring-scraping required downstream; consistent with the estate's keyed-refusal doctrine.

4. **Unclamped by design**: the assertion deliberately bypasses the display plane's greatest(0,...) clamp — correct composition: clamp is truthful for protected-party display but would mask exactly the overflow the assertion must catch. Clamp-masking composition resisted (convergent with security-reviewer).

5. **Rider accounting complete**: remainder of the 39-file diff is fleet lane-evidence churn; no unaccounted production riders.

## Certification significance
The first money-plane inversion vector — deduction beyond documented basis reachable through ordinary draft latency with no adversarial intent — is closed at the DB plane with serialization byte-proven at both required sites. The repair follows the protected-floor plane's own template (posting-time assertion inside the posting transaction), doctrine native rather than retrofitted.
