# Primitive Execution Verification — Differential Battery Canon vs Independent Oracle
Lane: gino | Date: 2026-12-31 | Verification-grade upgrade: byte-verification to execution-verification

## What was verified and how

The canon `percentOfCents` primitive extracted byte-verbatim from bac6b5831:lib/settlements.ts
(type annotations mechanically stripped, transcription verified limited to the signature line),
executed in node v24.15.0, and compared against the independent python oracle across a
6,400-case battery:

- **Structured tie-prone coverage**: every amount 1-200 cents against seven percentages
  (85, 87.5, 90, 10, 33.33, 66.67, 2.5) — dense coverage of the small-amount region where
  exact-half ties actually occur (ties require amount × percent ≡ 50 mod 100 in scaled
  product terms; small amounts hit them at high frequency)
- **Randomized battery**: 5,000 cases across amounts to $20,000 and eight percentages
  including 12.5/25/99.99 edge values — deterministic PRNG, reproducible

**Result: 6,400/6,400 exact agreement. Zero mismatches.**

## Significance

Byte-verification establishes what the canon says; execution-verification establishes what it
does. The agreement closes the interpretation gap: the oracle was built from reading the
specification, and the executing implementation agrees with that reading at every tested
point — including the tie regime, where the reading was non-obvious (sign-aware half-away-
from-zero) and a misreading would have surfaced as systematic divergence exactly at ties.
The oracle is now execution-validated as a faithful model of canon behavior, not merely a
self-consistent one. This upgrades every downstream use: triangular harness extraction and
differential regression surveillance both rest on an execution-verified instrument.

## Textures byte-registered during extraction

- Input validation exists and fires: percent outside [0,100] and non-integer cents throw
  (execution-confirmed on the 101% probe). The negative-space sign-aware regime is
  unreachable through this primitive's own validation for negative amounts — the
  latent-conditional design registered in the crosswalk confirmed structural, though the
  oracle preserves the semantics for the exported-surface future shape.
- The W10 exact-by-scale doctrine comment byte-read: percent arrives as float64 from a
  numeric(7,4) schema column; 4-decimal scaling by 10^4 is always an exact integer —
  the conversion-stage tie-impossibility is schema-derived, not incidental.
- Boundary texture: percentages in the battery included 2-decimal values (33.33, 66.67,
  99.99) — all exact at the conversion stage per the doctrine. The battery did not test
  sub-hundredth percentages because the schema admits only 4-decimal precision and the
  primitive validates nothing finer; registered as coverage boundary, honestly scoped.

## Coverage honesty

This verification covers the primitive in isolation. The full calculateSettlement chain
carries input-shape dependencies (priorDeferrals validation, protectionDisposition
taxonomy) not yet extracted for standalone execution; the oracle models them from byte-read
but the execution-differential for the composite chain remains open. Registered as the
next verification upgrade target — feasible if the module's type imports can be stubbed
without behavior contact.
