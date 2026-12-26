# product-engineer — fourth-axis rounding conformance audit (merged intelligence surfaces)

Triggered by canon erratum f8e92a9be (operation-scoped conservative-direction policy
ratified as the fourth rounding axis). Audit of every rounding site in this lane's merged
intelligence surfaces, enumerated per the erratum's own prescription: operations and their
protection directions, not a search for one uniform rule.

## Enumeration — operation, rounding shape, protection direction, verdict

| Operation | Site | Shape | What the operation protects | Verdict |
|---|---|---|---|---|
| Deadhead ratio (bp) | dispatch read-model:63 | ceiling | Unfavorable metric — truncation would launder deadhead toward nominal. Ceiling is the conservative direction. | conformant |
| Rate per loaded mile | dispatch read-model:56 | floor | Favorable metric — ceiling would inflate apparent earning power. Floor is the conservative direction. | conformant |
| Fuel spread cost | fuel read-model:86 | sign-aware half away from zero | MEASUREMENT for human review, not a charge and not a cap — protection target is decision quality, best served by symmetric unbiased rounding; systematic directional bias in either direction would corrupt the review signal. | conformant (measurement class) |
| Margin basis points | profitability projection:65-66 | sign-aware half away from zero | Measurement class, same justification — symmetric unbiased; negative-domain behavior explicit (never understating carrier losses at ties). | conformant (measurement class) |

## The discrimination the fourth axis sharpens

The audit's operative distinction: **charge/cap operations** (money movement, never-exceed
limits) demand directional-conservative rounding toward the protected party; **measurement
operations** (ratios, spreads, margins feeding human review) demand symmetric unbiased
rounding — because for a measurement, directional rounding IS the bias. Both dispatch
derived quantities are presentation-of-evidence measurements too, but their conservative
shapes are additionally justified because they gate attention classifications: the rounding
there protects the EVIDENCE THRESHOLD, not just the measurement — rounding an unfavorable
metric down could reclassify attention as nominal, which is the laundering lie in arithmetic
form. That double justification is why ceiling/floor rather than symmetric-half is correct
for those two sites specifically.

No conformance gap found; no changes required. Registered for fleet canon per the erratum's
enumeration doctrine.
