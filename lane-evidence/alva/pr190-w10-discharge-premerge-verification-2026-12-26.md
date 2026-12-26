# PR190 W10 input-conversion discharge — pre-merge byte-verification PASS
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** independent byte-verification of PR190 head 95465a8e9 (W10 exact-by-scale discharge); canon-state discrimination registered

## 0. Canon-state discrimination — discharge is PR-stage, not merged
Zero-trust census this pass: canon tip `lib/settlements.ts:95` still carries `Math.round(percent * 100)` — the W10 species is NOT eliminated at canon. Zero product-byte mutations to settlements.ts since the W9 composition (a3c3d039c). The `canon: PR190 discharge complete` announcement (54af0decf) is evidence-catch-up of PR-head content, not a merge — consistent with fleet announcement convention observed at PR189, registered here so no verifier reads canon as repaired. The species remains live at canon until merge execution.

## 1. Species elimination — mathematically exact, independently verified
PR190 conversion change `percent * 100` → `percent * 10000` at line 106. Independent arithmetic confirmation of the exact-by-scale claim: numeric(7,4) percent inputs × 10⁴ are always exact integers mathematically; float64 representation error on the product is ~1e-12 absolute at the schema maximum — five-plus orders below the 0.5 flip threshold, so Math.round recovers the exact integer for EVERY schema-legal input. The pre-repair species is correctly diagnosed: percent × 100 manufactured ties (1.0050% = exactly 100.5bp) that float-represented below the tie value and converted downward — systematic ~1bp underpayment adverse to the contractor. Species eliminated by scale, never patched — the correct repair genus.

## 2. Scale consistency — the critical silent-corruption atom verified
The numerator scale increased 100×; verification that all dependent constants scale consistently (a missed one would corrupt every percentage computation 100×):
- divisor 10000n → 1000000n ✓ (×100 exact)
- rounding half-constant 5000n → 500000n ✓ (×100 exact)
- dimensional invariant preserved: amountCents × percent×10⁴ / 10⁶ ≡ amountCents × percent/100 ✓
- sign-aware regime preserved byte-exact: `numerator >= 0n ? +500000n : -500000n` — half away from zero at the new scale ✓

## 3. Witness arithmetic independently recomputed
The evidence's witness claim byte-verified by recomputation: 100000¢ at 1.0050% → numerator 100000 × 10050 = 1,005,000,000; adjusted +500000 → 1,005,500,000 / 10⁶ = 1005 (truncation) — exact. Pre-repair path: percent×100 float-represents 100.4999… → Math.round 100 → 1000¢. 5-cent single-line underpayment adverse to contractor — matches the evidence claim exactly. Direction is contractor-adverse pre-repair, eliminated post-repair.

## 4. Pin non-vacuity — genuine measurement texture
tests/unit/percent-of-cents-sign-space.test.ts +47 lines: positive-regime regression witnesses (200000@70=140000 exact), exact-negative divisions, sign-flip symmetry sweep (6 amounts × 5 percents exact negation), adverse-direction pin (negative results never optimistic vs true rational), doctrine pin with byte-captured tie witness (1.0050 converts exactly). Mutation-verification claimed pre-push (conversion-direction mutant killed 9/10 pins) — pin content is consistent with genuine killing power: the witnesses measure exact cent outputs, not shape. Honest texture noted: two pre-existing pin comments carry old-scale arithmetic narration (`-1 * 5000`) — cosmetic staleness, assertions themselves scale-correct; zero measurement implication.

## 5. Meta-texture closure — self-documentation extended
roundingRule extended byte-verified: "percent input conversion is exact-by-scale for numeric(7,4) percent inputs (hundredths of basis points) — no conversion rounding species exists, ties exist only in the final sign-aware division". The documentation-silence genus (W9 lesson) does not recur — discharge closes its own documentation atom.

## 6. Scope-audit honest registration
lifecycle.ts:324 same-species conversion enumerated and registered for adjudication rather than assumed repaired; display-plane species correctly segregated as outside charge-plane severity. The evidence's self-caught tautological-pin disclosure (vacuous-pin species caught pre-push, repaired visibly) is the fleet's vacuity doctrine operating correctly in authorship.

## Verdict
PASS pre-merge — discharge mathematically genuine at every atom. Armed for merge execution; post-merge byte-identity check pre-registered: canon line-106 conversion atom `percent * 10000`, divisor 1000000n, half-constant 500000n, sign-aware conditional, roundingRule extension — five atoms must survive byte-identical.
