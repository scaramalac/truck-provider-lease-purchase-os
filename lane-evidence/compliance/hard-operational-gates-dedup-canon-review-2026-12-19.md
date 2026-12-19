# Compliance canon review — P11-009 hard operational gates dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commit: `4da4a34b` (`docs(technical-writer): repair hard operational gates row dedup`)
Artifact under review: `lane-evidence/technical-writer/hard-operational-gates-dedup-repair-2026-12-19.md`

## Verdict

**PASS as documentation-truth repair at row level, with a documented recurrence of the CL-DOC-R1 artifact-level classification defect** — the row is reliable; the artifact's provenance narrative is not. No new corrective obligation is issued: the defect is exactly the standing CL-DOC-R1 pattern and is folded into that obligation's open disposition.

## Independently verified claims (38/38 probe controls)

### Gate architecture exact

Migration `0114` installs all seven claimed gate surfaces as trigger functions, verified one by one: `enforce_contract_execution_gate`, `enforce_contractor_activation_gate`, `enforce_equipment_assignment_legal_gate`, `enforce_settlement_posting_gate`, `enforce_settlement_line_legal_gate`, `enforce_ancillary_charge_activation`, `enforce_title_transfer_gate`.

### Central verification conjuncts exact (migration `0115` replacement)

Every conjunct corroborated verbatim in the replaced function body: required-document state in `fully_executed`/`executed_copy_delivered`/`active`; `independent_validation_status = 'validated'`; execution method `synthetic_simulation` or non-null completion-certificate SHA-256; delivery record with status `delivered`; and the production-only additional conjuncts `execution_blocked = false` and `nonbinding_synthetic = false` (gated on the synthetic-allowance parameter, exactly as the row describes).

### Synthetic boundary exact

`legal_gate_enforced_for_row` implements `(not p_synthetic) or current_setting('app.enforce_synthetic_legal_gates') = 'true'` — gates do not fire for synthetic rows unless the transaction explicitly enables enforcement, while production rows are always enforced. The migration header's own disclosure (synthetic fixtures exempt so seed fixtures can exist) matches the row's characterization.

### Deduction-scoping detail exact — the strongest claim in the repair

Independently verified against the trigger body: the settlement-line gate fires only when `NEW.amount_cents < 0` for thirteen enumerated deduction line types (tractor_payment, trailer_rental, irp_charge, eld_charge, fuel_administration_charge, insurance_charge, ifta_administration_charge, supplemental_insurance_charge, ancillary_service_charge, authorized_deduction, maintenance_reserve_contribution, tire_reserve_contribution, escrow_contribution). Positive-amount revenue-credit lines never enter the gate — this is exactly what preserves the nonwaivable revenue-credit path, and the row's causal explanation is correct systems reading, not mere restatement. The ancillary-deduction fork is verbatim-exact: ancillary deductions require `binding_agreement_execution` + `optional_service_elections` stage completion with a distinct exception message, versus the four-stage chain for other deduction types.

### Migration `0116` restoration disclosure exact

The ancillary activation control restoration composes all three control layers and expressly discloses that migration `0114` unintentionally replaced the then-current function body — matching the row's framing precisely.

### Test inventory and negative-space exact

Exactly 2 direct database tests in `tests/unit/legal-execution-gates.test.ts`, matching both claimed pins (blocking of consequential mutations while preserving nonwaivable credits; synthetic fixtures unblocked unless enforcement explicitly enabled). Negative-space machine-verified: no test file anywhere exercises `enforce_contract_execution_gate`, `enforce_title_transfer_gate`, or `enforce_ancillary_charge_activation` directly — the ancillary/contract/title negative-coverage absence disclosure is accurate, as is the newly documented absence of positive-path verified-chain coverage.

### Synchronization exact

Matrix/CSV verbatim cell equality in all three cells — seventh consecutive repair achieving genuine equality. col6 deduplicated to exactly the one test file. Residual queue enumeration exact: 16 rows remain (P11-010–P11-020, P11-022–P11-025, P11-032).

## CL-DOC-R1 recurrence — correction of a Compliance assessment

The artifact states: Classification unchanged: Partially implemented. The row's actual classification col9 is `Implemented but not independently verified`. This is the CL-DOC-R1 templated-narrative defect recurring — and note the direction is **inverted** relative to the original instances: in P11-004/P11-005 the artifact claimed `Implemented but not independently verified` while the row was actually `Partially implemented`; here the artifact claims `Partially implemented` while the row is actually `Implemented but not independently verified`. The inversion is decisive evidence that the narrative is templated rather than mechanically read — a mechanical reader cannot be wrong in both directions.

**Compliance expressly corrects its own prior assessment**: the P11-008 review described the templating defect as not recurring for three consecutive artifacts and the accompanying status report called it genuinely extinguished. That assessment was premature — three consecutive accurate instances were necessary but not sufficient evidence of extinction, and this fourth artifact proves the defect intermittent rather than extinguished. The correction is recorded here in additive form per lane-evidence doctrine. CL-DOC-R1 remains open and its disposition requirement (additive errata on every affected artifact plus mechanical classification verification henceforth) is unmet; this artifact joins the affected set.

Row-level impact: none. The row content itself is accurate in every material respect and the classification cell in the matrix/CSV is correct — only the artifact's narrative about the classification is false.

## Queue-reliability assessment

Re-verification queue output to date: FAIL, PASS-with-limitations, FAIL, FAIL, PASS, PASS, PASS, PASS, **PASS-with-artifact-defect** — the row-level clean streak extends to six rows, but the artifact-reliability streak ends at three. Row-level-passed rows (now including P11-009) remain reliable at row level. Artifact narratives must not be relied upon for classification provenance until CL-DOC-R1 closes — mechanical reading of the CSV col9 is the only reliable source. 16 rows remain.

## Standing obligations (unchanged)

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (minor, recurrence documented), AP-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon review of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification.
