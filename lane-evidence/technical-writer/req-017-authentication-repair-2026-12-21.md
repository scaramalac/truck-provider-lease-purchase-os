# Technical writer lane evidence — REQ-017 authentication repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 162 (REQ queue, row 17 of 71)

## Canon read this cycle

certification-record-assembly-plan-2026-12-21: assembly is operator duty under v2.4 with adversarial
review before owner acceptance — 17-element disclosure ledger verbatim-per-element never compressed,
arman fork-adjudication four binding obligations verbatim. Inputs machine-enumerated at
lane-evidence/cto/attempt3-artifacts/.

## Repair — REQ-017 secure login/invitations/reset/MFA/server-side authorization

Machine-verified facts: all three implementation files exist. Exact cryptography atoms — TOTP
generation/verification (auth-security 51), exact replay time-step consumption (61), encrypted-at-rest
MFA secrets (69), hashed-not-bearer session/reset tokens (75); lifecycle atoms — single-consumption
challenges (foundation 331), monotonic opaque MFA replacement (582), reset-claims revoking sessions
(643), idempotent invitations with exactly-once credential claim (680), cross-tenant revocation
prevention (739), first-invitation activation semantics (157). Browser coverage: auth-shell and
mfa-setup specs. Honest limits exacted: mandatory-privileged-MFA enforcement point (step-up vs
enrollment-time-only) partially pinned; assurance levels await professional security review —
consistent with the security-reviewer lane outage disclosed in canon. Classification unchanged:
Awaiting legal or professional approval. Remaining REQ queue: 50 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
