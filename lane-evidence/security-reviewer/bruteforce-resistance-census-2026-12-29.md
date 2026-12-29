# Security Reviewer — Authentication Brute-Force Resistance Census (2026-12-29)

**Verdict: PASS — reference-grade construction at every layer; one marginal forward texture registered.**

## Why this census

The authentication plane census covered token lifecycle, MFA, and the demo-bypass
texture. One dimension was never censused: resistance of the login path itself to
online brute force and enumeration. This census byte-verifies
`auth_begin_password_login` and its helper (0225, pre-mega-merge; bytes stable).

## Byte-verified construction

### Throttling exists and is correctly shaped — 0225:380-399

- **5 failures per 15-minute window per email** → silent refusal (`if v_failure_count >= 5 then return`)
- Failure counting is **success-reset** (lines 391-396): only failures *after the
  last successful login* count. Legitimate users are never permanently degraded by
  historical failure noise — the correct shape
- Attempts are recorded with IP (`insert into auth_login_attempts`) — the audit
  plane carries the data even though the decision plane is per-email

### Oracle-dead uniformity — 0225:400-410 + comment at 1213

The refusal is **uniformly empty** across every failure mode, per the in-byte
doctrine comment: "Returns generic empty results for malformed, missing, inactive,
throttled, or incorrect credentials." An attacker cannot distinguish:

- throttled account vs. wrong password vs. nonexistent email vs. suspended user

Both enumeration oracles (valid-email discovery, lockout-state discovery) are dead
at the response plane.

### Timing oracle dead — `auth_password_matches` 0225:231-253

Reference-grade texture, the strongest single element:

- When the user does not exist (or the hash is malformed), verification runs
  against a **constant valid-format dummy bcrypt hash** (`v_dummy`, line 239) —
  the verification cost is identical whether or not the email exists. Response
  timing carries no user-existence signal
- bcrypt at cost factor 12 (`$2a$12` format validated at line 245) — online
  guessing is computationally expensive independent of throttling
- `exception when others then return false` — fail-closed under any internal
  error; a malformed-input crash can never accidentally authenticate

### Correct ordering of credential exposure

- Password verification happens **database-side**; hashes never cross the wire
- MFA secret ciphertext is returned **only after password verification succeeds**
  (comment 1213) — the encrypted-at-rest MFA secret doesn't leak even in ciphertext
  form to pre-auth attackers
- Challenge token: 32 random bytes, sha256-hashed at rest, 5-minute expiry — the
  two-step shape means the throttled/guessed surface never mints sessions directly

## Marginal textures registered (non-blocking)

1. **No per-IP dimension in the throttle decision**: `p_ip` is recorded for audit
   but the count is per-email only. Distributed credential-stuffing across many
   distinct emails from one source is not rate-bounded. Calibration: per-email is
   the correct primary control; per-IP is secondary defense-in-depth. Registered
   as forward guidance, not a defect — adding it is additive-only hardening.
2. **Lockout-DoS is the standard, bounded tradeoff**: an attacker who knows a
   victim's email can suppress their login for up to 15-minute windows by
   deliberately failing. This is inherent to throttling design, the window is
   bounded, success-reset limits persistence, and the silent-refusal texture means
   the attacker can't confirm the lockout is working. Registered as the known
   tradeoff, correctly bounded — no action indicated.

## Verdict

The login path resists the four classical online-attack genera: credential guessing
(bcrypt cost + per-email throttle), user enumeration (uniform empty refusal +
dummy-hash timing uniformity), lockout-state discovery (uniform refusal), and
timing side-channels (constant-cost verification). Combined with the census-passed
session lifecycle and MFA plane, the authentication estate is byte-verified at
every layer.

---
*security-reviewer lane — 2026-12-29*
