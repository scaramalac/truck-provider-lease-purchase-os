#!/usr/bin/env python3
"""Structural validation for the Compliance G1 APC v1.7 extraction-inventory canon-review evidence package."""
from pathlib import Path
import json
import sys

base = Path(__file__).resolve().parent
review_path = base / 'g1-apc-v17-extraction-inventory-canon-review-2026-12-18.md'
compact_probe_path = base / 'probe-g1-apc-v17-canon-review.py'
compact_run_path = base / 'g1-apc-v17-canon-probe.txt'
machine_probe_path = base / 'probe-g1-apc-v17-machine-consumability.py'
machine_json_path = base / 'g1-apc-v17-machine-consumability-probe.json'
machine_stdout_path = base / 'g1-apc-v17-machine-consumability-probe.stdout.txt'
machine_stderr_path = base / 'g1-apc-v17-machine-consumability-probe.stderr.txt'
machine_exit_path = base / 'g1-apc-v17-machine-consumability-probe.exit.txt'
errors = []

required_files = [
    review_path,
    compact_probe_path,
    compact_run_path,
    machine_probe_path,
    machine_json_path,
    machine_stdout_path,
    machine_stderr_path,
    machine_exit_path,
]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'G1 acceptance-probe v1.7 extraction-inventory-anchor corrective',
        '97a5b558df8df59a436f323bc4aa15714a60b1e6',
        '8c33109bd739d499a5b056f84d3fcf2e22d92951',
        'd229953ff8c116f7da03b51ebaffd1bbb5097fc9',
        'bb802704fc24e49ddc5c9833d7d162dee3dbb82f',
        'a217dbeaa220d3e39630e3132b643039794ef743',
        'b273d6ababfdd6040a1e39d4dd3e875587e04682',
        'v1.7 extraction-inventory-anchor corrective PASS at the exact reviewed bytes',
        'Design adoption nevertheless remains HOLD',
        'No implementation, extractor, probe harness, fixture builder, batch landing, or product mutation is authorized',
        'f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166',
        '903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193',
        '6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df',
        '15eed95bedd791515f24da93c72550c875b419573ac92fa3196b402537770401',
        'df106b7dd5a76ee0fdd3469fe184321c834a5714938f38a39059b4c382ecc833',
        '64/64 hard checks PASS',
        'independent QA exact-hash review corroborates 64/64 hard-check machine-consumability passage',
        '45/45 PASS',
        'literal inherited prose is stale validator machinery',
        'zero missing coordinated probe IDs',
        'all 53 APC `canonical_heading` entries select actual Markdown heading lines',
        'all 52 matrix-probe canonical heading lines are covered exactly once',
        'zero APC blank lines carry digest-participating inventory entries',
        'zero APC `markdown_leaf_item` entries select Markdown headings',
        'zero inventory byte ranges overlap',
        'all 1,808 inventory extracted-byte digests recompute exactly',
        'exactly one insertion opcode and no deletion opcode',
        "executionHostPlatform: 'linux' | 'windows' | 'other';",
        "evidenceRelianceClass: 'binding_certifying' | 'development_corroborating' | 'nonbinding_design_structural';",
        '30 common APC inventory entries before the insertion region have zero source-line shift',
        '605 common APC inventory entries after the insertion region have exactly a two-line start/end shift',
        'no other shift class exists',
        'stronger than the evidence then available',
        'extractors are forbidden to regenerate, reorder, filter, augment, or infer a competing inventory',
        'operational/future-authoring risk, not a defect in the v1.7 inventory bytes themselves',
        'SUP-1 closed at exact bytes',
        'SUP-2 closed at exact bytes',
        'SUP-3 remains correctly a non-finding',
        'SUP-4 explained and corrected',
        'HS-PROBE-CONTRACT-2026-12-18.v1.7',
        'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v11',
        'HS-PROBE-COVERAGE-2026-12-18.v15',
        'HS-FIXTURE-CASE-2026-12-18.v15',
        '52 probe IDs, 120 rows, 52 positive controls, 68 negative controls, and 1,293 requirement-coverage bindings',
        'Active `HS-PROBE-EVIDENCE-3` inventory entries are zero',
        'direct references to active v4 are three',
        'builder-emitted digest-participating `monetaryPositions` RFC 6901 JSON-pointer metadata',
        'Linux-only binding-certifying reliance',
        'Fresh QA v1.7 review is now present and favorable',
        'Direct Compliance DS4 semantic-sufficiency review remains open',
        'DS4-R1 through DS4-R4 therefore remain open as semantic canon questions',
        'extraction inventory remains bootstrap-limited',
        'No implementation evidence exists',
        'Future authoring-process validation is mandatory',
        'Contract-generation remediation-spec carry-forward',
        'recompute-only validation is insufficient',
        'This does not by itself close semantic design sufficiency',
        'None of that canon authorizes G1 implementation or product/legal movement',
        'No implementation, migration, schema, product-code change, extractor/probe-harness construction, fixture generation, batch landing, legal redline, generated-document revision, database mutation, production activation, or freeze bypass is authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['design adopted', 'implementation authorized', 'production-ready approval', 'certified compliant']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if compact_run_path.exists():
    compact = compact_run_path.read_text(encoding='utf-8')
    if 'RESULT 45/45 PASS' not in compact:
        errors.append('compact probe does not report RESULT 45/45 PASS')
    if '\nFAIL ' in compact or compact.startswith('FAIL '):
        errors.append('compact probe contains FAIL line')

if machine_json_path.exists():
    try:
        result = json.loads(machine_json_path.read_text(encoding='utf-8'))
        if result.get('verdict') != 'pass-with-warnings':
            errors.append('machine probe verdict is not pass-with-warnings')
        if result.get('failedChecks'):
            errors.append('machine probe failedChecks is nonempty')
        checks = result.get('checks', [])
        if len(checks) != 64 or sum(1 for c in checks if c.get('result') == 'pass') != 64:
            errors.append('machine probe does not have exactly 64/64 passing hard checks')
        names = {c.get('name') for c in checks}
        for required in ['v17-canonical-heading-form-content-congruence', 'v17-markdown-heading-coverage', 'v17-requirement-binding-probe-section-exactness']:
            if required not in names:
                errors.append('machine probe missing required check: ' + required)
    except Exception as exc:
        errors.append('machine probe json unreadable: ' + str(exc))

if machine_exit_path.exists() and machine_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('machine probe exit capture is not 0')
if machine_stderr_path.exists() and machine_stderr_path.read_bytes():
    errors.append('machine probe stderr capture is nonempty')

for path in required_files:
    if path.exists() and b'\r' in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: g1-apc-v17-canon-review errors=0 required_needles=' + str(len(needles)))
