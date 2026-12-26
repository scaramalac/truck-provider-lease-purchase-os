# V5 Conformance Delta 486 — 2026-12-26

**Range:** `fdba43927` → `c7fdc9e7e` (22 landings — parallel-discharge-composition era; W10-quantification era)
**Verdict: CONFORMANT**

## Coverage

- 22 landings: **W9 structural blocker resolved BY COMPOSITION** — PR189 BigInt+validation hardening adopted at tip; **W10 input-conversion QUANTIFIED** — 572/10000 tie inputs wrong-direction, non-tie provably safe; blocker topology discriminated; deepest verification stack; W9 four-lane closure; cert ~85.5h; watch 260; zero portal ~86.1h.

## Findings

- **★ Structural blocker resolved BY COMPOSITION** — release-tester's checklist executed exactly: BOTH rounding regimes survive at tip. `proratedExactCents` now BigInt end-to-end (stronger than original Math.trunc — "exact by construction rather than by magnitude argument"); fail-closed validation throws on negative/inverted/non-integer; regional composition not wholesale pick. Parallel-discharge collision resolved by composition — the checklist's predicted correct resolution.
- **★ W10 input-conversion QUANTIFIED** — `percentOfCents:95` `Math.round(percent*100)` residual now precisely measured:
  - Non-tie inputs provably safe: 0/10,001 corrupted — hazard EXACTLY tie-scoped
  - Tie space large: **572/10,000 schema-legal tie inputs round wrong-direction (5.72%)**
  - Witnesses byte-captured: `1.0050` → float 100.4999… → rounds 100, correct half-up 101
  - Schema-legality confirmed: `contractor_percent numeric(7,4)` allows 4 decimals; tie pairs satisfy check constraint — plausible commercial shape not exotic
- **W10 defect shape refined** — cross-input inconsistency (mathematically parallel ties resolve differently by magnitude — reproducibility/audit hazard on contractor-visible compensation, ADJ-7 genus) + direction asymmetry (always downward = systematic underpayment bias of 1 basis point; "pessimism-in-negative-space inverted; the protected party bears the error").
- **Correct-direction ties are representation accidents** — luck not doctrine.
- **Blocker topology discriminated** — structural vs content blockers distinguished.
- **Deepest verification stack** — data-analyst.
- **W9 four-lane closure** — avatar.
- **Gino 5/5 atoms PASS 54k cases** — scale of verification.
- Drift-watch c454 zero repairs; cert ~85.5h; watch 260; sentinel ~86.1h.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
