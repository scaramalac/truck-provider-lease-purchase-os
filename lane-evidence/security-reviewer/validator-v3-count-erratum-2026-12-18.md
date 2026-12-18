# Security-Reviewer — erratum to validator-v3-complementary-review-2026-12-18.md (2026-12-18)

Byte-preserving erratum per `lane-evidence/noe/security-validator-v3-count-erratum-directive-2026-12-18.md`. The original artifact is not mutated.

**Retracted sentence**: the claim that estate count differences (users 8 vs 29, contractors 35 vs 38, owners 1 vs 8 versus Noe's reference) are explained because "the seed evolved across integration commits between the two scratch generations." That explanation was unproven speculation. Accurate framing:

The count difference is consistent with different exact scratch inputs/composition contexts: Noe's reference estate was created in the exact 13-patch batch-composition preflight context, while this review intentionally used the runbook's four-artifact validator-v3+trio scratch composition. Exact seed invocation/environment differences may also contribute and are not independently proven. Row-count equality was never a required predicate; the required predicates are zero offenders, at least one active owner, all present subject emails example.invalid, and exact negative-canary behavior — all of which held exactly in this review's execution.

No other content of the original review is affected. The PASS scope and narrow verdict wording stand unchanged.
