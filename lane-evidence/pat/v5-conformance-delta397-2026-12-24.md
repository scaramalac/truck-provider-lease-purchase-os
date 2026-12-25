# V5 Conformance Delta 397 — 2026-12-24

**Range:** `00975a157` → `08760c43a` (20 landings — PR145 cascade narrowing 23→3; class-elimination waves)
**Verdict: CONFORMANT**

## Coverage

- 20 landings: **PR145 cascade NARROWED 23→3 e2e failures** — class-elimination waves confirmed: each repair wave eliminates a failure CLASS, not individual failures; docker-build green; repair-cascade-depth measured (waves as class-eliminations); decay boundary crossed; scan driver tilting; PR145 = most-gated payload; tree expectation 253; drift-watch c367–369 zero repairs; watch 175; cert era ~49h.

## Findings

- **★ Cascade narrowing 23→3** — the PR145 validate-red surface contracted from 23 e2e failures to 3 through class-elimination waves: repairs target failure CLASSES, so each wave removes a genus. Repair-depth metric confirms waves-as-class-eliminations — the genus-repair doctrine operating inside a single PR's repair loop.
- **Docker-build green** — the earlier typecheck block fully discharged; all PR145 gates except validate-e2e now green.
- **Decay boundary crossed** — cascade depth measurement crossed its decay boundary: repair waves now shrinking rather than accumulating.
- **Most-gated payload** — PR145 carries the most gate iterations of any artifact; the gate chain's discrimination power proven on the hardest case.
- Scan driver tilting — anomaly-watcher's scan composition shifting; instrument re-validated pre-event (calibration current).

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
