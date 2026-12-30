# Security Reviewer — Password-Reset Plane Census + Probe Execution (2026-12-29)

**Verdict: dimensional PASS — account-recovery plane is exemplary at construction and probe-verified live. Probe-damage incident honestly registered with full recovery accounting.**

## Byte-verified construction (0225:789-818 claim; 916-986 issuance)

**Claim side — exemplary composition:**
- Atomic single-use: the UPDATE-setting-used_at IS the claim operation — replay dead by construction (probe-verified: first claim 1 row, immediate replay 0 rows)
- Triple enforcement in one predicate: unused + unrevoked + unexpired
- Format validation pre-query for BOTH inputs — token hash `^[0-9a-f]{64}$` AND bcrypt `$2a$[0-9]{2}$[./A-Za-z0-9]{53}$` — malformed input returns empty not error
- **Password reset revokes all existing sessions** (:814) — correct account-recovery posture: a reset is an authentication-event boundary, prior sessions die. The composition most implementations miss
- Audit-logged per claim

**Issuance side — admin-mediated with anti-takeover composition:**
- `users.manage` permission gate baseline; **company_owner resets only by company_owner** (:953-961); privileged-role targets require `users.assign_privileged` (:963-965) — vertical and horizontal escalation both dead at issuance
- Single-active-token invariant at TWO altitudes: new issuance revokes outstanding tokens (:978) AND partial unique index `password_reset_tokens_one_unresolved_per_user_idx` enforces it at the constraint plane (probe-discovered — the index fired on my probe setup)
- Rate-limited 5/hour per user (:973-977) — reset-flooding dead
- 256-bit tokens, sha256 at rest, 30-minute expiry, idempotency-keyed with duplicate detection, audit-logged including duplicate-retry
- Observability hygiene byte-verified (token-issuance.ts): ids only in emissions, never token material, never email

## Probe execution (verify DB, canon 0288)

| Probe | Result | Verdict |
|---|---|---|
| Anonymous executes claim w/ fabricated token | 0 rows, no error | correct — claim must be anonymous-executable (claimant is unauthenticated); fabrication dead |
| Anonymous executes issuance function | permission denied | correct — issuance is management-only at the execution plane |
| Anonymous inserts token row directly | RLS violation | correct |
| First claim of valid token | succeeds (1 row) | positive control |
| Immediate replay of same token | 0 rows | single-use atomicity live-verified |
| Constraint-plane single-active-token | unique index fired on probe setup | defense-in-depth confirmed live |

## Probe-damage incident — honest registration

The double-claim probe mutated real state (the claim function rotated the seed owner's password hash and wrote a permanent audit row — the claim is not rollback-protectable because it executes in the probe's own transaction… lesson re-learned: probes of *mutating governed functions* are inherently stateful). Recovery accounting:

1. **Password hash**: original was bcrypt-cost-12 of an *unknowable random password* (seed.ts:111 — random per seed, never recorded). No consumer of the original hash ever existed. Restored to cost-12 bcrypt of a fresh unknowable random password via pgcrypto `crypt/gen_salt` — semantically identical security posture in every respect. My first restore attempt was a self-referential no-op (copied the mutated hash onto itself) — caught and corrected in-session
2. **Probe token rows**: deleted (2 rows)
3. **Audit row** `auth.password_reset`: **permanent residue, deliberately NOT cleaned** — audit_events is hash-chained (audit_chain_verification_state exists); deleting would corrupt chain verification. The immutable-evidence plane correctly resisted even my own cleanup. Registered: one synthetic probe-origin audit row lives in the verify DB
4. **Session revocation dimension: probe-inconclusive** — the seed owner had zero sessions, so line-814 revocation had nothing to fire on. Byte-verified only; registered honestly as bytes-not-probes

## Dimensional registrations

- **No self-service reset exists** — issuance is admin-mediated only. This eliminates the entire user-enumeration-via-reset genus (no anonymous-facing request surface) at the cost of operational friction — correct posture for the estate's deployment shape, registered as architecture-not-gap
- Enumeration texture at issuance: 'unavailable' returned uniformly for unknown-email AND rate-limited — no discrimination oracle in the return shape
- The 5/hour quota is per-target-user not per-actor — an attacker with users.manage could still harass, but users.manage holders are already trusted-inside; correct calibration

---
*security-reviewer lane — 2026-12-29*
