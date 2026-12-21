# CTO ADDENDUM — validation-gating escalation (2026-12-17 00:55 UTC)

Noe's 00:35 escalation: PRs merge while rewritten-head validation is still in progress.

## Ruling: acknowledged risk, accepted by design. Train continues.

1. `main` is an integration surface during G0, not a release artifact. Nothing deploys, certifies, or releases from it until the exact-commit integrated validation gate — unchanged and mandatory.
2. Content merged is machine-verified patch-equivalent to previously validated heads (range-diff evidence in Noe's own inventory). Residual risk = semantic rebase interactions that textual merging cannot surface. That risk is bounded, non-zero, and accepted because:
   - it is fully caught at the integrated exact-commit validation gate before any certification;
   - the alternative (per-merge validation gating at 15-45 min × ~29 positions) recreates the multi-day consolidation stall the owner explicitly ordered broken;
   - owner directive is explicit and current: merge now.
3. Adoption of one safeguard: if any rewritten head shows a COMPLETED FAILURE check at train time (not merely pending), the train must halt for that position and escalate. Merge-train operator (CTO) will patch the train script accordingly at the next natural pause point; retroactive scan of already-merged positions' check outcomes is assigned to Noe as a read-only audit — report any position that merged over a red check.
4. ReleaseTester: the integrated-validation design must treat "semantic rebase drift" as a first-class threat model — include cross-domain invariant probes (settlement totals, migration chain integrity, RLS isolation) in the final gate, not only per-feature tests.
