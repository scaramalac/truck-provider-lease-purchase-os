#!/usr/bin/env python3
"""Structural validation for the Compliance docs-semantics batch-1 canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'docs-semantics-batch1-canon-review-2026-12-18.md'
probe_path = base / 'probe-docs-semantics-batch1-review.py'
probe_run_path = base / 'docs-semantics-batch1-canon-probe.txt'
validation_run_path = base / 'docs-semantics-batch1-phase12-validation-run.txt'
validation_exit_path = base / 'docs-semantics-batch1-phase12-validation-exit.txt'
errors = []

for path in [review_path, probe_path, probe_run_path, validation_run_path, validation_exit_path]:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Signature-Status, Contractor-Profile, and Controlled-Export Documentation Repairs',
        'bcb4b77a4f5076f12909036bc28e8b95c6b1357f',
        '7bf7d086c3ea5a6ad6c6f5033fdf7691af05ac5a',
        '54ca24addb55577fd7d0bbde625d8764f77ce9ed',
        'fa670a093e8ba19ad6388ec2d4ef884f13721d0e',
        '87/87 checks passed',
        'PASS as documentation-truth repair for all three commits',
        'not approval of the webhook, contractor-portal, export-control, legal-reporting, signature, or audit implementation as production-ready',
        '0a20032e859d110298faed1af06da47f4a539b091a1cfad3500a4a2a57facd62',
        '2cd03a449a90ad6c0a3b34124d7bb6e0c96b087a797b70b1b30167fd06eefdf5',
        'd69534b64e57d2d01c1c75bb56d2d49c4dfd1f5edd134eacb45ba456c84bd1df',
        '9a51457e1604443a234b4fd1734c932e99db8721429d213ad365986aba79eb33',
        'adfbaaa53a924b0d07aba14bc4601d92e253e1b48521e0a45d60d01b885a8418',
        'a7346f65a90d804c7ce2a786a233ddc763544496cc1c350cc1a2b9acb9236f1e',
        'fc30a4b6cfc950c9d3b963790baa5fed2de46990b64feb51edb807265153caca',
        'cd42bbd37c9813fdf841a4757282ca2210f5e72040cff8f1e6366e22c51747a1',
        '39112e0497defd0ddd7ab3e689e1f2879b91e67ca76af464a164b178f0cdb9ed',
        '6ed9198599ffb31928e8cb505b73b6cfc95a8908e60f02d9e0898ed898d59dff',
        'None of the three commits touched `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'public.signature_webhook_ingest',
        'full parsed payload JSON only when the webhook is verified and matches an envelope',
        'metadata-only redacted evidence',
        'requiresDirectProviderReconciliation: true',
        'no execution before reconciliation',
        'tests observe `requiresDirectProviderReconciliation` evidence, but do not test any legal-execution gate',
        '0227',
        'Partially implemented` with release-candidate blocker `yes',
        'environmental non-evidence, neither a pass nor a product defect signal',
        'exactly one contractor identity',
        'navigation link; it does not itself carry stage or document state',
        'orders the contractor\'s workflows by `updated_at desc` and uses the first row',
        'contractor-scoped across that contractor\'s workflows rather than limited to the first workflow',
        'no committed test naming or covering multiple simultaneous workflows',
        'does not treat the multi-workflow presentation semantics as proven appropriate',
        'exactly four report types',
        'exactly three formats',
        'legal.evidence.read` and `reports.export_scoped',
        'Controlled-export governance runs before byte generation',
        'purpose, row count, byte length, and content-fingerprint evidence',
        'simultaneous requests can both pass the guard',
        'newest 5,000 rows, with each payload representation truncated to 1,000 characters',
        'at most the first 32 rows and first 7 fields',
        'exact inventory count, dependency rows greater than 40',
        'No committed test identified in this review proves route-level unauthenticated or permission-denied behavior',
        'bounded legal-workflow-event excerpt and row/field-truncated PDF summary',
        '86 `Implemented but not independently verified`, 50 `Partially implemented`, and 7 `Missing`',
        '85 `Implemented but not independently verified`, 53 `Partially implemented`',
        'expected historical supersession by later documentation-truth repairs',
        'did not re-execute database-backed unit tests or browser tests',
        'SIG-DOC-R1 — direct provider reconciliation is not an execution gate',
        'SIG-DOC-R2 — full-payload retention requires production privacy/security review',
        'SIG-DOC-R3 — real provider reconciliation remains missing',
        'CLP-DOC-R1 — multi-workflow presentation semantics remain unadjudicated',
        'CLP-DOC-R2 — management legal-tab denial coverage remains absent',
        'EXP-DOC-R1 — audit export is not complete audit evidence',
        'EXP-DOC-R2 — pre-generation rate counting is not race-proof',
        'EXP-DOC-R3 — route-level authorization negative coverage remains absent',
        'does not authorize product implementation, migration, schema change, legal-source edit, document generation/regeneration',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production-ready approval', 'certified compliant', 'direct provider reconciliation gate is implemented', 'multi-workflow semantics are proven']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=87/87' not in run:
        errors.append('probe run does not report checks_passed=87/87')
    if 'failures:' in run:
        errors.append('probe run contains failures')

if validation_run_path.exists():
    val = validation_run_path.read_text(encoding='utf-8')
    if 'phase 12 traceability validation passed: 175 requirements' not in val:
        errors.append('phase12 validation output missing pass line')
    if 'Implemented but not independently verified: 85' not in val or 'Partially implemented: 53' not in val or 'Missing: 5' not in val:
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
print('validation ok: docs-semantics-batch1-review errors=0 required_needles=' + str(len(needles)))
