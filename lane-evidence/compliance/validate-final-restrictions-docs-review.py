#!/usr/bin/env python3
"""Structural validation for the Compliance final restrictions documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'final-restrictions-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-final-restrictions-docs-review.py'
probe_run_path = base / 'final-restrictions-docs-canon-probe.txt'
probe_stdout_path = base / 'final-restrictions-docs-probe-run.stdout'
probe_stderr_path = base / 'final-restrictions-docs-probe-run.stderr'
probe_exit_path = base / 'final-restrictions-docs-probe-exit.txt'
static_path = base / 'final-restrictions-docs-static-validation.txt'
currentness_path = base / 'final-restrictions-docs-currentness-2026-12-18.txt'
errors = []
required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, static_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Final Restrictions Documentation Semantics Repair',
        'a695c2d020a4d131d49542429081b981fbde5348',
        '2d6a9b3b855f90e3a999fbbf0d92ea0081a3d6b4',
        '`P11-037` — Final restrictions',
        '**35/35 checks passed**, exit `0`',
        '**PASS as documentation-truth repair.**',
        'independently corroborated every load-bearing assertion',
        'does **not** approve production activation',
        'real-data exclusion remains policy plus partial technical controls',
        'not comprehensive enforcement',
        '`Implemented but not independently verified` with `release_candidate_blocker: no`',
        'completes the technical-writer repair pass across all 37 main matrix rows',
        'not yet received Compliance canon review and are now queued',
        'manual execution method scope (`490192a3`)',
        'synthetic demonstration scope (`5dca2278`)',
        'embedded signing mode (`73dea675`)',
        'performance scorecard boundary (`60b69445`)',
        'amendment version-control (`94a6c465`)',
        'not a release-readiness determination',
        '68fa95e5c5c86a315362e7c12939c310f70f6dfb75f11bc50870aa0b42d12409',
        '39fad002e21b02453c7380988537bb7bc68fe429c38b592df3a568fb7fc18ded',
        '21c9ae488578eac1dc2992826e13f4b8747fd4860bbc3906efe372d015690562',
        'touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'zero controlled implementation drift',
        'single-row repair',
        '175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, 5 `Missing`',
        'auth_assert_production_isolation',
        "users.email ilike '%@example.invalid'",
        "lower(users.full_name) like 'synthetic %'",
        'production authentication isolation check failed',
        'no local `from users` query or local pattern literals',
        'refuses the preview-demo MFA bypass in production',
        'invoked at login',
        'session establishment',
        'server startup dependency',
        'fail closed by absent delivery channel rather than explicit guard',
        'there is no explicit production guard to test; the protection is the absence of the delivery channel',
        'must not create or revoke tokens until authenticated email delivery exists',
        'cross-references the launch-gate/legal hard-block machinery',
        'mock-only capabilities without production activation or write-back',
        'syntheticExample',
        'No real contractor enrollment, contract execution, financial movement, title transfer, filing, permit issuance, insurance purchase',
        'lines 37/42',
        'lines 68-70',
        '/tmp/lpos-test-owner-password',
        'SEED_OWNER_PASSWORD',
        'no comprehensive technical data-classification control exists in the implementation surface',
        'correctly preserves that real-data exclusion is policy plus partial technical controls',
        'LF-only (zero CR bytes)',
        'uniform CRLF (176 CRLF terminators)',
        'Mojibake replacement characters',
        'not a defect introduced by this repair',
        'one HOLD — the synthetic-demonstrations precision row (`P11-034`)',
        'SD-DOC-R1 through SD-DOC-R11',
        'no inference about their accuracy should be drawn from this verdict',
        '**35/35 PASS**, exit `0`',
        'Controlled product/legal surfaces touched by the reviewed commit: **0**',
        'additive lane-evidence only',
        'No implementation, migration, schema, product code, legal source, generated legal document, or database state was authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['restrictions complete', 'production approved', 'certified compliant', 'comprehensively enforced by technical']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'summary: 35/35 PASS' not in run:
        errors.append('probe run does not report summary: 35/35 PASS')
    if 'FAIL ' in run:
        errors.append('probe run contains failures')
if probe_stdout_path.exists() and '35/35 PASS' not in probe_stdout_path.read_text(encoding='utf-8'):
    errors.append('probe stdout does not report 35/35 PASS')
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
print('validation ok: final-restrictions-docs-review errors=0 required_needles=' + str(len(needles)))
