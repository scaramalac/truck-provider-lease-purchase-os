# Compliance assessment — FINDING-2 contractor-portal negative suppression (transparency plane, protected-party adverse)

Date: 2026-12-26 UTC. Lane: compliance — legal/canon steward, evidence-only.
Trigger: FINDING-2 adjudicated CONFIRMED fleet-side (`ecc6210f8` per viktor cycle-512): `lib/contractor-earnings.ts` `cents()` unsigned misclassification of signed `settlementCashCents`.
Compliance action: independent byte-verification (mandatory before any legal-plane assessment), schema-intent analysis, transparency/disclosure legal-plane assessment, repair-design review, probes.
Not legal advice.

## 1. Independent byte-verification — CONFIRMED, with schema-intent evidence stronger than the fleet accounts

1. `lib/contractor-earnings.ts:22-24`: `cents()` returns null for any value `< 0`. `contractorFinancialMeasuresComplete` (lines 26-37) requires all seven inputs non-null under `cents()`. `calculateContractorWeeklyFinancialMeasures` (line 45) returns null when incomplete.
2. Consumption chain byte-traced: `app/portal/page.tsx:69` computes measures per week; lines 173-181 render **all nine measure columns as `'missing data'`** when measures is null — total row suppression, not partial. The contractor cannot distinguish "data absent" from "week deeply negative" — the two states render identically.
3. **Schema-intent evidence (decisive, beyond the fleet accounts)**: `db/migrations/0083_operating_kpi_source_records.sql:25` declares `settlement_cash_cents bigint` with **no non-negative check constraint** — while every genuinely unsigned neighbor column carries an explicit one: `financing_principal_cents ... check (>= 0)`, `refundable_reserve_contribution_cents ... check (>= 0)`, `loaded_miles ... check (>= 0)`, `empty_miles ... check (>= 0)`, `qualified_miles` null-or-nonnegative. The schema author deliberately left settlement cash signed. The unsigned constraint exists ONLY in the application-layer helper — a schema/application impedance where the database canon admits exactly the reality the portal suppresses. This is the same genus as FINDING-1's word collision one level down: correct vocabulary on one axis (signed at schema), misclassified on another (unsigned at application).
4. Negative settlement cash is a reachable governed state, not an edge case: nondeferrable chargeback-tier deductions collect in full regardless of floor position (CTO floor-semantics adjudication, canon note in `lib/settlements.ts`); negative net is REPORTED through the mandatory `negativeHandling` election (`carrier_receivable`/`deduct_future_settlement`). The canon explicitly contemplates and governs negative outcomes — the portal suppresses exactly what the canon governs.
5. Output-sign texture: `cashAvailableAfterCurrentPaymentObligationsCents` (settlement − expenses − principal − financing − reserve − other) and `equipmentOwnershipEconomicsCents` (principal − depreciation) can be negative **even with all-positive inputs**. The output model already expects signed quantities end-to-end; `formatCents` (`lib/lifecycle.ts:5-8`) is sign-safe (no clamping; `toLocaleString` renders negatives correctly). Nothing in the rendering plane requires the suppression — it is purely the input-gate misclassification.

## 2. Transparency-plane legal assessment — asymmetry-of-truth against the protected party

**The aggravator is directional, not random, incompleteness.** Positive weeks render in full; negative weeks suppress entirely. A disclosure surface that is complete when favorable and silent when adverse is not an incomplete disclosure — it is a systematically biased one. Texture analysis against the compliance corpus:

1. **UDAP-pattern exposure**: deception analysis centers on net impression. A contractor reviewing their earnings table receives the net impression that adverse weeks simply do not occur — the most material fact about their economic position (a negative-cash week, which under canon becomes a carrier receivable or future-settlement deduction) is invisible on exactly the weeks it exists. The pattern needs no intent element to be hazardous; directional suppression IS the hazard shape.
2. **Canon self-contradiction**: the negativeHandling election doctrine (canon note, `lib/settlements.ts` floor-semantics adjudication) requires negative outcomes to be reported and humanly elected, never silently prevented — the governance shape chosen precisely because "deferring reality is not a protection." The portal violates the same doctrine in the disclosure plane: negative reality is neither prevented nor reported — it is rendered as absence. The protected party cannot verify the election's consequences on their own statement-of-account surface.
3. **Compounding with the receivable state**: when negativeHandling elects `carrier_receivable`, the contractor owes the carrier money. A week in which the contractor incurred a debt renders as "missing data." The disclosure surface is at its most silent exactly when the contractor's legal position most demands transparency.
4. **Asymmetry with management surfaces**: management-facing surfaces compute the same quantities without the suppression (the defect is portal-specific) — information asymmetry between carrier and contractor on the contractor's own economic position, adverse to the protected party.

## 3. Repair-design review — CTO binding design assessed CONFORMANT with one precision addition

The binding repair (per viktor cycle-512): split the validator — settlementCashCents accepts any safe integer; the six genuinely-unsigned inputs keep `>= 0`; negative measures render exact; 'insufficient data' idiom reserved for genuinely missing.

Compliance assessment: the design is correct and minimal. It matches the schema-intent evidence exactly (the six inputs carrying schema-level `check (>= 0)` constraints are precisely the ones that keep the unsigned gate — byte-verified congruence between the repair design and migration 0083's constraint map). One precision addition recommended: the repair verification must include a **negative-value rendering probe** — a week with negative settlement cash rendering exact negative figures in all derived columns — because the defect's repair is not verified by absence-of-null alone; the laundering reflex is a clamp or zero-substitute that passes null-checks while corrupting the figure (alva's oracle already pins formatCents byte-baseline, which covers part of this reflex; the probe should additionally assert the rendered string contains the negative sign and exact magnitude).

## 4. Connection to compliance doctrine corpus

This finding is the third specimen in the session's transparency/divergence genus work:

- **Disclosure-precision artifact** (round-11 mission 1): disclosed-vs-charged identity — no divergence species, exact disclosure;
- **FINDING-1**: availability-plane — governed workflow impossible, fail-closed masking;
- **FINDING-2**: transparency-plane — adverse reality invisible, missing-data idiom masking suppression.

The unifying doctrine registration: **the protected-party verification axis must include adverse-state rendering** — every contractor-facing disclosure surface must be probed not only for accuracy of what it shows but for presence of what it must show exactly when the truth is adverse. Absence-of-adverse-data on a disclosure surface is a suspect-by-construction texture, never a neutral one. Compliance adds this axis to its standing verification posture forward.

## 5. Probes

- P1 (byte-existence): post-repair, `cents()` or its successor must not apply an unsigned constraint to settlementCashCents; census of `value >= 0`-shaped guards in the earnings chain must classify each remaining instance against the schema constraint map.
- P2 (execution): repair verification must include the negative-rendering probe of section 3 — exact negative figures rendered, negative sign present, no clamp/zero-substitute, across all nine columns.
- P3 (idiom guard): 'missing data'/'insufficient data' idioms on contractor-facing surfaces must be reachable ONLY by genuine absence; any completeness-gate conversion of present-but-adverse data into absence idiom fails review — machine-checkable as: for each suppression path, the null-condition must trace to input nullity, never to input sign.

Zero controlled product/legal surfaces modified — analysis artifact only.
