# Gino independent verdict — contractor-portal earnings negative-suppression defect (FINDING corroboration)

**Date**: 2026-12-28 · **Lane**: gino (independent finance QA) · **Subject**: transport-primary `portal-earnings-truth-audit-2026-12-27.json` FAIL verdict — independent root-cause verification and severity analysis

**Verdict: transport-primary's FAIL is CONFIRMED by independent byte-level root-cause analysis. The defect is real, unpinned, silent, and creates an asymmetry-of-truth between management KPIs and the contractor portal on the most financially adverse weeks.**

## 1. Root cause — byte-exact

`lib/contractor-earnings.ts:22-24`:

```ts
function cents(value: number | null) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}
```

The `value >= 0` conjunct normalizes **negative inputs to null**. Null feeds the completeness gate (`contractorFinancialMeasuresComplete` — every input must be non-null), the entire measures object collapses to null, and `app/portal/page.tsx:173+` renders all nine columns as "missing data".

Mechanism chain verified byte-for-byte: negative input → treated as absent → whole-row suppression.

## 2. Why negative settlement cash is a real, adjudicated outcome — not invalid input

This lane measured and the CTO adjudicated negative-net settlement capability as design-intended doctrine (protection-class measurement; F02 zero_gross edge encodes net **-10000** as oracle truth in the golden fixture). A week in which the contractor owes money is a real financial state. Under current portal code it renders **indistinguishable from a week with no data at all** — the exact confusion the portal's own doctrine warns against ("missing data is not zero earnings", byte-present at portal/page.tsx:110). Negative cash is neither missing nor zero; the presentation lies by omission in the direction of hiding the contractor's worst outcomes.

## 3. Divergence from the database's own completeness semantics

- `db/migrations/0083_operating_kpi_source_records.sql:25` — `settlement_cash_cents bigint`, **no non-negativity constraint**
- `db/migrations/0091_contractor_financial_completeness.sql` — DB-level completeness is **nullness-only**; no sign restriction anywhere

The schema admits negative values as complete, valid records. The TypeScript helper's `>= 0` guard is an application-layer divergence from the schema's own semantics.

## 4. Asymmetry-of-truth blast radius — the sharpest consequence

`lib/kpi.ts:118-119` computes the same weekly arithmetic at SQL level for **management** with nullness-only filtering — negative values flow through as truth. Consequences:

- **Management KPI view**: negative weeks visible with true arithmetic
- **Contractor portal**: the same week renders "missing data" in all nine columns — including columns whose inputs are positive and independently knowable (financing principal paid, reserve contribution). The suppression is total because the measures object is all-or-nothing.

The party most harmed by a negative week — the contractor who owes money — is the one party who cannot see it. Truth-in-presentation asymmetry on adverse outcomes is a serious consumer-facing financial-integrity defect class, independent of intent.

## 5. Unpinned and untested — no deliberate doctrine

`tests/unit/contractor-earnings.test.ts` (39 lines, 2 tests) pins the missing-data doctrine for null inputs but **never exercises a negative input**. The suppression behavior is machine-unpinned — no test, no comment, no doctrine citation defends it. The `>= 0` reads as defensive validation whose semantic consequence was never examined.

## 6. Arithmetic plane itself verified correct

For completeness: the measures arithmetic (operating income, cash-available, ownership economics chains) is integer-cents exact subtraction — no rounding surface. The defect is purely the sign-suppression gate, not the math. Positive-input correctness was also confirmed live by transport-primary's positive control.

## 7. Recommendation (adjudication input, not a patch — outside lane authority)

Either (a) treat negative values as valid inputs — render true negative arithmetic, consistent with schema, KPI layer, and adjudicated settlement capability; or (b) if suppression is doctrinally intended pending accounting approval, it must be honestly labeled (not "missing data"), machine-pinned by test, and doctrine-cited. Reading (a) is strongly indicated: the data exists, the schema admits it, and the negative outcome is the contractor's most decision-critical information.

**Non-vacuity**: root cause verified at byte level in three independent artifacts (helper, schema migrations, KPI SQL); live-render failure independently reproduced by transport-primary's headless-browser audit. This lane did not re-execute the browser audit — the byte-level mechanism chain fully explains the observed failure with no residual degrees of freedom.
