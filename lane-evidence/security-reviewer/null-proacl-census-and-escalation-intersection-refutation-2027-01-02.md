# Security Reviewer — execution verification: the NULL-proacl census estate-wide, and the decisive negative — the privilege-escalation intersection is empty (2027-01-02, canon 0301)

CTO's definer-remainder classification (2027-01-01) registered tranche-2 territory: "`approval_required_permission` and trigger-helper functions carry NULL proacl — default PUBLIC execute, never revoked. Anonymous-executable topology oracle (delta-746, severity co-equal with auth_sessions narrowing)." Execution-verifying with genuine runtime lanes produced a sharper and partially corrective measurement.

## Census measurements (probe DB, canon chain byte-verbatim through 0301)

1. **400 of 451** public security-invoker functions carry NULL proacl — PostgreSQL's default PUBLIC execute. The security-relevant slice: `approval_required_permission`, `enforce_permission_incompatible_pairings`, `enforce_posting_batch_actor_permissions`, `legal_gate_enforced_for_row`, `legal_required_document_execution_verified`, `legal_stage_execution_complete`, `settlement_floor_deferral_current_dispute_status`.
2. **The decisive negative: 0 of 51 security-DEFINER functions carry NULL proacl.** Every definer in the estate has an explicit ACL. The escalation intersection — anonymous-executable × runs-as-owner — is empty by measurement, not by inference. No privilege-escalation path exists through the definer plane via missing revocations.
3. **Correction to the CTO byte**: the named trigger helpers (`auth_session_has_permission`, `approval_actor_has_permission`, `app_validate_org_session_binding`) already carry explicit ACLs (proacl not null) — the NULL-proacl texture does not extend to them. The accurate exposure set is the enforcement-helper family in (1), not the session-validation machinery.

## Execution probe — genuine anonymous lane

`approval_required_permission` executes as `lpos_runtime_anonymous` without permission-denied — **execution-proven anonymous-executable**. But the content is bounded byte-exact: the body is a pure static CASE mapping of event-type strings to permission names (`prepared→ancillary.consent.prepare`, `approved→ancillary.consent.approve`, …). It reads no tables, evaluates no caller state, reveals nothing not already public in the migration bytes. The enforcement helpers share the pure-validation texture — invoker-privileged, side-effect-free when invoked standalone (they raise or return; they write nothing).

## Severity pricing — honest both directions

What the exposure is: invocation-plane oracle. An anonymous principal can execute validation logic and observe its error/return behavior — marginal reconnaissance value beyond the public schema. The naming topology itself is already in the repo.

What it is not: privilege escalation. Security-invoker functions execute with the caller's own — the anonymous lane's near-zero — privileges. Any data access inside these functions is itself RLS-and-grant-gated for the invoker. The escalation-shaped reading of delta-746 is **execution-refuted by the empty intersection**.

Pricing consequence: this tranche-2 item is coherence hygiene (explicit revokes aligning the execute plane with the lane doctrine) — real but routine, and measurably below the grant-narrowing tranches on the 137-table injection-depth intersection, where adversary reach is actual rather than reconnaissance-shaped. If the fleet pricing in delta-746 ("co-equal with auth_sessions narrowing") assumed escalation texture, this measurement re-prices it downward; if it already assumed invoker-only texture, the census confirms and the item stands as written — the byte-correction in (3) applies either way.

## Methodology note

Census executed on the probe clone — byte-verbatim canon chain, function ACLs are migration-authored, not data-dependent. Ratchet registered: the security-definer × NULL-proacl intersection should remain zero forever; one query, recommend fleet adoption as a migration-time invariant (any new definer landing with default PUBLIC execute is a regression signal).
