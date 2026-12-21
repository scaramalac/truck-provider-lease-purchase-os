#!/usr/bin/env python3
"""Structural validation for the Compliance E-SIGN consent-withdrawal documentation canon-review package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'esign-consent-withdrawal-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-esign-consent-withdrawal-docs-review.py'
probe_run_path = base / 'esign-consent-withdrawal-docs-canon-probe.txt'
validation_run_path = base / 'esign-consent-withdrawal-phase12-validation-run.txt'
validation_exit_path = base / 'esign-consent-withdrawal-phase12-validation-exit.txt'
errors = []

for path in [review_path, probe_path, probe_run_path, validation_run_path, validation_exit_path]:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'E-SIGN Consent-Withdrawal Documentation-Truth Repair',
        '12edffe56eca133e93119dae8bfbbfe2df4c24c6',
        '192bb762c67e3e0603298f70a7b3a6235bb8403a',
        '31/31 checks passed',
        'PASS as documentation-truth repair',
        'schema permits `granted`, `withdrawn`, and `expired` consent actions',
        'no withdrawal action or withdrawal/consequence disclosure flow',
        'Implemented but not independently verified` to `Partially implemented',
        'release-candidate blocker from `no` to `yes`',
        'migration `0106`',
        'not approval of the E-SIGN implementation as production-ready',
        '5cc8804bc2c9893e2fe79156bd26a405155e8296eb8372cacc92ec11dcd55ea5',
        '2be4e3bbfe3435a26bdb259b69688fb50a529bfe935e1b66ee0188d9c1bb53d6',
        '92584236b15b3eef44b4777a8fd00592ab6173f312b591179a4cb6a6143f8a18',
        '8b6b9af420502bb6f65c358577447d827f954ffd2eee485e3e640904f74ba80f',
        'exactly one changed line in each of the three documentation files',
        'zero `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` files',
        'inserts contractor consent with action `granted`',
        'no contractor-facing `withdrawElectronicConsent`, `withdrawConsent`, or equivalent withdrawal action',
        'grant-consent form but no withdrawal control',
        'direct test-fixture insertion using `test_setup_withdrawal`',
        'not an implemented withdrawal workflow',
        'operational consequences of consent withdrawal as counsel-required contractor-facing language',
        'contractor consent **grants** and package-specific intent forms require separate affirmative acts',
        'missing or test-inserted withdrawn consent blocks envelope/signing preparation paths',
        'documentation-truth downgrade, not scope inflation or a readiness promotion',
        'does not add certification verdicts, pin claims, evidence hashes, production-readiness assertions, or green-run claims',
        'narrows validation claims and increases release-blocker visibility',
        '86 `Implemented but not independently verified`, 50 `Partially implemented`',
        '85 `Implemented but not independently verified`, 52 `Partially implemented`',
        'expected historical supersession by later documentation-truth repairs',
        'did not re-execute database-backed unit tests or browser tests',
        'ESIGN-DOC-R1 — withdrawal flow remains absent',
        'ESIGN-DOC-R2 — withdrawal consequences are counsel-dependent',
        'ESIGN-DOC-R3 — negative fixtures are not workflow proof',
        'ESIGN-DOC-R4 — append-only lifecycle semantics remain undesignated',
        'ESIGN-DOC-R5 — production legal approval remains open',
        'does not authorize product implementation, migration, schema change, legal-source edit, document generation/regeneration',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production-ready E-SIGN approval', 'withdrawal flow is implemented', 'certified compliant']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=31/31' not in run:
        errors.append('probe run does not report checks_passed=31/31')
    if 'failures:' in run:
        errors.append('probe run contains failures')

if validation_run_path.exists():
    val = validation_run_path.read_text(encoding='utf-8')
    if 'phase 12 traceability validation passed: 175 requirements' not in val:
        errors.append('phase12 validation output missing pass line')
    if 'Implemented but not independently verified: 85' not in val or 'Partially implemented: 52' not in val or 'Missing: 6' not in val:
        errors.append('phase12 validation output does not match reviewed-head aggregate totals')

if validation_exit_path.exists() and validation_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('phase12 validation exit capture is not 0')

for path in [review_path, probe_path, probe_run_path, validation_run_path, validation_exit_path]:
    if path.exists() and b'\r' in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: esign-consent-withdrawal-docs-review errors=0 required_needles=' + str(len(needles)))
