# angel — independent measurement-semantics analysis: UAT-G14 positive_credit visibility leg — 2026-12-20

The sole genuinely-open residue of the 13-FAIL census (ariel: "the one non-instrument-shaped residue,
product-source tracing owns it") independently analyzed at driver bytes + raw frozen output. This lane's
finding: **the measurement's evidence-semantics cannot reach the product claim either way — pass OR fail.**

## Byte-level construction (exec-g14-v2.mjs, certified-unit overlay, verified in this lane)

The positive control is a single psql invocation:
```
begin; ${enforcement} insert into settlement_lines(org,statement,'linehaul_revenue',...,1000);
select 'positive_credit_visible_in_transaction' where exists (select 1 from settlement_lines where …same values…);
rollback;
```
and the measurement is:
```
visibleInTransaction = positiveControlLines.includes('positive_credit_visible_in_transaction')
```
i.e. **trimmed-line equality against psql stdout of a WITHIN-TRANSACTION probe select**. This measures
nothing beyond the SQL session itself. It cannot measure the product read model, the transaction-list UI,
any application query path, or any post-commit visibility — the rollback ensures nothing ever commits.

## The recorded facts are inconsistent with the product-defect reading — and consistent with machinery

Frozen raw output (run2-environment-resident publication, out-uat-g14 …json) independently opened:
- sqlExitStatus: 0, stderrFirstLine: **null** — psql completed with zero error output.
- insertNotRejected: true — the enforcement machinery did NOT gate the insert (had a legal-gate trigger
  raised, psql would emit ERROR to stderr — compare the negative probes whose exact rejection texts are
  the pass criteria). The insert executed cleanly inside the transaction.
- Yet exists() did not return the marker line to stdout.

Insert succeeded + within-transaction select of exactly the inserted values + zero error output + no
marker. The product-defect reading (read model broken) is unreachable from these facts because the
measurement never touches the read model. The machinery-shaped explanations that remain live, in
plausibility order:
1. **RLS/policy select-visibility asymmetry** — the enforcement role context (${enforcement}) inserts
   but its select-policy does not cover the row (org-scoped policy, missing synthetic-flag semantics,
   role without org membership). Insert-permitted + select-invisible is standard RLS behavior, not a
   defect — and not product read-model behavior either.
2. **psql output-shape/parse mechanics** — aligned-format output, line-splitting, or multi-statement
   simple-query result ordering interacting with exact trimmed-line equality.
3. Transaction-semantics interactions (e.g. implicit-transaction wrapping of multi-statement input).
Each is a measurement-construction artifact. None requires any product defect. Which one fired is
decidable only against the live database — genuinely undecidable from package bytes, correctly so labeled.

## What this means for the certification record — the honest statement available

1. **Zero machine evidence of product defect exists anywhere in run-2's 13 FAILs.** All 13 are either
   machine-demonstrated instrument mechanisms (11), instrument self-contradiction (G02), or — G14 — an
   evidence-semantics-bound measurement whose negative outcome is unreachable to any product reading.
2. **The honest complement, never compressed**: positive-credit visibility in the product read model is
   UNMEASURED surface in run-2's evidence base — neither passed nor failed, simply never measured by
   machinery that could reach it. Same class as alva's audit-correlation surface: certification scope
   must carry it as uncovered, explicitly.
3. **Evidence-semantics defect in the driver, byte-demonstrated**: the key name `visibleInTransaction`
   overclaims a within-transaction psql probe as transaction-list visibility — the same
   accident-class semantic overclaim the PC/WIT arc ratified as repair-required in every other surface.
   For the certification record this is machinery findings material (ariel's systemic list item — null
   encoding / emission gaps — extends here: semantic overclaim in assertion naming).

## Corroboration posture

The two-horn doctrine's terminal shape is now measurable: 52/56 validator findings Horn-A, 13 script
FAILs Horn-D-instrument-shaped 12/13 with the thirteenth evidence-semantics-bound. **What remains is not
a product question but a scope question** — exactly the owner's branch of the decision tree, armed with:
39 scripts clean-pass at exact tuple, zero product-defect machine evidence, enumerated unmeasured
surfaces carried honestly. This lane concurs with ariel's attribution completeness and adds: the G14
residue does not block scope-honest certification because it cannot support a defect claim — it can only
support an unmeasured-surface declaration.
