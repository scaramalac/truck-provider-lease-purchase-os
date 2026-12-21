#!/usr/bin/env python3
"""Compact independent Compliance probe for the G1 acceptance-probe v1.7 extraction-anchor corrective."""
from pathlib import Path
from collections import Counter
import difflib
import hashlib
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'g1-apc-v17-canon-probe.txt'
DESIGN = 'bb802704fc24e49ddc5c9833d7d162dee3dbb82f'
DESIGN_PARENT = 'a217dbeaa220d3e39630e3132b643039794ef743'
PUBLICATION = 'd229953ff8c116f7da03b51ebaffd1bbb5097fc9'
V14 = 'c7e526fb'
V15 = '48362f6b'
APC = 'docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md'
PROFILE = 'docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json'
MATRIX = 'docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json'
EVIDENCE = 'lane-evidence/software-factory/g1-acceptance-probe-v17-extraction-inventory-anchors-2026-12-18.md'

checks = []

def git(args):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if cp.returncode:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp.stdout

def blob(rev, path):
    return git(['show', rev + ':' + path])

def load_json(rev, path):
    return json.loads(blob(rev, path).decode('utf-8'))

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def sha(data):
    return hashlib.sha256(data).hexdigest()

def lines_with_endings(data):
    return data.splitlines(keepends=True)

def selected_line_bytes(data, start_inclusive, end_exclusive):
    return b''.join(lines_with_endings(data)[start_inclusive - 1:end_exclusive - 1])

subject = git(['show', '-s', '--format=%s', DESIGN]).decode().strip()
parents = git(['show', '-s', '--format=%P', DESIGN]).decode().split()
check('design commit exact subject', subject == 'docs(software-factory): correct G1 extraction inventory anchors', subject)
check('design commit exact parent', parents == [DESIGN_PARENT], ' '.join(parents))
changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', DESIGN]).decode().splitlines()
check('design commit exact three-artifact scope', sorted(changed) == sorted([APC, PROFILE, MATRIX]), ';'.join(changed))
forbidden = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/'))]
check('design commit touched no controlled product/legal/validation implementation surface', not forbidden, ';'.join(forbidden))
pub_changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', PUBLICATION]).decode().splitlines()
check('publication commit exactly additive software-factory evidence file', pub_changed == [EVIDENCE], ';'.join(pub_changed))

expected_lf = {
    APC: ('f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166', 140946, 1505),
    PROFILE: ('903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193', 1271437, 32850),
    MATRIX: ('6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df', 1196750, 30702),
    'docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md': ('d3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f', 64827, 975),
    'docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md': ('d9eebf13ca9b49f0c965a16cf8193fccc2f8a6dc61d1df6873acc61f310be978', 38509, 533),
    'docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md': ('4df42b89261e81c4a0887ecb81bb3c9be0c553c66aadaec5f6960bfd852d9c66', 49989, 481),
    'docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md': ('716da0aecce69009cf2df732dd9fe16f251671d439b2dce3fd85d8f7fe8f62ef', 47206, 544),
    'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md': ('373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2', 45726, 734),
    'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md': ('52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec', 25209, 301),
}
for path, (want_sha, want_size, want_lines) in expected_lf.items():
    data = blob(DESIGN, path)
    check('exact LF identity ' + Path(path).name, sha(data) == want_sha and len(data) == want_size and data.count(b'\n') == want_lines and b'\r' not in data, sha(data))

apc = blob(DESIGN, APC)
profile = load_json(DESIGN, PROFILE)
matrix = load_json(DESIGN, MATRIX)
inventory = profile['requirementInventory']
rows = matrix['rows']

text = apc.decode('utf-8')
check('acceptance contract self-identifies v1.7', b'This v1.7 acceptance-probe contract' in apc and 'HS-PROBE-CONTRACT-2026-12-18.v1.7' in text)
check('profile v11 supersedes v10 exactly', profile.get('profileVersion') == 'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v11' and profile.get('supersedesProfileVersion') == 'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v10')
check('matrix v15 schema/status exact', matrix.get('matrixVersion') == 'HS-PROBE-COVERAGE-2026-12-18.v15' and matrix.get('schemaVersion') == 'HS-PROBE-COVERAGE-SCHEMA-3' and matrix.get('status') == 'candidate_design_off_integration')
check('all matrix rows use v1.7/v15', all(r.get('probeVersion') == 'HS-PROBE-CONTRACT-2026-12-18.v1.7' and r.get('fixtureCaseVersion') == 'HS-FIXTURE-CASE-2026-12-18.v15' for r in rows))

probe_ids = sorted({r['probeId'] for r in rows})
check('matrix population exact', len(probe_ids) == 52 and len(rows) == 120 and sum(r['controlClass'] == 'positive' for r in rows) == 52 and sum(r['controlClass'] == 'negative' for r in rows) == 68, f'{len(probe_ids)}/{len(rows)}')
check('requirement binding cardinality exact', sum(len(r.get('requirementCoverageBindings', [])) for r in rows) == 1293, str(sum(len(r.get('requirementCoverageBindings', [])) for r in rows)))
check('inventory total exact', len(inventory) == 1808, str(len(inventory)))
counts_by_artifact = Counter(e['artifactKey'] for e in inventory)
expected_counts = {'acceptance_probe_contract': 636, 'canonical_grammar_contract': 288, 'source_contract': 172, 'canonical_entity_contract': 212, 'snapshot_resolver_contract': 186, 'domain_contract_context': 150, 'implementation_plan_context': 164}
check('per-artifact inventory cardinality exact', dict(counts_by_artifact) == expected_counts, json.dumps(dict(counts_by_artifact), sort_keys=True))
apc_entries = [e for e in inventory if e['artifactKey'] == 'acceptance_probe_contract']
form_counts = Counter(e['inventoryForm'] for e in apc_entries)
check('APC form census exact', form_counts == {'markdown_leaf_item': 552, 'canonical_heading': 53, 'table_row': 31}, json.dumps(dict(form_counts), sort_keys=True))

artifact_bytes = {key: blob(DESIGN, path) for key, path in [
    ('acceptance_probe_contract', APC),
    ('canonical_grammar_contract', 'docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md'),
    ('source_contract', 'docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md'),
    ('canonical_entity_contract', 'docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md'),
    ('snapshot_resolver_contract', 'docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md'),
    ('domain_contract_context', 'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md'),
    ('implementation_plan_context', 'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md'),
]}
range_failures = []
line_failures = []
for e in inventory:
    data = artifact_bytes[e['artifactKey']]
    selected = data[e['byteStartInclusive']:e['byteEndExclusive']]
    if sha(selected) != e['extractedBytesSha256']:
        range_failures.append((e['artifactKey'], e['requirementId']))
    if e.get('byteBasis') == 'canonical_lf_bytes':
        by_lines = selected_line_bytes(data, e['sourceLineStartInclusive'], e['sourceLineEndExclusive'])
        if by_lines != selected:
            line_failures.append((e['artifactKey'], e['requirementId']))
check('all 1808 extracted-byte digests recompute exactly', not range_failures, str(range_failures[:3]))
check('all Markdown inventory byte spans exactly match declared source-line spans', not line_failures, str(line_failures[:3]))

blank_entries = []
leaf_heading = []
heading_bad = []
table_bad = []
for e in apc_entries:
    selected = apc[e['byteStartInclusive']:e['byteEndExclusive']]
    content = selected.rstrip(b'\n')
    if not content:
        blank_entries.append(e['requirementId'])
    if e['inventoryForm'] == 'markdown_leaf_item' and content.startswith(b'#'):
        leaf_heading.append(e['requirementId'])
    if e['inventoryForm'] == 'canonical_heading' and (not content.startswith(b'#') or e['requirementId'].encode() not in content):
        heading_bad.append(e['requirementId'])
    if e['inventoryForm'] == 'table_row' and not content.startswith(b'|'):
        table_bad.append(e['requirementId'])
check('APC zero blank digest-participating inventory entries', not blank_entries, str(blank_entries[:5]))
check('APC zero leaf items selecting Markdown headings', not leaf_heading, str(leaf_heading[:5]))
check('APC 53/53 canonical headings select true heading lines containing requirement IDs', not heading_bad and form_counts['canonical_heading'] == 53, str(heading_bad[:5]))
check('APC table-row inventory entries select table lines', not table_bad, str(table_bad[:5]))

coverage_failures = []
covered_probe_headings = 0
for pid in probe_ids:
    pat = re.compile(rb'(?m)^#{1,6}[^\n]*`' + re.escape(pid.encode()) + rb'`')
    matches = list(pat.finditer(apc))
    if len(matches) != 1:
        coverage_failures.append((pid, 'heading-count', len(matches)))
        continue
    start = matches[0].start()
    covering = [e for e in apc_entries if e['byteStartInclusive'] <= start < e['byteEndExclusive']]
    if len(covering) != 1 or covering[0].get('inventoryForm') != 'canonical_heading' or covering[0].get('requirementId') != pid:
        coverage_failures.append((pid, 'covering', [(x.get('requirementId'), x.get('inventoryForm')) for x in covering]))
    else:
        covered_probe_headings += 1
check('52/52 matrix probe headings covered exactly once by congruent canonical-heading entries', not coverage_failures and covered_probe_headings == 52, str(coverage_failures[:4]))

overlap_failures = []
for artifact in sorted(counts_by_artifact):
    entries = sorted([e for e in inventory if e['artifactKey'] == artifact], key=lambda x: x['byteStartInclusive'])
    for left, right in zip(entries, entries[1:]):
        if right['byteStartInclusive'] < left['byteEndExclusive']:
            overlap_failures.append((artifact, left['requirementId'], right['requirementId']))
check('zero overlapping inventory byte ranges', not overlap_failures, str(overlap_failures[:3]))

active_v3 = [e for e in inventory if e['requirementId'] == 'HS-PROBE-EVIDENCE-3']
active_v4 = [e for e in inventory if e['requirementId'] == 'HS-PROBE-EVIDENCE-4']
tomb = [t for t in profile.get('retiredRequirementTombstones', []) if t.get('requirementId') == 'HS-PROBE-EVIDENCE-3']
direct_v3 = sum(1 for e in inventory if 'HS-PROBE-EVIDENCE-3' in e.get('directRequirementReferenceIds', []))
direct_v4 = sum(1 for e in inventory if 'HS-PROBE-EVIDENCE-4' in e.get('directRequirementReferenceIds', []))
check('HS-PROBE-EVIDENCE-3 retired with successor tombstone', not active_v3 and len(tomb) == 1 and tomb[0].get('successorRequirementId') == 'HS-PROBE-EVIDENCE-4')
check('HS-PROBE-EVIDENCE-4 active exactly once with three direct references', len(active_v4) == 1 and direct_v3 == 0 and direct_v4 == 3, f'active={len(active_v4)} direct3={direct_v3} direct4={direct_v4}')
if active_v4:
    e = active_v4[0]
    selected = apc[e['byteStartInclusive']:e['byteEndExclusive']]
    check('HS-PROBE-EVIDENCE-4 inventory entry selects exact v4 heading', e['inventoryForm'] == 'canonical_heading' and b'HS-PROBE-EVIDENCE-4' in selected and selected.startswith(b'## 3. Probe evidence envelope'))

old_profile = load_json(DESIGN_PARENT, PROFILE)
def key(e): return (e['artifactKey'], e['requirementId'])
old_map = {key(e): e for e in old_profile['requirementInventory']}
new_map = {key(e): e for e in inventory}
removed = sorted(set(old_map) - set(new_map))
added = sorted(set(new_map) - set(old_map))
check('inventory ID delta exactly evidence-v3 retired/evidence-v4 added', removed == [('acceptance_probe_contract', 'HS-PROBE-EVIDENCE-3')] and added == [('acceptance_probe_contract', 'HS-PROBE-EVIDENCE-4')], f'removed={removed} added={added}')
shift_stats = Counter()
for k in set(old_map) & set(new_map):
    if k[0] != 'acceptance_probe_contract':
        continue
    old = old_map[k]
    new = new_map[k]
    shift_stats[(new['sourceLineStartInclusive'] - old['sourceLineStartInclusive'], new['sourceLineEndExclusive'] - old['sourceLineEndExclusive'])] += 1
check('v10-to-v11 APC source-line correction exactly uniform two-line shift after insertion', shift_stats == Counter({(2, 2): 605, (0, 0): 30}), json.dumps({str(k): v for k, v in shift_stats.items()}, sort_keys=True))

old_text = blob(V14, APC).decode('utf-8', errors='replace').splitlines()
new_text = blob(V15, APC).decode('utf-8', errors='replace').splitlines()
ops = [op for op in difflib.SequenceMatcher(None, old_text, new_text, autojunk=False).get_opcodes() if op[0] != 'equal']
inserts = [op for op in ops if op[0] == 'insert']
deletes = [op for op in ops if op[0] == 'delete']
insert_lines = []
if len(inserts) == 1:
    insert_lines = new_text[inserts[0][3]:inserts[0][4]]
check('v1.5 ProbeEnvironmentRef amendment inserted exactly two physical lines and deleted none', len(inserts) == 1 and inserts[0][4] - inserts[0][3] == 2 and not deletes and len(new_text) - len(old_text) == 2, str([(x[0], x[2] - x[1], x[4] - x[3]) for x in inserts + deletes]))
check('inserted lines exactly executionHostPlatform/evidenceRelianceClass', insert_lines == ["  executionHostPlatform: 'linux' | 'windows' | 'other';", "  evidenceRelianceClass: 'binding_certifying' | 'development_corroborating' | 'nonbinding_design_structural';"], repr(insert_lines))
check('v1.6/v1.7 physical line count remains 1505', blob(V15, APC).count(b'\n') == 1505 and blob('b273d6ab', APC).count(b'\n') == 1505 and apc.count(b'\n') == 1505)

process_sentence = 'The boundary certifies value-exactness of emitted positions; it does not certify the exactness of the arithmetic process that produced them.'
check('value/process exactness sentence verbatim exactly twice', text.count(process_sentence) == 2, str(text.count(process_sentence)))
check('builder-emitted monetaryPositions doctrine present', all(s in text for s in ['monetaryPositions', 'RFC 6901 JSON pointers', 'machine-derived from the same typed construction', 'Negative-space witness rows for exact-unit representation must target positions drawn from this builder-emitted set']))
check('Linux binding-certifying reliance doctrine present', all(s in text for s in ['executionHostPlatform', 'evidenceRelianceClass', "Evidence offered as `binding_certifying` is valid only when `executionHostPlatform` is `linux`"]))
check('blank-line/form-classification doctrine explicit', 'Blank separator lines are not requirements' in text and 'inventory form classification is derived from the exact selected line content' in text)
check('bootstrap semantic coverage boundary explicit', 'not a claim of complete semantic requirement coverage' in text)
check('implementation authorization boundary explicit', 'design-only' in text and 'authorizes no schema migration' in text and 'implementation acceptance' in text)

passed = sum(1 for _, ok, _ in checks if ok)
lines = [f"{'PASS' if ok else 'FAIL'} {name}" + (f' — {detail}' if detail and not ok else '') for name, ok, detail in checks]
lines.append(f'RESULT {passed}/{len(checks)} PASS')
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
