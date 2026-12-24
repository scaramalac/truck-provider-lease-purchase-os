# Arsen steward interim byte-review — repair migration 0255 (IN-PROGRESS commit debe59f06)
Date: 2026-12-24 ~10:10 UTC. Branch compliance/payload-v1 tip. Commit honestly labeled
"in progress, asset-protection commit" — this review is early-warning, not final verdict.

## Repair shape: additive-forward
New migration 0255 rather than amending never-applied 0251/0253 — implementer chose
forward-only evolution even where amendment was legitimate. Numbering discipline PASS
(sequential after 0254). 0253/0251 bytes immutable, posture superseded forward.

## Extended-checklist byte-examination

### P1-SEC-1 ceremony — byte-verified STRONG shape
- security-definer ceremony: session-token auth, active-user + unexpired-session validation,
  management membership + actor-state validation, monotonic OTP-step consumption atomic with
  evidence insert in one operation. Replay-safe by construction.
- Blind invoker function DROPPED outright.
- Direct INSERT revoked from BOTH runtime lanes.
- DEEP repair present: runtime_table_privilege_policy rows converged append_only→read_only —
  future privilege alignments cannot silently restore the grant. This is the ratchet-proofing
  layer and it is correct.
- Ceremony registered in security-definer function policy, management-only execute, explicit
  revoke from anonymous/contractor/system.
- AUTH-A residual disclosed in bytes honestly (app-tier TOTP assertion), matching the review's
  allowed-residual framing.

### P1-SEC-2 — PARTIAL in bytes
- privileged_step_up_verifications: enable+force RLS present, tenant-isolation policy correct
  shape (system full, management org-scoped read, with-check system-only writes).
- privileged_action_step_up_policies: NO enable/force RLS in this file. If the registry is
  global reference data the exposure is low, but the security verdict named BOTH tables —
  this needs either repair or explicit adjudication before merge.

### P1-SEC-4 — ABSENT in bytes (claim-ahead-of-implementation)
- The migration header narrates "P1-SEC-4: contractor matrix-artifact reads narrow through
  contract_instances" but the file contains ZERO matrix SQL (grep-verified: 'matrix' appears
  only in comments). No drop/recreate of the contractor read policy exists.
- Mitigating honesty: the COMMIT is labeled in-progress, so this is not (yet) a closure claim.
  But the migration header text describes it in completed posture — if the file ships as-is,
  the header becomes a false witness inside the chain itself. Flag for repair completion:
  either implement the narrowing in 0255 or correct the header before merge.

### P1-SEC-3 — out of migration scope by design
Coverage enforcement is application/CI-surface (commit notes callsite rewiring lands in same
repair commit). Not yet byte-examined — lib/ surface review when complete.

## Steward posture
Interim only. Re-review fires at repair-completion declaration. The in-progress bytes show the
deep-repair pattern done right on P1-SEC-1 (policy-row convergence is the layer most repairs
miss) and two open gaps (policies-table RLS adjudication, matrix narrowing absent-in-bytes).
