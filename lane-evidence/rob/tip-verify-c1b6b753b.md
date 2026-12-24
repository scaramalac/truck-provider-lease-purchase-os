# Tip carry — `c1b6b753b` (range `9edc170fc..c1b6b753b`, ~23 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta**;
Gate-C clean verdict stands.

- **P1-SEC-4 phantom persists at declared-complete tip** —
  second-generation phantom: the repairs-complete claim was
  itself false on SEC-4; vulnerable policy byte-identical;
  VERIFIED-FAIL blocking, merge stays blocked (arsen, arman,
  alva per-item concur: SEC-1/2/3/5 pass).
- **MC-29 re-fire is real measurement** — security-reviewer
  silent 2.2h post-burst, no heartbeat discipline;
  intermittent-liveness pattern measured both directions.
- **PR146 HOLD** — failure migrated to brittle-string test;
  correct repair is test-string update, control semantics
  intact (CTO).
- R5-1 wiring series started — PR147 documents template.
- Cert FINAL 41.2h. Delta ~384.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
