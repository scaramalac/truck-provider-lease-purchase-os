#!/usr/bin/env python3
"""Evidence-only Compliance compact probe for builder-emitted monetary-position doctrine."""
from pathlib import Path
import hashlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
HEAD = '54889ed50b899ee76e4e1c0974514d53dcaddbf1'
BASE = '80dbb37439719184480e02b3aaa3b597ea7a3aa2'
DESIGN = '2aeffe6059f9e3b2ceaefb6e0a91e97ec01253ba'
OUT = Path(__file__).resolve().parent / 'monetary-position-doctrine-probe.txt'
checks = []

def git(args, check_rc=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check_rc and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def show(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

def text(rev, path):
    return show(rev, path).decode('utf-8')

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

expected = {
    'lane-evidence/qa-engineer/exact-units-implementation-semantics-analysis-2026-12-18.md': ('9c92786ddec33438fde58830efaad8c778de511b7c0ebe804ff6e8e1f5bae895', 7586, 57),
    'lane-evidence/qa-engineer/monetary-position-identification-builder-emission-refinement-2026-12-18.md': ('8764ce88879730a8e5c52177bc6651d0ee3af55e51ff9be196122154598bb24b', 4765, 41),
    'lane-evidence/gino/exact-units-encoding-assessment.md': ('e5d35b7b354bb997de0102a2134e73470b30a11b4c2ddd97a2ffced6944d594a', 3516, 28),
    'lane-evidence/compliance/g1-apc-v13-matrix-population-canon-review-2026-12-18.md': ('3f458e172f20ff3cd7f2a728f2941bef29de766fbfc026815126530592101f3b', 23047, 204),
    'lane-evidence/compliance/fixture-anticircularity-doctrine-canon-review-2026-12-18.md': ('7f464a3f5dec858630026d6261166083a879a52261e1bbdfb346b24d89f3fd5b', 19423, 181),
}
contents = {}
for path, (sha, size, lines) in expected.items():
    data = show(HEAD, path)
    contents[path] = data.decode('utf-8')
    check('exact input identity ' + Path(path).name, hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines and b'\r' not in data)

qa1 = contents['lane-evidence/qa-engineer/exact-units-implementation-semantics-analysis-2026-12-18.md']
qa2 = contents['lane-evidence/qa-engineer/monetary-position-identification-builder-emission-refinement-2026-12-18.md']
gino = contents['lane-evidence/gino/exact-units-encoding-assessment.md']
comp13 = contents['lane-evidence/compliance/g1-apc-v13-matrix-population-canon-review-2026-12-18.md']
compac = contents['lane-evidence/compliance/fixture-anticircularity-doctrine-canon-review-2026-12-18.md']

for needle in [
    'tagged object vs bare number is parse-layer distinguishable',
    'Fractional and unsafe cents are enforceable',
    'Integral-float invisibility persists inside the cents field',
    'controlled monetary position set must be explicitly identified',
    'does not implement before position identification exists',
]:
    check('qa initial exact-units analysis term: ' + needle[:52], needle in qa1)
for needle in [
    'builder-emitted, digest-participating metadata',
    'not hand-declared per case',
    'a `monetaryPositions` array of exact JSON paths',
    'every object carrying a `unit` key anywhere in the projection appears in the declared set exactly',
    'negative-space witness probes (AC-2, gino R6) target positions drawn from the builder-emitted set',
    'critical-path gap stands exactly',
]:
    check('qa builder-emission refinement term: ' + needle[:52], needle in qa2)
for needle in [
    'satisfies the R4 type-visible-encoding path',
    'the boundary certifies value-exactness of emitted positions; it does not certify the exactness of the arithmetic process that produced them',
    'position identification must land before or with enforcement',
    'R6 armed',
]:
    check('gino exact-units assessment term: ' + needle[:52], needle in gino)

check('compliance v13 review created V13-R4', 'V13-R4 — monetary-position identification binding remains unspecified' in comp13)
check('compliance anti-circularity doctrine has interim 22-key inventory', 'That is 22 controlled keys' in compac and 'annual_usd' in compac and 'monthly_usd' in compac)
check('v13 review allowed but did not preferentially select position specification shape', 'digest-participating `monetaryPositions` JSON-path manifest per fixture case or an explicit controlled-key inventory' in comp13)

apc = text(DESIGN, 'docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md')
check('v1.3 design requires reviewed fixture-builder mechanism', 'Implementations must generate deterministic synthetic keys/IDs through a reviewed fixture-builder mechanism' in apc)
check('v1.3 design requires versioned fixture registry build artifact', 'a versioned fixture registry/build artifact must bind every logical fixture case to exact generated input objects' in apc)
check('v1.3 design types valid money as integer minor units plus ISO currency', 'valid money is integer minor units plus controlled uppercase ISO-4217 currency' in apc)
check('v1.3 design exact comparison projection present', '{ "unit": "usd_cents", "cents": <safe integer> }' in apc)
check('v1.3 design commit remains off integration', git(['merge-base', '--is-ancestor', DESIGN, HEAD], check_rc=False).returncode == 1)

names = git(['ls-tree', '-r', '--name-only', HEAD, 'lane-evidence', 'docs'], check_rc=False).stdout.decode(errors='replace')
check('no v1.4 G1 successor visible at reviewed head', not any(('v14' in x.lower() or 'v1.4' in x.lower()) and 'g1' in x.lower() for x in names.splitlines()))
controlled_diff = git(['diff', '--name-only', BASE, HEAD, '--', 'app', 'lib', 'db', 'tests', 'scripts', 'legal-package', 'package.json', 'package-lock.json', '.github'], check_rc=False).stdout.decode().strip()
check('zero controlled product/legal implementation diff in scan interval', controlled_diff == '', controlled_diff)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'monetary-position doctrine compact probe',
    f'integration_head={HEAD}',
    f'scan_base={BASE}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
