#!/usr/bin/env python3
"""Structural validation for the contract-generation extraction-validation addendum evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
addendum_path = base / 'contract-generation-remediation-extraction-validation-addendum-2026-12-18.md'
probe_path = base / 'probe-contract-generation-extraction-validation-addendum.py'
probe_run_path = base / 'contract-generation-extraction-validation-probe-run.txt'
probe_stderr_path = base / 'contract-generation-extraction-validation-probe-stderr.txt'
probe_exit_path = base / 'contract-generation-extraction-validation-probe-exit.txt'
currentness_path = base / 'contract-generation-extraction-validation-currentness-2026-12-18.txt'
errors = []
required_files = [addendum_path, probe_path, probe_run_path, probe_stderr_path, probe_exit_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if addendum_path.exists():
    addendum = addendum_path.read_text(encoding='utf-8')
    needles = [
        'Extraction-Validation Anti-Circularity Gates',
        'dc9264f45b4ca2f339be45d76e0bc32fa1f28092',
        '5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638',
        '2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9',
        '7f464a3f5dec858630026d6261166083a879a52261e1bbdfb346b24d89f3fd5b',
        'fba760333f5f786f383651b419e120b7813816e03c40627876656dae6f193faf',
        '92b5ad46769fb5aed6bf8fb7b65917befa0f759f910c41df19fdd132d86c032c',
        '2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb',
        'matrix v4, which was reviewed as queue-stage complete before this addendum existed, is no longer a sufficient execution matrix',
        'fidelity-of-copy',
        'correctness-of-selection',
        'A validator that only recomputes extracted-content hashes',
        'independently parse/reconstruct the authoritative source structure',
        'machine-produced by a real emitter or machine-verified against one',
        'consumer-citation discipline binds the claim',
        'cg-extraction-inventory-v1',
        'CG-CANON-JSON-1',
        'coverage_inventory_only',
        'implementation_detail_not_requirement_bound',
        'negative_control_internal',
        'tombstoned_superseded',
        'byte_range',
        'line_range',
        'json_pointer',
        'markdown_heading_path',
        'sql_object_path',
        'generated_section_path',
        'RFC 6901',
        'wrong selection must fail even if the copied bytes hash exactly as declared',
        'every required heading/probe/field/document/section/object is covered exactly once',
        'no stale line-number inheritance',
        'may not use the extraction artifact as the locator',
        'one cent, one basis point, one date, one enum value, one artifact hash, or one document slug',
        'Ordinals, array positions, byte offsets, and line numbers must not be treated as identity',
        'may not claim that extraction correctness proves runtime behavior',
        'Applicability/election extraction',
        'Field-dictionary and template extraction',
        'Cross-document consistency extraction',
        'Unresolved-line extraction',
        'Financing-election extraction',
        'Related-party matrix extraction',
        'Canonical hash evidence',
        'F-ACC/F-WALK closure evidence must extract and compare controlled values from actual generated synthetic artifacts',
        'matrix v5 or an exact equivalent',
        'XVAL-CG-EXTRACTION-SCHEMA-EXACT',
        'XVAL-CG-FORM-CONTENT-CONGRUENCE',
        'XVAL-CG-REQUIRED-COVERAGE',
        'XVAL-CG-PROBE-SECTION-EXACTNESS',
        'XVAL-CG-INDEPENDENT-RECONSTRUCTION',
        'XVAL-CG-RECOMPUTE-NOT-SELF-SUFFICIENT',
        'XVAL-CG-NEG-MISPLACED-ANCHOR',
        'XVAL-CG-NEG-STALE-LINE-ASSIGNMENT',
        'XVAL-CG-NEG-COVERAGE-OMISSION',
        'XVAL-CG-NEG-DUPLICATE-BINDING',
        'XVAL-CG-GENERATED-ARTIFACT-EXTRACTION',
        'XVAL-CG-EVIDENCE-SCOPE-CITATION',
        'XVAL-CG-SUCCESSION-INTEGRITY',
        'recordsEvaluated',
        'recordsPassed',
        'coverageRequired',
        'coverageMissing',
        'coverageDuplicate',
        'semanticFailures',
        'negativeWitnesses',
        'claimScope',
        'notProven',
        'validatorArtifactSha256',
        'evidenceArtifactSha256',
        'does not authorize product implementation, freeze bypass, migration, legal-source edit, generated-document regeneration',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in addendum:
            errors.append(f'missing addendum needle: {needle}')
    for phrase in [
        'this addendum authorizes implementation',
        'matrix v4 remains sufficient as the execution matrix',
        'recompute-only validation is sufficient',
        'extraction correctness alone proves runtime behavior',
    ]:
        if phrase in addendum:
            errors.append(f'prohibited phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=139/139' not in run:
        errors.append('probe run does not report checks_passed=139/139')
    if 'result=PASS' not in run:
        errors.append('probe run does not report result=PASS')
    if 'failures:' in run:
        errors.append('probe run contains failures')
if probe_stderr_path.exists() and probe_stderr_path.read_text(encoding='utf-8').strip():
    errors.append('probe stderr is not empty')
if probe_exit_path.exists() and probe_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit capture is not 0')

for path in required_files:
    if path.exists() and bytes([13]) in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: contract-generation-extraction-validation-addendum errors=0 required_needles=' + str(len(needles)))
