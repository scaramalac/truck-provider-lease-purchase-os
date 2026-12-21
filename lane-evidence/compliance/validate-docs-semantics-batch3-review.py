#!/usr/bin/env python3
"""Structural validation for the Compliance docs-semantics batch-3 canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'docs-semantics-batch3-canon-review-2026-12-18.md'
probe_path = base / 'probe-docs-semantics-batch3-review.py'
probe_run_path = base / 'docs-semantics-batch3-canon-probe.txt'
probe_stdout_path = base / 'docs-semantics-batch3-probe-run.stdout'
probe_stderr_path = base / 'docs-semantics-batch3-probe-run.stderr'
probe_exit_path = base / 'docs-semantics-batch3-probe-exit.txt'
static_path = base / 'docs-semantics-batch3-static-validation.txt'
currentness_path = base / 'docs-semantics-batch3-currentness-2026-12-18.txt'
errors = []
required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, static_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Documentation Semantics Batch 3 (Five Repairs)',
        '490192a33dbd97faee203ec9ba27730a06d85a0e',
        '5dca2278fee22540c736cb4ffdbb03a20409dc77',
        '73dea675dae96039c81e909a80f6a1eb8a8765fe',
        '60b694459ae1305142a257483eee764209d1f03e',
        '94a6c465c9e4870a321e8b26b7f1623b6d6d0c66',
        '`P11-025` — wet signatures/notarization/government forms',
        '`P11-013` — embedded/remote/mobile signing',
        '`P11-029` — performance scorecard integration',
        '`P11-026` — amendments/version control',
        '**64/64 checks passed**, exit `0`',
        'PASS as documentation-truth repair for four rows',
        'PASS-as-historical with supersession for `P11-034`',
        'every repaired row has now received Compliance canon review',
        'coverage fact, not a readiness determination',
        'SD-DOC-R1–R11',
        'RE-DOC-R1',
        'does not approve implementation sufficiency, production readiness, legal adequacy',
        '28a1b968dfc7135547017633462ea7ada4eee3b07384831972ddb701a974f562',
        '873d546aa4ad486bce2214bdc3e682e6f34a1b0527ff9285a85cbd80783a4749',
        '5f976bf5c15304f178cd71c82f15793961dde83ca441885c15d54bb6eba40781',
        '92a534f08594ff104bb87a0679c1826974979dcfcf85048d1b3fbd96892002bb',
        'b34894494f7cbe30546d44814c241c46f4c86369bfa8ab212dedf1fff2636dea',
        '0712d29132b4d39ef997a12548bcf84959642db0e24512de42ae892c06807de2',
        'd50f8a7265aa16c7cfaa41eada93958fd402281100f0b669d914055388743441',
        '4eef10d7352cfd4edb9302f5183c2cd3f8ffc8b0f6b27c14ae9dc40b3dbc87b5',
        'unchanged at the integration head',
        'superseded this scope repair',
        'matrix md blob is LF-only and the CSV is uniform CRLF',
        'legal.signature.manage',
        'manual_execution_received_pending_review',
        'awaiting_notarization',
        'awaiting_provider_verification',
        'immutable_executed=true',
        'notarization_records` appears nowhere',
        'validation is wet-only',
        'contractInstanceId: null` spanning all four program codes',
        'B_STANDARD` accelerated lease-purchase `TP-LP-001` package',
        'Nothing in this verdict discharges or narrows that HOLD',
        'historical finding only',
        '/portal/agreements/sign/[sessionId]` route',
        '/legal-workflows/sign/[sessionId]` route',
        "provider: 'synthetic'` and `signingMode: 'embedded'",
        'no distinct remote delivery, notification, or signing behavior',
        'responsive-ui intent label, not a provider mobile channel',
        'no 390px viewport test navigates to any signing ceremony',
        'malformed/unknown session-ID negative tests at default viewport',
        "check (operational_activation_status <> 'production_authorized')",
        'prohibited_use_rules jsonb not null',
        "status <> 'inactive'` — not restricted to active rows",
        'multi_driver` when the count exceeds one',
        'provenance-only and behaviorally inert',
        'prohibited-use rules are visible metadata rather than downstream-use enforcement',
        'fail-to-zero behavior is documented rather than hidden',
        'contract_template_version_snapshots',
        'exactly 32 documents supersede',
        'other 17 are none-valued',
        'signature_amendment_records` exists in migration `0111` but is referenced nowhere',
        'no `contract_amendments` table exists anywhere in migrations',
        'neither overstated nor erased',
        'complete 37-row technical-writer repair pass',
        'uploaded legal evidence control semantics (`a8c33194`',
        'queued separately',
        '**64/64 PASS**, exit `0`',
        'Controlled product/legal surfaces touched by the reviewed commits: **0**',
        'additive lane-evidence only',
        'No implementation, migration, schema, product code, legal source, generated legal document, or database state was authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production approved', 'certified compliant', 'amendment workflow implemented']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'summary: 64/64 PASS' not in run:
        errors.append('probe run does not report summary: 64/64 PASS')
    if 'FAIL ' in run:
        errors.append('probe run contains failures')
if probe_stdout_path.exists() and '64/64 PASS' not in probe_stdout_path.read_text(encoding='utf-8'):
    errors.append('probe stdout does not report 64/64 PASS')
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
print('validation ok: docs-semantics-batch3-review errors=0 required_needles=' + str(len(needles)))
