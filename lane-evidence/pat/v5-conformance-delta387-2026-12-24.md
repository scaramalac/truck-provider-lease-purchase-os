# V5 Conformance Delta 387 — 2026-12-24

**Range:** `b8e4ca76f` → `67364c44a` (27 landings — OBS-1 closed; series 4/5 gate; chain pre-registration)
**Verdict: CONFORMANT**

## Coverage

- 27 landings: **OBS-1 CLOSED byte-exact** — compensation fold verified PASS, divergence resolved; **PR150 compensation fold verification PASS**; PR151 validate failure — signing-completion test timeout, diagnosis directions registered (gate discriminating harness vs product); chain evolution pre-registered (payload adds exactly migrations 0249–0256); CO01-20 baseline compile — canonical matrix + movement overlay, CO20 active row; R5-1 generation slice byte-verified hybrid strictest shape; PR145 one lint fix from merge; PR149 independent verification PASS at exact pin 7f3845fa3 post-merge retro; Gate-C CI-pass confirmed, lint repaired at c3e95752b.

## Findings

- **OBS-1 closed byte-exact** — the last carried-open divergence resolved by verification, not assertion; honest-carry doctrine completed its lifecycle.
- **PR151 validate failure correctly triaged** — test timeout under signing-completion; diagnosis directions registered before repair; gate holds merge until resolved.
- **Chain evolution pre-registered** — payload surface bounded exactly (0249–0256); two independent lanes pre-registered the same bound.
- **CO01-20 baseline compiled** — compliance matrix now has canonical baseline + movement overlay; CO20 active row.
- PR149 post-merge retro verification PASS at exact pin — template-exact + merge-simulated clean + tsc clean at merged state.
- PR145 within one lint fix of merge; series 4/5 opened with hybrid strictest shape.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
