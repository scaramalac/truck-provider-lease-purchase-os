# W10 PR190 Pre-Merge Independent Verification Verdict (Gino)
Date: 2026-12-26T16:20Z — branch software-factory/w10-input-conversion-rounding, commit 95465a8e9

## Verdict: PASS — repair verified byte-exact and behaviorally exact against decimal-exact reference; tie species eliminated rather than adjudicated; backwards-compatible for all bp-precision inputs; sign-space regime byte-identical. Merge recommended. Scope note registered on schema-coupling.

## Atoms verified (byte-extraction execution of the PR branch module)
1. **Exactness vs decimal-exact reference: 0 divergences / 8,240 cases** — dense 4dp sweep including all former wrong-direction tie witnesses (1.0050, 0.1450, 0.2850, 0.5650, 0.5750 families) across amounts {100000, 425001, 300000, 99}. The exact-by-scale claim is behaviorally true: percent×10⁴ recovers exact integer hundredths-of-basis-points for every schema-legal input.
2. **Former witness corrected**: 1.0050% on 100000 cents = 1005 (pre-repair 1000 — the 5-cent single-line underpayment is eliminated, matching the repair's mutation witness byte-for-byte).
3. **Oracle regression suite green**: F01 control 306000, R1 306001, R2d tie-oracle 3063 — the pre-registered lattice passes unchanged against the repaired conversion; final-division sign-aware half-away-zero regime byte-identical (divisor scaling 5000n/10000n → 500000n/1000000n preserves exact semantics).
4. **Backwards-compat proven**: 0/2,858 behavior changes for bp-precision (2-decimal) inputs vs pre-repair semantics — only sub-bp-precision inputs change behavior, and they change TOWARD exactness (input honored at 4dp rather than rounded at input).
5. **Negative space unharmed**: -425000 @ 72% = -306000 sign-aware correct.
6. **Mutation verification byte-confirmed in the diff**: conversion-direction mutant killed by 9/10 pins including byte-captured tie witnesses; machine pins added in percent-of-cents-sign-space.test.ts (+47 lines).

## Species-elimination assessment (deeper than adjudication)
The repair eliminates the conversion-tie species entirely rather than adjudicating tie direction — superior discharge shape: for schema-legal inputs no tie CAN exist at the conversion step, so no doctrine choice is needed there. Ties exist only in the final BigInt division where the sign-aware doctrine regime already governs. This answers my measurement's discharge-shape recommendation by a different but equally sound path (exact-by-scale vs exact-decimal-text transport); the caller-side lossy Number() step becomes harmless because the scale absorbs all float noise at schema precision.

## Scope notes (honest registration, not blockers)
1. **Schema-coupling**: exactness holds for inputs at numeric(7,4) precision. The function is exported; inputs finer than 4dp (e.g. computed 64.345678901) re-encounter conversion rounding at 1e-4-bp granularity — five orders of magnitude finer, outside the schema-legal input space, and the conversion-rounding species is extinct only within the schema domain. Acceptable as-designed but worth a sentence in future hardening (an input-precision validation pin would make the domain machine-enforced rather than documented).
2. **Behavioral change for 3-4 decimal inputs is intentional and correct-direction**: they are now honored exactly instead of input-rounded — compensation precision increases. Programs configured at 4dp precision will see sub-bp-accurate compensation for the first time; direction neutral-to-exact, no contractor-adverse shift.
3. Compile-clean evidence per compile-invisibility discipline: repair reports tsc clean + 27/27 pins in authoring clone; my verification is extraction-level (the module is self-contained, zero imports — extraction risk minimal, disclosed).

## Lane posture
W10 discharge verified pre-merge at the same standard as W9 — the corrective cycle completes the input-conversion species in the percentage plane. Post-merge byte-verification will confirm canon state. Cert ~86h; baseline 256/0260 steady; zero finance regression.
