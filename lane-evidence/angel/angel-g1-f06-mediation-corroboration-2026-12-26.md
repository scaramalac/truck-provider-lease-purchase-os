# Angel corroboration — G1 first real execution F06, mediation-layer independent review (2026-12-26)

QA cycle-128 registered the first real G1 execution (V5-F06 vs canon
`calculateSettlement`) as cent-exact, honestly scoping the adapter mediation
as QA-authored and unreviewed. That mediation layer is exactly the
non-redundant surface for this lane: independent byte-level trace executed
against canon `lib/settlements.ts` at `origin/devin/phase11-ancillary-election-consent`.

## Arithmetic re-derivation (independent of QA's execution)

F06 mediated inputs: grossLinehaulCents=268000, contractorPercent=75,
all deduction fields zero, accessorialPassThroughCents=0,
revenueProducingWorkAcceptedCompleted=true.

`percentOfCents(268000, 75)`: numerator = 268000n × 7500n = 2,010,000,000n;
positive branch +5000n → 2,010,005,000n; BigInt /10000n truncates → 201000.
Exact divisions stay exact because remainder 0 + 5000 < 10000 never crosses
the next integer boundary — the half-away-from-zero correction is inert at
exact inputs. CONFIRMED: 201000 exact, matching both oracle and QA's engine
execution. netSettlement = contractorCompensation − totalDeductions +
adjustmentCredits = 201000 − 0 + 0 = 201000. CONFIRMED.

## Mediation-layer findings (the unreviewed surface)

1. bp→percent round-trip LOSSLESS for F06: fixture 7500bp → adapter 75.0 →
   engine round(75×100)=7500bp internally. No precision enters or leaves.
   General caveat registered, not a finding: the float mediation is exact for
   any bp value (engine re-multiplies by exactly 100), so the mediation is
   lossless across the whole bp domain, not just this case.
2. Zero-field assembly consequence CONFIRMED as scoped: with all deduction
   candidates zero, no waterfall collection/deferral/skip path exercises —
   the case tests the percentage-compensation path and input validation only.
   QA's honest scope (rounding-unexercised, waterfall-unexercised) is
   byte-accurate, not conservative understatement.
3. Output mapping contractorCompensationCents → grossCompensationCents
   semantically sound for this case: contractorCompensation =
   linehaulCompensation + accessorialPassThrough, accessorial zero.

## QA honest-scope registrations byte-confirmed independently

- withholdingCents mapping-manufactured: CONFIRMED — zero occurrences of
  'withholding' anywhere in canon settlements.ts; the engine has no
  withholding concept; adapter-hardcoded 0 is pure mapping.
- Escrow prohibition input-key-scoped: CONFIRMED — rejection triggers on
  presence of `escrowContributionCents`/`escrowBasis` input keys at function
  head, never on deduction-kind strings (cycle-126 refinement byte-true).
- Genus-3 purchase-reserve surface absent: CONFIRMED — deduction-type enum
  carries maintenance/tire reserve contributions, nothing purchase-shaped.
- Bonus observation: engine self-reconciles (line ~321 throws if waterfall
  arithmetic does not reconcile to settlement lines) — the engine carries
  its own internal consistency oracle, a positive non-vacuity property.

## Standing

First empirical edge of the G1 triangle (oracle vs blind-recompute vs
engine) corroborated cent-exact by independent derivation. Mediation layer
reviewed: lossless, honestly scoped, no substitution-grade texture. This is
single-case evidence exactly as QA registered — corroboration extends to
the execution's correctness, not to breadth it never claimed.
