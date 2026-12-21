#!/usr/bin/env python3
"""Structural validation for the Compliance legal reports/exports documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'legal-reports-exports-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-legal-reports-exports-docs-review.py'
probe_run_path = base / 'legal-reports-exports-docs-canon-probe.txt'
probe_stdout_path = base / 'legal-reports-exports-docs-probe-run.stdout'
probe_stderr_path = base / 'legal-reports-exports-docs-probe-run.stderr'
probe_exit_path = base / 'legal-reports-exports-docs-probe-exit.txt'
static_path = base / 'legal-reports-exports-docs-static-validation.txt'
currentness_path = base / 'legal-reports-exports-docs-currentness-2026-12-18.txt'
errors = []
required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, static_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Legal Reports/Exports Documentation Semantics Repair',
        '1492b73a2a85d980cae8e16fadef8ff71dfd981c',
        '615d00f9a6795c35b167388766e6daf065ed44d6',
        '`P11-036` — Reports/exports',
        '**39/39 checks passed**, exit `0`',
        '**PASS as documentation-truth repair.**',
        'independently corroborated every load-bearing assertion',
        'does **not** approve export completeness, audit-evidence sufficiency, production export activation, legal sufficiency',
        'audit export is a bounded excerpt, PDF output is a truncated summary, deadline/completeness exports are missing',
        '`Partially implemented` with `release_candidate_blocker: yes`',
        '706db014d9a67345a1a5fbe61a98b043df5d8a2ab0d223b2359329dc1a4cedd2',
        '77514c17465b66ed69c39b42b31a4fd7e908c71534133c76ce18ce350746a099',
        'cc924d85d9549f25af6ca1273ad6c17849ac59107ceb2bc246550f36972d9a71',
        'touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'zero controlled implementation drift',
        'single-row repair',
        '175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, 5 `Missing`',
        'documentation-truth repair, not an implementation event',
        'exactly 47 lines',
        '`inventory`/`dependency_matrix`/`readiness`/`audit`',
        'legal.evidence.read` then `reports.export_scoped',
        'guard runs before byte generation',
        'artifact hash binds exact exported bytes',
        'cache-control: private,no-store',
        'x-content-type-options: nosniff',
        'left(e.event_payload::text,1000)',
        'order by e.created_at desc,e.id desc',
        'limit 5000',
        'synthetic nonproduction audit export; event presence does not prove legal approval',
        'rows.slice(0, 32)',
        'keys.slice(0, 7)',
        'Additional rows omitted from PDF summary; use CSV/XLSX for the complete export',
        '2 * 1024 * 1024',
        'sharedCsvEscape',
        'accurate as a bounded-evidence-universe claim',
        'controlled_export_rate_count_scoped',
        "lane='request_runtime'",
        'cardinality-only output',
        '0036_contractor_audit_insert.sql',
        'lines 12/24/37',
        'lines 10/19/26/39/54/63',
        'pg_temp-shadowing',
        'legal_inventory.csv_exported',
        'no route-level unauthenticated or permission-denial test exists',
        'no test proves audit-export completeness beyond the bounded event-table slice',
        'no test proves PDF completeness',
        'no test exercises simultaneous-request rate-count behavior',
        'correctly preserves all four absences',
        'union-merge artifact',
        'exactly the six-file inventory',
        'no narrative residue',
        'LF-only (zero CR bytes)',
        'uniform CRLF (176 CRLF terminators)',
        'validation-provenance imprecision',
        'Mojibake replacement characters',
        'not a defect introduced by this repair',
        'implementation gaps',
        'this review does not authorize',
        'authenticated happy-path only',
        'rests solely on Compliance\'s independent inspection',
        '**39/39 PASS**, exit `0`',
        'Controlled product/legal surfaces touched by the reviewed commit: **0**',
        'additive lane-evidence only',
        'No implementation, migration, schema, product code, legal source, generated legal document, export artifact, or database state was authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['exports complete', 'production export approved', 'certified compliant']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'summary: 39/39 PASS' not in run:
        errors.append('probe run does not report summary: 39/39 PASS')
    if 'FAIL ' in run:
        errors.append('probe run contains failures')
if probe_stdout_path.exists() and '39/39 PASS' not in probe_stdout_path.read_text(encoding='utf-8'):
    errors.append('probe stdout does not report 39/39 PASS')
if probe_stderr_path.exists() and probe_stderr_path.read_text(encoding='utf-8').strip():
    errors.append('probe stderr is not empty')
if probe_exit_path.exists() and probe_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit capture is not 0')
if static_path.exists():
    static = static_path.read_text(encoding='utf-8')
    if 'Test Files  2 passed (2)' not in static or 'Tests  31 passed (31)' not in static:
        errors.append('static validation missing vitest pass lines')
    if 'vitest_exit=0' not in static or 'phase12_exit=0' not in static or 'migration_list_exit=0' not in static:
        errors.append('static validation missing zero exits')
    if 'phase 12 traceability validation passed: 175 requirements' not in static:
        errors.append('static validation missing phase12 pass line')
    if 'sync-migration-list: dynamic reconciliation conformant (244 migrations)' not in static:
        errors.append('static validation missing migration-list conformance')

for path in required_files:
    if path.exists() and bytes([13]) in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: legal-reports-exports-docs-review errors=0 required_needles=' + str(len(needles)))
