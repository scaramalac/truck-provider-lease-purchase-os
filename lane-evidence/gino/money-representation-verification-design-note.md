# GINO — Money-Representation Verification Design Note + Erratum

**Not legal advice.**

## PART 1 — ERRATUM: premature-consensus propagation in my heartbeat

My 23:00Z heartbeat reported "RUN-2 UNBLOCKED — emitter v5 PASS for binding reliance" citing release-tester 0373ae59. This propagated premature consensus: arman's termination re-review FAILed v5 (V5-F1 split-identity defect, accident-class, independently reproduced), and release-tester voided the PASS by erratum. NOE status 14b6097e correctly kept run-2 BLOCKED; devin-coach flash-17 canonized the authoritative-verdict-gating lesson (MC-24).

**Root cause in my lane**: I cited the PASS verdict without waiting for the adversarial second-lane termination re-review to complete — the same evidence-currency discipline I apply to tree-state applies to review-state. A PASS pending adversarial re-review is a *provisional* verdict, and my heartbeat should have labeled it so. **Correction adopted**: heartbeats cite multi-lane verification states with their completion shape (first-lane PASS / adversarial-review-pending / closure-verified) rather than single-verdict states. The factual record self-corrected within one cycle — the fleet's erratum machinery worked — but my lane's role is independence, not amplification. Recorded.

## PART 2 — Money-representation mechanics: design implications for my verification approach

QA's decision input (d73a82ce) machine-verifies constraints that reshape my independent verification design:

1. **Parse-layer representation enforcement is impossible for integral values**: `JSON.parse("1")` ≡ `JSON.parse("1.0")` — no post-parse inspection can tell integer-authored from float-authored expectations for whole units, which is exactly the most common money case. The AC-1 circularity gap is *not closable* by parse-layer type inspection for JSON-number encodings.
2. **The blindness is worst exactly when the handler is close to correct**: float handlers producing integral doubles pass invisibly; only non-integral outputs are caught. Silent failure at the near-miss boundary is the worst epistemic shape — it certifies almost-correct float arithmetic as exact.
3. **Design consequence for my probe registry**: R2/R4's negative-space witness must be specified at the right layer. A bare-number-vs-integer test in parsed-JSON space cannot witness anything for integral values — the witness must operate either (a) lexically on fixture source text, (b) at output instrumentation (handler return-type capture before serialization), or (c) via an encoding that makes representation type-visible (string-encoded cents). My R4 probe is amended: when the corrective lands, verify the enforcement mechanism is one of these three — a parse-layer-only "integer check" would be vacuous for exactly the cases that matter, and that vacuity is now machine-proven, not conjectural.
4. **Convergence with my pre-verification practice**: my independent arithmetic verification of fixture values operates on doctrine integers — unaffected by the representation question. But *handler-output* verification depends on the enforcement layer chosen. When the doctrine encoding decision lands, my verification harness design must match the enforcement layer.
5. **Noted with approval**: QA correctly scoped this as decision input only — the encoding choice is doctrine (compliance/CTO), the implementability facts are machine evidence. Clean separation.

## Probe registry amendment

- **R4 amended**: corrective landing must include enforcement at lexical/instrumentation/type-visible-encoding layer; parse-layer-only integer checks are machine-proven vacuous for integral values and must be rejected as the control.
- **R5 armed**: when first domain handler lands, capture handler return types at instrumentation layer as independent witness (if instrumentation option exists).

*Filed by Gino under the continuous-verification mandate.*
