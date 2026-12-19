#!/usr/bin/env python3
"""Structural validation for the Compliance synthetic-demonstrations documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'synthetic-demonstrations-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-synthetic-demonstrations-docs-review.py'
probe_run_path = base / 'synthetic-demonstrations-docs-canon-probe.txt'
probe_stdout_path = base / 'synthetic-demonstrations-docs-probe-run.stdout'
probe_stderr_path = base / 'synthetic-demonstrations-docs-probe-run.stderr'
probe_exit_path = base / 'synthetic-demonstrations-docs-probe-exit.txt'
static_path = base / 'synthetic-demonstrations-docs-static-validation.txt'
selection_path = base / 'synthetic-demonstrations-docs-envelope-selection-run.txt'
currentness_path = base / 'synthetic-demonstrations-docs-currentness-2026-12-18.txt'
errors = []
required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, static_path, selection_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Synthetic Demonstration Transactions Documentation Precision Repair',
        'db606a350959892e6cd26c7733011185775a4413',
        '9cb36d7440e9cb0937c4105e2aaf7853ac942976',
        '1a4944f24c8073f6897758096c5f29aa8bf5a2ba',
        '`P11-034` — Synthetic demonstration transactions',
        '**66/66 checks passed**, exit `0`',
        '**HOLD as documentation-truth repair.**',
        'checklist applicability is correctly distinguished from document execution',
        'adjacent operational demonstrations are correctly treated as decoupled',
        'absence of end-to-end legal lifecycle demonstrations is correctly preserved as release-blocking',
        'characterizes the browser/unit signing evidence as execution of “that single-document envelope',
        'true only for direct unit-test envelope inputs',
        'false for the browser preparation path',
        'selects every generated eligible checklist document',
        'has no TP-LP-001 restriction',
        'passes the full selected `documentIds` array into envelope creation',
        'filtered to the TP-LP-001 fixture row and therefore does not prove envelope cardinality',
        'cannot be canonically accepted as accurate documentation',
        'does not authorize the latter',
        'incorrect `_event`-suffixed trigger labels',
        'not accurate as a committed-blob statement',
        'does **not** approve production execution, legal sufficiency, document generation correctness',
        '67a11d726682a5a5b44c3b1e15af8b369c056f9f1c9c87db4b9e8754b36a1652',
        'b90de52ab018a494934dc39dcbafe4e21faf0e9b6318104033d6b6f4a917b313',
        '80b0ed0af5b39e91b64163ec26227aeafeb86969235801048ac7aa90723a74d1',
        'touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'zero controlled implementation drift',
        'neither altered `P11-034`',
        '175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`',
        'Dana\'s CO20 synthetic-demonstration delta verification',
        'independently inspected',
        '29-generated/24-preparation-candidate result',
        'rotates program codes `A_OWNER`, `B_STANDARD`, `C_NEWER`, `D_INCLUSIVE`',
        'passes `contractInstanceId: null` to `syncLegalWorkflowChecklist`',
        'index 4: `cargo_or_property_damage_claim`',
        'index 5: `voluntary_or_walkaway_exit` and `equipment_return`',
        'index 6: `equipment_delivery`',
        'index 7: `payoff_or_title_transfer` and `final_settlement`',
        'records a `checklist_resolved` event keyed by resolution hash',
        'canonical unsuffixed vocabulary',
        'TP-LP-017 | `walk-away-voluntary-termination-notice` | `voluntary_or_walkaway_exit`',
        'TP-LP-018 | `equipment-return-checklist` | `equipment_return`',
        'TP-LP-019 | `final-settlement-statement` | `final_settlement`',
        'TP-LP-023 | `settlement-dispute-form` | `settlement_dispute`',
        'TP-LP-046 | `trailer-inspection-report` | `equipment_delivery`',
        '`_event`-suffixed strings are not the committed canonical trigger values',
        'document-to-trigger associations are correct; the exact key spelling in that one sentence is wrong',
        'Browser single-document-envelope claim — refuted',
        'updates only that required-document row to `ready_for_signature`',
        'unit suite passes `documentInstanceIds: [fixture.required_document_instance_id]` explicitly',
        'clicks `Prepare synthetic signing package`',
        '`generated_document_id is not null`',
        'requirement status is `required`, `conditionally_required`, or `optional`',
        'manifest signature requirement is `required` or `conditional`',
        'electronic-signature eligibility begins `provisional_eligible`',
        'document state is `awaiting_internal_approval`, `approved_for_presentation`, or `ready_for_signature`',
        'isolated action body contains no TP-LP-001 restriction',
        'links generated package documents into the legal checklist with state `awaiting_internal_approval`',
        'does not remove the other generated eligible documents',
        '29 generated documents selected, of which 24 satisfy the browser preparation filters',
        'queries evidence `where rdi.id=$1` with `[fixture.required_document_instance_id]`',
        'direct unit lifecycle envelopes are single-document TP-LP-001 inputs',
        'browser preparation path selects the generated eligible-document set and is not single-document by construction',
        'browser completion evidence proves TP-LP-001 completion/delivery within that broader preparation path, not envelope cardinality',
        'If a single-document browser path is intended, the product implementation or browser fixture must be changed',
        'Browser decline coverage also exists',
        'Cancellation, expiry, and terminal-concurrency serialization are primarily unit-inventory evidence',
        'rejects self-review as requiring independent review',
        'verifies the manual execution through an independent reviewer',
        '`execution_method` `wet_signature`',
        'representative-package test for all four program codes and the walk-away financing structure',
        'package/render correctness tests; they are not executed legal workflow lifecycle demonstrations',
        'settlement posting/reversal and escrow termination-refund closure',
        'ownership-progress payment recording and portal dispute submission',
        'ancillary optional-service elections',
        'voluntary-termination and title-retention/transition gates',
        'do not execute the legal workflow scenarios end-to-end',
        '`docs/PHASE11_ARCHITECTURE.md` line 135 requires synthetic demonstrations',
        'successful lease-purchase completion, walk-away return, optional services, equipment financing, disputes/corrections, multi-party countersignature, wet-signature fallback, notarization-pending documents, and termination closeout',
        'central missing-scenario boundary remains correct even though the envelope-cardinality sentence requires correction',
        'valid UTF-8 and contain real UTF-8 em dashes',
        'zero `0x97` bytes and zero replacement characters',
        'display-encoding artifact, not committed-byte corruption',
        '`docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` is LF-only',
        '`docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` is uniform CRLF',
        'technical-writer lane-evidence artifact is LF-only',
        'raw working-tree bytes, committed raw bytes, and canonical LF bytes distinctly',
        '66/66 checks passed**, exit code `0`',
        '2 test files passed, 31/31 tests passed',
        'conformant, 244 migrations, manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`',
        '29 selected generated documents, 24 preparation candidates',
        'did not rerun database-backed unit tests or browser tests',
        'filtered TP-LP-001 completion evidence is treated as proof of a single-document browser envelope',
        'Exact envelope cardinality matters',
        'SD-DOC-R1 — browser-envelope cardinality correction required',
        'SD-DOC-R2 — exact trigger-key citation discipline',
        'SD-DOC-R3 — byte-provenance discipline',
        'SD-DOC-R4 — full completion lifecycle absent',
        'SD-DOC-R5 — walk-away closeout absent',
        'SD-DOC-R6 — optional-services legal coupling absent',
        'SD-DOC-R7 — equipment-financing legal completion absent',
        'SD-DOC-R8 — dispute/correction legal workflow absent',
        'SD-DOC-R9 — restricted/notarization-pending demonstration absent',
        'SD-DOC-R10 — termination closeout evidence absent',
        'SD-DOC-R11 — independent verification pending',
        'does not authorize implementation, migration, synthetic-demo expansion, production signing',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['synthetic demonstrations complete', 'production signing approved', 'certified compliant']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=66/66' not in run:
        errors.append('probe run does not report checks_passed=66/66')
    if 'failures:' in run:
        errors.append('probe run contains failures')
if probe_stdout_path.exists() and 'checks_passed=66/66' not in probe_stdout_path.read_text(encoding='utf-8'):
    errors.append('probe stdout does not report checks_passed=66/66')
if probe_stderr_path.exists() and probe_stderr_path.read_text(encoding='utf-8').strip():
    errors.append('probe stderr is not empty')
if probe_exit_path.exists() and probe_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit capture is not 0')
if selection_path.exists():
    selection = selection_path.read_text(encoding='utf-8')
    if '"selectedGeneratedDocumentCount": 29' not in selection or '"prepareCandidateCount": 24' not in selection:
        errors.append('envelope-selection output missing exact 29/24 counts')
    if 'not accurately described as a single-document envelope path' not in selection:
        errors.append('envelope-selection output missing single-document refutation conclusion')
if static_path.exists():
    static = static_path.read_text(encoding='utf-8')
    if 'Test Files  2 passed (2)' not in static or 'Tests  31 passed (31)' not in static:
        errors.append('static validation missing vitest pass lines')
    if 'vitest_exit=0' not in static or 'phase12_exit=0' not in static or 'migration_list_exit=0' not in static:
        errors.append('static validation missing zero exits')
    if 'phase 12 traceability validation passed: 175 requirements' not in static:
        errors.append('static validation missing phase12 pass line')
    if 'Implemented but not independently verified: 84' not in static or 'Partially implemented: 54' not in static or 'Missing: 5' not in static:
        errors.append('static validation missing exact aggregate counts')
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
print('validation ok: synthetic-demonstrations-docs-review errors=0 required_needles=' + str(len(needles)))
