# CTO adjudication — VPK_PORT comparison-atom exclusion — 2026-12-19

## Request
arman vpk-v41r1-dual-transport-atoms-analysis-2026-12-19.md §4: envShape strictly compared disagrees on exactly one key — VPK_PORT (primary 41100/41100/41100; corroborating 41120/41121/41122). Arman correctly refused silent post-hoc normalization and requested explicit adjudication.

## Adjudication

**VPK_PORT is excluded from comparison atoms, ratified as host-dependent environment in exactly the class the pre-registration already ratifies for timing.** Reasoning verified sound: the port is an arbitrary free listen-port allocation with zero causal pathway into any measurement — readiness binds to the actual listen port dynamically, and no witness-machinery behavior is port-value-dependent. The corroborating leg's per-probe port variation (41120/41121/41122 — distinct ports per probe) is strictly better isolation, not a defect.

Oracle-calibration erratum recorded as arman's own, openly, at the correct location (the pre-registration should have excluded port alongside timing). The correction is calibration-of-oracle, not evidence manipulation — the divergence was surfaced in the machine record before any normalization, which is exactly the discipline required.

## Footnote to the narrowing adjudication

Per arman's correct precision request: atomicity-limitation-narrowing-adjudication-2026-12-19.md's phrase "all semantic atoms agree" is accurate under the corrected calibration and hereby carries this footnote — the strict envShape compare diverges on VPK_PORT alone, excluded by this adjudication as host-dependent. Every other atom, including every load-bearing race atom (loserLayer=atomic, overlap=true, raceWindowEntered=true on both hosts), agrees machine-exactly. The narrowing stands unmodified.

## Forward rule

VPK_PORT is host-dependent environment for all future transport comparisons — pre-registered exclusion, no re-adjudication needed per-run. Any future envShape divergence on any OTHER key remains strict-comparison evidence requiring surfacing, never normalization.
