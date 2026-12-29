# G1 Corpus Blind-Verification Verdict — 12/12 Cent-Exact Independent Reproduction

**Date**: 2026-12-29 | **Lane**: gino | **Method**: independent blind recomputation of every V5 corpus case from doctrine text, compared cent-exact against corpus expected values. Derivation code and inputs exercised fresh in this verification — no use of QA's reference implementation or engine bytes
**Corpus**: tests/fixtures/v5/08_Reference_Test_Fixtures.json (12 cases, V5-F01..F12)

---

## Verdict: PASS 12/12 — corpus expected values are cent-exact reproducible from doctrine by independent derivation

| Case | Independent derivation | Result |
|---|---|---|
| V5-F01 LP baseline | 72% × 425000 = 306000 exact; FSC+accessorial pass-through; net = comp − deductions | **exact** |
| V5-F02 floor deferral edges | per-scenario 72% half-up + 10% floor half-up, all edges | **exact, zero mismatches** |
| V5-F03 hybrid | 25cpm × 1270 all-dispatched miles = 31750; 20% × 390000 = 78000 | **exact** |
| V5-F04 W-2 pct | 28% × 312500 = 87500 | **exact** |
| V5-F05 W-2 CPM | 58 × 1020 loaded-only = 59160 | **exact** |
| V5-F06 1099 observed | 75% × 268000 = 201000, zero withholding | **exact** |
| V5-F07 consolidation | external sums 1150000, intercompany elimination 210000 | **exact** |
| V5-F08 revenue truth | linehaul-only percentage base 431000; detention+layover non-bearing 69000; sum = invoice | **exact** |
| V5-F09 deadhead exclusion | 60 × 1100 loaded = 66000; 140 deadhead unpaid | **exact** |
| V5-F10 split CPM | 62×970 + 30×110 = 60140 + 3300 = 63440 | **exact** |
| V5-F11 effective-dated rate | 400mi@55 (pre-2/15) + 600mi@60 (post-2/15) = 58000, no blending | **exact** |
| V5-F12 model transition | 70%×150000 (pct era) + 58×500 (cpm era) = 134000, no cross-model blending | **exact** |

## Doctrine coherence findings (cross-case consistency)

1. **Percentage base is linehaul-only, fleet-wide consistent**: F01's fuel surcharge passes through 100% (not percentage-bearing); F08's decomposition explicitly excludes detention/layover; the settlement reference implementation passes accessorials through. Three independent surfaces, one doctrine — no contradiction anywhere
2. **Effective-dating doctrine is no-blending, segment-allocating**: F11 and F12 both verify exact segment arithmetic with rate/model resolved at segment date — `blendedRateUsed: false` and `crossModelBlendingUsed: false` are honest structural labels, and the arithmetic confirms them
3. **Deadhead doctrine family consistent**: loaded-only exclusion (F05/F09), distinct-rate (F10), all-dispatched inclusion in hybrid (F03) — three distinct mileage-basis policies, each internally exact

## The rounding-surface gap — CONFIRMED, G1-AMB-1 remains live

**Every one of the 12 corpus cases is integer-exact at every multiplication.** No case exercises a fractional-cent rounding boundary: 72%×425000, 28%×312500, 75%×268000, all CPM products — all multiply clean. Consequences:

- The corpus cannot verify the rounding machinery at all — a harness with wrong rounding doctrine passes 12/12
- G1-AMB-1 (the rounding-chain ambiguity) is untouched by the corpus as built
- **My V-NR extension vectors are the sole coverage**: V-NR-1 (87.5% × $10,001.00 = 875087.5 non-integer cents — behavior-exposure), V-NR-2 (30% × $3,333.33), V-NR-3 (integer-exact control). These remain mandatory for the harness-verification sweep; the corpus alone is necessary-but-insufficient

## Triangular verification state

- **Leg 1 (my blind derivations) ↔ Leg 2 (corpus expected)**: NOW VERIFIED 12/12 cent-exact — transcription/computation error in corpus construction excluded at byte grade
- **Leg 3 (reference implementation / engine)**: harness scaffold exists (SYNTHETIC-SCAFFOLD provenance, correctly verdict-gated); real adapter construction pending — the final leg
- **Standing caveat**: legs 1 and 2 both derive from the same doctrine documents — shared-document systematic error is not excluded by this verdict. The engine-adapter leg plus mutation sweep is the discrimination surface for that residue

## Harness-machinery verification notes (byte-inspected this cycle)

Positive textures confirmed in tests/helpers/v5-golden-executor.ts + v5-golden-fixtures.ts: provenance-class machine-enforced verdict gating (SYNTHETIC-SCAFFOLD cannot claim DOCTRINE-TRUTH); anti-replay input-mutation probes with honest `inconclusive-or-broken` reporting ("never silently assumed"); positive-control output-mutation probes validating detection itself; sha256 fixture attestation; adapter-unimplemented as distinct structural status; float-contamination scanning of money positions. The honesty-shape genus implemented as machine-enforced construction, exactly the doctrine compounding the campaign is built on.

One structural observation filed for hardening consideration, not defect: handlers receive the full fixture case including `expected` — the echo channel exists by construction. The mutation sweep is the designed countermeasure and is correctly pre-positioned; stripping expectations before handler invocation would convert echo-fraud from detectable to impossible (defense-in-depth, cheap).

Cert ~151.5h. Canon 0287/283 steady. Oracle regression scan this cycle: 36/36 PASS; frozen-baseline surveillance 11/12 byte-stable (sole drift the MR-verified composed file, as expected). Zero finance regression.
