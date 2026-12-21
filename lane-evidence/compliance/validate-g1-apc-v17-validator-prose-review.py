#!/usr/bin/env python3
"""Structural validation for the Compliance G1 v1.7 validator-prose corrective canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'g1-apc-v17-validator-prose-canon-review-2026-12-18.md'
probe_path = base / 'probe-g1-apc-v17-validator-prose-review.py'
probe_run_path = base / 'g1-apc-v17-validator-prose-canon-probe.txt'
probe_stdout_path = base / 'g1-apc-v17-validator-prose-probe-stdout.txt'
probe_stderr_path = base / 'g1-apc-v17-validator-prose-probe-stderr.txt'
probe_exit_path = base / 'g1-apc-v17-validator-prose-probe-exit.txt'
rerun_path = base / 'g1-apc-v17-validator-prose-rerun.json'
rerun_stdout_path = base / 'g1-apc-v17-validator-rerun-stdout.txt'
rerun_stderr_path = base / 'g1-apc-v17-validator-rerun-stderr.txt'
rerun_exit_path = base / 'g1-apc-v17-validator-rerun-exit.txt'
static_run_path = base / 'g1-apc-v17-validator-prose-static-tests-run.txt'
static_exit_path = base / 'g1-apc-v17-validator-prose-static-tests-exit.txt'
phase12_run_path = base / 'g1-apc-v17-validator-prose-phase12-validation-run.txt'
phase12_exit_path = base / 'g1-apc-v17-validator-prose-phase12-validation-exit.txt'
errors = []

required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, rerun_path, rerun_stdout_path, rerun_stderr_path, rerun_exit_path, static_run_path, static_exit_path, phase12_run_path, phase12_exit_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'G1 APC v1.7 validator stale-warning prose corrective',
        '3566dc8a0dada4e95b7727181fe79342123a44c2',
        'b7c4ab2b5e86b5e5c262f12863cd7165638a383c',
        '37f4d31cb55bbc27148d6f8f6d58c77459c61d77',
        'bb802704fc24e49ddc5c9833d7d162dee3dbb82f',
        'PASS. QA\'s stale-warning prose corrective closes the validator-maintenance requirement',
        'without weakening any hard gate',
        'does **not** close DS4-R1 through DS4-R4',
        '188abb986a848c42da691677d934d5fca661b1761165a4551348d9ce713ec6e6',
        'fb92e3dcc764dbdbeab8496197bd8f7714bc42275145fc747132e0a66235a7fd',
        '6d854bdc3a058874e05da3899b5c7028494b8279260d3101425d764d8d600605',
        'changed exactly those three QA lane-evidence files',
        'touched zero controlled product, legal, migration, test, script, design-document',
        'Replacing the new note with the old note in the post-corrective validator reconstructs the pre-corrective validator bytes exactly',
        'No hard-gate logic, check name, threshold, artifact pin, extraction comparison, or result computation changed',
        '64 checks',
        '64 `pass` results',
        '`failedChecks` empty',
        'verdict `pass-with-warnings`',
        'exactly one warning, `coordinated-compliance-scope-explicitly-incomplete`',
        'produced canonical LF bytes exactly identical to the published validation JSON',
        'the four upstream DS4 probe families are present as probes but their semantic sufficiency',
        'Passage of the hard gates is probe-machinery closure, not domain-design closure',
        'G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE',
        'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE',
        'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE',
        'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS',
        'The matrix remains 52 unique probes / 120 rows',
        '37/37 checks passed',
        'probe-machinery closure only',
        'direct Compliance DS4 semantic-sufficiency review remains open',
        'design adoption remains HOLD',
        'G1V17P-R1 — direct DS4 semantic-sufficiency review remains open',
        'G1V17P-R2 — machine-consumability must not be overconsumed',
        'G1V17P-R3 — future validator changes must preserve hard-gate integrity',
        'G1V17P-R4 — design adoption remains external',
        'does not authorize implementation, re-landing, migration, legal redlining, generated-document revision, database mutation, production signing',
        'does not close C-1/C-2/C-2A/H-0, DS4-R1/R2/R3/R4',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production-ready approval', 'certified compliant', 'design is approved', 'DS4 semantic sufficiency is closed']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=37/37' not in run:
        errors.append('probe run does not report checks_passed=37/37')
    if 'failures:' in run:
        errors.append('probe run contains failures')
if probe_exit_path.exists() and probe_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('compact probe exit capture is not 0')
if probe_stderr_path.exists() and probe_stderr_path.read_bytes() != b'':
    errors.append('compact probe stderr capture is not empty')

if rerun_exit_path.exists() and rerun_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('QA validator rerun exit capture is not 0')
if rerun_stdout_path.exists() and rerun_stdout_path.read_bytes() != b'':
    errors.append('QA validator rerun stdout capture is not empty')
if rerun_stderr_path.exists() and rerun_stderr_path.read_bytes() != b'':
    errors.append('QA validator rerun stderr capture is not empty')
if rerun_path.exists():
    import hashlib
    data = rerun_path.read_bytes()
    if hashlib.sha256(data).hexdigest() != 'fb92e3dcc764dbdbeab8496197bd8f7714bc42275145fc747132e0a66235a7fd' or len(data) != 22705:
        errors.append('QA validator rerun JSON hash/length mismatch')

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
print('validation ok: g1-apc-v17-validator-prose-review errors=0 required_needles=' + str(len(needles)))
