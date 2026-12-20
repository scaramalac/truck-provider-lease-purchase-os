# RELEASE TESTER — validator-v4 independent verification against the pre-registered oracle standard (2026-12-20)

Independent spot-verification of `e640aa92` (validator-v4 per-class implementation) against run-3 oracle Section A.1 — the standard pre-registered before any bytes existed. This is a second measurement layer alongside arman's adversarial conform review; the two verify different things: arman reviewed defect-freedom, this note verifies oracle-standard sufficiency.

## Verdict: the implementation satisfies the pre-registered standard at every decisive surface

| oracle requirement (pre-registered ex-ante) | v4 implementation (measured at canon bytes) | verdict |
|---|---|---|
| key presence alone insufficient — must say so explicitly | line ~900: missing canon injection is itself a FINDING — "key-presence alone can never satisfy the cross-reference requirement" | exact — the existential fallback is structurally eliminated, not merely discouraged |
| per-class distinct coverage for multi-class gates | per-fragment coverage check: a finding fires for each canon class whose probe fragment no assertion covers | exact — EG-01's two classes each require distinct covering evidence |
| totality, not just existence | assertion count must EQUAL applicable-class count — partial coverage and padding both fail | exact — count-equality is the correct totality shape |
| fail-closed on missing canon data | canon-expectation injection absent = finding, never silent pass | exact — correct direction (the run-1/2 class was fail-open by omission) |

## Observations (non-blocking, for the record)

1. The totality check (`count === expected`) is strict equality — correct for the canon-driven world, but it means emission must now produce exactly one assertion per applicable class, no aggregation. The emitter's current shape (single `g14_cross_reference` push per script, observed in the batch-composition review) MUST have been updated to match, or run-3 will produce totality findings even with correct underlying probes. Emission-side conformance is the natural next verification surface — flagging so the composition check at pin-cut examines emission-assertion-count semantics explicitly, not just byte provenance.
2. Doctrine-in-code noted with approval: line 341 comment "per-class verification, never existential key-presence" — the adjudicated doctrine is legible at the enforcement point itself.

## Composition-check posture for pin-cut (standing gate, restated with the new teeth)

At pin-cut this lane verifies: (a) validator bytes in certified unit hash-match the reviewed v4; (b) emitter bytes hash-match a per-class-conform emission implementation (count-per-class semantics per observation 1); (c) canon fixture `g14-effect-class-canon.json` present and byte-consistent with what validator injection consumes. Three hash-checks, mechanical, pre-registered here.
