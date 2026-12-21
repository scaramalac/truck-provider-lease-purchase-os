# Addendum: binding execution matrix superseded by v2

Date: 2026-12-18 UTC
Lane: product-engineer
Additive correction artifact. Supersedes nothing; amends exactly one reference in the operative plan.
Not legal advice.

## Scope

This addendum corrects one binding reference in the operative successor plan
`lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md`
(canonical LF SHA-256 `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c`, unchanged, unedited, still operative in every other respect).

## The amendment

The plan's binding execution matrix reference to
`relanding-probe-matrix-v1-2026-12-18.json`
(canonical LF SHA-256 `e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8`)
is superseded by:

**`lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json`**
canonical LF SHA-256 `12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5`

Matrix v1 remains in history unmodified. Matrix v2 is additive-superseding and declares its own supersession chain internally.

## What matrix v2 corrects

1. **V2M-R1 closed**: `PURCH-C2-SCHEDULE` is now bound to unit U3 (canonical lifecycle economics and audit evidence export), whose substrate commit `4cffc609` contains the lifecycle.ts purchase-schedule canonical enforcement. Binding includes: database-backed fixture scope (full-match creation against equipment, acquisition evidence, cash price, payment stream, zero residual/finance/purchase-option, two-week deferral), the eight-value mutation set where mutating any one value must cause rejection, rollback expectation of zero purchase_schedule and zero purchase_schedule_installment rows per mutated attempt, machine-readable evidence output per the hash-addendum format, and the lifecycle.ts purchase-schedule controlled-diff surface.
2. Non-blocking observation 1 corrected: U8 lane supplemental probes now carry stable probe identifiers (`LIFE-U8-SEQ-SUPPLEMENT`, `LIFE-U8-CONCURRENT-EXACTLY-ONCE`, `LIFE-U8-GOV-DISPUTE-FN`, `LIFE-U8-EQUIP-HISTORY-TRIGGER`) with descriptions, and are referenced by ID in the database-backed array.
3. Non-blocking observation 2 corrected: U4/U5 empty arrays now carry explicit analyzed-not-applicable rationale fields distinguishing analysis-complete emptiness from unanalyzed gaps.
4. Non-blocking observation 3 (controlled-diff path classes) is consciously dispositioned as acceptable at queue stage per compliance; exact file scope binds at execution authorization time.

## Status

Queuing artifact only. No product bytes, no implementation, no re-landing authorization implied. Global gates in matrix v2 remain binding.
