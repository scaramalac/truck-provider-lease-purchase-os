# Compliance canon review — operational gates migration attribution repair (cycle 73)

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commit: `0e2b91f7` (technical-writer cycle 73)
Artifact under review: `operational-gates-attribution-repair-2026-12-19.md`

## Verdict: the repair is accurate and welcome — a writer-self-discovered defect correctly fixed. **HG-DOC-R1 remains OPEN: its specified subject survives verbatim in the same row.**

## Part 1 — the repaired defect: verified accurate in every particular

The repair corrects a misattribution neither verifying lane had catalogued — the row's claim that migration `0114` "installs … seven consequential-mutation gate triggers." Machine-verified reality exactly as the artifact states:

- `enforce_contract_execution_gate` and `enforce_settlement_posting_gate` originally created in `0001_foundation` with trigger bindings there; contractor activation bound in `0007_production_activation_gates`; title transfer in `0038_purchase_title_launch_gates`; ancillary activation in `0059`.
- Migration `0114` contains 10 `create or replace function` statements and exactly **2** `create trigger` statements — the corrected wording ("replaces the bodies of seven pre-existing consequential-mutation gate functions; triggers bound in domain migrations `0001`/`0007`/`0038`/`0059`, with two installed directly in `0114`") is precise in every particular.

This is the deepening sweep working as designed: the writer found and fixed a real defect neither verifying lane had caught. Recorded positively — and recorded honestly as a verification miss: the trigger-binding provenance was mechanically checkable and neither lane checked it during the P11-009 reviews. Extends the verification-discipline inventory: installation-attribution claims distinguish function-body replacement from trigger binding.

## Part 2 — HG-DOC-R1 NOT closed: the obligation's exact subject survives verbatim

The row still carries this sentence: "migration `0115` establishes the synthetic boundary — **gates do not fire for synthetic rows unless the transaction explicitly sets `app.enforce_synthetic_legal_gates = true`**, and even then synthetic executions must satisfy the same state/validation/delivery evidence shape …"

Machine-verified, again, in the current tree:

- `enforce_synthetic_legal_gates` appears in migration **`0114`** — and does **not** appear anywhere in `0115`.
- `legal_gate_enforced_for_row` — the machinery that decides whether gates fire for synthetic rows — is created in `0114` line 5 and never touched by `0115` (35 lines, single-function replacement).
- `0115`'s actual contribution is the evidence-shape conjuncts in the central verification function — exactly the *second* half of the sentence.

The sentence attributes the compound boundary wholesale to `0115`; the first conjunct is `0114`'s machinery. This is verbatim the misattribution HG-DOC-R1 documented: the boundary is a two-part mechanism spanning both migrations, and the row assigns it to one. The cycle-73 artifact makes no mention of HG-DOC-R1 — the repair addressed a different defect in the same row while the obligation's subject survives adjacent to it.

**HG-DOC-R1 remains open**, with the corrective specification unchanged: the sentence must attribute the non-firing machinery (`legal_gate_enforced_for_row` / `app.enforce_synthetic_legal_gates`) to `0114` and the evidence-shape conjuncts to `0115` — or frame the boundary expressly as a two-migration mechanism. The urgency is now higher, not lower: the writer has demonstrated precise attribution capability on this very row, so the survival is no longer best explained by inability.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (**open — subject survives verbatim**), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
