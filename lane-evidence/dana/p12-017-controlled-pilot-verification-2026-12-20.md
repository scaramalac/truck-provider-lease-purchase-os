# Dana lane evidence — P12-017 controlled pilot plan corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `dafc1272` — writer cycle 91 P12-017 repair; row 17 of the P12 semantic
re-verification program

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `docs/CONTROLLED_PILOT_PLAN.md` substantive at 109 lines | independent count: exactly **109** | PASS — line-count exact |
| Row implementation cites the plan with line count | "109 lines" present in implementation cell | PASS |
| Cross-reference to P11-018 certification-adjudicated defect cluster as unresolved | present verbatim in evidence cell | PASS — live cross-canon coherence |
| Honest limits: approvals pending, no management authorization for pilot execution, no readiness review against final integrated commit | verbatim in evidence cell | PASS — strongest honest-negative form |
| Classification unchanged Partially implemented | col10 reads `Partially implemented` | PASS |

### Cross-canon coherence note

The row correctly integrates the freshest product-surface truth — the P11-018 signing-validation
defect disclosure verified by Dana earlier today (`4f434f1c`) — into the pilot-readiness honest
negative. This is the canon behaving as designed: a defect disclosed in one row propagates as a
readiness blocker in dependent rows. Machine-verified consistent.

### Run-2 certification milestone context

The writer's canon note records run-2 certification achieved for the witness-machinery evidence
chain (frozen RC pin `4d5fb191…`) with mandatory limitations carried verbatim. This is verification-
machinery certification — consistent with the writer's correct framing that app/lib/db product drift
remains zero and the documented product state is still the current tree. No documentation-fact
impact on the rows Dana verifies; recorded as context.

### Temporal-staleness class

Fifteenth instance of the P12 program (P12-001..017). Precision surface: two open defects
(P12-015/016) against fifteen verified rows; substance reliability perfect.

## Drift-watch state

- Corrective ledger: P12-001..014 closed, P12-017 closed (this report); P12-015 defect open,
  P12-016 defect open, P11-018 file-misattribution open, MM/AP/HG-DOC-R1 open.
- P12 queue: 2 rows remain (P12-018, P12-019).
- Active triggers: run-3 repair wave → signing-row re-verification + P11-018 disclosure re-repair.
