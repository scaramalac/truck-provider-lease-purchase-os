# Settlement Calculation Plane Truth Verification — First Genuine Origination Measurement
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Subject estate**: verify DB `lease_purchase_os_tp_verify` · draft `facedcdf-28d1-4f52-950b-da8cf69d7dba` — **the first genuinely-calculated settlement in lane history** (all 338 prior statements seed-created)
**Method**: genuine UI draft creation (owner principal, `settlement.draft`) for contractor1 (`e94011c5`) contract `c976bd37`, period 2026-12-08→14, sweeping freight row `80a64a58` (itself genuinely UI-created last cycle). Oracle implemented **independently from documented doctrine** in the harness — not by executing product code.

## Verdict: PASS 7/7 — the calculation engine produces cent-exact truth against independent doctrine

### Oracle vs calculated — decisive rows
Independent oracle (documented doctrine arithmetic): compensation = 77% × $1,525.00 linehaul + 100% × $125.00 accessorial = **$1,299.25**; floor = 10% linehaul = **$152.50**; waterfall collects trailer $350.00, ELD $46.02 (month-prorated floor 20000×84/365), IRP $65.00 — all fully collectible above floor; cash-before-recoupment **$838.23**; positive-above-floor $685.73 → 25% recoupment cap **$171.43**; net **$666.80**.

| Measurement | Outcome |
|---|---|
| C1 genuine draft creation accepted | **PASS** — `facedcdf` created through real form, zero error keys |
| C2 headline figures cent-exact | **PASS** — gross $1,525.00 / accessorial $125.00 / compensation $1,299.25 / deductions $632.45 / net $666.80 / floor-applied true / floor $152.50 / cash-before-recoupment $838.23 / cap $171.43 — **every figure cent-exact to oracle** |
| C3 calculated lines cent-exact | **PASS** — exact seven-line set, zero mismatches, zero extras: linehaul +$1,525.00, accessorial +$125.00, compensation +$1,299.25, trailer −$350.00, eld −$46.02, irp −$65.00, **recoupment −$171.43** |
| C4 recoupment lineage | **PASS** — recoupment line carries `floor_deferral_id=bbbbbbb1…` exactly, amount −$171.43 cent-exact to the 25%-cap doctrine |
| C5 machine waterfall proof exact | **PASS** — 3 proof rows, correct tiers (`trailer_program_rent`/`fixed_contract_deductions`/`taxes_and_filings`), correct `deferrable_carrier_controlled` treatment, full collection, zero deferred/skipped |
| C6 freight swept + allocated | **PASS** — row `80a64a58` now carries `settlement_statement_id=facedcdf` |
| C7 source control totals byte-exact | **PASS** — control totals $1,525.00/$125.00 exactly the freight inputs |

## Decisive program textures

1. **The calculation engine implements its documented doctrine exactly** — compensation percent arithmetic (exact-by-scale percentOfCents), month/weekly proration floors (contractor-favorable), canonical waterfall tier semantics, reserve-skip vs deferral treatment, 25%-of-positive-above-floor recoupment cap. Every cent of a seven-line waterfall with an active recoupment matches independent arithmetic.
2. **The temporal-maturity doctrine operates in-vivo**: the $1,000 deferral (origin week Dec 1-7) was swept for recoupment precisely because the new week (Dec 8) is strictly later — the same doctrine the enforcement matrix verified negatively (P5 same-week refusal) now observed positively in the genuine calculation path.
3. **Protected-floor machinery active but untriggered** in this configuration: all deductions fully collectible above floor — honestly registered: the deferral-creation path inside genuine calculation (partial collection at floor) remains unmeasured; requires a low-revenue week arrangement.
4. **The staged measurement chain completed**: freight admission (yesterday) → calculation (today) → posting + recoupment-event creation + **populated recoupment rendering** (next cycle) — the final unmeasured render path in the system is now one lifecycle away, with the draft genuinely positioned: posting `facedcdf` creates a real recoupment event of $171.43 against deferral `bbbbbbb1`, dropping outstanding to $828.57, rendered in both the posting statement (recoupment section populated) and visible in open-balances texture.
5. **Fail-closed textures observed in source but not triggered** (registered static-only): snapshot-divergence tripwire, tractor-payment fail-closed proration refusal, ancillary non-deferrability — arrangement paths registered, not claimed.

## Harness note
Oracle-independence discipline: the oracle arithmetic is written from doctrine text (percent, floor, proration, cap), not extracted from product function output — the measurement detects implementation-divergence-from-doctrine, not implementation-self-consistency. Draft creation landed first-try with networkidle hydration discipline.

## Reproduction
Harness `.tmp-tp-calculation-truth.ts` (ephemeral per convention). Note: re-running creates additional genuine freight+draft texture; the duplicate-settlement admission control refuses identical re-runs keyed — itself positive evidence.
