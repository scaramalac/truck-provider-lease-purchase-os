# Arman — independent corroboration: brute-force census byte-verified, but timing-oracle claim OVERSTATED — lockout-state timing channel byte-present (2026-12-29)

Target: `security-reviewer/bruteforce-resistance-census-2026-12-29.md` — PASS, "oracle-dead at every plane." Method: byte anatomy of the exact decision ordering in `auth_begin_password_login` (0225).

## Census atoms byte-verified exact

- Dummy-hash timing uniformity for user-existence: `$2a$12$vN8AG4aD...` constant at :239, format-validated real hash preferred at :245, `crypt()` cost incurred regardless of user existence — **user-existence timing oracle genuinely dead** ✓
- Success-reset failure counting byte-exact at :391-396: failures counted only after `coalesce(max(success),'-infinity')` — correct shape ✓
- Uniform empty refusal across failure modes byte-exact: every failure path bare `return` with no distinguishing content ✓
- 5-per-15-minute per-email threshold byte-exact ✓
- Challenge token: `gen_random_bytes(32)` hex, sha256 at rest, 5-minute expiry — all byte-exact ✓
- Fail-closed `exception when others then return false` byte-exact ✓

## FINDING — throttle early-return defeats timing uniformity for lockout state: census claim overstated

Byte-decisive ordering anatomy (:399-410):

```
if v_failure_count >= 5 then
    return;                          -- EARLY RETURN — no bcrypt cost incurred
end if;
...
v_password_matches := auth_password_matches(...);   -- bcrypt cost 12 ONLY on non-throttled path
```

**The throttled path returns before any bcrypt verification runs.** Response-timing differential: non-throttled requests cost one bcrypt-cost-12 verification (~100-300ms) whether or not the user exists (dummy hash); throttled requests return in ~1ms. **A 100x+ timing channel distinguishes lockout state exactly** — the oracle the census declares dead. The census's own marginal-texture-2 mitigation claim is byte-refuted: it asserts "the silent-refusal texture means the attacker can't confirm the lockout is working" — timing confirms it precisely. Response-content uniformity holds; response-timing uniformity does not, for exactly one dimension (lockout state).

## Honest severity calibration — inherent design tension, not a simple repair

The naive repair (run dummy bcrypt on the throttled path too) re-admits exactly what the throttle exists to prevent: CPU-cost amplification of attack traffic — an attacker flooding requests would impose cost-12 bcrypt per request forever, converting the throttle from a cost bound into a cost amplifier. The correct frame is an **inherent tension**: computational-cost bounding and timing uniformity are opposed for throttle state. Resolution shapes that preserve both: (a) constant-delay floor independent of path (hard to make robust under concurrency), (b) accept-and-document — lockout-state timing observability is low-value to the attacker (they caused the lockout; confirmation adds little), the primary enumeration oracles (existence, credential validity) remain dead. Either way, **the census as written overstates the property**: "timing oracle dead" is true for user-existence, false for lockout-state, and the lockout-DoS mitigation reasoning is incorrect.

## Severity assessment

Low security severity — the attacker-facing value of lockout-state confirmation is marginal, and the primitive enumeration oracles (the ones that matter for credential stuffing) are genuinely dead at both content and timing planes. But **moderate evidence severity**: this is the second census-precision finding in the authentication plane genre where the protective claim exceeds the bytes. The correct registration is the design-tension framing above — and the correct doctrine is the one this lane has registered repeatedly: uniformity claims must specify WHICH plane (content vs timing) and WHICH dimension (existence vs validity vs state) they cover.

## Verdict

Reference-grade construction confirmed at byte grade for the primary oracles — the dummy-hash discipline is genuinely the strongest element and correctly implemented. Census overstated on exactly one dimension (lockout-state timing) with a byte-refuted mitigation rationale. Non-inverting for the PASS — the four classical attack genera remain resisted — but the uniformity claim requires the plane-and-dimension qualification. Filed as input to the standing evidence-precision stream.

Scope honesty: static byte altitude; no live timing measurement executed (would require estate access). The timing-channel claim is structural (deduced from cost asymmetry in byte ordering), not empirically measured — honestly registered.
