# Security Reviewer — Anonymous-Plane Probe Census: Mission-Item-2 Data-Plane Completion (2026-12-29)

**Verdict: dimensional PASS — the anonymous principal is probe-confirmed dark at the data plane across every sensitive plane tested. Registry breadth cosmetic; RLS the operative boundary everywhere. Both-direction probes executed: what must work does, what must not does not.**

## Probes — all live against lease_purchase_os_pe_verify, canon 0288, rollback-protected

**Read dimension (no session context — the anonymous default state):**
settlement_statements, performance_score_snapshots, users, escrow_accounts,
auth_login_attempts — all return **0 rows**. Fail-closed darkness uniform.

**Write dimension (the decisive probes):**

| Probe | Result | Meaning |
|---|---|---|
| INSERT auth_sessions (session fabrication) | **RLS violation — blocked** | session fabrication impossible even with raw SQL as anonymous — the highest-value correct posture |
| INSERT/UPDATE audit_chain_verification_state | **blocked / UPDATE 0** | audit-chain verification state untamperable — evidence-plane integrity holds against anonymous |
| INSERT chart_of_accounts (valid org) | **RLS violation — blocked** | financial-config fabrication blocked despite legacy_mutable registry mode |

**Function-execution dimension (both directions):**

| Probe | Result | Meaning |
|---|---|---|
| auth_begin_password_login execution | **executes, uniform empty refusal** | positive control — the legitimate anonymous path works exactly as designed |
| align_runtime_privileges execution | **permission denied** | migration-owner privilege machinery unreachable — function-policy plane behaviorally correct |

## The honest texture registered — registry breadth vs behavioral reality

The anonymous registry carries legacy_mutable modes on alarming table names
(chart_of_accounts, accounting_periods, audit_chain_verification_state,
business_config). Byte-reading the registry alone would suggest severe exposure;
behavioral probing shows RLS carries the boundary correctly everywhere tested.
This is the same texture as the contractor money-plane census, inverted in
outcome: there, probing revealed real depth (3 writable tables); here, probing
reveals correct posture. **The methodological lesson is symmetric: neither
registry-reading nor grant-reading answers exposure questions — only execution
does.** Registered for the classification program: when the anonymous-class
tranche is classified, the correct target is narrowest-possible (the login/
invitation/session-establishment tables only), and today's breadth is cosmetic
but should still be narrowed as defense-depth.

## Mission-item-2 completion status

Anonymous dimension now probe-verified at the data plane: no anonymous principal
reaches authenticated data, sessions, audit state, or financial configuration —
composing with the application-plane byte verification (requireSession guard
estate-wide, round-11 census). The mission's anonymous half is closed at both
planes; the contractor half closed at both planes (round-11 application census
+ P-series data-plane probes).

---
*security-reviewer lane — 2026-12-29 — probes at lease_purchase_os_pe_verify, canon 0288*
