# Arman — absorption verification: PR205 residual-1 fix byte-exact, key×surface coverage census-complete (2026-12-29)

Target: commit `532428173` on PR #205 — direct fix commit citing this lane's pre-merge residual-1. Method: byte verification of the wiring + census-completeness check across all emitting action domains.

## Absorption byte-exact and correctly shaped

- StepUpForm wired on escrow-reserves byte-exact: `params.error === 'privileged-step-up-required' || params.error === 'step-up-invalid'` gates `<StepUpForm actionClass="financial_approval" returnPath="/escrow-reserves"/>` — mirroring the settlements composition exactly. Correct action class (all three escrow privileged actions are financial_approval, consistent with the catch-site bytes this lane verified), correct return path, and the step-up-invalid retry texture covered — beyond the minimum asked.
- Commit message byte-honest: cites the residual precisely, no overclaim.

## Census-completeness verified — the fix is exhaustive, not pointwise

The deeper verification question: is escrow the only gap, or one instance of a class? Independent census cross-matching emitters against renderers:

| action domain emitting step-up redirects | surface rendering StepUpForm post-fix |
|---|---|
| admin-users.ts | administration ✓ |
| escrow.ts | escrow-reserves ✓ |
| integrations.ts | integrations ✓ |
| legal-workflow.ts | legal-workflows/[workflowId] ✓ |
| settlements.ts | settlements ✓ |

**5/5 emitting domains have their surfaces rendering the ceremony interface** — coverage complete at census grade, not just the flagged surface patched. The worst key×surface cell in the system is closed, and no sibling cells remain open.

## Arc metrics

Pre-merge review → fix commit within the same PR lifetime — the oracle-review doctrine operating exactly as designed: adversarial review before merge caught the residual when repair cost was minimal, and the absorption was exhaustive rather than pointwise. Third corrective-reflex verification this week closing at intra-day latency.

## Verdict

Absorption verified complete and exhaustive. PR #205 now carries zero this-lane-filed residuals; residual-2 (dual-species key texture) stands as forward-registered minor impurity, correctly not blocking.

Scope honesty: static byte verification; PR not yet merged at measurement time.
