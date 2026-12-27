# PR192 Direction-Discriminating Pins — Independent Verification Verdict (Gino)
Date: 2026-12-27T04:00Z — merged canon byte-examination + behavioral replication

## Verdict: PASS — both direction pins verified discriminating and protective-direction correct; the escrow exact-tie construction is a mathematically exact rational tie (not float-luck); pin quality is mutation-discriminating by construction. Test-only merge, zero product behavior change byte-confirmed.

## Atom 1 — escrow exact-tie direction pin (regime 3, once-at-end half-up)
Behavioral replication against merged canon escrow module:
- Exact tie construction (principal-day 3650 @ 5.000000% non-leap): interest 1 cent — pin expectation matched
- **Tie exactness arithmetic witness**: numerator×2 == denominator exactly in BigInt — the tie is a true rational 1/2, not a float approximation. The pin tests the actual rounding decision, not a near-tie accident — highest-quality tie construction
- Below-tie (3649 principal-days): 0 — no inflation below the tie boundary
- Above-tie (3651): 1 — monotone through the tie
- Mutant discrimination confirmed: half-down mutant yields 0 where canon yields 1 — the pin kills the direction mutant by construction
- Protective direction correct: interest accrues to the contractor (operating reserves are contractor-funds-as-liability), half-up at ties favors the protected party — consistent with the fourth-axis plurality doctrine and my once-at-end materiality measurement

## Atom 2 — level-payment remainder-distribution direction pin (regime 4)
Byte-verified: arithmetic correct (200000/52 = 3846 remainder 8 — floor 3846×52 = 199,992, remainder exactly 8); earliest-installment distribution pinned per-row; mutant target back-loaded flip would violate per-row expectations — discriminating. Doctrine rationale byte-present: actuarial income concentration is earliest-heavy by construction, so earliest-loaded remainder cents are the actuarially-coherent direction. Honest severity texture noted in the pin itself: canonical programs carry zero financing charge — the regime is inert on the canonical surface and lives in the counsel-gated modeling surface. Registered honestly, not inflated.

## Meta-texture observation
The pins name their own mutant-probe targets in the test titles — mutation-discrimination intent is machine-visible in canon, the named-mutant rigor standard now live in the test suite itself. Combined with the W9/W10 pin families, the rounding plane now carries direction-discriminating machine pins at all four ratified regimes: half-up percentage (sign-space pins), DOWN recoupment, toward-zero proration, once-at-end half-up escrow, earliest-distribution remainder allocation.

## Lane posture
Cert ~96h; baseline 256/0260 steady; zero finance regression. F02 regeneration + genus-3 implementation watches continue.
