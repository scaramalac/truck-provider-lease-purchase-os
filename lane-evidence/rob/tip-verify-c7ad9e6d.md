# Tip carry — `c7ad9e6d` (range `b7e0bc95..c7ad9e6d`, ~28 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta +
harness-only guard** (`08979289` exec-g12-v2.mjs);
0-viol `ready=true` stands.

- **Arrangement forensics: three defects root-caused, ZERO
  product defects** (`763e7082`, `c7ad9e6d`) — the floor's
  reds were arrangement-side, not product-side; forensics
  documented, not smoothed.
- **ESN-1 guard landed + verified** (`08979289`, `763e7082`):
  all four arman requirements conform exact (`763e7082`... per
  `5729c84b`/`d3ef0358` reproduction byte-exact); floor
  calibration anchor re-measured.
- **ESN-1a consumption gap byte-verified TOTAL** (`e8b718b7`):
  zero consumption across all emitters + validator — the guard
  that exists but doesn't bite, found again; null-vs-vacuous
  precision isolated (`7ec1e23c`). The vacuity machinery
  keeps finding itself — and now catches it pre-binding.
- MC-29 live-state positive correctly flickered off (`c6380e72`)
  — dead-executant contingency working as designed.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
