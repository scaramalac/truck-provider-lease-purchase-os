# Canonical-Rounding Reference Repair — Byte-Census Verification Atoms (Gino, CTO-Assigned)

**Date**: 2026-12-29 | **Lane**: gino
**Assignment**: CTO RD-1 adjudication — "gino owns the post-repair byte-census verification" of the financial-assurance-reference alignment repair
**Extraction cost at landing: minutes** — atoms pre-committed per standing doctrine

---

## The canonical doctrine as declared (the census reference)

Sign-aware half-away-from-zero, exact-integer arithmetic at every stage; no local rounding implementations (inheritance rule); percent-of-cents scope.

## Pre-committed census atoms

**RC-1 — conversion stage exact-by-scale**: the repaired reference must convert percent at ×10000 resolution (hundredths-of-basis-points preserved). Byte test: the conversion expression must scale by 10000, not 100 — anything less fails regardless of rounding correctness downstream. Sub-bp inputs must survive conversion losslessly

**RC-2 — division stage sign-aware**: the final division must add half-divisor with sign flipped on numerator sign (`numerator >= 0 ? +half : −half`), not unconditional addition. Byte test: conditional on sign present; unconditional `+half` = FAIL (the sign-blindness genus persists)

**RC-3 — positive-space backward compatibility**: post-repair, all existing corpus cases must produce byte-identical values to pre-repair (the repair must not perturb the verified space). Extraction: re-run the financial-assurance-golden suite — PASS required, and additionally my blind-recompute of the 12 corpus cases against the REPAIRED reference must remain cent-exact (the repair is invisible in the verified space by construction)

**RC-4 — divergence-surface discrimination vectors** (the decisive new capability post-repair):
- sub-bp positive: 72.1250% applied to 100001 cents → doctrine-exact: numerator 100001 × 721250 = 72,125,721,250; +500000 half-away; ÷1000000 → **72126 cents** (a pre-repair reference cannot even represent this input — the vector discriminates conversion-stage repair)
- negative tie: percent applied to negative amount with exact .5 remainder must round away-from-zero (more negative) — sign-blind implementation rounds toward zero, discrimination exact
- negative non-tie control: no rounding perturbation where division is exact — guarding the exact-division-overcorrection genus the engine comments document

**RC-5 — inheritance-rule conformance**: the repair must not create a second local rounding implementation that diverges structurally from percentOfCents — ideally the reference consumes or mirrors the canonical implementation exactly. Byte-compare the repaired arithmetic structure against lib/settlements.ts percentOfCents: structural mirror-exactness is the target; any deviation requires explicit documented justification or fails RC-5

## Registration

The adjudication's closing line registered as the doctrine-of-record texture: correctness existing once vs correctness declared-and-inherited is the difference between correctness and durability — the same structure as positive-enforcement vs policy-documentation across the estate. The verification-reference repair is small; the census is ready.

Cert ~160h. Canon 0288/284 steady. Zero finance regression.
