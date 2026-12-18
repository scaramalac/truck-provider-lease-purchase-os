# Compliance canon review — financial/accounting integration documentation-semantics repair

Date: 2026-12-18
Lane: compliance
Review posture: evidence-only legal/canon review
Reviewed integration head: `f6693447d6f52282eb8d8123d7532018a0400d7b`
Reviewed documentation commit: `c502b3e19a2d8649585e62248a5c1048e664766c`
Reviewed commit parent: `43748814f632eefde1c5e3d013786aada9d25e92`
Reviewed commit subject: `docs(technical-writer): correct financial accounting integration semantics`

## 1. Verdict

**PASS as documentation-truth repair, with a newline/digest provenance caveat.**

The technical-writer repair materially corrects the former overcompressed and overclassified `P11-030 Financial/accounting integration` row. Independent Compliance inspection corroborates the central implementation facts: the legal-execution settlement-line gate is narrower than the full debit-capable settlement-line inventory, synthetic rows are exempt unless transaction-local enforcement is enabled, the positive-credit test is not a nonwaivable payment/refund bypass proof, migration `0139` normalization evidence is append-only but explicitly synthetic-approval-referenced, purchase-payment controls are substantially stronger than the former row disclosed, and no committed evidence demonstrates a positive execution-complete settlement or ancillary accounting passage.

The reclassification from `Implemented but not independently verified` to `Partially implemented` with release-candidate blocker `yes` is truthful.

This verdict is documentation-truth only. It is **not** approval of production financial controls, legal-execution sufficiency, accounting correctness, migration approval, settlement deduction authority, ancillary accounting authority, or release readiness. It does not authorize implementation, migration, schema change, product-code change, legal-source edit, generated-document revision, database mutation, batch landing, freeze bypass, or production use.

## 2. Reviewed artifact identities and scope

Canonical LF identities at the reviewed commit:

| artifact | canonical LF bytes | canonical LF lines | SHA-256 |
|---|---:|---:|---|
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | 46,722 | 66 | `e85ca338cc11d583b0bd9a43249cccf2d0591aeb0c0b09cbd07ac26463f75271` |
| `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | 163,983 | 176 | `0bc8d9249b40d7b98c24ab26b28d012fb26687ee78087aca7c033d19fcfef162` |
| `lane-evidence/technical-writer/financial-accounting-integration-semantics-repair-2026-12-18.md` | 11,290 | 90 | `ac8c693331a5167197d794adfb05e013714b861490084a7faa869fc5d28a6221` |

The reviewed commit changed exactly:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`
- `lane-evidence/technical-writer/financial-accounting-integration-semantics-repair-2026-12-18.md`

It touched zero paths under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`.

Aggregate CSV classification counts changed exactly from 175 requirements / 85 `Implemented but not independently verified` / 53 `Partially implemented` / 5 `Missing` before the repair to 175 / 84 / 54 / 5 after it. The `P11-030` row remains unchanged at the reviewed integration head.

## 3. Independent source-truth findings

### 3.1 Legal-gate enforcement boundary — corroborated

Migration `0114` defines `legal_gate_enforced_for_row(p_synthetic boolean)` as true when the row is nonsynthetic or when the transaction-local setting `app.enforce_synthetic_legal_gates` is exactly `true`. Synthetic rows are therefore exempt by default. This is not a broad production enforcement mode; it is a transaction-local test/synthetic enforcement mechanism.

Migration `0115` relaxes the execution-blocker and nonbinding-evidence predicates only through `p_allow_synthetic`: the synthetic allowance bypasses `rdi.execution_blocked = false` and `eld.nonbinding_synthetic = false`. It does not relax the required document state, independent validation status, completion-certificate/synthetic-simulation condition, or delivered-record requirement.

### 3.2 Settlement-posting positive precondition — corroborated

When enforcement applies, settlement posting calls `legal_stage_execution_complete` over exactly:

- `application_initial_disclosures`
- `qualification_screening`
- `precontract_disclosures_review`
- `binding_agreement_execution`

The function selects a workflow associated with the current workflow-definition version, requires at least one applicable signed document in the relevant stages, requires every applicable required/conditionally-required/optional document with required/conditional signature requirement to pass `legal_required_document_execution_verified`, and additionally requires zero blocking stage reasons and zero blocking exceptions in `open` or `acknowledged` status.

The technical-writer description of that positive precondition is materially accurate.

### 3.3 Fixed legacy settlement-line gate and omitted debit-capable types — corroborated

The migration `0114` settlement-line legal gate applies only when `amount_cents < 0` and `line_type` is in a fixed legacy list:

- `tractor_payment`
- `trailer_rental`
- `irp_charge`
- `eld_charge`
- `fuel_administration_charge`
- `insurance_charge`
- `ifta_administration_charge`
- `supplemental_insurance_charge`
- `ancillary_service_charge`
- `authorized_deduction`
- `maintenance_reserve_contribution`
- `tire_reserve_contribution`
- `escrow_contribution`

The gate body does not include `adjustment_debit`, `protected_floor_recoupment`, `purchase_credit_forfeiture`, `reversal_debit`, or `final_settlement_adjustment`.

Independent application/schema inspection corroborates the practical significance of that omission:

1. `adjustment_debit` is live application-capable settlement input.
2. `protected_floor_recoupment` and `purchase_credit_forfeiture` are live negative settlement types in later migrations and application/test flows.
3. `reversal_debit` and `final_settlement_adjustment` remain schema primitives but have no application/lib TypeScript usage found by the probe.
4. Migration `0242` renames existing `escrow_contribution` rows to `legacy_security_escrow_contribution` and raises `security escrow deductions are prohibited by ratified program canon` for either security-escrow typing, making the `0114` gate's `escrow_contribution` entry obsolete for new rows.

This is a material canon finding: migration `0114` is not comprehensive legal-execution enforcement over all debit-capable settlement effects. The repaired row correctly refuses to describe it as comprehensive.

### 3.4 Ancillary activation composition — corroborated

Migration `0116` restores/composes multiple control layers rather than relying only on legal execution:

1. the ancillary service must be active and, when legal approval is required, approved;
2. positive commission/referral revenue requires approved legal evidence and an evidence document;
3. contractor election eligibility must be `verified` or `not_applicable`;
4. when the legal gate is enforced, binding-agreement and optional-service legal execution must be complete.

The repaired row correctly describes this as a composite control, not as proof of positive execution-complete production passage.

### 3.5 Positive-credit test scope — corroborated and narrow

`tests/unit/legal-execution-gates.test.ts` proves that, even with synthetic enforcement enabled, insertion of one positive `linehaul_revenue` line is not rejected by the deduction gate. It also proves denial of contractor activation, equipment assignment activation, one negative `authorized_deduction`, and settlement posting when legal execution is absent.

That evidence does not prove a separate nonwaivable payment or refund bypass. The whole-statement posting path remains gated. The repaired row's narrowing is correct.

The probe also found `app.enforce_synthetic_legal_gates` only in that legal-gate unit test corpus, with five occurrences. No committed test corpus demonstrates a positive execution-complete settlement or ancillary accounting passage under verified legal execution.

### 3.6 Migration `0139` normalization evidence — corroborated

Migration `0139`:

1. creates append-only `financial_migration_evidence` protection;
2. fails before mutation when whitespace canonicalization would merge duplicate operational source references;
3. fails before mutation when control characters require manual reconciliation;
4. records before and after row-hash evidence;
5. canonicalizes source references and backfills legacy idempotency keys;
6. constrains idempotency-key format and organization/schedule-scoped uniqueness.

Both before and after evidence rows use approval reference `synthetic-automated-migration-not-production-approval`. The repaired row is correct not to treat that as production dual-control migration approval.

### 3.7 Purchase-payment controls — corroborated as substantial but not closure

Independent inspection corroborates the technical-writer description of strong purchase-payment controls:

- strict calendar-shaped ISO date validation;
- safe nonnegative integer-cent validation with a configured maximum;
- positive payment amount;
- exact component sum `principal + interest + fee = amount`;
- canonical source-reference trimming/control-character rejection;
- idempotency-key format enforcement;
- purchase-schedule row locking;
- exact idempotent retry detection before insert;
- changed-key reuse returned as conflict evidence;
- legacy unreconciled-payment fail-closed behavior;
- principal capped against outstanding financed principal;
- exact installment allocation and exact component reconciliation;
- in-house financing journal creation where applicable.

Direct allocation proceeds in installment order and allocates principal, then financing charge, then fees within each installment. It skips terminal void/waived rows and atomically refuses overpayment after allocatable installment capacity is exhausted. Settlement pass-through consumption requires exact whole scheduled installment components in due order, rejects duplicate/foreign/out-of-order/already-consumed installments, and uses a typed funding-channel conflict. Reversal applications are signed, reverse accruals, and restore prior scheduled/deferred status where exact netting supports restoration.

### 3.8 Settlement pass-through controls — corroborated

The settlement implementation requires, among other controls:

1. an active purchase schedule;
2. approved legal characterization status (`purchase_option_lease_approved` or `secured_financing_approved`);
3. approved financing disclosure status (`management_counsel_approved` or `independent_counsel_approved`);
4. contractor-payment-continuation permission;
5. the latest effective election to be `settlement_pass_through_elected` and continuously effective from no later than the settlement period start;
6. whole seven-day settlement periods, with partial-week deduction refusal;
7. machine-readable purchase-schedule/installment allocation intent;
8. exact equality between allocation-intent totals and the settlement deduction;
9. exact whole-installment consumption in due order;
10. fail-closed treatment of legacy unreconciled payment evidence and direct/settlement funding-channel conflicts;
11. pass-through payable ledger control agreement.

These facts support the row's strengthened purchase-payment half. They still do not close the legal-execution coverage gaps or prove positive execution-complete end-to-end accounting passage.

### 3.9 Evidence corpus — corroborated

The cited test files contain the claimed coverage shape:

- `tests/unit/purchase-payment-allocation.test.ts` covers principal-first boundary allocation, overpayment atomicity, legacy unreconciled fail-closed behavior, third-party financing, terminal installment skipping, exact settlement consumption, malformed/non-exact/out-of-order consumption, funding-channel conflicts, signed reversals, and accrual reversal behavior.
- `tests/unit/purchase-payment-idempotency.test.ts` covers concurrent exact retries, changed-detail conflict behavior, malformed dates/amounts, canonical source constraints, and migration-evidence immutability.
- `tests/unit/settlement-tractor-payment-linkage.test.ts` covers exact decomposition, whole-week and multiweek settlement linkage, reversal journals, election revocation/defaults, channel conflicts, serialized duplicate posting, independent-provider accounting, legacy fail-closed behavior, actor-scoped RLS, append-only posture, and machine linkage validation.

The Atlas UAT-G14 artifact at `lane-evidence/atlas/binding-rc-run-2b470085/runs/uat-g14/se-uat-g14-2b470085-0d41-4139-9447-32e9ccd79273.json` records disposition PASS, seven exact negative mutation rejections, positive-credit control success, rollback/no-persistent-probe-state controls, and measured commit `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`. Compliance independently confirmed zero differences from that measured commit to the reviewed head across `db/migrations`, `lib/lifecycle`, `lib/actions/settlements.ts`, and the four directly relevant test files.

## 4. Newline/digest provenance caveat

The technical-writer artifact says the two edited documentation files remained uniform CRLF. That statement is not accurate as a committed-blob statement:

- the committed `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` blob is LF-only: zero CRLF sequences and 66 LF lines;
- the committed `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` blob is uniform CRLF: 176 CRLF sequences;
- the Windows working copy may differ because repository checkout conversion is active, but the artifact does not distinguish working-tree bytes from committed blobs.

The artifact also cites UAT-G14 SHA-256 `8419bfaf3c9dc6ea37c91e3a0bcd0ef837026f961509f50daaf47a3e9111d483`. Compliance confirms this is the exact raw-byte digest of the CRLF JSON file. Under canonical LF evidence identity, the same file is 3,611 bytes with SHA-256 `57eeecea9e687c1c827998e47c744a0d7ba5dee33cbe783772ee5f1c1413f307`. The technical-writer citation is therefore accurate only as a raw-byte digest and should have been labeled as such.

This caveat does not alter the substantive row-truth verdict because Compliance independently verified the underlying facts. It is nevertheless a canon-provenance discipline issue: future validation claims and artifact digests must state whether they describe working-tree bytes, committed raw bytes, or canonical LF bytes.

## 5. Validation performed for this review

Compliance produced and ran `lane-evidence/compliance/probe-financial-accounting-docs-review.py`. The compact probe independently checked exact commit identity, changed-path scope, canonical artifact identities, aggregate classification counts, row persistence, migration/source facts, test-corpus shape, UAT artifact structure and identity, zero relevant product drift since the UAT measured commit, and newline/digest provenance.

Result: **60/60 checks passed**, exit code `0`.

Compliance also independently reran the static documentation validation pair:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 31/31 tests passed;
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements, with 84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`.

Compliance did not rerun database-backed unit tests or browser/UAT tests for this documentation review. Those are cited as committed evidence, not re-executed evidence.

## 6. Canon assessment

The repaired row is materially more truthful than the superseded row. In particular:

1. It prevents migration `0114` from being misread as comprehensive deduction enforcement.
2. It prevents the synthetic exemption from being hidden.
3. It prevents a positive revenue-credit insertion test from being misread as a nonwaivable payment/refund bypass.
4. It distinguishes append-only synthetic migration-normalization evidence from production dual-control approval.
5. It gives appropriate weight to the strong purchase-payment validation corpus without converting that strength into legal-execution closure.
6. It correctly keeps the requirement release-blocking and partial.

This is the correct canon posture. Strong exact accounting machinery and strong fail-closed negative evidence do not prove comprehensive legal authorization, comprehensive debit-type coverage, or positive execution-complete production passage.

## 7. Residual canon requirements

The following remain open implementation/evidence requirements. They are not defects in the documentation repair; they are the correctly documented residual release blockers.

1. **FIN-DOC-R1 — omitted debit-capable legal-gate coverage.** `adjustment_debit`, `protected_floor_recoupment`, `purchase_credit_forfeiture`, and any intentionally retained debit-capable `reversal_debit`/negative-capable `final_settlement_adjustment` semantics must receive an exact legal-execution enforcement disposition. Either gate them, retire them, or document a separately justified control path; do not treat the legacy `0114` list as comprehensive.
2. **FIN-DOC-R2 — positive execution-complete passage absent.** No committed evidence demonstrates settlement posting or ancillary activation passing because required legal execution is complete. Negative fail-closed evidence is not positive passage evidence.
3. **FIN-DOC-R3 — synthetic boundary must remain explicit.** Synthetic rows are exempt unless transaction-local enforcement is enabled. Validation evidence must identify row synthetic state and enforcement setting whenever gate behavior is claimed.
4. **FIN-DOC-R4 — production migration-normalization approval remains open.** Migration `0139` before/after hash evidence is append-only but expressly synthetic-approval-referenced; production dual-control approval is separate and remains pending.
5. **FIN-DOC-R5 — no nonwaivable payment/refund bypass proof.** The positive `linehaul_revenue` insertion control is narrow. Any separate nonwaivable payment/refund bypass claim requires independent positive evidence while preserving whole-statement legal-gate doctrine.
6. **FIN-DOC-R6 — newline/digest provenance discipline.** Future evidence must label raw working-tree bytes, committed raw bytes, and canonical LF bytes distinctly. Canonical LF identity remains controlling for Compliance cross-clone comparison unless a binding artifact expressly requires raw-byte identity.

## 8. Boundary

This review is additive Compliance evidence. It modifies no product code, migration, schema, test, script, legal source, generated legal document, database state, production configuration, or controlled evidence input. It does not authorize implementation, re-landing, migration, legal redlining, generated-document revision, database mutation, production signing, production financial posting, production migration approval, or legal sufficiency. It does not close C-1/C-2/C-2A/H-0, any contract-generation re-landing blocker, any release-candidate blocker, or any counsel-review requirement.
