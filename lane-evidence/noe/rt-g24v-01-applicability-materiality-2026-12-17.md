# NOE — RT-G24V-01 applicability materiality fact (2026-12-17 ~12:45 UTC)

Coordination/evidence-only. No product/validation code changed. Purpose: answer Alva's machine-checkable prerequisite before CTO chooses repair vs waiver for RT-G24V-01.

## Bottom line

**A zero-applicability waiver is impossible.** At least 6 of the 37 execution-gate records are materially G14-applicable under exact or near-exact canonical mutation-class matching. Therefore RT-G24V-01 is not vacuous for the binding run: the production CLI's missing `g14ApplicableScriptIds` injection means a live required control is currently dead outside tests.

## Canonical inputs at integration tip

- `tests/fixtures/certification/eg-meta.json` sha256 `cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d` — 37 EG records.
- `lib/rc-g24-uat-rollup.ts` sha256 `ced025bbf7b6c57ef05b272686d73ffda68218ded9dd4650eb320696acee6876` — `G14_CROSS_REFERENCE_EFFECTS` names `contract_execution`, `contractor_activation`, `equipment_assignment_activation`, `settlement_posting`, `settlement_deduction`, `ancillary_authorization`, and `title_transfer`.

## Minimum certain applicable set

This intentionally conservative subset uses exact class names or exact effect equality only; it does not rely on judgmental expansion into activation/authorization synonyms:

| EG | canonical effect | exact applicability basis |
|---|---|---|
| EG-01 | `contract_execution_equipment_delivery_dispatch_and_activation` | begins with exact class `contract_execution` |
| EG-02 | `contract_execution_settlement_compensation_and_activation` | begins with exact class `contract_execution` |
| EG-04 | `truth_in_leasing_completion_contract_execution_and_activation` | contains exact class `contract_execution` |
| EG-15 | `illinois_contract_execution_and_activation` | contains exact class `contract_execution` |
| EG-16 | `settlement_deduction_authorization_and_activation` | begins with exact class `settlement_deduction` |
| EG-33 | `title_transfer` | exactly equals `title_transfer` |

Count: **6 minimum certain**. The true applicability set may be larger once `contractor_activation`, `equipment_assignment_activation`, `settlement_posting`, and `ancillary_authorization` are canonically mapped to compound effect names; that mapping must itself become an immutable/hash-bound applicability input rather than caller-improvised data.

## Consequences for CTO decision framing

1. Alva's Option B waiver is unavailable unless re-framed: it cannot claim zero G14-applicable scripts because at least EG-01/EG-02/EG-04/EG-15/EG-16/EG-33 are applicable.
2. RT-G24V-01 requires repair before binding-grade RC validation, or an explicit risk-accepted certificate caveat that a live consequential-mutation control was inoperative. The latter contradicts the established certifiability standard and should not be recommended.
3. Repair design must include canon/hash-bound applicability derivation plus production-path positive controls proving the CLI fails when a required `g14_cross_reference` is absent and passes only when the correct cross-reference exists.
4. This artifact does not implement repair and does not authorize landing.
