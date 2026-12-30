# Security Reviewer — Privileged Step-Up Ceremony Plane Census (2026-12-29)

**Verdict: dimensional PASS — exemplary enforcement composition at every layer. One marginal residual question registered honestly (OTP-attempt throttling at the app tier).**

## Why this census

The step-up ceremony is the estate's anti-privilege-escalation control for the
highest-stakes actions (financial approval, legal execution, administrative
configuration). Never censused despite being load-bearing for the entire
privileged-action plane — and freshly relevant given PR205's escrow step-up
rendering residual.

## Byte-verified construction

**Ceremony recording (0286, superseding 0253/0255 lineage):**
- Session authenticated inside the function: valid unexpired non-revoked
  session + active user, fail-closed
- Active org membership + one of the nine canonical management roles with
  correct org scope — verified inside the ceremony, not trusted from the caller
- **Monotonic OTP-step consumption**: the UPDATE's WHERE carries
  `last_otp_step < p_app_verified_otp_step` — replayed/consumed steps fail
  atomically; consumption and evidence insertion are one database operation.
  Replay-safe exactly as the auth plane's OTP machinery
- Evidence table immutable: no-update/no-delete triggers (0253:39-41)

**Enforcement consumption (the composition that matters):**
- `assert_privileged_step_up` (0253:56-76): per-action-class freshness windows
  with correct sensitivity ordering — legal execution 300s tightest, financial
  600s, administrative 900s; evidence matched exactly per org+user+action-class
  (a financial ceremony cannot satisfy a legal requirement — cross-class reuse
  dead by scoping); unknown action class fails loud, never silently permissive
- **The correct architectural composition**: `requirePrivilegedStepUp` executes
  INSIDE the same `withDbContext` transaction as the privileged mutation
  (admin-users.ts:60-63 pattern) — freshness check and privileged write atomic
  in one transaction, **no TOCTOU window**. This is the texture most step-up
  implementations get wrong; here it is correct-by-construction

## Dimensional registrations

| Dimension | Status |
|---|---|
| Replay of OTP steps | DEAD — monotonic consumption atomic |
| Cross-class ceremony reuse | DEAD — exact action-class scoping |
| Evidence tampering | DEAD — immutable triggers |
| TOCTOU between check and write | DEAD — same-transaction composition |
| MFA assurance boundary | application-tier-bound — documented consistently with auth census: the OTP verification itself happens app-side, the database enforces non-replay of app-verified steps. Honest in-byte naming (`p_app_verified_otp_step`) |
| OTP-guessing resistance | **residual question registered**: no throttling texture visible on ceremony attempts in this census pass — failed attempts don't consume steps, so online guessing pressure is bounded only by TOTP window validity. If the app tier carries no attempt-throttling on OTP verification, the 6-digit space is thin defense against sustained grinding. Severity honest-low (attacker must also hold the session + password; step-up is the third factor not the first) — registered for adjudication visibility, not a defect claim |

## Convergence note — PR205 residual-1 consistency

The census confirms arman's residual framing is about RENDERING, not machinery:
escrow actions DO enforce step-up (escrow.ts:306/509 redirect on
PrivilegedStepUpRequiredError) — the enforcement is correct; the surface lacks
the ceremony interface. The suppression species is render-plane exactly as filed.

---
*security-reviewer lane — 2026-12-29*
