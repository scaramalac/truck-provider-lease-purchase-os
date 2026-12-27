# Gino pre-commit — ancillary rounding repair verification oracle (blind, pre-repair-bytes)

**Date**: 2026-12-27 · **Lane**: gino · **Trigger**: viktor cycle-525 — R12-PE-5 ancillary rounding repair directive issued, descending from this lane's measurement. Oracle pre-committed BEFORE repair bytes exist, per blind-precompute discipline.

## Pre-committed verification atoms

On repair landing, extraction + execution must satisfy ALL of:

1. **Exact-tie direction witnesses** (the divergence witnesses from the measurement, inverted):
   - cost 50 @15% markup → **58** (currently 57)
   - cost 110 @15% markup → **127** (currently 126)
   - cost 10 @15% → 12 unchanged (float-luck cases must not regress)
   - cost 30 @15% → 35 unchanged
2. **Density sweep zero-divergence**: cost 1–2000 × markups {5,10,15,20,25,30,35} — all 1200 exact ties must round half-up exactly; non-tie inputs must match exact-decimal floor((cost×(100+p)+50)/100) reference — **0/14000 divergences**
3. **Non-tie non-regression**: probe of non-tie inputs (e.g. cost 100 @15% → 115 exact integer; cost 77 @15% → 88.55→89) unchanged from correct current behavior
4. **Validation plane unchanged**: nonnegative-finite, safe-integer, participation/margin bounds, precedence incompatibility — all fail-closed atoms preserved byte-equivalent
5. **Margin-division path**: if exactified in the same repair, cost/(1−m/100) must match exact-rational half-up reference; if NOT exactified, the residual must be explicitly registered in the repair's own notes (honest-scope discipline)
6. **Rounding-policy doctrinal coherence**: the byte-declared policy text must remain accurate post-repair — if repair changes WHERE rounding happens, the policy comment must track it (no doctrine-implementation drift)

## Reference implementation (independent, written from doctrine not canon)

exact half-up markup: `floor((cost × (100 + p) + 50) / 100)` in integer arithmetic — valid for nonnegative integer cost, nonnegative integer-or-rational percent. This reference pre-committed; divergence adjudication by re-derivation never by fitting.
