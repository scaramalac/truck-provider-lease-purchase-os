#!/usr/bin/env python3
"""Structural validation for the Compliance production-approval-gates documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'production-gates-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-production-gates-docs-review.py'
probe_run_path = base / 'production-gates-docs-canon-probe.txt'
probe_stdout_path = base / 'production-gates-docs-probe-run.stdout'
probe_stderr_path = base / 'production-gates-docs-probe-run.stderr'
probe_exit_path = base / 'production-gates-docs-probe-exit.txt'
static_path = base / 'production-gates-docs-static-validation.txt'
currentness_path = base / 'production-gates-docs-currentness-2026-12-18.txt'
errors = []
required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, static_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Production Approval Gates Documentation Semantics Repair',
        '3763e460ea3570e06eb71887c8a754fc2230dfe6',
        '18e632b8c9d6455dd646f379631e3f203821afec',
        '`P11-035` — Production approval gates',
        '**40/40 checks passed**, exit `0`',
        '**PASS as documentation-truth repair.**',
        'independently corroborated every load-bearing assertion',
        'does **not** approve production activation, launch-gate artifact sufficiency, counsel approval, legal sufficiency',
        'legal production authorization is database-hard-blocked',
        'artifact-gated behind multi-domain approvals that remain pending',
        'no positive artifact-complete unlock evidence exists',
        'f79b25a67935a94c130f8b5b5e82b9b4bc01d9b3510e7227e66f1c28a3c498b0',
        '76b01481196f24e28553929685c7428db52601b1486bca4aa70bb5ccd991b3f4',
        'e68645a7828bee51d1d66acd26eb1c507bc40295ee711b7fed4976a2544a5396',
        'touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'zero controlled implementation drift',
        'single-row repair',
        '175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, 5 `Missing`',
        'documentation-truth repair, not an approval event',
        'check (operational_activation_status <> \'production_authorized\')',
        'activation_blocked boolean not null default true',
        'check (activation_blocked = true)',
        'none drops, alters, or weakens either constraint',
        'cannot unlock legal production authorization without a schema migration',
        'the prior row overstated the unlock path',
        'contract_execution `[legal, business]`',
        'settlement_posting `[financial, business]`',
        'escrow_contributions `[legal, financial]`',
        'escrow_disbursements `[financial, business]`',
        'bank_payments `[financial, technical]`',
        'title_transfer `[legal, financial]`',
        'production_enrollment `[legal, financial, technical, business]`',
        'evidence_document_id is not null or artifact_hash is not null',
        'separation-of-duties',
        'correctly mirrors the database predicate rather than overstating it',
        'bank/purchase payments',
        'equipment assignment, settlement deduction lines, and ancillary charge activation',
        'legal_stage_execution_complete',
        'permission-separated domain approval actions',
        'launch_gate.approve_*',
        'requires an evidence document',
        'verifies artifact-hash/SHA-256 equality',
        'deduplicates exact retries',
        'rejects duplicate active approval identities',
        'indiana_relocation_activation',
        'Production consequential actions remain disabled',
        'single-domain (financial-only) settlement approval proven insufficient',
        'production synthetic-auth fail-closed',
        'mockOnly',
        'productionActivated',
        'productionWritebackEnabled',
        'exact-retry deduplication, monotonic gate status',
        'no positive artifact-complete multi-domain unlock test exists anywhere in the test suite',
        'correctly preserves the absence of positive unlock evidence rather than implying one exists',
        '`Awaiting management approval` with `release_candidate_blocker: no`',
        'the synthetic release candidate does not require production approval',
        'the committed Phase 11 markdown blob is in fact LF-only and the CSV retains CRLF',
        'validation-provenance imprecision in the artifact',
        'not a defect in the documentation-truth content of the row itself',
        'mojibake replacement characters',
        'not a defect introduced by this repair',
        'title-transfer gating derives specifically from `0038`',
        'Compliance\'s verdict rests on its own inspection, not Dana\'s authority',
        '**40/40 PASS**, exit `0`',
        'Controlled product/legal surfaces touched by the reviewed commit: **0**',
        'additive lane-evidence only',
        'No implementation, migration, schema, product code, legal source, generated legal document, approval artifact, or database state was authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production activation approved', 'certified compliant', 'production gates complete']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'summary: 40/40 PASS' not in run:
        errors.append('probe run does not report summary: 40/40 PASS')
    if 'FAIL ' in run:
        errors.append('probe run contains failures')
if probe_stdout_path.exists() and '40/40 PASS' not in probe_stdout_path.read_text(encoding='utf-8'):
    errors.append('probe stdout does not report 40/40 PASS')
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
print('validation ok: production-gates-docs-review errors=0 required_needles=' + str(len(needles)))
