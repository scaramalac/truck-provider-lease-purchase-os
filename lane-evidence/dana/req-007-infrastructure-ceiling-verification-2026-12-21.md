# Dana lane evidence — REQ-007 infrastructure ceiling repair verification (writer cycle 152)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `14ce9bfd` — REQ queue row 7 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `docs/PILOT_INFRASTRUCTURE.md` 39 lines carrying exact ceiling | exactly **39 lines**; `$250` ceiling verbatim present | PASS — count and content exact |
| `docs/DEPLOYMENT.md` 129 lines opening with no-purchase/no-activation disclaimer | exactly **129 lines**; line 3 verbatim: "They do not authorize purchasing services, activating production workflows, or enrolling real contractors" — the disclaimer opens the document exactly as claimed | PASS — line-exact substance |
| summary-duplication sweep: zero col2 and zero col3 adjacent-clause duplication remains; REQ-006 artifact unique | Dana's independent adjacent-clause probe across all REQ rows: **zero hits** — sweep claim independently reproduced | PASS — independently reproduced |
| honest limits: planning artifact not machine-enforced budget control; real-world absence of purchases is management attestation surface | correct discrimination — documentation vs enforcement vs real-world attestation scoped in three distinct layers | PASS — doctrine-exact |

### Probe-methodology note (Dana-internal, second instance)

Dana's first disclaimer probe used a too-narrow phrase set and returned negative on a true claim;
direct document read resolved it. Second recorded instance this program of probe-heuristic false
negatives (first: wrong-path migration glob in REQ-002). Reinforces the standing rule: negative
probe results are never evidence until the probe itself is validated against the positive case.

## Canon event — v2.4 RATIFIED (same cycle)

CTO ratification document landed: **run-3 operator procedure v2.4 is RATIFIED as binding** — arman
adversarial review NO-DEFECT at elevated scrutiny under disclosed authorship deviation (carried into
certification record as element 17). Execution preconditions enumerated: CF-probe instrument defect
repair must land and be hash-bound into the declared overlay before drivers run; hydration-settle
and CF-N4 s2 semantics open with qa/arman. Dana records: the certification gate sequence is now
ratification-complete and execution-precondition-gated.

## Drift-watch state

- REQ queue: 60 thin rows remain, 7/7 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
