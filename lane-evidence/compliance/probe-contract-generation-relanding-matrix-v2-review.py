from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = 'e656322546f37b87de350fa0302d21a8eea9e83d'
CORRECTION_COMMIT = '79609615'
PLAN_PATH = 'lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md'
V1_PATH = 'lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json'
V2_PATH = 'lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json'
ADD_PATH = 'lane-evidence/product-engineer/relanding-matrix-v2-addendum-2026-12-18.md'
PLAN_SHA256 = '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c'
V1_SHA256 = 'e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8'
V2_SHA256 = '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5'
ADD_SHA256 = '7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb'
V2_BYTES = 14543
V2_LINES = 395
ADD_BYTES = 2654
ADD_LINES = 35
OUT = Path(__file__).resolve().parent / 'contract-generation-relanding-matrix-v2-probe.txt'
CONTROLLED = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github']
checks = []

def git(args, check_rc=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check_rc and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def show(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

plan_blob = show(REVIEWED_HEAD, PLAN_PATH)
v1_blob = show(REVIEWED_HEAD, V1_PATH)
v2_blob = show(REVIEWED_HEAD, V2_PATH)
add_blob = show(REVIEWED_HEAD, ADD_PATH)
check('operative plan remains unchanged at exact v2 hash', hashlib.sha256(plan_blob).hexdigest() == PLAN_SHA256, hashlib.sha256(plan_blob).hexdigest())
check('matrix v1 remains unchanged at exact hash', hashlib.sha256(v1_blob).hexdigest() == V1_SHA256, hashlib.sha256(v1_blob).hexdigest())
check('matrix v2 canonical LF sha256 exact', hashlib.sha256(v2_blob).hexdigest() == V2_SHA256, hashlib.sha256(v2_blob).hexdigest())
check('matrix v2 byte length exact', len(v2_blob) == V2_BYTES, str(len(v2_blob)))
check('matrix v2 line count exact', len(v2_blob.splitlines()) == V2_LINES, str(len(v2_blob.splitlines())))
check('matrix v2 LF only', b'\r' not in v2_blob, f'cr_bytes={v2_blob.count(bytes([13]))}')
check('matrix v2 strict UTF-8 decodes', bool(v2_blob.decode('utf-8')))
check('addendum canonical LF sha256 exact', hashlib.sha256(add_blob).hexdigest() == ADD_SHA256, hashlib.sha256(add_blob).hexdigest())
check('addendum byte length exact', len(add_blob) == ADD_BYTES, str(len(add_blob)))
check('addendum line count exact', len(add_blob.splitlines()) == ADD_LINES, str(len(add_blob.splitlines())))
check('addendum LF only', b'\r' not in add_blob, f'cr_bytes={add_blob.count(bytes([13]))}')
add = add_blob.decode('utf-8')
v2_text = v2_blob.decode('utf-8')
try:
    matrix = json.loads(v2_text)
    json_ok = True
except Exception:
    matrix = {}
    json_ok = False
check('matrix v2 parses as JSON', json_ok)

changed = sorted(x for x in git(['diff', '--name-only', f'{CORRECTION_COMMIT}^', CORRECTION_COMMIT]).stdout.decode().splitlines() if x)
expected_changed = sorted([V2_PATH, ADD_PATH, 'lane-evidence/product-engineer/heartbeats.md'])
check('correction commit changes only expected product lane evidence files', changed == expected_changed, ';'.join(changed))
controlled_changed = [p for p in changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in CONTROLLED)]
check('correction commit touches zero controlled product legal surfaces', not controlled_changed, ';'.join(controlled_changed))
statuses = git(['diff', '--name-status', f'{CORRECTION_COMMIT}^', CORRECTION_COMMIT]).stdout.decode().splitlines()
check('matrix v2 and addendum are additive files', any(x.startswith('A\t' + V2_PATH) for x in statuses) and any(x.startswith('A\t' + ADD_PATH) for x in statuses), ';'.join(statuses))
check('correction commit does not modify matrix v1 in place', not any(x.startswith('M\t' + V1_PATH) for x in statuses))
check('correction commit does not modify operative plan in place', not any(x.startswith('M\t' + PLAN_PATH) for x in statuses))

positive_add = [
    ('addendum declares additive correction posture', 'Additive correction artifact'),
    ('addendum pins unchanged operative plan hash', PLAN_SHA256),
    ('addendum pins superseded matrix v1 hash', V1_SHA256),
    ('addendum pins operative matrix v2 hash', V2_SHA256),
    ('addendum says matrix v1 remains in history unmodified', 'Matrix v1 remains in history unmodified'),
    ('addendum says matrix v2 is additive-superseding', 'additive-superseding'),
    ('addendum claims V2M-R1 closed', 'V2M-R1 closed'),
    ('addendum names PURCH-C2-SCHEDULE', 'PURCH-C2-SCHEDULE'),
    ('addendum names U3 binding', 'bound to unit U3'),
    ('addendum names substrate commit', '4cffc609'),
    ('addendum requires database-backed fixture scope', 'database-backed fixture scope'),
    ('addendum requires eight-value mutation set', 'eight-value mutation set'),
    ('addendum requires zero schedule rollback rows', 'zero purchase_schedule'),
    ('addendum requires zero installment rollback rows', 'zero purchase_schedule_installment'),
    ('addendum requires machine-readable evidence output', 'machine-readable evidence output'),
    ('addendum requires lifecycle controlled surface', 'lifecycle.ts purchase-schedule controlled-diff surface'),
    ('addendum declares queue-only posture', 'Queuing artifact only'),
    ('addendum disclaims implementation authorization', 'No product bytes, no implementation, no re-landing authorization implied'),
]
for name, needle in positive_add:
    check(name, needle in add)

check('matrix version exact v2', matrix.get('matrixVersion') == 'relanding-probe-matrix-v2')
check('matrix queue status declared', 'queued planning artifact' in matrix.get('status', ''))
check('matrix evidence output required', matrix.get('evidenceOutputFormat', {}).get('required') is True)
check('matrix prose-only evidence rejected', matrix.get('evidenceOutputFormat', {}).get('proseOnlyEvidenceAcceptable') is False)
shape = matrix.get('evidenceOutputFormat', {}).get('shape', '')
check('matrix evidence shape requires stable probeId', 'probeId' in shape)
check('matrix evidence shape requires canonical digest fields', all(x in shape for x in ['canonicalByteLength', 'canonicalJsonSha256', 'canonicalizationVersion', 'exit code', 'artifact hashes']))
units = matrix.get('units', [])
check('matrix has exactly nine units', len(units) == 9, str(len(units)))
check('matrix unit order U1 through U9', [u.get('unitId') for u in units] == [f'U{i}' for i in range(1, 10)])
all_refs = [p for u in units for p in u.get('probes', [])]
unique_refs = sorted(set(all_refs))
check('matrix has 51 total primary probe references', len(all_refs) == 51, str(len(all_refs)))
check('matrix has 34 unique primary probe identifiers', len(unique_refs) == 34, str(len(unique_refs)))
required_probes = [
    'APPLY-1', 'APPLY-C1-ELECTED', 'APPLY-C1-CONGRUENCE', 'APPLY-C1-WALK', 'RESERVE-ELECT-1', 'UI-C1-NO-DEFAULTS',
    'FIN-1', 'MARKUP-1', 'MARKUP-2', 'STARTUP-1', 'WALK-1', 'PURCH-C2-SCHEDULE', 'PURCH-1',
    'UNRESOLVED-1', 'UNRESOLVED-C2A-TARGETS', 'GEN-C2A-HARDFAIL', 'SIGN-C2A-GATE', 'SIGN-C2A-APPROVAL-AUDIT',
    'REL-1', 'REL-H0-MANAGEMENT-TEXT', 'REL-H0-EXACTLY-ONE', 'REL-H0-HASH-TAMPER', 'REL-H0-UNKNOWN-BLOCKS', 'REL-H0-IN-HOUSE',
    'HASH-CG-CANON-REPRO', 'HASH-CG-KEY-ORDER-STABLE', 'HASH-CG-SELF-EXCLUSION', 'HASH-CG-NULL-ABSENT-DISTINCT',
    'HASH-CG-MONEY-INTEGRAL', 'HASH-CG-SEMANTIC-MUTATION', 'HASH-CG-METADATA-ISOLATION', 'HASH-CG-MANIFEST-RECOMPUTE',
    'FIXTURE-CG-CONSTANT-SEPARATION', 'FIXTURE-CG-WALKAWAY-FIELD-ABSENCE'
]
check('required probe inventory expectation is 34', len(required_probes) == 34, str(len(required_probes)))
for pid in required_probes:
    check(f'matrix includes required probe {pid}', pid in unique_refs)
check('matrix primary probe set exactly equals required inventory', set(unique_refs) == set(required_probes), ','.join(sorted(set(unique_refs) ^ set(required_probes))))

u3 = next((u for u in units if u.get('unitId') == 'U3'), {})
check('U3 substrate commit exact', u3.get('substrateCommits') == ['4cffc609'], str(u3.get('substrateCommits')))
check('U3 includes PURCH-C2-SCHEDULE primary probe', 'PURCH-C2-SCHEDULE' in u3.get('probes', []))
check('U3 marks PURCH-C2-SCHEDULE database-backed', 'PURCH-C2-SCHEDULE' in u3.get('databaseBacked', []))
mutations = '\n'.join(u3.get('negativeMutationProbes', []))
for token in ['equipment identity', 'acquisition evidence reference', 'cash price', 'payment stream amount or count', 'zero residual declaration', 'zero finance charge declaration', 'zero purchase option declaration', 'two-week deferral window']:
    check('U3 mutation set includes ' + token, token in mutations)
rollback = '\n'.join(u3.get('rollbackChecks', []))
check('U3 rollback requires zero purchase_schedule rows', 'zero purchase_schedule rows' in rollback)
check('U3 rollback requires zero purchase_schedule_installment rows', 'zero purchase_schedule_installment rows' in rollback)
check('U3 controlled surfaces include lifecycle purchase path', any('lib/actions/lifecycle.ts' in x and 'purchase-schedule' in x for x in u3.get('controlledDiffSurfaces', [])))

supers = matrix.get('supersedes', {})
check('matrix supersedes exact v1 path', supers.get('artifact') == V1_PATH)
check('matrix supersedes exact v1 hash', supers.get('canonicalLfSha256') == V1_SHA256)
check('matrix supersession type additive', 'additive' in supers.get('supersessionType', ''))
check('matrix supersession reason names V2M-R1', 'V2M-R1' in supers.get('reason', ''))

u8 = next((u for u in units if u.get('unitId') == 'U8'), {})
lane_supp = u8.get('laneSupplementalProbes', [])
supp_ids = [x.get('probeId') for x in lane_supp if isinstance(x, dict)]
expected_supp = ['LIFE-U8-SEQ-SUPPLEMENT', 'LIFE-U8-CONCURRENT-EXACTLY-ONCE', 'LIFE-U8-GOV-DISPUTE-FN', 'LIFE-U8-EQUIP-HISTORY-TRIGGER']
check('U8 has exactly four stable supplemental probe IDs', supp_ids == expected_supp, ','.join(map(str, supp_ids)))
check('U8 supplemental probes all have descriptions', all(isinstance(x, dict) and x.get('description') for x in lane_supp))
check('U8 database-backed array references all supplemental IDs', all(x in u8.get('databaseBacked', []) for x in expected_supp))

u4 = next((u for u in units if u.get('unitId') == 'U4'), {})
u5 = next((u for u in units if u.get('unitId') == 'U5'), {})
check('U4 empty rollback checks carry analyzed rationale', u4.get('rollbackChecks') == [] and str(u4.get('rollbackChecksRationale', '')).startswith('analyzed - not applicable'))
check('U5 empty negative mutation checks carry analyzed rationale', u5.get('negativeMutationProbes') == [] and str(u5.get('negativeMutationProbesRationale', '')).startswith('analyzed - not applicable'))
check('U5 empty database-backed checks carry analyzed rationale', u5.get('databaseBacked') == [] and str(u5.get('databaseBackedRationale', '')).startswith('analyzed - not applicable'))
check('U5 empty rollback checks carry analyzed rationale', u5.get('rollbackChecks') == [] and str(u5.get('rollbackChecksRationale', '')).startswith('analyzed - not applicable'))

all_db = [x for u in units for x in u.get('databaseBacked', [])]
for pid in ['APPLY-C1-CONGRUENCE', 'GEN-C2A-HARDFAIL', 'SIGN-C2A-GATE', 'PURCH-C2-SCHEDULE', 'REL-H0-HASH-TAMPER']:
    check('cross-cutting database-backed probe present: ' + pid, pid in all_db)
check('residual V2M2-R1 visible: REL-H0-EXACTLY-ONE not database-backed', 'REL-H0-EXACTLY-ONE' in unique_refs and 'REL-H0-EXACTLY-ONE' not in all_db)
check('residual V2M2-R1 visible: REL-H0-UNKNOWN-BLOCKS not database-backed', 'REL-H0-UNKNOWN-BLOCKS' in unique_refs and 'REL-H0-UNKNOWN-BLOCKS' not in all_db)
u7 = next((u for u in units if u.get('unitId') == 'U7'), {})
prose_db = [x for x in u7.get('databaseBacked', []) if x not in u7.get('probes', [])]
check('residual V2M2-R2 visible: U7 database-backed array contains non-probe-ID entry', len(prose_db) == 1 and 'prepareSyntheticSigningPackageAction' in prose_db[0], ';'.join(prose_db))
check('U7 lacks laneSupplementalProbes object for dedicated prepare probe', 'laneSupplementalProbes' not in u7)

gates = '\n'.join(matrix.get('globalGates', []))
check('matrix has eight global gates', len(matrix.get('globalGates', [])) == 8, str(len(matrix.get('globalGates', []))))
check('global gate requires explicit authorization', 'explicit CTO or owner authorization' in gates)
check('global gate requires exact integration base', 'exact integration base' in gates)
check('global gate requires migration steward disposition', 'migration steward numbering disposition' in gates)
check('global gate requires controlled diff scoped to authorized files', 'controlled diff scoped to authorized files only' in gates)
check('global gate requires no freeze violation', 'no freeze or write-lock violation' in gates)
check('global gate requires fresh post-authorization validation', 'fresh validation evidence regenerated against the post-authorization base' in gates)
check('global gate requires Viktor review', 'Viktor adversarial review' in gates)
check('neither artifact claims implementation authorization', 'now authorized' not in add and 're-landing is authorized' not in add and 'now authorized' not in v2_text)

commit_msg = git(['log', '-1', '--format=%B', CORRECTION_COMMIT]).stdout.decode('utf-8', errors='replace')
heartbeat = show(REVIEWED_HEAD, 'lane-evidence/product-engineer/heartbeats.md').decode('utf-8', errors='replace')
check('commit message publishes exact matrix v2 hash', V2_SHA256 in commit_msg)
check('commit message publishes exact addendum hash', ADD_SHA256 in commit_msg)
check('commit message says queue-only freeze binding', 'Queuing artifacts only' in commit_msg and 'Freeze binding' in commit_msg)
check('heartbeat publishes exact matrix v2 hash', V2_SHA256 in heartbeat)
check('heartbeat publishes exact addendum hash', ADD_SHA256 in heartbeat)
check('heartbeat preserves no-authorization posture', 'no authorization implied' in heartbeat)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Contract-generation re-landing matrix v2 review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'correction_commit={CORRECTION_COMMIT}',
    f'plan_sha256={PLAN_SHA256}',
    f'matrix_v1_sha256={V1_SHA256}',
    f'matrix_v2_sha256={V2_SHA256}',
    f'addendum_sha256={ADD_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
