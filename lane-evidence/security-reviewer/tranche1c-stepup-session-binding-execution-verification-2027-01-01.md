# Tranche-1c (0300) step-up session-binding conversion — independent execution verification, full polarity matrix

**Lane**: security-reviewer
**Date**: 2027-01-01
**Subject**: execution verification of PR225/canon-0300 (`step_up_record_attempt_scoped`, `step_up_recent_failure_count_scoped` session-binding conversion — throttle-forge genus closure)
**Verdict**: **PASS — 9/9 polarities execution-verified incl. legitimate-passage positive controls; conversion shape four (mismatch-refusal) correctly discriminated from shape three (authority-removal); zero residue**

## Environment

Probe DB `lease_purchase_os_sr_probe` (canon chain contiguous through 0299 + 0300 applied byte-verbatim — clean application, no artifacts this cycle). Genuine password-authenticated runtime-role connections: actor class derives through the 0223 registry, not costume GUCs. Positive-control fixture: one fabricated `auth_sessions` row (victim-org owner, known token hash, 1h expiry) — deleted post-probe, zero residue verified.

## Polarity matrix (all execution-probed)

| # | Lane / context | Invocation | Expected | Result | Verdict |
|---|---|---|---|---|---|
| T1 | contractor, direct | record attempt | lattice refusal | `permission denied for function` — one plane earlier than validation | PASS |
| T2 | management, zero context | record attempt | session-binding refusal | `requires a session-bound organization context` | PASS |
| T3 | management, self-asserted org GUC, no valid session | record attempt | refusal — GUC carries no authority | identical raise | PASS |
| T4 | management, zero context | throttle-count oracle | refusal | identical raise | PASS |
| T5 | — | residue scan | zero rows | 0 | PASS |
| T6 | management, valid session + bound org + correct user | record attempt | **legitimate passage** | row id returned (rolled back) — validation passes to the write plane | PASS |
| T7 | management, valid session + bound org + **different user** | record attempt | **shape-four mismatch-refusal** | `step-up attempt actor scope does not match the session-bound user` — exact text | PASS |
| T8 | management, valid session + **foreign org** | record attempt | org-mismatch refusal | `organization context does not match the session-bound organization` — distinct species from absence-refusal | PASS |
| T9 | management, valid session + bound org | throttle count legitimate read | integer | 0 returned | PASS |

Probe-artifact honesty: first T6 attempt used a `failure_species` value outside the check-constraint enum — the constraint violation observed was fixture error, and its position in the error chain independently confirmed validation had already passed (the refusal would have fired before the insert). Re-run with valid shape returned the row id.

## Conversion-shape discrimination analysis (shape four vs shape three)

The tranche vocabulary now carries two actor-axis conversions, and 0300 picks correctly between them:

- **Authority-removal** (0299 audit): `p_actor_user_id` retained for signature stability but excised from authority — correct for evidence-attribution parameters where the caller has no legitimate reason to assert identity.
- **Mismatch-refusal** (0300 step-up): `p_user_id` must equal the session-bound user or the call refuses — correct here because the user axis is a security-significant input the caller legitimately asserts (self-pinning ceremony texture), and silence-with-excision would mask integration defects: a caller passing the wrong user is a bug that should fail loudly, not a parameter to ignore. The discrimination principle execution-verified: refusal fires on mismatch (T7), passage on match (T6).

## Security significance

The throttle-forge genus closed at execution: pre-conversion, the injection-depth adversary could (a) write failure attempts against victim users — throttle-locking victim administrators out of step-up ceremonies, an availability attack on the entire privileged-ceremony plane including the freshly pinned title-transfer and escrow closures; and (b) read throttle posture cross-tenant as a ceremony-state oracle. Both channels now require a session binding the adversary does not possess. Compound significance: the step-up machinery is the control plane the pinning program stands on — forging its telemetry was attack on the repairs themselves, and its closure protects every pinning tranche retroactively.

Residual unchanged: auth_sessions token-hash visibility narrowing remains the strength bound for all session-binding conversions (registered trilogy-closure filing).

## Watching queue (security-lane updates)

1. auth_sessions visibility-narrowing tranche — the shared strength bound
2. Resolver org-binding conversion — execution-proven live oracle, atoms armed verbatim
3. Grant-narrowing tranches 2-4 + remaining Class A (admin_* family) conversion — ratchet: zero-validation 18/30
4. Escrow F-byte repairs — execution verification when merged
5. SR-DP-1 (PR207)/PR206 residue; chargeback dispute-freeze decoupling (viktor's fresh execution-proven finding — repair watch)
