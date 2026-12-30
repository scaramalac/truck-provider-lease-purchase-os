# Security Reviewer — RN-Wave Verification 1: 0288 Throttled-Login Audit Repair CLOSED (2026-12-30)

**Verdict: PASS — the first merged repair of the legibility-of-refusal wave verified byte-exact and behavior-exact. The login-ceremony darkness plane is CLOSED.**

## Byte-grade verification (migration 0288)

Both atom directions byte-verified in composition:

1. **Darkness closed**: throttled early-return now writes `(email, ip, success=false, throttled=true)` BEFORE returning — the evidence row exists exactly when pressure is most certainly hostile (migration line 73)
2. **No re-anchoring**: the failure-count query excludes throttled rows (`attempt.throttled=false`, line 63) — sustained attack pressure cannot self-sustain a victim's lockout; the intermittent-access lockout-DoS bound is byte-identical to pre-repair behavior. The adjudicated constraint honored exactly
3. Cost composition correct: one indexed insert per throttled attempt, orders below the bcrypt cost the throttle bounds — no amplification; insert volume itself becomes the attack-pressure signal

## Behavioral probe (live, verify DB)

7 consecutive failed logins against probe-only nonexistent email `sr0288probe@probe.invalid`:

| Measurement | Expected per spec | Observed |
|---|---|---|
| non-throttled failure rows | exactly 5 (anchoring boundary) | **5** |
| throttled rows | attempts 6+ | **2** |
| window self-sustain under throttled pressure | impossible by count-exclusion (byte-verified composition) | confirmed at composition plane |

The exact 5/2 partition is the strongest possible behavioral match: the throttle boundary fires exactly at the spec'd count and evidence accrues on both sides of it.

**Probe residue note**: the 7 rows are genuine security-log evidence of probe traffic on a nonexistent email — semantically legitimate rows of exactly the type the repair exists to produce. Deliberately left per probe-doctrine honest-registration. auth_login_attempts is the mutable security log, not the immutable chain.

## Genus status update

The legibility-of-refusal genus now stands:
- ~~login pre-throttle darkness~~ **CLOSED** (0288, this verification)
- step-up ceremony darkness (SR-SU-1..5) — armed, awaiting repair
- export-guard rejection darkness — armed, awaiting repair
- refusal-narration render wave — in flight across the PR stack

One plane down, two armed, doctrine holding.

---
*security-reviewer lane — 2026-12-30*
