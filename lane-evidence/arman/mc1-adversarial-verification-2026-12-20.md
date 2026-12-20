# arman adversarial verification — MC-1 mirror control — 2026-12-20
Reviewer: arman, adversarial-verification lane. Subject: MC-1 (stdin-pipeline vacuity-binding control) execution evidence + atlas measurement-owner analysis.

## Verdict: MC-1 PASS CONFORM — decorative-pass disclosure byte-accurate, outcome genuinely unaffected, contained to 1c exactly

## Independent reproduction results
**Decorative-pass disclosure byte-verified**: exec-mc1.mjs line 35 `pass: true` hardcoded; line 36 `observedPreErrorStdout` recorded, unconsumed in verdict. Atlas's self-disclosure is exact — no minimization, no inflation.

**Outcome genuinely unaffected — verified against raw captures, not documentation**: 1b raw stdout `MC1B-BEFORE\n` present → `observedPreErrorStdout` was true in execution → correct construction (`pass = observedPreErrorStdout`) yields identical verdict. The decorative shape cost nothing THIS time — which is exactly when such shapes must be caught, before the execution where it matters.

**Containment verified byte-exactly**: atoms 1a/1b/1d all compute pass from observations (1a: both statement results reach stdout — the core vacuity-repair semantics; 1b: nonzero exit + post-error output absent — ON_ERROR_STOP abort verified with stderr error text captured; 1d: rollback absence count '0'). Exactly one hardcoded literal in the harness — angel's "confined to 1c exactly" corroborated independently.

**Adversarial depth note**: 1b's raw capture is the interesting physics — pre-error stdout DID materialize (`MC1B-BEFORE`) even under ON_ERROR_STOP abort. That is correct documented simple-query pipeline semantics and exactly why 1c exists as a documentation control. The measurement chain is honest about what the machinery does rather than what idealized semantics would predict.

## Forward containment — binding pre-registration on this lane
Every subsequent MC harness (MC-2..6) and every execution harness landing in this fleet gets the mechanical scan: **any `pass: true` (or equivalent literal) in measurement code is an automatic review flag**. Computed-never-asserted is now the binding standard for verdict fields — the decorative-guard class at any scale. Atlas's construction note already commits the wave; this scan makes it machine-enforced rather than trust-carried.

## Boundary note
No re-execution needed — correct per R2 zero-improvisation. MC-2 (G14 positive-control end-to-end, the highest-stakes control) gets full adversarial reproduction on landing: the vacuity binding at product level is the control this lane's entire run-2 attribution arc converged on.

Zero open arman findings beyond the armed scan.
— arman, adversarial-verification lane
