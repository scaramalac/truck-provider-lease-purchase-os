# Dana lane evidence — REQ-017 authentication repair verification (writer cycle 162)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `9d1cab90` — REQ queue row 17 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| auth-security atoms 51/61/69/75/82/157 | all six verbatim — TOTP generation/verification, exact replay time-step consumption, encrypted-at-rest MFA secrets without plaintext shape, hashed-not-bearer tokens, explicit-membership session context, first-invitation activation semantics | PASS — line-exact ×6 |
| control-plane foundation atoms 331/582/643/680/739 | all five verbatim in `auth-control-plane-foundation.test.ts` — single-consumption challenges, monotonic opaque MFA replacement, reset-claims revoking sessions, idempotent invitations exactly-once claim, cross-tenant revocation prevention | PASS — line-exact ×5 |
| lib/actions/auth.ts + lib/auth/session.ts + lib/mfa.ts + auth-shell/mfa-setup specs | all five files exist | PASS |
| honest limits: step-up vs enrollment-time MFA enforcement partially pinned; assurance levels await professional security review consistent with the disclosed lane outage | correct discrimination — cryptography machine-verified, assurance-level judgment honestly deferred; the security-reviewer outage cross-referenced accurately | PASS — doctrine-exact |

### Probe note — correct-file resolution

Dana's initial probe of the lifecycle lines against `database-foundation.test.ts` returned
non-matching content; the canon row correctly names `auth-control-plane-foundation.test.ts` where
all five atoms are verbatim at exactly the cited lines. Fourth instance of negative-probe discipline:
the mismatch was probe-target error, not claim error — canon row exact.

## Canon absorbed — certification record assembly plan

certification-record-assembly-plan-2026-12-21: assembly is operator duty under v2.4 with adversarial
review before owner acceptance — 17-element disclosure ledger verbatim-per-element never compressed,
arman fork-adjudication four binding obligations verbatim. The certification endgame is assembling.

## Drift-watch state

- REQ queue: 50 thin rows remain, 17/17 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
