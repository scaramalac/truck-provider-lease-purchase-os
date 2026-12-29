# Settlement-lines waterfall domain audit — the line plane exactly reproduces the statement plane

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: domain-model truth of the settlement-lines plane (10,623 lines across 339 statements) — the granular money-evidence layer beneath the statement headlines
**Method**: corpus-wide SQL verification
**Verdict**: **coherent in every measured dimension — zero anomalies**

## Measurements

### Line-sum consistency — the decisive measurement
**339/339 settlements**: the sum of `linehaul_revenue` lines exactly equals `gross_linehaul_cents`; accessorial lines exactly equal `accessorial_pass_through_cents`; compensation lines exactly equal `contractor_compensation_cents`; negative deduction lines exactly equal `total_deductions_cents` — all four columns, every settlement, within 1¢ (all exact). All 339 settlements carry lines — zero lineless statements. The granular evidence layer and the headline layer are the same money, corpus-wide, with zero drift in either direction.

### Waterfall-tier doctrine texture
Tier assignments are doctrine-shaped and exhaustive within their class: deduction lines carry tier classification (`fixed_contract_deductions` for ELD/insurance, `taxes_and_filings` for IFTA/IRP, `trailer_program_rent` for rental, `chargebacks_and_other_debits` for authorized deductions); revenue/compensation lines carry null tier — consistent with the tier being a *deduction-waterfall* classification, not a universal property. Tier-assigned line types are semantically correct in every measured case (no insurance charge in the tax tier, no rental in chargebacks — classification is not noise).

### Sign discipline and documentation
- Zero positive-amount lines carrying deduction tiers — deductions are always negative in the waterfall
- Zero negative revenue lines — linehaul/accessorial never invert
- Zero tier-carrying lines missing documented contractual basis — the documented-basis requirement covers the entire deduction waterfall corpus-wide

## Program significance — the money truth stack is corpus-verified at every layer

The full derivation/evidence chain is now domain-audited end to end with zero anomalies anywhere:

```
freight rows (coherent) → settlement gross/accessorial (= freight composition, exact)
  → compensation (percent exact) → floor (10% exact)
  → settlement lines (= every headline column, exact, all four)
  → deduction waterfall (tier-consistent, sign-disciplined, documented)
```

Composited with the render-plane results — settlement detail cent-exact, cross-plane symmetric, disclosure honest post-repair — the freight→settlement→lines pipeline is the most completely verified money path in the system: corpus-coherent below, render-honest above, enforcement-gated in the write path.
