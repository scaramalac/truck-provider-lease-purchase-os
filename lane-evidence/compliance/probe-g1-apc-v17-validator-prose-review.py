#!/usr/bin/env python3
"""Compact Compliance canon probe for QA's v1.7 validator stale-warning prose corrective."""
from pathlib import Path
import hashlib
import json
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'g1-apc-v17-validator-prose-canon-probe.txt'
COMMIT = 'b7c4ab2b5e86b5e5c262f12863cd7165638a383c'
PARENT = '37f4d31cb55bbc27148d6f8f6d58c77459c61d77'
DESIGN_COMMIT = 'bb802704fc24e49ddc5c9833d7d162dee3dbb82f'
REVIEWED_HEAD = '3566dc8a0dada4e95b7727181fe79342123a44c2'
VALIDATOR = 'lane-evidence/qa-engineer/validate-g1-apc-v17-machine-consumability.py'
VALIDATION = 'lane-evidence/qa-engineer/g1-apc-v17-machine-consumability-validation-2026-12-18.json'
HEARTBEATS = 'lane-evidence/qa-engineer/heartbeats.md'
RERUN = 'lane-evidence/compliance/g1-apc-v17-validator-prose-rerun.json'
OLD_NOTE = 'software-factory scopes v1.0 as a narrow DS5 requirement/nullability probe-machinery candidate, not the upstream DS4 successor; DS4-R1..R4 and the remaining upstream-design probe families remain openly undisclosed-scope'
NEW_NOTE = 'the matrix closes over the probe-machinery self-governance layer; the four upstream DS4 probe families are present as probes but their semantic sufficiency (DS4-R1..R4) remains an open Compliance canon question, and requirement-binding coverage of non-APC domain-design inventory is not closed by this matrix. Passage of the hard gates is probe-machinery closure, not domain-design closure'
checks = []

def git(args, check=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def blob(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

def canon(data):
    return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')

def text_at(rev, path):
    return blob(rev, path).decode('utf-8')

def check(name, ok):
    checks.append((name, bool(ok)))

# Commit identity and scope.
ident = git(['show', '-s', '--format=%H%n%P%n%s', COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact', ident == [COMMIT, PARENT, 'qa-engineer: correct stale v1.0-era warning prose in v1.7 validator (compliance required step 3)'])
changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', COMMIT]).stdout.decode().splitlines()
check('commit changed exact QA evidence path set', sorted(changed) == sorted([VALIDATOR, VALIDATION, HEARTBEATS]))
controlled = ('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/', 'docs/HYBRID_OPERATING_MODEL')
check('commit touched no controlled product/legal/design surface', not any(p.startswith(controlled) for p in changed))
check('corrective commit is ancestor of reviewed integration head', git(['merge-base', '--is-ancestor', COMMIT, 'HEAD'], check=False).returncode == 0)

# Exact canonical identities.
expected = {
    (PARENT, VALIDATOR): ('f5ecb371cc1cc605955c8675cf165a9b9eeeed6b9c40eec7a75117a776a95a5d', 85217, 1214),
    (COMMIT, VALIDATOR): ('188abb986a848c42da691677d934d5fca661b1761165a4551348d9ce713ec6e6', 85387, 1214),
    (PARENT, VALIDATION): ('82b083a741e88b327a7c3592d13439a751081cb0cfdf2b418127f740bad7d29c', 22535, 783),
    (COMMIT, VALIDATION): ('fb92e3dcc764dbdbeab8496197bd8f7714bc42275145fc747132e0a66235a7fd', 22705, 783),
    (PARENT, HEARTBEATS): ('043bcd474a7d653ace07e40bd2b457ce42bc41fbf98d050cd1b6e577b6b46654', 33345, 103),
    (COMMIT, HEARTBEATS): ('6d854bdc3a058874e05da3899b5c7028494b8279260d3101425d764d8d600605', 34867, 109),
}
for (rev, path), (sha, size, lines) in expected.items():
    data = canon(blob(rev, path))
    check(f'exact canonical identity {Path(path).name} {rev[:7]}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)

# Exact narrowness of diffs: replacing only the note restores the predecessor bytes.
pre_validator = canon(blob(PARENT, VALIDATOR)).decode('utf-8')
post_validator = canon(blob(COMMIT, VALIDATOR)).decode('utf-8')
check('old stale validator note present before and absent after', OLD_NOTE in pre_validator and OLD_NOTE not in post_validator)
check('new corrected validator note present after', NEW_NOTE in post_validator)
check('validator hard machinery otherwise byte-identical', post_validator.replace(NEW_NOTE, OLD_NOTE) == pre_validator)
pre_json = canon(blob(PARENT, VALIDATION)).decode('utf-8')
post_json = canon(blob(COMMIT, VALIDATION)).decode('utf-8')
check('validation JSON hard results otherwise byte-identical', post_json.replace(NEW_NOTE, OLD_NOTE) == pre_json)
pre_heartbeats = canon(blob(PARENT, HEARTBEATS)).decode('utf-8')
post_heartbeats = canon(blob(COMMIT, HEARTBEATS)).decode('utf-8')
check('heartbeats update is additive append only', post_heartbeats.startswith(pre_heartbeats) and len(post_heartbeats) > len(pre_heartbeats))
check('heartbeat records compliance required step 3', 'compliance v1.7 canon review absorbed; validator warning-prose correction executed (required step 3)' in post_heartbeats)

# Published validation JSON semantics.
published = json.loads(post_json)
check('published validation commit exact design commit', published.get('commit') == DESIGN_COMMIT)
check('published validation verdict pass-with-warnings', published.get('verdict') == 'pass-with-warnings')
check('published validation 64 checks all pass', len(published.get('checks', [])) == 64 and all(c.get('result') == 'pass' for c in published.get('checks', [])))
check('published validation failedChecks empty', published.get('failedChecks') == [])
check('published validation exactly one warning', len(published.get('warnings', [])) == 1)
warning = published['warnings'][0]
check('warning name and note exact', warning.get('name') == 'coordinated-compliance-scope-explicitly-incomplete' and warning.get('details', {}).get('note') == NEW_NOTE)
check('warning missing coordinated probe IDs empty', warning.get('details', {}).get('missingCoordinatedProbeIds') == [])
check('warning preserves machine-consumability not domain closure boundary', 'Passage of the hard gates is probe-machinery closure, not domain-design closure' in NEW_NOTE)
check('warning assigns DS4 semantic sufficiency to open Compliance question', 'semantic sufficiency (DS4-R1..R4) remains an open Compliance canon question' in NEW_NOTE)

# Independent rerun evidence.
rerun_bytes = canon((ROOT / RERUN).read_bytes())
check('compliance rerun output exact published validation identity', hashlib.sha256(rerun_bytes).hexdigest() == 'fb92e3dcc764dbdbeab8496197bd8f7714bc42275145fc747132e0a66235a7fd' and len(rerun_bytes) == 22705 and rerun_bytes.count(b'\n') == 783)
rerun = json.loads(rerun_bytes)
check('compliance rerun reproduces 64/64 pass-with-warnings', rerun.get('commit') == DESIGN_COMMIT and len(rerun.get('checks', [])) == 64 and all(c.get('result') == 'pass' for c in rerun.get('checks', [])) and rerun.get('failedChecks') == [] and rerun.get('verdict') == 'pass-with-warnings')
check('compliance rerun output byte-identical to published JSON', rerun_bytes == canon((ROOT / VALIDATION).read_bytes()))

# DS4 probe presence and continuing semantic-openness boundary.
matrix = json.loads(canon(blob(DESIGN_COMMIT, 'docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json')).decode('utf-8'))
ids = {row.get('probeId') for row in matrix.get('rows', [])}
for probe_id, family in [
    ('G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE', 'succession lineage'),
    ('G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE', 'controlled vocabulary/scope'),
    ('G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE', 'relationship derivation'),
    ('G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS', 'access/artifact policy'),
]:
    check(f'DS4 {family} probe family present', probe_id in ids)
check('matrix shape remains 52 probes and 120 rows', len(ids) == 52 and len(matrix.get('rows', [])) == 120)
check('matrix row count did not change through prose corrective', len(matrix.get('rows', [])) == 120)

# Compliance requirement source and no design adoption closure.
review = (ROOT / 'lane-evidence/compliance/g1-apc-v17-extraction-inventory-canon-review-2026-12-18.md').read_text(encoding='utf-8')
check('compliance v1.7 review required stale-prose correction without weakening gates', 'future validator maintenance should correct the stale prose without weakening the gates' in review)
check('compliance v1.7 review keeps DS4 semantic review open', 'Direct Compliance DS4 semantic-sufficiency review remains open' in review)
check('corrective does not claim design adoption closure', 'design adoption' not in NEW_NOTE.lower() or 'not domain-design closure' in NEW_NOTE)

passed = sum(1 for _, ok in checks if ok)
lines = [
    'G1 APC v1.7 validator stale-warning prose corrective compact canon probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
failed = [n for n, ok in checks if not ok]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n}' for n in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
