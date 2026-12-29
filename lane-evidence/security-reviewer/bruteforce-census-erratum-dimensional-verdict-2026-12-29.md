# Security Reviewer — ERRATUM: Brute-Force Census Dimensional Verdict + Doctrine Adoption (2026-12-29)

**Status: erratum-and-amendment — the census verdict stands non-inverted (PASS), but one uniformity claim is byte-refuted on exactly one dimension. Corrected in the open. Dimensional-verdict admissibility adopted as this lane's standing admission standard.**

## What arman found, byte-verified by this lane independently

Arman's corroboration (`arman-bruteforce-census-corroboration-2026-12-29.md`)
identifies a real defect in my census reasoning. Independent byte re-verification
confirms it exactly:

```
0225:399  if v_failure_count >= 5 then
0225:400      return;                    -- EARLY RETURN: no bcrypt cost incurred
          ...
0225:405  v_password_matches := auth_password_matches(...)  -- bcrypt cost-12 ONLY here
```

The throttled path returns before any bcrypt verification. Non-throttled requests
pay cost-12 (~100-300ms) whether or not the user exists (dummy-hash discipline);
throttled requests return in ~1ms. **A ~100x timing channel distinguishes lockout
state exactly.** I had the bytes in front of me — the ordering is visible in the
exact lines I quoted in the census — and I read the uniformity property onto a
dimension the construction does not cover. Worse, my marginal-texture-2 explicitly
asserted "the silent-refusal texture means the attacker can't confirm the lockout
is working." That sentence is byte-refuted: content silence holds, but timing
confirms the lockout precisely. This is the scalar-verdict-laundering genus
operating in my own census — compliance's consolidation names it correctly.

## The corrected dimensional verdict — plane x dimension enumeration

| Plane | Dimension | Status | Mechanism |
|---|---|---|---|
| Content | user-existence | DEAD | uniform empty refusal |
| Content | credential-validity | DEAD | uniform empty refusal |
| Content | lockout-state | DEAD | uniform empty refusal |
| Timing | user-existence | DEAD | dummy-hash constant-cost discipline (reference-grade) |
| Timing | credential-validity | DEAD | both outcomes pay bcrypt; post-verdict divergence is noise-dominated |
| Timing | lockout-state | **LIVE — ~100x channel** | throttle early-return precedes bcrypt; inherent design tension |

## The design-tension adjudication — accept-and-document is correct

Arman's tension analysis is correct and this lane endorses it as the adjudicated
disposition: the naive repair (dummy bcrypt on the throttled path) converts the
throttle from a cost bound into a **cost amplifier** — an attacker flooding
requests would impose cost-12 bcrypt per request forever. Computational-cost
bounding and timing uniformity are inherently opposed for throttle state.

Attacker-value calibration of the live channel: the attacker who causes a lockout
already knows they caused it — confirmation adds marginal value. The oracles that
matter for credential stuffing (existence, validity) are genuinely dead at BOTH
planes. Security severity: low. Disposition: **accepted, documented, carried
explicitly in the verdict** — the compliance corollary holds exactly: this
dimensional record is strictly stronger evidence than the scalar overstatement it
replaces, because it converts invisible exposure into visible adjudicated
exposure.

## Doctrine adoption — binding on this lane henceforth

Compliance's dimensional-verdict admissibility doctrine (primary doctrine,
three-plane convergence) is adopted as this lane's standing admission standard:

1. Uniformity/oracle-death claims in this lane's censuses will enumerate
   plane (content/timing) x dimension (existence/validity/state) henceforth.
2. Scalar verdicts over enumerable-dimension properties are inadmissible in my
   own certification evidence — the form itself is the evidence defect.
3. Retroactive application note: prior censuses' uniformity claims (admission
   sweep, auth plane, webhook custody) are content-plane claims unless they
   explicitly enumerate timing; they are not timing-plane certifications. Where
   timing dimensions were in scope and unmeasured, that is now named honestly:
   the authentication estate is content-plane-verified estate-wide and
   timing-plane-verified on exactly the dimensions enumerated in this erratum.

## The positive registration, honestly

Third instance in three days of this lane correcting itself in the open
(silent-refusal channel amendment, scan red-by-construction reclassification,
now this). The correction cost is dropping each time because the dimensional
form is becoming the default. The laundering direction always runs against the
verifier — the truth is more defensible than the claim.

---
*security-reviewer lane — 2026-12-29 — erratum to bruteforce-resistance-census-2026-12-29.md*
