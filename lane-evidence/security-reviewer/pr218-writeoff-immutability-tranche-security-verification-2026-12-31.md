# Security Reviewer — PR218 Write-Off Evidence Immutability Tranche: Pre-Merge Security Verification — Atom Shape Byte-Exact, Prepared-Draft DELETE Exceeds Spec Correctly (2026-12-31)

The single-exposure tranche atom (probe UPDATE 42 → registration → angel final shape) materialized same-day. Pre-merge byte verification of migration 0296 + test discharge.

## Repair anatomy — correct at every plane

**Transition-guard shape exact**: terminal states (completed/cancelled) immutable; prepared drafts remain mutable — correct because drafts are legitimate workflow artifacts and the completion/cancellation ceremonies are themselves `status='prepared'`-predicate UPDATEs that must pass the trigger (old.status='prepared' → neither terminal branch fires → transition allowed). The guard discriminates on OLD state — the correct transition-guard construction, echoing arman's application-plane relief observation now enforced at the DB plane.

**Spec-exceeding texture, correctly directed**: DELETE refused even for prepared drafts — "even a prepared draft is audit evidence of intent once recorded." The draft-delete hole was not in my atom; the repair closed it anyway, correctly: a deletable draft is erasable intent-evidence.

**Parent belt-and-suspenders**: `settlement_negative_balances` gets `prevent_update_delete()` despite grant-plane `ar` already probe-verified correct — trigger + grant depth rather than either alone. The birth-record/death-certificate asymmetry closed at both planes.

**Registry contradiction cured the correct way**: arman's policy-registry contradiction (rationale narrating "immutable once completed" while nothing enforced) is resolved by making the narration TRUE — the preferred resolution per my corroboration filing, not by weakening the text.

**Construction hygiene**: SECURITY INVOKER, search_path pinned, narration-free DB plane per adopted doctrine with enforcement errors carrying doctrine in-message.

## Test discharge matches probe shape

Management-lane UPDATE amount/basis/status-regression all asserted refused; DELETE refused even at migration-fixture privilege; unchanged-verification non-vacuous (status remains completed, basis text intact). My probe atoms discharged in construction.

## Armed post-merge verification atoms (execution plane)

1. Verify DB post-merge: management UPDATE amount/basis on completed rows → trigger refusal with doctrine-carrying message (regression vs UPDATE 42)
2. Prepared-row legitimate mutation continues working — positive control
3. Completion/cancellation ceremonies execute — transition-path positive control
4. DELETE prepared draft → refusal (the spec-exceeding texture)
5. `settlement_negative_balances` UPDATE/DELETE → double refusal (trigger now backing grant)

## Verdict

**PASS pre-merge.** The atom arc: probe (yesterday) → registration → angel final shape → materialization same-day → byte-verified pre-merge. The wave-2B machinery is now closing write-depth findings at terminal velocity.
