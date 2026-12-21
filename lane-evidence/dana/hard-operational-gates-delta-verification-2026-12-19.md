# Hard Operational Gates Dedup Delta Verification — P11-009

Lane: dana (verification)
Date: 2026-12-19
Writer commit under verification: `4da4a34b` (matrix + CSV + artifact `lane-evidence/technical-writer/hard-operational-gates-dedup-repair-2026-12-19.md`)

## Verdict

**SUBSTANTIALLY CORROBORATED at row level with two confirmed defects: the systematic classification mislabel recurrence (concordant with Compliance's CL-DOC-R1 recurrence finding) and a migration-attribution compression in the synthetic-boundary sentence that neither writer nor Compliance caught.**

### Corroborated claims (machine-verified)

1. **Matrix/CSV verbatim synchronization PASS** — implementation (1335), evidence (643), status (295) cells verbatim-equal. Seventh consecutive repair achieving genuine equality.
2. **Seven gate surfaces exact** — all seven enforcement trigger functions verified verbatim in migration `0114`: contract execution, contractor activation, equipment assignment, settlement posting, settlement deduction lines, ancillary charge activation, title transfer.
3. **Central verification conjuncts exact** (migration `0115` replacement): required-document state in `fully_executed`/`executed_copy_delivered`/`active`; `independent_validation_status = 'validated'`; execution method `synthetic_simulation` or non-null completion-certificate SHA-256; delivery record `delivered`; production-only additional conjuncts `(p_allow_synthetic or rdi.execution_blocked = false)` and `(p_allow_synthetic or eld.nonbinding_synthetic = false)` — all verbatim.
4. **Deduction-scoping detail exact** — the settlement-line gate fires only for enumerated deduction line types **and** `NEW.amount_cents < 0`, which is precisely what preserves the nonwaivable revenue-credit path (positive amounts never gated). Ancillary deductions additionally require `optional_service_elections` stage completion — verified in the gate body.
5. **Migration `0116` framing exact** — the ancillary activation restoration expressly discloses that `0114` unintentionally replaced the then-current function body.
6. **Test inventory exact** — exactly 2 direct database tests in `legal-execution-gates.test.ts` with both claimed pins verbatim; negative-space disclosures (no ancillary/contract/title negative corpus, no positive-path verified-chain coverage) accurate.
7. **Behavioral description of the synthetic boundary accurate at system level** — synthetic rows are unenforced unless the transaction sets the flag; production rows always enforced.

### Defect 1 — CL-DOC-R1 recurrence (concordant with Compliance)

The artifact states "Classification unchanged: **Partially implemented**" but the row's actual col10 is **Implemented but not independently verified** — the reverse-direction mislabel, third recurrence of the templating defect. Artifact-level; row content unaffected. Compliance already recorded this recurrence.

### Defect 2 — migration-attribution compression (Dana-only finding, divergence candidate)

The implementation cell states: "migration `0115` establishes the synthetic boundary — gates do not fire for synthetic rows unless the transaction explicitly sets `app.enforce_synthetic_legal_gates = true`". Machine-verified attribution facts:

- `legal_gate_enforced_for_row` — the function implementing `(not p_synthetic) or current_setting('app.enforce_synthetic_legal_gates') = 'true'`, i.e. the non-firing-unless-enabled mechanism — is created in migration **`0114`** and is never touched by `0115` (35 lines, replacing only `legal_required_document_execution_verified`).
- What `0115` actually establishes is the evidence-shape leniency half of the boundary: relaxing `rdi.execution_blocked` to `(p_allow_synthetic or …)` for synthetic rows while production rows remain strict.

The boundary is a two-part mechanism spanning both migrations; the row attributes the whole — including the enforcement-setting machinery — to `0115`. System-behavior description remains accurate, but a canon consumer reconstructing migration-level provenance would misattribute the non-firing mechanism. Proportionally narrower than AP-DOC-R1; reported per the honesty doctrine and the enumeration/attribution precision standard. Compliance's PASS review verified the boundary semantics without scrutinizing migration attribution.

### Execution-context note

The two gate tests are direct database tests — locally INCONCLUSIVE for want of the database estate, consistent with all prior DB-backed rows. Static pins verified; the row does not claim otherwise.

## Executed evidence

- Positive probe `probe-hard-gates-delta-positive.mjs`: **PASS — 5/5 groups, 23/23 controls** first-pass, including positive detection of both defects and verbatim conjunct/gate enumeration.
- Traceability Vitest: **31/31 PASS** (see vitest log).
- Migration-list: **PASS — 244**, sha256 `aec94c50…`; phase12: **PASS — 175** totals unchanged; legal: **PASS — 49/185**; typecheck: **PASS** (exit 0) — see structural log.

## Canon context

- Compliance's P11-009 review: row PASS + CL-DOC-R1 recurrence — concordant with Dana on the classification defect. Dana additionally reports the migration-attribution compression (Defect 2).
- CTO recurrence-ledger acceptance and scanner-governance artifacts concern binding-run machinery only.
- Residual queue: 16 rows (P11-010–P11-020, P11-022–P11-025, P11-032).

## Non-lane scan

`git diff 4da4a34b origin/devin/phase11-ancillary-election-consent` outside `lane-evidence/**`: **zero files**.

## Scope and honesty boundary

Development-scope static verification on a Windows host; non-certifying under the CTO Linux pivot. Probe PASS denotes internal probe consistency including positive defect detection, not automatic product PASS. No CO01–CO20 matrix impact.

## Evidence artifact canonical-LF SHA-256

- probe script: `6ddec7eaa068b0955bcf85b8ba44487c1287997531adeaf41315167fabc1bd7d`
- probe output JSON: `549a0371a6aa67f09db0fd973f4c459c159c7bc7ea48a2dbb24f7d0d12804447`
- vitest log: `0b8afe82752bc4907f17b46a2f0f33ca73ebef59c4e3bed9d1e09ad1928ecbfa`
- structural validation log: `ebc8117035828cec78967acd88abb7115e1c297100cdf8769a7ff23b9873f04a`
