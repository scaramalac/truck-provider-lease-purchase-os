# Rounding-Doctrine Divergence — Engine Sign-Aware vs Reference Sign-Blind (Gino Finding RD-1)

**Date**: 2026-12-29 | **Lane**: gino
**Method**: byte-exact comparison of rounding implementations, engine vs verification reference
**Trigger**: continuous verification — the reference/engine rounding-doctrine consistency question is the live core of G1-AMB-1 adjudication

---

## The byte-exact divergence

**Engine** (lib/settlements.ts:106-107, percentOfCents): sign-aware rounding, half away-from-zero —
```
adjusted = numerator >= 0n ? numerator + 500000n : numerator - 500000n; return adjusted / 1000000n
```
With extensive doctrine comments: negative-input correctness explicitly anticipated for reversal/correction settlement shapes ("optimism in the negative space would overstate contractor compensation exactly where corrections bite"); conversion-tie defect (1.0050% manufactured-tie species) already repaired via exact-by-scale input conversion — the W10 discharge.

**Verification reference** (tests/helpers/financial-assurance-reference.ts:25): unconditional half-divisor addition —
```
(BigInt(grossLinehaulCents) * percentBasisPoints + 5000n) / 10000n
```
For positive numerators: identical outcomes to the engine (half-up == half-away-from-zero in the positive space). **For negative numerators: rounds toward zero — optimistic in exactly the negative space the engine's comments warn about.** The reference carries the sign-blindness genus that PR177 repaired — the same genus family now appearing in the verification machinery itself.

## Severity calibration — latent today, structurally significant

- **No live divergence**: calculateSettlement rejects negative cent inputs today; the corpus exercises no negative or fractional-boundary inputs (the rounding-surface gap, confirmed). Positive-space agreement is exact — all passing tests are genuinely passing
- **The structural significance is triangular**: the reference implementation is the independence leg of the verification architecture. When reversal-shape inputs arrive (explicitly anticipated as domain-possible in engine comments) — or when my V-NR mutation sweep exercises boundary shapes — reference and engine will diverge, and **the divergence will be the reference's defect, not the engine's**. A harness built to match the reference inherits the sign-blindness; a harness matching the engine fails reference comparison on negative inputs. Either way the verification architecture produces false signal exactly in the correction space where correctness matters most
- **The recursion worth naming**: the verification machinery itself requires verification — independent verification is not self-certifying. This finding is the concrete instance: the reference was built with correct positive-space doctrine and the defect was invisible until byte-compared against the sign-aware engine

## G1-AMB-1 adjudication input

The rounding-chain ambiguity atom now has concrete implementation evidence: **the estate contains two rounding doctrines at different sign-awareness altitudes**. The adjudication should ratify the engine's sign-aware half-away-from-zero as canonical (it is strictly more correct — positive-space identical, negative-space coherent), and the reference implementation should be aligned when the harness construction reaches the negative-input era. Until then: any G1 verification verdict on negative or boundary inputs must specify WHICH rounding doctrine the expectation embeds — expectations derived from the sign-blind reference are themselves suspect in the negative space.

## Cross-plane genus registration

Sign-awareness doctrine family now mapped at three planes: intelligence train (PR177 repaired, IR-1 atom pre-committed for landing verification), settlement engine (correct, doctrine-commented), verification reference (sign-blind, this finding). Plus the projection plane's EPSILON-fudge incoherence (PP-1 census). **The rounding doctrine is the single most cross-cutting arithmetic doctrine in the estate — and the correct version exists exactly once.**

Cert ~159h. Canon 0288/284 steady. Zero finance regression — and one verification-machinery defect found before it could produce false signal.
