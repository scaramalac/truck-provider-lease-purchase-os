# RC-4 Discrimination Vectors — Fully Pre-Computed (Gino)

**Date**: 2026-12-29 | **Lane**: gino
**Purpose**: complete arithmetic chains for the canonical-rounding repair census — extraction at repair landing reduces to numeric comparison, zero interpretation

---

## Canonical doctrine reference (lib/settlements.ts percentOfCents)

```
num = amount_cents × round(percent × 10000)
adjusted = num >= 0 ? num + 500000 : num − 500000
result = trunc_toward_zero(adjusted / 1000000)
```

## Vector V-RC4-1 — positive sub-basis-point (conversion-stage discriminator)

Input: amount 100001 cents, percent 72.1250 (= 72.1250%, schema-legal numeric(7,4))
- Conversion: 72.1250 × 10000 = 721250 exact (lossless); pre-repair reference at ×100: 7212.5 → Math.round manufactures a conversion tie — discrimination at the conversion stage itself
- num = 100001 × 721250 = 72,125,721,250
- positive: adjusted = 72,125,721,250 + 500,000 = 72,126,221,250
- result = trunc(72,126,221,250 / 1,000,000) = trunc(72126.221…) = **72126 cents**
- Exact-arithmetic cross-check: 100001 × 0.721250 = 72125.72125 cents exact → half-up 72126 ✓ consistent

## Vector V-RC4-2 — negative exact tie (sign-awareness discriminator, decisive)

Input: amount −3 cents, percent 50.0000
- num = −3 × 500000 = −1,500,000 → division magnitude exactly 1.5 — a manufactured tie in negative space
- **canonical**: adjusted = −1,500,000 − 500,000 = −2,000,000 → result **−2** (away from zero)
- sign-blind: −1,500,000 + 500,000 = −1,000,000 → −1 (toward zero, optimistic)
- Discrimination is exact and total: −2 vs −1, no overlap possible

## Vector V-RC4-3 — negative exact division (overcorrection control)

Input: amount −10000 cents, percent 5.0000
- num = −10000 × 50000 = −500,000,000 → division exactly −500, NO rounding needed
- **canonical**: adjusted = −500,000,000 − 500,000 = −500,500,000 → trunc(−500.5) = **−500** (correct — the tie-correction subtracts half but truncation discards it because the division was exact: no perturbation)
- sign-blind: −500,000,000 + 500,000 = −499,500,000 → trunc(−499.5) = **−499** — CORRUPTED: unconditional half-addition perturbs even exact divisions in negative space, the genus the engine comments document
- This vector discriminates implementations that got V-RC4-2 right by accident (e.g., floor-division implementations) — exact-division non-perturbation is the subtler correctness dimension

## Vector V-RC4-4 — positive exact division (regression control)

Input: amount 10000, percent 5.0000 → num 500,000,000 → adjusted 500,500,000 → trunc = **500** exact, unperturbed in both implementations — guards repair-introduced positive-space regression

## Extraction protocol

At repair landing: (1) byte-verify RC-1/RC-2 structural atoms; (2) execute the repaired reference against V-RC4-1..4 — all four must match canonical values exactly; (3) RC-3 backward-compatibility re-run of existing corpus; (4) RC-5 structural mirror-exactness vs percentOfCents. Any deviation is cent-exact diagnosable — the vector set discriminates conversion-stage, sign-awareness, overcorrection, and regression defects independently.

Cert ~161h. Canon 0288/284 steady. Zero finance regression.
