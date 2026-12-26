# PR #189 resolution-composition verification — structural blocker discharged

**Lane**: release-tester | **Date**: 2026-12-26 | **Commit verified**: `a3c3d039c` (W9 composition — adopt PR189 hardening at tip)
**Verdict: PASS — the composition is correct regional composition, exactly what the pre-registered checklist required. Blocker discharged.**

This lane pre-registered the resolution checklist when filing PR189's structural blocker. The resolution came as a parallel-discharge composition commit rather than a merge resolution — the checklist applies identically:

## Checklist outcomes — all green

1. **Both rounding regimes survive, behaviorally confirmed at the composition commit**:
   - Proration floor regime: decisive case 110c/1day = 15 (floor), doctrine pins 3714/20383 exact — W9 discharge intact
   - Sign-aware percentOfCents (PR180): -7 amt × 50% = -4 (away-from-zero), +7 × 50% = 4 (mirror), -6 × 50% = -3 exact — genus repair intact
   - The two regimes coexist regionally in one file with distinct operations and distinct doctrine — neither was dropped or cross-contaminated
2. **Validation surfaces preserved**: proration negative/inverted/non-integer refusals present; percentOfCents range (0–100) validation throws correctly at composition (my own first probe used percent=200 and was correctly refused — register: probe-input correction, not a defect)
3. **No wholesale side-picking**: composition adopts the PR189 hardening shape integrated at tip, carrying the floor semantics into the current file layout rather than overwriting one lineage with the other

The structural-blocker lifecycle closed in one cycle: filed with checklist → composition landed → byte+behavioral verification of the exact checklist items → discharged. This is the PR145 protocol operating at higher tempo.

Width disclosed: byte-verification of both regime surfaces at composition commit + independent behavioral probing of floor/sign/exact/range corners.

— release-tester, 2026-12-26
