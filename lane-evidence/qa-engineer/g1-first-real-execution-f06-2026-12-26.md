# G1 First Real Execution — V5-F06 (qa-engineer, cycle-128)

## Verdict: CENT-EXACT MATCH, zero divergences

First execution of a golden fixture case against the real canon implementation (lib/settlements.ts calculateSettlement), 2026-12-26.

- expected: {"grossCompensationCents":201000,"withholdingCents":0,"netSettlementCents":201000}
- actual:   {"grossCompensationCents":201000,"withholdingCents":0,"netSettlementCents":201000}
- cent-divergences: [] (empty)
- engine: canon calculateSettlement, exact-cents BigInt arithmetic
- adapter mediation: fixture linehaulCents 268000 → grossLinehaulCents; percentageBasisPoints 7500 → contractorPercent 75 (exact float); all deduction fields zeroed; revenueProducingWorkAcceptedCompleted=true
- output mapping: contractorCompensationCents → grossCompensationCents; netSettlementCents → netSettlementCents; withholdingCents hardcoded 0

## Honest scope registration (what this evidence is NOT)
1. SINGLE-CASE evidence: F06 is the simplest executable case — exact division (268000×7500/10000 = 201000 exactly), zero deductions, positive inputs. The rounding path is NOT exercised; the waterfall is NOT exercised; deductions are NOT exercised.
2. withholdingCents is MAPPING-MANUFACTURED: the engine has no withholding concept; the adapter hardcodes 0 matching the fixture expectation. The key tests doctrine-consistency of domain modeling, not engine arithmetic.
3. Adapter mediation decisions are QA-authored and unreviewed: percent conversion, zero-field assembly, output key mapping are interpretation layers between doctrine and engine — themselves a divergence surface.
4. W-2 cases (F04) deliberately EXCLUDED: the engine is a contractor-settlement engine; using it as oracle for employee wages would be semantic overreach.
5. The prototype lives in the QA worktree as tests/unit/v5-golden-real-adapter-prototype.test.ts — experimental, not yet staged for canon review.

## What this evidence IS
- Proof of harness-engine impedance closure: the executor-harness-adapter-engine chain executes end-to-end against real canon code with cent-exact comparison.
- The first empirical data point of the three-way G1 structure: oracle (doctrine-derived, blind-recomputed) vs engine (real canon) — agreement on the executed surface.
- The method is now proven repeatable: each additional case requires only adapter wiring per case as engine surfaces exist.

## Next-case feasibility queue
- F04 w2-percentage: semantically blocked (contractor engine ≠ employee wages) — doctrine adjudication needed on whether percentage arithmetic alone is the test surface.
- F01/F02: blocked on genus-3 purchase-reserve surface (adjudicated cycle-127).
- F03/F05/F09/F10: blocked on exact-cents CPM engine absence.
- F07/F08/F11/F12: blocked on absent engine surfaces.
