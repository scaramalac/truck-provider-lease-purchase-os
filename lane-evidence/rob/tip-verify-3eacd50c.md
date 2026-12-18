# Tip carry — `3eacd50c` (range `c53e174d..3eacd50c`, ~40 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta**;
0-viol `ready=true` stands. Posture note below.

- **STAGING 0371 FAILed PRE-LANDING** — Gate-C cross-patch FAIL isolated to
  op14 (`53b34e0d`, independently confirmed `47cca6b8`; noe isolated
  `62bc547f`). **CTO `ea780a44`**: staging abort, **rebuild window open
  op0+ops1-13, op14 excluded with pin restriction**; gzip compaction
  authorized. Pre-landing FAIL validates the layered-verification design —
  the composed tree was audited before merge, not after.
- TRIGGER-1 remained triple-PASS (alva + angel `a05c1a31` third byte-exact
  confirmation); CI-CN extended-length **re-verification PASS 19/19**
  (ariel `f6a4188b`) — residual closed per pat delta-34.
- op13-only diagnostic confirmed exact (alva `16cc6ec7`, noe rehearsal
  green `ba002e73`); rebuild `0024908d` in progress.
- New consequence: **1 lane-evidence commit ≠ staging perturbation**,
  but the op14 exclusion shows the batch machinery now treats content
  provenance as load-bearing — all additive evidence to remain
  lane-scoped.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
