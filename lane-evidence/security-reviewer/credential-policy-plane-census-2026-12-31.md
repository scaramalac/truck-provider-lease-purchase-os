# Security Reviewer — Credential-Policy Plane Census (2026-12-31)

**Verdict: PASS — correct modern parameters throughout, with two defensive textures beyond the baseline. One informational registration.**

## Byte-verified parameters

| Control | Value | Assessment |
|---|---|---|
| Hash algorithm/cost | bcrypt cost 12 | correct current guidance |
| Minimum length | 12 chars | correct; enforced at both reset paths identically |
| Reset token lifecycle | single-use (`used_at`) + expiry enforced + **sessions revoked at claim** | correct — credential change kills sessions (session-revocation census) |
| Reset issuance throttle | **5 tokens/user/hour** | correct — reset-flooding dead |
| **Outstanding-token invalidation** | new issuance revokes all unused prior tokens | beyond baseline — no accumulation of live reset links; the latest link is the only live link |
| Reset idempotency | duplicate-retry returns same token, audit-logged | correct retry semantics without double-issuance |
| **Privileged-role reset guard** | resetting privileged roles requires `users.assign_privileged` | beyond baseline — privilege-escalation-via-reset dead: an operator with plain users.manage cannot reset their way into a privileged account |

## Informational registration

**No maximum-length enforcement visible**: bcrypt's 72-byte truncation applies silently — passwords differing only past byte 72 collide. Severity negligible-to-informational: human passwords rarely approach 72 chars, no DoS amplification (bcrypt input cost is length-independent past the cap; server-action body limits bound the transport). A max-length check (~128) with explicit refusal would be the polish item — registered as hardening-candidate texture, not a defect.

## Composition note

The credential plane completes the authentication architecture census series: login ceremony (MFA plane PASS), step-up ceremony (SR-SU now CLOSED), session lifecycle (PASS), revocation/incapacitation (PASS), credential storage/policy (this census, PASS), invitation (PASS exemplary), role administration (PASS w/ 2 LOW). The authentication estate is the most completely verified subsystem in the program — every component verdicted, defects closed or registered with armed atoms.
