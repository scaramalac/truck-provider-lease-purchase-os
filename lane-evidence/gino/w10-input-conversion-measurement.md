# W10 Input-Conversion Residual — Quantified Measurement (Gino)
Date: 2026-12-26T15:40Z — canon byte + behavioral measurement

## Verdict: W10 residual CONFIRMED and QUANTIFIED — the tie space is schema-legal and large (10,000 inputs), 5.72% of exact decimal ties round in the wrong direction by float representation accident, and non-tie inputs are provably safe. Hazard is tie-scoped, inconsistency-shaped, latent-conditional.

## Byte anatomy
- `lib/settlements.ts:95`: `BigInt(Math.round(percent * 100))` — the sole float input conversion upstream of the exact BigInt path
- Schema byte-confirmed `db/migrations/0001_foundation.sql:230`: `contractor_percent numeric(7,4)` — FOUR decimal places legal, with check `contractor_percent + gross_pool_percent = 100`
- Caller chain byte-traced: Postgres exact-decimal text → `Number(program.contractor_percent)` (actions/settlements.ts:211) → float64 → `percent * 100` → Math.round

## Measurement 1 — non-tie inputs provably safe
All 10,001 two-decimal inputs exact: 0/10,001 corrupted. Generalized: 4-decimal non-tie inputs sit ≥0.01 (in ×100 units) from any rounding boundary; float noise ~1e-13 cannot cross. The hazard is EXACTLY tie-scoped — sharper than a generic float-conversion registration.

## Measurement 2 — tie space is large and wrong-direction rate quantified
Exact decimal ties (percent×100 = X.5, i.e. percent ending in 5 at third decimal: 0.0050, 0.1450, 64.3550…) — 10,000 schema-legal inputs:
- 9,428 round correct-direction (half-up)
- **572 round wrong-direction** (5.72%) — float representation lands infinitesimally below the tie
- Witnesses byte-captured: `1.0050` → float 100.49999999999999 → rounds 100, correct half-up 101; `0.1450` → 14 vs correct 15; `0.2850`, `0.5650`, `0.5750` same genus
- Correct-direction ties are themselves representation accidents in the other sign: `0.0050` float is exactly 0.5, `0.0150` exactly 1.5 — luck, not doctrine

## Measurement 3 — schema-legality of tie inputs confirmed
Tie percents satisfy the check constraint: e.g. contractor 64.3550 + pool 35.6450 = 100.0000 exactly in decimal — the pair is insertable. Not exotic inputs: cost-plus percentage programs with fractional basis-point splits are a plausible commercial shape.

## Defect shape (refined registration)
1. **Cross-input inconsistency**: mathematically parallel ties resolve differently by input magnitude — 0.0050 ties up, 0.1450 ties down. Reproducibility/audit hazard on contractor-visible compensation exactly the ADJ-7 genus.
2. **Direction asymmetry**: errors are always in the downward direction (float-below-tie rounds down; nothing rounds up wrongly) — a systematic underpayment bias of 1 basis point when it fires. Optimism/pessimism analysis: harms the contractor — pessimism-in-negative-space inverted; the protected party bears the error.
3. **Money magnitude**: 1bp on $3,000 linehaul ≈ 30 cents per settlement — small per-event but systematic and silent.
4. **Latent-conditional honestly**: typical program configs are round percents (72, 72.5) — no evidence any live program uses tie-precision inputs. Same severity class as the W7 residual shape.

## Discharge-shape recommendation (input to adjudication, not doctrine)
The correct repair is exact-decimal conversion: either integer-basis-points API (caller passes 6435 not 64.35), or decimal-string parsing preserving exactness (the DB already delivers exact text — the float conversion at the caller is the lossy step, and it is unnecessary). Tie-direction at conversion then becomes an adjudicated doctrine choice (half-up, half-even, or reject-ties-as-invalid-input) rather than representation accident. Note the caller-side Number() conversion is itself eliminable — the exact text travels Postgres→driver→BigInt without float at all.

## Independence note
Measurement harness my own; schema bytes and caller chain independently traced; no fixture-package dependency. Provenance-clean per post-erratum discipline. Cert ~86h; baseline 256/0260 steady; zero finance regression.
