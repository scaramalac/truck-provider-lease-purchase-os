#!/usr/bin/env python3
"""Structural validation for the Compliance legal-deadline documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'legal-deadline-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-legal-deadline-docs-review.py'
probe_run_path = base / 'legal-deadline-docs-canon-probe.txt'
static_run_path = base / 'legal-deadline-docs-static-tests-run.txt'
static_exit_path = base / 'legal-deadline-docs-static-tests-exit.txt'
phase12_run_path = base / 'legal-deadline-docs-phase12-validation-run.txt'
phase12_exit_path = base / 'legal-deadline-docs-phase12-validation-exit.txt'
errors = []

required_files = [review_path, probe_path, probe_run_path, static_run_path, static_exit_path, phase12_run_path, phase12_exit_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'legal deadline engine documentation-semantics repair',
        'f2cebeffe281e222141bafe1928db3c1a41cb511',
        '3b7eacf80b964d970cd1283b22caa2c792059e7d',
        'd99fe66f6f0521b9db9f5f97327241d1f43a187a',
        'PASS as documentation-truth repair, with the same newline-provenance caveat',
        'not** approval of deadline-engine implementation',
        'dbd865a416ff4b9d3fede96b80dc7e0baee3b874e3bdecbce03dc6281fee307d',
        '56f97f606fc734f9acf3447420dd5084fa72369726d5086dc062f1029dbe1a1b',
        'c0b7c003496595da2b68be4f5ab552b8aabd7b253bd99512843c8f3b6c30bf7b',
        'touched zero paths under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        '175 requirements / 84 `Implemented but not independently verified` / 54 `Partially implemented` / 5 `Missing`',
        'free-text `deadline_type`',
        'due_at timestamptz',
        '`open`, `met`, `overdue`, `waived_not_permitted`, or `cancelled`',
        'no separate contractor read policy for `legal_deadlines`',
        'token `legal_deadlines` occurs only in',
        'db/migrations/0106_legal_workflow_foundation.sql',
        'app/(authenticated)/legal-workflows/page.tsx',
        'structurally zero in ordinary application operation',
        'manual database manipulation could still create rows',
        'deadline engine foundation present',
        'does not implement a deadline queue, detail page, contractor interface',
        'exactly 49 document entries',
        'pending counsel-approved deadline matrix',
        'not currently specified; pending legal retention/deadline matrix',
        'insurance/policy expiration must be tracked',
        'payment_due',
        'title_submission_deadline',
        'escrow_refund_deadline',
        'static transaction input/document language',
        'termination_date + 30 days',
        'termination_date + 45 days',
        'operates on `escrow_accounts`, not `legal_deadlines`',
        'Operational governance `workflow_instances` have `deadline_at`',
        'Ancillary tax/permit code creates synthetic filing-deadline notifications',
        'Because `legal_deadlines` does not occur in the test corpus at all, no direct legal deadline engine test exists',
        'jurisdiction/timezone behavior, automatic met/overdue transition, escalation, blocking behavior',
        'committed `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` blob is LF-only',
        'committed `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` blob is uniform CRLF',
        '34/34 checks passed',
        '2 test files passed, 31/31 tests passed',
        '84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`',
        'did not rerun database-backed unit tests or browser tests',
        'schema presence is not engine implementation',
        'dashboard count of rows that no application writer can ordinarily create is not operational deadline monitoring',
        'adjacent contractual deadlines, escrow refund dates, operational workflow deadlines, and ancillary tax notifications are not the Phase 11 legal deadline engine',
        'LDE-DOC-R1 — counsel-approved deadline matrix absent',
        'LDE-DOC-R2 — writer/scheduler/calculation engine absent',
        'LDE-DOC-R3 — lifecycle automation absent',
        'LDE-DOC-R4 — visibility surface absent',
        'LDE-DOC-R5 — jurisdiction/timezone semantics absent',
        'LDE-DOC-R6 — adjacent evidence must remain bounded',
        'LDE-DOC-R7 — newline-provenance discipline',
        'does not authorize implementation, re-landing, migration, legal redlining, generated-document revision, database mutation, production signing',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production-ready approval', 'certified compliant', 'deadline engine is approved']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=34/34' not in run:
        errors.append('probe run does not report checks_passed=34/34')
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
print('validation ok: legal-deadline-docs-review errors=0 required_needles=' + str(len(needles)))
