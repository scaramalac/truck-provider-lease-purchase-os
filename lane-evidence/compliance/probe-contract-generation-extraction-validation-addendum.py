#!/usr/bin/env python3
"""Compact canon probe for the contract-generation extraction-validation addendum."""
from pathlib import Path
import hashlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'lane-evidence' / 'compliance'
ADDENDUM = BASE / 'contract-generation-remediation-extraction-validation-addendum-2026-12-18.md'
REVIEWED_HEAD = 'dc9264f45b4ca2f339be45d76e0bc32fa1f28092'

checks = []
failures = []

def check(name, condition, detail=''):
    checks.append(name)
    if not condition:
        failures.append((name, detail))

def git_show(path):
    return subprocess.check_output(['git', 'show', 'HEAD:' + path], cwd=ROOT)

def canon(data):
    return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')

def sha(data):
    return hashlib.sha256(data).hexdigest()

def text_at_head(path):
    return canon(git_show(path)).decode('utf-8')

head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
check('head exact', head == REVIEWED_HEAD, head)
check('addendum exists', ADDENDUM.exists())
raw = ADDENDUM.read_bytes() if ADDENDUM.exists() else b''
check('addendum valid utf8', bool(raw) and bool(raw.decode('utf-8', errors='strict')))
check('addendum zero CR', raw.count(bytes([13])) == 0, str(raw.count(bytes([13]))))
addendum = raw.decode('utf-8') if raw else ''

expected = {
    'lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md': (71510, 684, '5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638'),
    'lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md': (17398, 203, '2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9'),
    'lane-evidence/compliance/fixture-anticircularity-doctrine-canon-review-2026-12-18.md': (19423, 181, '7f464a3f5dec858630026d6261166083a879a52261e1bbdfb346b24d89f3fd5b'),
    'lane-evidence/compliance/g1-apc-v17-extraction-inventory-canon-review-2026-12-18.md': (17946, 158, 'fba760333f5f786f383651b419e120b7813816e03c40627876656dae6f193faf'),
    'lane-evidence/qa-engineer/g1-apc-v17-machine-consumability-review-2026-12-18.md': (7803, 51, '92b5ad46769fb5aed6bf8fb7b65917befa0f759f910c41df19fdd132d86c032c'),
    'lane-evidence/product-engineer/relanding-probe-matrix-v4-2026-12-18.json': (28397, 567, '2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb'),
    'lane-evidence/product-engineer/relanding-matrix-v4-addendum-2026-12-18.md': (4693, 36, '400f1787054974d3b69e4df6fe1e0781a489f516f6cd6fa54e8cf00479a6bc69'),
    'lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md': (8907, 63, '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c'),
}
for path, (size, lines, digest) in expected.items():
    data = canon(git_show(path))
    check(path + ' sha', sha(data) == digest, sha(data))
    check(path + ' bytes', len(data) == size, str(len(data)))
    check(path + ' lines', data.count(b'\n') == lines, str(data.count(b'\n')))
    check(path + ' named in addendum', path in addendum)
    check(path + ' digest in addendum', digest in addendum)

qa = text_at_head('lane-evidence/qa-engineer/g1-apc-v17-machine-consumability-review-2026-12-18.md')
for needle in [
    'v17-canonical-heading-form-content-congruence',
    'v17-markdown-heading-coverage',
    'v17-requirement-binding-probe-section-exactness',
    'extraction-profile validation must include form/content congruence and heading-coverage semantics, never recompute alone',
]:
    check('qa canon needle ' + needle[:36], needle in qa)

v17review = text_at_head('lane-evidence/compliance/g1-apc-v17-extraction-inventory-canon-review-2026-12-18.md')
check('compliance accepted anti-circularity for contract generation', 'anti-circularity warning canonically accepted for the contract-generation remediation specification' in v17review or 'future successor validation must retain semantic form/content and heading-coverage gates' in v17review)

anticircularity = text_at_head('lane-evidence/compliance/fixture-anticircularity-doctrine-canon-review-2026-12-18.md')
check('machine verification doctrine present', 'machine-produced by a real emitter or machine-verified against one' in anticircularity)
check('consumer citation doctrine present', 'consumer-citation discipline binds the validation result' in anticircularity)

matrix = text_at_head('lane-evidence/product-engineer/relanding-probe-matrix-v4-2026-12-18.json').lower()
check('matrix v4 lacks extraction machinery as disclosed', 'extraction' not in matrix)
check('matrix v4 lacks circularity machinery as disclosed', 'circular' not in matrix)
check('matrix v4 lacks probe section exactness machinery as disclosed', 'section exactness' not in matrix and 'section_exactness' not in matrix)

required_needles = [
    'Extraction-Validation Anti-Circularity Gates',
    REVIEWED_HEAD,
    'matrix v4, which was reviewed as queue-stage complete before this addendum existed, is no longer a sufficient execution matrix',
    'Canon/source extraction',
    'Implementation/source extraction',
    'Generated-artifact extraction',
    'fidelity-of-copy',
    'correctness-of-selection',
    'independently parse/reconstruct the authoritative source structure',
    'machinery-output-shaped validation evidence is admissible only when',
    'cg-extraction-inventory-v1',
    'CG-CANON-JSON-1',
    'recordId',
    'bindingScope',
    'semanticClass',
    'semanticKey',
    'requirementId',
    'probeId',
    'nullabilityReason',
    'sourceArtifact',
    'artifactSha256',
    'lineEndingClass',
    'anchorType',
    'extractedByteLength',
    'extractedLineCount',
    'extractedBytesSha256',
    'extractedCanonicalLfSha256',
    'extractedCanonicalJsonSha256',
    'recordCanonicalJsonSha256',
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
    'Form/content congruence',
    'Required-source coverage',
    'Requirement/probe binding section exactness',
    'Independent reconstruction and non-self-location',
    'Negative-space mutation witnesses',
    'Succession integrity',
    'Consumer-citation scope',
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
    'does not authorize product implementation, freeze bypass, migration, legal-source edit, generated-document regeneration',
    'does not close C-1/C-2/C-2A/H-0',
]
for needle in required_needles:
    check('addendum needle ' + needle[:44], needle in addendum)

probe_ids = [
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
]
for probe_id in probe_ids:
    check('probe id present ' + probe_id, probe_id in addendum)
check('exactly thirteen extraction probes enumerated', sum(1 for probe_id in probe_ids if probe_id in addendum) == 13)

for forbidden in [
    'extraction correctness alone proves runtime behavior',
    'this addendum authorizes implementation',
    'matrix v4 remains sufficient as the execution matrix',
    'recompute-only validation is sufficient',
]:
    check('forbidden phrase absent ' + forbidden[:36], forbidden not in addendum)

status = subprocess.check_output(['git', 'status', '--short'], cwd=ROOT, text=True)
lines = [line for line in status.splitlines() if line.strip()]
check('working tree only additive compliance evidence', all(line.startswith('?? lane-evidence/compliance/') for line in lines), repr(lines))
check('no controlled product surface pending', not any((' app/' in line or ' lib/' in line or ' db/' in line or ' tests/' in line or ' scripts/' in line or ' legal-package/' in line or ' docs/evidence/' in line) for line in lines), repr(lines))

print('contract-generation extraction-validation addendum compact probe')
print('reviewed_head=' + REVIEWED_HEAD)
print('actual_head=' + head)
print('checks_passed=' + str(len(checks) - len(failures)) + '/' + str(len(checks)))
if failures:
    print('failures:')
    for name, detail in failures:
        print('- ' + name + (' :: ' + detail if detail else ''))
    sys.exit(1)
print('result=PASS')
sys.exit(0)
