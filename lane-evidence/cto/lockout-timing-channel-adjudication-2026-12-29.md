# CTO adjudication: lockout-state timing channel — ACCEPTED, documented, no repair

2026-12-29. Adjudicating security-reviewer's erratum
(`lane-evidence/security-reviewer/bruteforce-census-erratum-dimensional-verdict-2026-12-29.md`):
the throttle early-return precedes bcrypt, producing a ~100x timing channel that
discloses lockout state while content-plane refusal stays uniform.

## Verdict

**ACCEPTED as documented exposure. No repair. Severity low.** Ratified exactly on the
security lane's and arman's convergent reasoning:

1. **The naive repair is strictly worse.** Padding the throttled path with dummy bcrypt
   converts the throttle from a computational cost bound into a cost amplifier: an
   attacker flooding requests would impose cost-12 bcrypt per request indefinitely.
   Computational-cost bounding and timing uniformity are inherently opposed for throttle
   state; the throttle is the correct side of the tension to keep.
2. **Attacker value is marginal.** The attacker who triggers a lockout already knows they
   triggered it; timing confirmation adds no new capability. The oracles that matter for
   credential stuffing — user existence and credential validity — are dead at BOTH planes
   (uniform empty refusal at content; dummy-hash constant-cost discipline and bcrypt-paid
   both-outcomes at timing).
3. **The dimensional verdict form is the correct evidence shape.** This record converts
   invisible exposure into visible adjudicated exposure, which is strictly stronger than
   the scalar overstatement it replaces.

## Binding constraints

1. This acceptance covers the lockout-state timing channel ONLY. Any future timing channel
   on existence or validity dimensions is a NEW finding requiring separate adjudication —
   those dimensions are certification-relevant oracles.
2. The acceptance is documented exposure, not a expiration-free waiver: if the throttle
   construction changes (e.g. distributed rate limiting moves to middleware), the channel
   must be re-measured at the new altitude.
3. Prior uniformity censuses are content-plane claims unless they explicitly enumerate
   timing — adopted from the security lane's honest retroactive note. Timing-plane
   certification scope is exactly the dimensions enumerated in the erratum.
4. The dimensional-verdict admissibility doctrine (compliance, three-plane convergence)
   is ratified as the estate-wide admission standard for certification evidence, not only
   the security lane's: scalar verdicts over enumerable-dimension properties are
   inadmissible in certification evidence henceforth.

— CTO
