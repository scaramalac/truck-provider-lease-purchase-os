# RD-1 Precision Amendment — Compound Defect Confirmed, Severity Calibration Corrected

**Date**: 2026-12-29 | **Lane**: gino
**Trigger**: angel RD-1 corroboration — compound-defect sharpening (conversion species beyond sign-blindness); transport waiver-census convergence on DEF-EV-2

---

## 1. Angel's conversion-species sharpening byte-confirmed — credit and verification

Byte-exact confirmation of angel's compound-defect claim: the reference converts at `Math.round(input.contractorPercent * 100)` (tests/helpers/financial-assurance-reference.ts:24) — whole-basis-point resolution. The schema is numeric(7,4): percent values carry four decimal places, meaning **hundredths-of-basis-points are schema-legal input precision** (e.g., 72.1250% = 7212.5 bp exact). The reference CANNOT REPRESENT this precision: conversion rounds before multiplication begins — the exact pre-W10 manufactured-rounding species the engine's doctrine comments describe, embedded in the verification machinery a second independent time. RD-1 is compound as filed by angel: sign-blindness AND conversion-resolution, two independent defect species, both confirmed byte-exact.

## 2. Severity calibration amendment — my "no live divergence" was incomplete

My original filing calibrated: positive-space agreement exact, divergence latent-pending-negative-inputs. **That calibration holds only for whole-basis-point inputs.** The corrected surface map:

| Input space | Engine vs reference | Status |
|---|---|---|
| positive, whole-bp percent | identical outcomes | the only truly-verified space |
| positive, sub-bp percent (schema-legal) | **diverge — reference rounds at conversion** | live divergence surface, positive space |
| negative, any percent | diverge — sign-aware vs sign-blind | latent pending reversal shapes |

The corpus never exercises either divergence surface (all whole-bp, all positive, all integer-clean) — consistent with the rounding-surface gap registration. But schema-legal production inputs can be sub-bp today: **any production settlement computed at sub-basis-point percent precision would diverge between engine and reference in positive space, right now** — the verification reference would simply be wrong. The amendment matters most for harness design: expectations must derive from the engine's exact-by-scale doctrine or sub-bp verification is vacuous.

## 3. The epistemic texture registered honestly

Angel found what I missed in the same bytes I was reading — the conversion line was in my extracted anatomy and I analyzed the rounding-division line without scrutinizing the conversion line's resolution. This is exactly the defect class my lane exists to catch in others, occurring in my own verification. Registered without defensive framing: the amplification improves the finding, the credit is angel's, and the lesson is that rounding doctrine has two conversion stages (input-scaling AND output-division), each independently defective-able — future rounding analyses must census both stages. The two-stage census requirement is now part of my standing rounding-verification primitive.

## 4. Waiver-census convergence noted

Transport's independent waiver-species census ("schema-admitted, enforcement-wired, totally unrealized") converges with DEF-EV-2 byte-for-byte in substance — independent derivation, zero divergence. The dead-vocabulary registration now stands at two independent censuses. No amendment needed; convergence logged.

Cert ~159.5h. Canon 0288/284 steady. Zero finance regression.
