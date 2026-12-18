#!/usr/bin/env python3
from pathlib import Path
import json
import sys

base = Path(__file__).resolve().parent
review = base / 'g1-apc-v12-money-representation-canon-review-2026-12-18.md'
errors = []

def err(msg):
    errors.append(msg)

raw = review.read_bytes()
if b'\r' in raw:
    err('review contains CR bytes')
try:
    text = raw.decode('utf-8')
except UnicodeDecodeError as exc:
    err(f'review is not valid UTF-8: {exc}')
    text = ''
if '\ufffd' in text:
    err('review contains Unicode replacement characters')

needles = [
    'G1 DS4/v1.2 upstream-design and money-representation candidate',
    '43af1febb710518dd68793dc39ef27b28c21013f',
    '0074194447c87a56bba76978e84931aa6b356e0c',
    'd82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf',
    '62cbc848c892d1082d0cb516c0e683657cac4352',
    'substantial DS4 probe-scope and money-representation hardening responsiveness PASS as design fragments',
    'machine-consumability/design adoption HOLD pending V12-R1 through V12-R3',
    'b96e31317cf2bb768fb9db917d108baac3b7f0b667e9d06cc6c60d594c9e4241',
    '907cbd17ca6f8bdfd6377108fb60474c41027e26a75b600f028ba4296f8886da',
    'f9843af86892e4fca64970ee1cceb0cf70fe3daf98d4945d137ef8afbe45ec14',
    'dd6bf2cbfbed1266f3b3dbf009477b848c260b01dbca69231a3a0ac0f4ee6060',
    'b68c1ac1d588e1a7990b5f59286fa0b1e9868e058af8b19d3d12ec6281e0c1f4',
    '56/61 checks PASS, 5 hard FAIL checks',
    '115/115 checks passed',
    '52 probe IDs, 120 rows, 52 positive rows, 68 negative rows, and 1,293 requirement bindings',
    'G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE',
    'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE',
    'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE',
    'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS',
    '`{ "unit": "usd_cents", "cents": <safe integer> }`',
    'EXACT-UNITS-NEG-2',
    'SRC-UNITS-NEG-2',
    'V12-R1 — controlled-vocabulary registry identity is internally incongruent',
    'HS-VOCAB-REG-2026-12-17.v1',
    '302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba',
    '085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931',
    'HS-VOCAB-REG-2026-12-18.v2',
    '087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e',
    'f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929',
    'V12-R2 — matrix self-artifact version remains stale',
    'HS-PROBE-COVERAGE-2026-12-18.v9',
    'V12-R3 — extraction-profile operational pins remain stale at v5',
    'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5',
    'five operational full-ID v5 references',
    'DS4-R1 remains open',
    'DS4-R2 remains open',
    'cannot close DS4-R3 or DS4-R4 at these bytes',
    'All 1,808 v5 requirement IDs are preserved',
    'exactly 636 entries changed',
    'does not claim complete semantic coverage of prose paragraphs',
    'No QA or Compliance exact-hash review of v1.2 or v1.3 was visible',
    'v1.3 still carries the central defects identified in this v1.2 review',
    'matrix `artifactRefCatalog.probe_coverage_matrix.artifactVersion` remains v9 even though the v1.3 matrix is v11',
    'extraction-profile operational pins remain v5 even though the v1.3 extraction profile is v7',
    'A v1.4 or exact successor to the now-queued v1.3 candidate must:',
    'No implementation, migration, probe harness, product-code change, legal redline, generated-document revision, database mutation, batch landing, or freeze bypass is authorized',
]
missing = [x for x in needles if x not in text]
if missing:
    err('missing required review needles: ' + '; '.join(missing))

compact_run = (base / 'g1-apc-v12-canon-probe-run.txt').read_text(encoding='utf-8')
compact_exit = (base / 'g1-apc-v12-canon-probe-exit.txt').read_text(encoding='utf-8').strip()
compact_stderr = (base / 'g1-apc-v12-canon-probe-stderr.txt').read_bytes()
machine_exit = (base / 'g1-apc-v12-machine-consumability-validation-exit.txt').read_text(encoding='utf-8').strip()
machine_stderr = (base / 'g1-apc-v12-machine-consumability-validation-stderr.txt').read_bytes()
if 'checks_passed=115/115' not in compact_run:
    err('compact probe output does not show 107/107')
if compact_exit != '0':
    err('compact probe exit is not 0')
if compact_stderr:
    err('compact probe stderr is not empty')
if machine_exit != '1':
    err('machine validation exit is not expected candidate-failure 1')
if machine_stderr:
    err('machine validation stderr is not empty')

validation = json.loads((base / 'g1-apc-v12-machine-consumability-validation.json').read_text(encoding='utf-8'))
expected_failed = sorted([
    'extraction-interface-member-schema-exact',
    'extraction-profile-machine-exact-closure',
    'extraction-profile-version-pin-congruence',
    'matrix-self-version-catalog-congruence',
    'upstream-controlled-vocabulary-pin-congruence',
])
if validation.get('verdict') != 'fail':
    err('machine validation verdict is not fail')
if len(validation.get('checks', [])) != 61:
    err('machine validation does not contain exactly 61 checks')
if sorted(validation.get('failedChecks', [])) != expected_failed:
    err('machine validation failure set mismatch')
measurements = validation.get('measurements', {})
if measurements.get('probeIds') != 52 or measurements.get('rows') != 120 or measurements.get('positiveRows') != 52 or measurements.get('negativeRows') != 68:
    err('machine validation cardinality measurements mismatch')

for name in ['probe-g1-apc-v12-machine-consumability.py', 'probe-g1-apc-v12-canon-review.py']:
    data = (base / name).read_bytes()
    if b'\r' in data:
        err(name + ' contains CR bytes')
    try:
        data.decode('utf-8')
    except UnicodeDecodeError:
        err(name + ' is not valid UTF-8')

print(f'errors={len(errors)} required_needles={len(needles)}')
for e in errors:
    print('ERROR', e)
sys.exit(1 if errors else 0)
