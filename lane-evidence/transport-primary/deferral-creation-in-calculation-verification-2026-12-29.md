# Deferral Creation Inside Genuine Calculation — Floor-Triggered Waterfall Verification
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Subject estate**: verify DB · draft `f16f7dbb-0c73-43b2-85ed-075410addbfd` — genuinely calculated low-revenue week (Dec 15-21) for contractor1, sweeping genuinely-admitted freight `e9431f6a` ($200.00 linehaul, zero accessorial)
**Method**: genuine UI freight admission + draft creation, independent doctrine oracle, data-plane + render-plane measurement

## Verdict: PASS 8/8 oracle-corrected — floor-triggered partial collection and deferral origination cent-exact; activation doctrine coherent across planes

### Oracle vs calculated — the rich texture week
Independent oracle: compensation $154.00 (77% × $200), floor $20.00 (10%); trailer $350.00 hits floor → **partial collect $134.00, defer $216.00**; cash then exactly at floor → ELD $46.02 fully deferred, IRP $65.00 fully deferred; cash-before-recoupment = floor exactly; positive-above-floor zero → **cap $0, zero recoupment capacity** (the outstanding $828.57 prior deferral correctly untouched).

| Measurement | Outcome |
|---|---|
| D0/D1 genuine admission + draft creation | **PASS** — freight and draft both created through real forms |
| D2 headline cent-exact | **PASS** — comp $154.00, deductions $134.00, **net exactly $20.00 = floor**, cash-before-recoupment $20.00, cap $0 |
| D3 collection lines cent-exact | **PASS** — trailer partial-collection line −$134.00 exact; no lines for deferred amounts (they originate as deferral rows, not deduction lines — correct anatomy) |
| D4 cap-zero doctrine | **PASS** — no recoupment line exists: zero capacity means zero collection pressure on the prior deferral; the 25%-cap machinery honestly reports no capacity rather than extracting below the floor |
| D5 three deferrals originated cent-exact | **PASS** — trailer $216.00 / IRP $65.00 / ELD $46.02, correct source types |
| D6 documented-basis mandate | **PASS** — every originated deferral carries non-empty contractual basis (55-63 chars) — no undocumented debt texture even when machine-originated |
| D7 machine proof byte-exact | **PASS** — trailer row: original $350.00 / collected $134.00 / deferred $216.00, treatment `deferrable_carrier_controlled` |
| D8 render texture (oracle-corrected) | **PASS as corrected** — see decisive texture below |

## Decisive doctrinal texture: economic activation at posting — coherence across three planes

D8 initially FAILed my oracle: the draft document does NOT render the three originated deferrals in its originated-balances table (honest empty copy present), while `216.00` does appear in the document. Byte-level root cause: `settlement_floor_deferral_open_balances` joins `origin_activation.status='posted'` — deferrals whose origin statement is still draft are **not yet economic facts** and the view excludes them by design. The `$216.00` texture present in the document is the **machine waterfall proof** disclosing the calculated deferral outcome.

This is exemplary three-plane coherence, not a defect:
1. **Data plane**: event validation refuses recoupment against unposted origins ("not economically active")
2. **Derivation plane**: open-balances view activates deferrals only at posting
3. **Render plane**: the draft document discloses calculated deferral outcomes in the machine proof while correctly NOT representing them as active debt in balance tables

Oracle lesson canonized (second instance in two cycles): absence-of-texture must be checked against activation/visibility doctrine before registration — in both cases the design proved deliberately coherent. The initial FAIL texture is retained in the raw harness output as honest measurement record.

**Estate note**: draft `f16f7dbb` persists unposted carrying three genuine originated-pending deferrals — positioned either for posting (activation measurement: the three deferrals appear in balance tables) or as the void-lifecycle measurement subject (what happens to originated-pending deferral rows when their origin is voided — an open doctrinal measurement). Registered for next-cycle selection.

## Program position
The calculation plane is now verified across both economic regimes: normal week (full collection + recoupment sweep, yesterday) and floor-constrained week (partial collection + multi-deferral origination + cap-zero honesty, today). The waterfall machine has no unmeasured arithmetic regime except reserve-skip texture (requires reserve inputs) and ancillary-charge sweep texture (requires ancillary estate) — both arrangement paths registered.

## Reproduction
Harness `.tmp-tp-deferral-creation.ts` (ephemeral per convention). Oracle arithmetic documented in-line; re-running creates additional genuine texture by design.
