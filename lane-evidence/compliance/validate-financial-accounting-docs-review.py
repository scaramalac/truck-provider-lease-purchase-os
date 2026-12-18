#!/usr/bin/env python3
"""Structural validation for the Compliance financial/accounting documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'financial-accounting-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-financial-accounting-docs-review.py'
probe_run_path = base / 'financial-accounting-docs-canon-probe.txt'
static_run_path = base / 'financial-accounting-docs-static-tests-run.txt'
static_exit_path = base / 'financial-accounting-docs-static-tests-exit.txt'
phase12_run_path = base / 'financial-accounting-docs-phase12-validation-run.txt'
phase12_exit_path = base / 'financial-accounting-docs-phase12-validation-exit.txt'
errors = []

required_files = [review_path, probe_path, probe_run_path, static_run_path, static_exit_path, phase12_run_path, phase12_exit_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'financial/accounting integration documentation-semantics repair',
        'f6693447d6f52282eb8d8123d7532018a0400d7b',
        'c502b3e19a2d8649585e62248a5c1048e664766c',
        '43748814f632eefde1c5e3d013786aada9d25e92',
        'PASS as documentation-truth repair, with a newline/digest provenance caveat',
        'not** approval of production financial controls',
        'e85ca338cc11d583b0bd9a43249cccf2d0591aeb0c0b09cbd07ac26463f75271',
        '0bc8d9249b40d7b98c24ab26b28d012fb26687ee78087aca7c033d19fcfef162',
        'ac8c693331a5167197d794adfb05e013714b861490084a7faa869fc5d28a6221',
        'touched zero paths under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        '85 `Implemented but not independently verified` / 53 `Partially implemented` / 5 `Missing`',
        '175 / 84 / 54 / 5',
        'legal_gate_enforced_for_row(p_synthetic boolean)',
        'app.enforce_synthetic_legal_gates',
        'Migration `0115` relaxes the execution-blocker and nonbinding-evidence predicates only through `p_allow_synthetic`',
        'application_initial_disclosures',
        'qualification_screening',
        'precontract_disclosures_review',
        'binding_agreement_execution',
        'zero blocking stage reasons and zero blocking exceptions in `open` or `acknowledged` status',
        '`adjustment_debit`, `protected_floor_recoupment`, `purchase_credit_forfeiture`, `reversal_debit`, or `final_settlement_adjustment`',
        '`adjustment_debit` is live application-capable settlement input',
        '`reversal_debit` and `final_settlement_adjustment` remain schema primitives but have no application/lib TypeScript usage',
        'security escrow deductions are prohibited by ratified program canon',
        'not comprehensive legal-execution enforcement over all debit-capable settlement effects',
        'active and, when legal approval is required, approved',
        'positive commission/referral revenue requires approved legal evidence',
        '`verified` or `not_applicable`',
        'insertion of one positive `linehaul_revenue` line is not rejected',
        'does not prove a separate nonwaivable payment or refund bypass',
        '`app.enforce_synthetic_legal_gates` only in that legal-gate unit test corpus',
        'synthetic-automated-migration-not-production-approval',
        'production dual-control migration approval',
        'principal + interest + fee = amount',
        'purchase-schedule row locking',
        'changed-key reuse returned as conflict evidence',
        'principal capped against outstanding financed principal',
        'allocates principal, then financing charge, then fees within each installment',
        'exact whole scheduled installment components in due order',
        'active purchase schedule',
        'purchase_option_lease_approved',
        'secured_financing_approved',
        'management_counsel_approved',
        'independent_counsel_approved',
        'whole seven-day settlement periods',
        'exact equality between allocation-intent totals and the settlement deduction',
        'fail-closed treatment of legacy unreconciled payment evidence',
        '8419bfaf3c9dc6ea37c91e3a0bcd0ef837026f961509f50daaf47a3e9111d483',
        '57eeecea9e687c1c827998e47c744a0d7ba5dee33cbe783772ee5f1c1413f307',
        '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810',
        'zero differences from that measured commit to the reviewed head',
        'committed `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` blob is LF-only',
        'committed `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` blob is uniform CRLF',
        'accurate only as a raw-byte digest',
        'working-tree bytes from committed blobs',
        '60/60 checks passed',
        '2 test files passed, 31/31 tests passed',
        '84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`',
        'did not rerun database-backed unit tests or browser/UAT tests',
        'Strong exact accounting machinery and strong fail-closed negative evidence do not prove comprehensive legal authorization',
        'FIN-DOC-R1 — omitted debit-capable legal-gate coverage',
        'FIN-DOC-R2 — positive execution-complete passage absent',
        'FIN-DOC-R3 — synthetic boundary must remain explicit',
        'FIN-DOC-R4 — production migration-normalization approval remains open',
        'FIN-DOC-R5 — no nonwaivable payment/refund bypass proof',
        'FIN-DOC-R6 — newline/digest provenance discipline',
        'does not authorize implementation, re-landing, migration, legal redlining, generated-document revision, database mutation, production signing',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production-ready approval', 'certified compliant', 'financial controls are approved']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=60/60' not in run:
        errors.append('probe run does not report checks_passed=60/60')
    if 'failures:' in run:
        errors.append('probe run contains failures')

if static_run_path.exists():
    static = static_run_path.read_text(encoding='utf-8')
    if 'Test Files  2 passed (2)' not in static or 'Tests  31 passed (31)' not in static:
        errors.append('static test output missing 2 files/31 tests pass lines')
if static_exit_path.exists() and static_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('static test exit capture is not 0')

if phase12_run_path.exists():
    phase12 = phase12_run_path.read_text(encoding='utf-8')
    if 'phase 12 traceability validation passed: 175 requirements' not in phase12:
        errors.append('phase12 validation output missing pass line')
    if 'Implemented but not independently verified: 84' not in phase12 or 'Partially implemented: 54' not in phase12 or 'Missing: 5' not in phase12:
        errors.append('phase12 validation output does not match reviewed-head aggregate totals')
if phase12_exit_path.exists() and phase12_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('phase12 validation exit capture is not 0')

for path in required_files:
    if path.exists() and b'\r' in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: financial-accounting-docs-review errors=0 required_needles=' + str(len(needles)))
