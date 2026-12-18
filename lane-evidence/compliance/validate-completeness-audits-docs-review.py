#!/usr/bin/env python3
"""Structural validation for the Compliance completeness-audits documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'completeness-audits-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-completeness-audits-docs-review.py'
probe_run_path = base / 'completeness-audits-docs-canon-probe.txt'
probe_stdout_path = base / 'completeness-audits-docs-probe-run.stdout'
probe_stderr_path = base / 'completeness-audits-docs-probe-run.stderr'
probe_exit_path = base / 'completeness-audits-docs-probe-exit.txt'
static_path = base / 'completeness-audits-docs-static-validation.txt'
currentness_path = base / 'completeness-audits-docs-currentness-2026-12-18.txt'
errors = []
required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, static_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Completeness-Audits Documentation Semantics Repair',
        '9db3f5432a7736001dedb3922027710d7029d0d3',
        '86347f28735678463eaa8d30bc63048f24a5b2ed',
        'f444cb6e879455219d96fc407a503be134e00aab',
        '`P11-033` — Completeness audits',
        '**47/47 checks passed**, exit `0`',
        '**PASS as documentation-truth repair, with the recurring newline-provenance caveat.**',
        'does **not** approve or implement a completeness-audit system',
        '6c92b0e896b5f3880cd0f9ec513490d056f4964f5e8597ea3761152ba7f5b9d7',
        '11320676fda6f3b757e3cb3c065bc995b50f3d6eca621db755e1019d05bc89fc',
        'ef36df417c40b3e63546f29b9b78b0169d95771dd57500635dff9d6722eed13f',
        'touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'zero controlled implementation drift',
        '175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`',
        'severity `info`/`warning`/`blocking`/`critical`',
        'status `open`/`acknowledged`/`resolved`/`superseded`',
        'enables and forces row-level security across the legal checklist/exception family',
        'db/migrations/0106_legal_workflow_foundation.sql',
        'db/migrations/0114_legal_execution_operational_gates.sql',
        'app/(authenticated)/legal-workflows/page.tsx',
        'Whitespace-tolerant scan found no `insert into` or `update` writer',
        'no exception queue, resolution interface, or writer affordance',
        'exactly 49 documents, exactly matching the 49-document inventory',
        'zero unassigned inventory IDs',
        'missingWorkflowDocumentTypeCount` is exactly 5',
        'contractor application and business entity intake',
        'privacy and information collection disclosure',
        'electronic communication consent',
        'electronic signature consent and E-SIGN disclosure',
        'screening authorizations under FCRA/PSP/DPPA/clearinghouse',
        'generation/test-time inventory control',
        'deterministically resolves checklist applicability from manifest and transaction facts',
        'current-state projections/exports',
        'captures template-version snapshots, verifies snapshot/template artifact hashes',
        'rejects material transaction inputs left unpopulated',
        'pending independent attorney/business approval, synthetic, non-executable, and not for signature',
        'do not continuously compare post-generation artifacts, signed packages, delivery evidence, ledger outcomes',
        '`legal_stage_execution_complete` requires a current-version workflow',
        'at least one delivered record per applicable required document',
        'not recipient-complete delivery evidence analysis',
        'preventive gates. They neither scan the fleet nor emit audit findings',
        'fixed-subset negative-line query for missing contractual basis',
        'does not semantically compare actual deductions against executed authorization terms',
        'release evidence, not a production continuous completeness audit',
        '`signature_fields` with type, page, coordinates, dimensions, required flag, and `pending_render_validation`',
        'no field-value writer, no update path for `signature_fields`',
        'no rendered-initial or acknowledgment inspection',
        'no completeness scheduler or worker script',
        'committed `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` blob is LF-only',
        'committed `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` blob is uniform CRLF',
        '47/47 checks passed**, exit code `0`',
        '2 test files passed, 31/31 tests passed',
        'did not rerun database-backed unit tests or browser tests',
        'an unused exception table is not an audit-finding lifecycle',
        'static manifest coverage test is not continuous operational completeness auditing',
        'on-demand checklist/readiness projections are not audit jobs',
        'generation-time input/controlled-term validation is not post-generation artifact, delivery, or ledger auditing',
        'preventive legal execution gates and fixed release-candidate scans are not semantic compliance-audit coverage',
        'CA-DOC-R1 — continuous audit execution absent',
        'CA-DOC-R2 — finding lifecycle absent',
        'CA-DOC-R3 — version/use audit absent',
        'CA-DOC-R4 — execution semantic audit absent',
        'CA-DOC-R5 — post-generation consistency audit absent',
        'CA-DOC-R6 — evidence completeness audit absent',
        'CA-DOC-R7 — library assignment audit absent',
        'CA-DOC-R8 — direct audit test corpus absent',
        'CA-DOC-R9 — newline-provenance discipline',
        'does not authorize implementation, migration, audit activation, production scanning',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['audit system approved', 'compliance audit complete', 'certified compliant']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=47/47' not in run:
        errors.append('probe run does not report checks_passed=47/47')
    if 'failures:' in run:
        errors.append('probe run contains failures')
if probe_stdout_path.exists() and 'checks_passed=47/47' not in probe_stdout_path.read_text(encoding='utf-8'):
    errors.append('probe stdout does not report checks_passed=47/47')
if probe_stderr_path.exists() and probe_stderr_path.read_text(encoding='utf-8').strip():
    errors.append('probe stderr is not empty')
if probe_exit_path.exists() and probe_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit capture is not 0')
if static_path.exists():
    static = static_path.read_text(encoding='utf-8')
    if 'Test Files  2 passed (2)' not in static or 'Tests  31 passed (31)' not in static:
        errors.append('static validation missing vitest pass lines')
    if 'vitest_exit=0' not in static or 'phase12_exit=0' not in static:
        errors.append('static validation missing zero exits')
    if 'phase 12 traceability validation passed: 175 requirements' not in static:
        errors.append('static validation missing phase12 pass line')
    if 'Implemented but not independently verified: 84' not in static or 'Partially implemented: 54' not in static or 'Missing: 5' not in static:
        errors.append('static validation missing exact aggregate counts')

for path in required_files:
    if path.exists() and bytes([13]) in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: completeness-audits-docs-review errors=0 required_needles=' + str(len(needles)))
