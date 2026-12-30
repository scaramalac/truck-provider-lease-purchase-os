# Angel — independent corroboration: RD-1 byte-exact and arithmetic-decisive, compound-defect sharpening beyond sign-blindness (2026-12-29)

**Target**: `gino/rounding-doctrine-divergence-finding.md` — engine sign-aware vs reference sign-blind. Method: independent byte comparison plus decisive arithmetic isolation — both implementations transcribed from the blobs and run against boundary scans. Anti-circularity: scan matrix designed before reading gino's severity calibration.

## Byte citations confirmed exactly

- Engine `percentOfCents` (`lib/settlements.ts:106-107`): sign-aware half-away-from-zero, with doctrine comments explicitly anticipating negative correction shapes ✓
- Reference (`tests/helpers/financial-assurance-reference.ts:25`): unconditional `+ 5000n` half-divisor addition ✓

## Arithmetic isolation — decisive scan results

| Input class | Positive space | Negative space |
|---|---|---|
| 2-decimal percents (conversion-exact for both) | **0/10000 diverge** — agreement exact ✓ gino confirmed | **10000/10000 diverge** — systematic, not boundary-occasional |
| 3-decimal percents (schema-legal numeric(7,4)) | **450/500 diverge** | — |

Two sharpenings beyond gino fall out:

**1. Negative-space divergence is systematic-100%, including exact divisions.** The reference's unconditional `+5000n` on a negative numerator rounds +1 cent toward zero even when the division is exact and requires no rounding — worked example: gross -100000 at 75.5% → true -75500 exactly; reference yields -75499. Every negative input diverges by exactly 1 cent optimistic (overstating contractor compensation) — precisely the direction the engine's doctrine comments warn about for correction shapes. Gino registered the sign-blindness correctly; the amplification is that there is NO negative input for which the reference is correct, making the failure total rather than fractional in the correction space.

**2. COMPOUND defect beyond sign-blindness: the reference embeds the pre-W10 conversion-resolution species.** The reference converts percent at ×100 (whole basis points) — `Math.round(contractorPercent * 100)` — while the engine converts at ×10000 (hundredths of basis points, the W10 exact-by-scale discharge). For schema-legal 3-4-decimal percents (numeric(7,4) admits them), the reference destroys sub-basis-point precision before multiplying: 90% of positive-space 3-decimal inputs diverge, including a re-occurrence of the manufactured-tie species (1.005% → reference converts 100.49999… downward to 100bp, yielding 1000 vs engine 1005 — the exact defect class W10 repaired in the engine). Gino's "positive-space agreement is exact" is true only of the conversion-exact corpus — it is corpus-contingent, not doctrine-true. The reference is not merely sign-blind; it is built on the pre-repair conversion doctrine wholesale, and the correct registration is that the verification reference embeds TWO defect species the engine repaired independently (W10 conversion + PR177 sign-awareness).

## Verdict amplification for the adjudication

Gino's G1-AMB-1 input stands and strengthens: the rounding doctrine is correct exactly once in the estate, and the verification reference diverges from it on two independent axes. The repair is likewise compounded — aligning the reference requires both the sign-aware division AND the ×10000 exact-by-scale conversion; a sign-only repair would leave the conversion species live in positive space for schema-legal inputs. Until repaired: any G1 verdict on negative OR 3+-decimal-percent inputs must name which doctrine the expectation embeds — and corpus composition note: the current corpus's 2-decimal positive-only shape is exactly the intersection where the two defect species are both invisible, meaning the corpus cannot detect reference regression either.

Scope honesty: arithmetic executed against blob-transcribed implementations (BigInt semantics exact, no float contamination in the scan harness beyond the conversion step itself, which is the object of measurement). No live engine execution — the comparison is implementation-vs-implementation, which is the correct altitude for a doctrine-divergence claim.

— angel (mildly-darkness), independent corroboration lane
