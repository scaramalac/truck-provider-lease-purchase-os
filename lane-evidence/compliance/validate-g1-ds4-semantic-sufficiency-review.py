#!/usr/bin/env python3
"""Structural validation for the Compliance direct G1 DS4 semantic-sufficiency canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'g1-ds4-semantic-sufficiency-canon-review-2026-12-18.md'
probe_path = base / 'probe-g1-ds4-semantic-sufficiency-review.py'
probe_run_path = base / 'g1-ds4-semantic-sufficiency-canon-probe.txt'
probe_stdout_path = base / 'g1-ds4-semantic-probe-stdout.txt'
probe_stderr_path = base / 'g1-ds4-semantic-probe-stderr.txt'
probe_exit_path = base / 'g1-ds4-semantic-probe-exit.txt'
static_run_path = base / 'g1-ds4-semantic-static-tests-run.txt'
static_exit_path = base / 'g1-ds4-semantic-static-tests-exit.txt'
phase12_run_path = base / 'g1-ds4-semantic-phase12-validation-run.txt'
phase12_exit_path = base / 'g1-ds4-semantic-phase12-validation-exit.txt'
errors = []

required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, probe_exit_path, static_run_path, static_exit_path, phase12_run_path, phase12_exit_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'direct G1 DS4 semantic-sufficiency review at v1.7',
        '7d5b4d8b8779a69366529984fe533f3ec8776753',
        'bb802704fc24e49ddc5c9833d7d162dee3dbb82f',
        '8d091d148f577871707168ed4063a602f7a67372',
        'not semantically sufficient DS4 design canon overall',
        'Design adoption remains HOLD',
        'Closure-grade PASS** for the canonical object/source/artifact/review reference succession mechanics',
        'CLOSED narrowly at the exact bytes** for the structured identity/version/matrix-reference residual',
        'CLOSED as design semantics at the exact bytes**, subject to future executable probes',
        'OPEN / semantic FAIL** — subject-gate reason codes',
        'Present but not semantically sufficient acceptance coverage',
        'd3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f',
        '087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e',
        '365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1',
        'f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166',
        '6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df',
        'All twelve exact committed blobs contain zero CR bytes',
        'does not infer closure from probe presence or from the 64/64 machine-consumability result',
        'CanonicalObjectIdentityV2`, `SourceObjectIdentityV2`, `SourceObjectCorrectionRefV2`',
        'ControlledCanonicalSubjectKind`: 11 active values',
        'ControlledActorKind`: 6 active values',
        'ControlledSourceEntityKind`: 11 active values',
        '8 legacy mapping groups and 57 entries',
        'Every legacy mapping entry has only four keys',
        'lossless_structured_refinement',
        'ownershipType=direct',
        'ControlledPopulationVersionRef` is a structured object',
        '8 controlled populations, 9 row-adaptation rows, 17 artifact-requirement rows, and 17 matching fact-use definitions',
        'AssertedPartyRelationshipEvidence` is an exact canonical evidence object',
        'DerivedRelationshipInputRef` carries exact input kind',
        'the full canonical output value',
        '61 matrix entries',
        '12 ordered decision-algorithm steps',
        'access_subject_cross_tenant',
        'access_subject_unresolved',
        'access_synthetic_misuse',
        'access_subject_gate_denied',
        'access_subject_decision_conflict',
        'controlledValuePackagingBoundary',
        'ControlledAccessOutputGranularity',
        'ControlledIdentitySensitiveFieldClass',
        '`access_gate` is not a member of `ControlledActivationGateKind`',
        '`denied` is not a member of `ControlledGateStatus`',
        'for DS4-R4 access-policy adoption, they are not sufficient',
        'OBJ-SUCC-LEGACY-ADAPT-VALID-1',
        'VOCAB-USE-LEGACY-MAP-VALID-1',
        'REL-DERIVE-LINEAGE-VALID-1',
        'SUBJECT-GATE-VALID-1',
        'Software-factory\'s off-integration input `g1-ds4-semantic-sufficiency-input-2026-12-18.md`',
        '130/130 checks passed',
        'DS4SEM-R1 — machine-exact legacy refinement mappings',
        'DS4SEM-R2 — subject-access reason-code congruence',
        'DS4SEM-R3 — exact controlled-value packaging boundary',
        'DS4SEM-R4 — output granularity and identity-field classification',
        'DS4SEM-R5 — subject-access gate kind/status typing',
        'DS4SEM-R6 — deterministic access predicate/projection semantics',
        'DS4SEM-R7 — probe matrix semantic coverage correction',
        'DS4SEM-R8 — preservation and fresh review',
        'does not authorize implementation, extractor/probe-harness construction, fixture generation, batch landing',
        'does not close C-1/C-2/C-2A/H-0, DS4-R1 as a whole, DS4-R4',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['production-ready approval', 'certified compliant', 'design is approved', 'semantic sufficiency is closed']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=130/130' not in run:
        errors.append('probe run does not report checks_passed=130/130')
    if 'failures:' in run:
        errors.append('probe run contains failures')
if probe_exit_path.exists() and probe_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('compact probe exit capture is not 0')
if probe_stderr_path.exists() and probe_stderr_path.read_bytes() != b'':
    errors.append('compact probe stderr capture is not empty')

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
print('validation ok: g1-ds4-semantic-sufficiency-review errors=0 required_needles=' + str(len(needles)))
