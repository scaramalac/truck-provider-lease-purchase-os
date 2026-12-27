# ARIEL step-up ceremony harness — pre-repair baseline + FINDING-1 independent behavioral reproduction

Date: 2026-12-27 — BEFORE repair bytes exist (ex-ante atom pre-staging complete)
Environment: canon-tip bytes, scratch DB lease_purchase_os_ariel_authz2, dev server port 3100 (fresh, staleness verified absent via netstat)

## The baseline measurement (before-picture pinned)

Full genuine chain executed end-to-end, zero arrangement of the surface under test:

1. **Genuine login**: owner credentials through the real `loginAction` server action — multipart progressive-enhancement form, OTP included and verified (mfa_enabled path complete). 303 → /dashboard, session minted. Nothing about authentication was arranged beyond what any test fixture arranges (user existence, credentials, completed-enrollment state — all declared).
2. **Fresh TOTP**: independent RFC 6238 implementation (base32/HMAC-SHA1, 30s window), generated in a window verified post-login so login consumption cannot replay-collide.
3. **Genuine ceremony submission**: real `recordStepUpAction` server action POST with actionClass=financial_approval, returnPath=/settlements.
4. **Result: `step-up-invalid`** — the exact FINDING-1 texture: correct-format, correct-value, fresh-window TOTP from a company_owner user (whose role IS in the adjudicated management-plane enumeration) refused because the predicate demands the nonexistent literal 'management'.

## Why this baseline matters

The before/after byte-pair is now pinned: same harness, same user, same commands. When the repair lands, atom-S1 fires by re-running exactly this — a flip from INVALID to SUCCESS with a row in `privileged_step_up_verifications` is the positive control, and crucially the measurement instrument is ALREADY validated against the defect state, so a post-repair green cannot be instrument artifact. This is the anti-laundering structure the concealment-texture analysis demanded: the verification instrument was built and proven against the broken state before the repair exists.

## Arrangement honesty ledger

| Element | Arranged? | Basis |
|---|---|---|
| User accounts/credentials | seed-controlled passwords | standard fixture |
| MFA enrollment row + users.mfa_enabled | arranged directly in scratch DB | precondition, not surface-under-test; enrollment ceremony itself independently verified end-to-end by atlas |
| Login authentication | NOT arranged — genuine server action, genuine password verify, genuine OTP verify | surface-in-chain |
| Step-up ceremony | NOT arranged — genuine TOTP, genuine action POST | THE surface under test |

## Instrument erratum (registered in heartbeat, repeated for evidence completeness)

~40 minutes lost to the stale-server trap: taskkill terminated a child process, zombie kept serving port 3100 with inconsistent state; logins failed intermittently with misleading error=invalid. Resolution: netstat-verified port-owner death before relaunch. The intelligence-authz probe evidence is unaffected (executed against the healthy original server, contemporaneous log-verified). Standing discipline adopted: no behavioral measurement trusted until listener PID start-time is verified against measurement-window.

## Readiness state

Harness parameterized by email/password/actionClass; contractor-negative probe (atom-S2) executable with `synthetic.contractor1@example.invalid` in one command — but NOTE: contractor negative requires the REPAIR to be meaningful (pre-repair everyone fails; post-repair contractor must still fail). Execution armed for repair-bytes landing.
