#!/usr/bin/env python3
"""Structural validation for the Compliance docs-semantics batch-2 canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'docs-semantics-batch2-canon-review-2026-12-18.md'
probe_path = base / 'probe-docs-semantics-batch2-review.py'
probe_run_path = base / 'docs-semantics-batch2-canon-probe.txt'
validation_run_path = base / 'docs-semantics-batch2-phase12-validation-run.txt'
validation_exit_path = base / 'docs-semantics-batch2-phase12-validation-exit.txt'
errors = []

required_files = [review_path, probe_path, probe_run_path, validation_run_path, validation_exit_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Signing-Wizard, Field-Mapping, Command-Center, Lifecycle-Exception, and Notification Documentation Repairs',
        'b773c632b36c06094c69d5efe104a605aafaee48',
        'e8f014e911f61801e288b2bb0cc610eb8ac144de',
        'bd05c967a778b96de0d73d6a6ede8e2badc2aad6',
        '091a00da19cdecde37145dd84f8d678048c2ae6a',
        '2eb598d6032ef95d2ba52c3f8918963613869d1e',
        'a672118e789ad11fcd91c06d13d040f5821317d4',
        '7c1769e45cfb5efdc2541be6195b3458a2ea5e45',
        '143/143 checks passed',
        'PASS as documentation-truth repair for all five semantic corrections',
        'not approval of the contractor wizard, signature field placement, Legal Command Center, lifecycle exception handling, notification machinery',
        '8ca65a06e40dc2f27d5b15c41364b2d9e19a70ad14eae58ddbe5d536118ab4ee',
        '87503272514717ea7180120933c5651803c34b1d398b0666fda36ff201c1a948',
        'ecb544d347e75def360dfc7f6c65fc3d7a7eeca336b8416e7cb8077de70e62be',
        'ad0f204f8278c3f388a61ff40ba7f2f55fc910e86330b0006f14b2db99d580a1',
        'ed2bc2d6bd293d0fbdd737d942433d9b943b8c7e1ffd8d926b661f16779041c1',
        '0bb2d1509cccf462d7fd06d520000685ddf3787ff391d18cec3261028d0a6f29',
        '2d07f9c5448c92b2634feebaa2e6e5d58dc190dc0bc0431f6bfb28493909df8b',
        '2872f4b7d75accf1724823e2677aae11eed2a55998e20be2b38bcb3af05e468f',
        'd77fed1711e07f7fc7948b22eca17eef5dd0096cf7695be9421da511d52cd7e4',
        '9a012ec7c3b91ab8c44d088463ccb5db8ddd85116253c056d786bfa4fab8f8cf',
        'fb91f0091b8787329c6a1eb906c1197ead5d40ed0c52e0fe65a18102dad64a7b',
        '0c73e662a1ff9ec5e99a184d0e4fda155690498371aa4d6255bc6b379f4ac2d6',
        '540ae04e80a7cdd37f79a862aa90101994c52812f466931b777f855b959d57f5',
        '45d1bc74660f92c867a272725e145ad569c0973e029100f8e88e26ffbd3ef33e',
        '0ad4297cf1da2cb8126032dbb4b4dd239a1104626fcbcfef230a9b6e65a53d1a',
        '8d19cc755bd690fbd3095bfa51313263b0e6ef2d99ec085023ac89da57c422de',
        'None of the five commits touched `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'complete document preview/download',
        'plain-language purpose explanations',
        'correction/clarification requests',
        'legitimate progress preservation',
        'operating a vehicle',
        'Neither portal signing surface contains a generated-document preview or download control',
        'controlled database functions',
        'no mobile-width viewport exercise and no vehicle-operation/non-pressure validation',
        'prevents hash/package acknowledgment from being mistaken for review of complete operative document bytes',
        'only updated which CTO canon landed during final rebase/publish',
        'Migration `0106`, not migration `0111`, creates `signature_fields`',
        'independent composite foreign keys',
        'Same-envelope consistency is therefore service-level behavior, not database enforcement',
        '`pending_render_validation` without measured page dimensions',
        'operative text or crossing page bounds',
        'Service tests count one persisted field row but do not assert exact type',
        'envelope-document immutability migration `0155` is important lifecycle evidence hardening, but it is not the signature-field schema dependency',
        'Visible matrix cells are requirement-status oriented',
        'at most 200 dependency rows, and at most 30 recent audit events',
        'recalculation requires `legal.workflow.manage`',
        'package preparation/cancellation/countersignature/manual-evidence actions require `legal.signature.manage`',
        'Neither surface implements a deadline queue or exception queue; only open-row counts are displayed',
        'No committed test verifies exact matrix cell values/counts across contractors',
        'legal_decline_contractor_embedded_signing',
        'declines the recipient/envelope/request, cancels active sessions, marks nonterminal envelope documents declined',
        'completed and terminal envelopes',
        'Those controls do not make terminal envelope or recipient status rows themselves immutable database rows',
        'No application action, route, scheduler, cron job, or production invocation exists',
        'contractor and carrier signing order `1`',
        'the sequential branch is latent in the operational synthetic package path',
        'Browser lifecycle-exception coverage is decline-only',
        'Cancellation and decline are terminal outcomes, not correction workflows',
        'optional workflow foreign key references that operational table, not `legal_workflow_instances`',
        'Generic notifications are actively written by nonlegal governance workflow assignment/status actions',
        'Email/SMS/push adapters are not configured',
        '`sendReminder` only in the provider definition file. No application or test caller exists',
        'persists no notification, schedule, delivery attempt, recipient preference, or audit record',
        'No legal reminder trigger, schedule, recurrence/escalation policy',
        'correctly classified `Missing` with release-candidate blocker `yes`',
        '85 `Implemented but not independently verified`, 51 `Partially implemented`, and 7 `Missing`',
        '84 `Implemented but not independently verified`, 54 `Partially implemented`',
        'expected historical supersession',
        'did not re-execute database-backed unit tests or browser tests',
        'WIZ-DOC-R1 — complete document review is absent',
        'WIZ-DOC-R2 — purpose and correction/clarification layers are absent',
        'WIZ-DOC-R3 — progress/non-pressure/mobile behavior remains unverified',
        'FLD-DOC-R1 — same-envelope consistency is service-level only',
        'FLD-DOC-R2 — canonical coordinate metadata is unmeasured and unvalidated',
        'FLD-DOC-R3 — final-render field validation is missing',
        'LCC-DOC-R1 — deadline and exception queues remain absent',
        'LCC-DOC-R2 — matrix semantics are requirement-status oriented',
        'LCC-DOC-R3 — matrix/truncation/permission-negative coverage remains absent',
        'LEX-DOC-R1 — correction/reissue remains missing',
        'LEX-DOC-R2 — expiration is not operational',
        'LEX-DOC-R3 — terminal/sequential guarantees remain incomplete',
        'NRM-DOC-R1 — no legal reminder engine exists',
        'NRM-DOC-R2 — the provider reminder primitive is nonpersistent and uncalled',
        'NRM-DOC-R3 — legal notification compliance controls are absent',
        'does not authorize product implementation, migration, schema change, legal-source edit, document generation/regeneration',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production-ready approval', 'certified compliant', 'wizard implementation is approved']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=143/143' not in run:
        errors.append('probe run does not report checks_passed=143/143')
    if 'failures:' in run:
        errors.append('probe run contains failures')

if validation_run_path.exists():
    val = validation_run_path.read_text(encoding='utf-8')
    if 'phase 12 traceability validation passed: 175 requirements' not in val:
        errors.append('phase12 validation output missing pass line')
    if 'Implemented but not independently verified: 84' not in val or 'Partially implemented: 54' not in val or 'Missing: 5' not in val:
        errors.append('phase12 validation output does not match reviewed-head aggregate totals')

if validation_exit_path.exists() and validation_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('phase12 validation exit capture is not 0')

for path in required_files:
    if path.exists() and b'\r' in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: docs-semantics-batch2-review errors=0 required_needles=' + str(len(needles)))
