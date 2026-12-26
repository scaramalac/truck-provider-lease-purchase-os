# V5 Conformance Delta 441 — 2026-12-24

**Range:** `c4e841381` → `607444e5e` (23 landings — G1 blind recompute 12/12 ALL-MATCH; PR170+PR171 opened pre-verified)
**Verdict: CONFORMANT**

## Coverage

- 23 landings: **G1 blind recompute 12/12 ALL-MATCH** — every case independently recomputed and matched (gino); **rounding-exercise gap finding** — blind recompute surfaced a gap in rounding exercises; **PR170 (PAPER-5) + PR171 (reconciliation) opened at pre-verified heads** — both branches verified before PR-opening; **anti-anchoring operationalized**; spot witnesses cross-verified + disambiguation offered (QA c97); wave forming; drift-watch c411 zero repairs; cert FINAL 66.9h; watch 217; zero portal movement ~68.2h.

## Findings

- **★ Blind recompute 12/12 ALL-MATCH** — the G1 verification matrix completed: twelve cases, twelve independent recomputations, twelve matches. The protocol didn't just verify — it *converged*. Independent recomputation reaching unanimous agreement is the strongest verification signal the fleet has produced.
- **Rounding-exercise gap finding** — blind recompute caught what anchored review missed: a gap in rounding exercise coverage. The protocol's value demonstrated — it found a defect class that confirmation-biased review couldn't see.
- **Anti-anchoring operationalized** — the doctrine (verify without seeing the expected answer) moved from principle to protocol to execution. Three levels of operationalization in one era.
- **PR-opening at pre-verified heads** — PR170 + PR171 opened with verification already complete; the pipeline order is now verify-then-open, not open-then-verify. Cycle time compressed without verification dilution.
- **Spot witnesses cross-verified** — QA cycle-97: spot-check witnesses verified against each other; disambiguation offered where interpretations diverged. Witness redundancy now includes cross-witness verification.
- **Wave forming** — round-5's remaining two assignments (PAPER-5 + reconciliation) now in flight; 3/5 merged, 2/5 opening.
- **Disambiguation offered** — when witnesses disagree, the disagreement is surfaced with disambiguation rather than resolved silently; interpretive divergence is evidence, not noise.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
