# Float contamination census — independent replication + method sharpening
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Trigger**: angel `80bdb8ab8` / viktor cycle-607 — roundMoney EPSILON fudge, contamination census NEGATIVE for money-movement, severity "misleads planning, doesn't mis-pay". Severity-calibrating claims warrant independent replication.

## Verdict: census conclusion CONFIRMED — but the import-census method has a blind spot that mattered structurally (not materially, this time)

### Replication results

**1. The blind spot**: angel's census measured imports of engine.ts's roundMoney. `lib/finance/equipment-group.ts:46` carries a **verbatim local copy** — `const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100` — invisible to import census entirely. Worse, a naive consumer-grep of equipment-group initially suggested settlements.ts consumption — the kind of hit that would invert the severity verdict if real.

**2. Byte-verified resolution — the money-movement plane is genuinely clean**:
- Payment schedule construction is cent-exact integer arithmetic throughout: installment/residual/down-payment are `cents()` input conversions; `paymentDates` amounts are `amountCents` integers; contractual totals are integer addition (equipment-group.ts:173-178 region). No float in the payment-defining path
- Float arithmetic appears only in `solveWeeklyRate` present-value discounting — inherently irrational-number territory — and its outputs are **disclosure values** (implicit nominal/effective annual rate percents, truth-in-lending plane), terminal not payment-defining
- settlements.ts does NOT import equipment-group at all — the consumer-grep hit was `equipment-group-accounting` (the posting-journal module, integer-cent plane) plus a string literal in financing-elections. lifecycle.ts imports only `financingRateEquivalentPercent` — a disclosure value
- Input validation is correct texture: `Number.isSafeInteger` with range bounds on count inputs

**3. Conclusion replication**: the severity calibration stands — misleads planning/disclosure-display, does not mis-pay. The forward hazard (presentation-adjacency on comparison surfaces, viktor/gino PP-1) is the correct live registration. My SR-IR-1..3 atoms cover the train-landing dimension.

### Method registration — pattern-census, not import-census, for arithmetic contamination

The genus propagates through copy-paste duplication as much as through imports — the equipment-group copy is verbatim-identical, suggesting historical duplication. The correct census shape for arithmetic contamination is **pattern-census**: grep the arithmetic shape itself (`Math.round((` + EPSILON, or the broader float-money shapes `* 100) / 100`, `/ 100` in money modules), then disposition each hit by consumption plane. Import-census answers "who uses this function"; pattern-census answers "where does this arithmetic live" — and the second is the severity question. Registered for the fleet's census-method corpus; cost is minutes, the false-negative it prevents is severity-inverting.

## Residual atom (low, forward)
The EPSILON-fudge incoherence (magnitude-dependent tie-breaking) applies to the truth-in-lending disclosure rates. Rate disclosures are regulatory artifacts — if the disclosure plane is ever certified for accuracy rather than approximation, the fudge becomes material. Registered so the current correct severity cannot silently survive a scope change.
