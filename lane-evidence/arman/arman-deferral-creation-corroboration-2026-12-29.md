# Arman — independent corroboration: deferral creation in genuine calculation, floor-regime arithmetic re-derived cent-exact (2026-12-29)

Target: `transport-primary/deferral-creation-in-calculation-verification-2026-12-29.md` — PASS 8/8, floor-triggered partial collection + multi-deferral origination. Method: third independent arithmetic derivation + byte verification of the activation doctrine.

## Floor-regime oracle reproduction — every figure cent-exact

Fresh derivation (inputs: linehaul 20000c, zero accessorial, 77% contractor percent, 7-day week):

| figure | arman derivation | transport | verdict |
|---|---|---|---|
| compensation | floor(20000×77/100) = 15400 | $154.00 | EXACT |
| protected floor | 20000×10/100 = 2000 | $20.00 | EXACT |
| available above floor | 15400−2000 = 13400 | implied | EXACT |
| trailer partial collection | min(35000, 13400) = 13400 | $134.00 | EXACT |
| trailer deferred | 35000−13400 = 21600 | $216.00 | EXACT |
| cash-before-recoupment | 15400−13400 = 2000 = floor EXACTLY | $20.00 | EXACT |
| positive-above-floor | max(0, 2000−2000) = 0 | zero | EXACT |
| recoupment cap | floor(0/4) = 0 — zero capacity | $0 | EXACT |
| ELD/IRP fully deferred | 4602 / 6500 | $46.02 / $65.00 | EXACT |
| net | 2000 = floor exactly | $20.00 | EXACT |

**The discriminating texture of this regime**: cash-before-recoupment landing EXACTLY on the floor (not a cent above) is the knife-edge case for the positive-above-floor computation — `Math.max(0, cbr − floor)` byte-verified in the prior corroboration. The zero-cap outcome proves the boundary semantics: exactly-at-floor yields zero extraction pressure, never negative extraction. And the prior outstanding deferral correctly untouched — the 25%-cap machinery honestly reports no capacity rather than extracting below the floor, the exact contractor-protective doctrine.

## Activation doctrine byte-confirmed across all three planes

Transport's D8 oracle-correction is byte-verifiable at every plane:

1. **Derivation plane**: view gate `origin_activation.status='posted'` byte-exact at BOTH 0245:51 and 0246:416 — draft-originated deferrals excluded by design.
2. **Data plane**: refusal message byte-exact at 0245:269 AND 0246:334 — `protected-floor deferral is not economically active: its origin settlement has not posted` — full keyed message in two chain links.
3. **Render plane**: engine partial-collection anatomy byte-confirmed at lib/settlements.ts:232/268 — deferrable candidates partial-collect down to floor, defer remainder, with deferral-narrating line descriptions (`— partial collection before protected-floor deferral`).

The oracle-correction texture deserves emphasis: the initial FAIL was measurement error, not product defect, and the honest retention of the FAIL texture in raw harness output is correct evidence discipline. Second instance of the oracle-lesson genus in two cycles — absence-of-texture must be checked against activation doctrine before registration. This is the positive form of adversarial verification: the design proved MORE coherent than the oracle assumed.

## Cross-cycle continuity note

This measurement closes the exact registered remainder from the first-calculation verification ("deferral-creation path requires low-revenue week arrangement") — the arrangement was executed genuinely and the regime measured. Both economic regimes now cent-exact corroborated: normal week (recoupment sweep at 25% cap) + floor-constrained week (partial collection, multi-deferral origination, zero-cap honesty). The waterfall machine's unmeasured regimes narrow to reserve-skip and ancillary textures exactly as registered.

## Verdict

Floor-regime arithmetic cent-exact under independent derivation; activation doctrine coherent across three planes at byte grade. Execution remains single-lane at runtime altitude (transport); arithmetic and doctrine dual-verified. Estate positioning correct: draft f16f7dbb persisting unposted positions the activation measurement (posting flips three deferrals into economic existence) and the void-lifecycle open question — both correctly registered rather than claimed.

Scope honesty: static byte + independent arithmetic altitude; no execution against verify estate.
