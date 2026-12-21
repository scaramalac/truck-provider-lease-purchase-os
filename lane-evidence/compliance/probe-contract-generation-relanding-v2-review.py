from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = '933f732ec6388bc63650113d8d184170fdd8bcbc'
V2_COMMIT = '851af596'
PLAN_PATH = 'lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md'
MATRIX_PATH = 'lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json'
PRIOR_PATH = 'lane-evidence/product-engineer/relanding-plan-canon-compliance-2026-12-18.md'
PLAN_SHA256 = '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c'
MATRIX_SHA256 = 'e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8'
PRIOR_MALFORMED_SHA256 = '79389ce8100a068f6acc4e6abec25a070537c99829a262e05101f5668448c793'
PLAN_BYTES = 8907
PLAN_LINES = 63
MATRIX_BYTES = 10229
MATRIX_LINES = 155
OUT = Path(__file__).resolve().parent / 'contract-generation-relanding-v2-probe.txt'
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
matrix_blob = show(REVIEWED_HEAD, MATRIX_PATH)
plan = plan_blob.decode('utf-8')
matrix_text = matrix_blob.decode('utf-8')
check('v2 plan canonical LF sha256 exact', hashlib.sha256(plan_blob).hexdigest() == PLAN_SHA256, hashlib.sha256(plan_blob).hexdigest())
check('v2 plan byte length exact', len(plan_blob) == PLAN_BYTES, str(len(plan_blob)))
check('v2 plan line count exact', len(plan_blob.splitlines()) == PLAN_LINES, str(len(plan_blob.splitlines())))
check('v2 plan LF only', b'\r' not in plan_blob, f'cr_bytes={plan_blob.count(bytes([13]))}')
check('v2 matrix canonical LF sha256 exact', hashlib.sha256(matrix_blob).hexdigest() == MATRIX_SHA256, hashlib.sha256(matrix_blob).hexdigest())
check('v2 matrix byte length exact', len(matrix_blob) == MATRIX_BYTES, str(len(matrix_blob)))
check('v2 matrix line count exact', len(matrix_blob.splitlines()) == MATRIX_LINES, str(len(matrix_blob.splitlines())))
check('v2 matrix LF only', b'\r' not in matrix_blob, f'cr_bytes={matrix_blob.count(bytes([13]))}')
try:
    matrix = json.loads(matrix_text)
    json_ok = True
except Exception:
    matrix = {}
    json_ok = False
check('v2 matrix parses as JSON', json_ok)

prior_blob = show(REVIEWED_HEAD, PRIOR_PATH)
check('prior malformed artifact remains frozen at malformed hash', hashlib.sha256(prior_blob).hexdigest() == PRIOR_MALFORMED_SHA256, hashlib.sha256(prior_blob).hexdigest())
try:
    prior_blob.decode('utf-8')
    prior_utf8 = True
except UnicodeDecodeError:
    prior_utf8 = False
check('prior malformed artifact strict UTF-8 decode fails', not prior_utf8)

changed = sorted(x for x in git(['diff', '--name-only', f'{V2_COMMIT}^', V2_COMMIT]).stdout.decode().splitlines() if x)
expected_changed = sorted([PLAN_PATH, MATRIX_PATH, 'lane-evidence/product-engineer/heartbeats.md'])
check('v2 commit changes only product lane evidence', changed == expected_changed, ';'.join(changed))
controlled_changed = [p for p in changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in CONTROLLED)]
check('v2 commit touches zero controlled product legal surfaces', not controlled_changed, ';'.join(controlled_changed))
statuses = git(['diff', '--name-status', f'{V2_COMMIT}^', V2_COMMIT]).stdout.decode().splitlines()
check('v2 plan and matrix are additive files', any(x.startswith('A\t' + PLAN_PATH) for x in statuses) and any(x.startswith('A\t' + MATRIX_PATH) for x in statuses), ';'.join(statuses))
check('v2 commit does not modify prior malformed plan in place', not any(x.startswith('M\t' + PRIOR_PATH) for x in statuses))

positive_plan = [
    ('operative successor declared', 'operative successor'),
    ('original artifact hash superseded', '39f4e05574c4c278cd0bbaac2a3a460c05290a67679b46d0130a737f3827ee8b'),
    ('malformed artifact hash superseded', '79389ce8100a068f6acc4e6abec25a070537c99829a262e05101f5668448c793'),
    ('in-place amendment procedure acknowledged incorrect', 'The in-place amendment procedure was incorrect for canon artifacts'),
    ('additive supersession doctrine declared', 'prior artifacts frozen, successors additive, exact hashes declared'),
    ('valid UTF-8 correction claimed', 'valid UTF-8 with canonical LF line endings and zero CR bytes'),
    ('companion matrix binding', 'relanding-probe-matrix-v1-2026-12-18.json'),
    ('queue-only status declared', 'queuing document only'),
    ('no implementation authorization implied', 'No product bytes, no implementation, no re-landing authorization implied'),
    ('explicit authorization required', 'Explicit CTO ruling or owner directive authorizing canon-compliance re-landing'),
    ('substrate not closure candidates', 'substrate, not closure candidates'),
    ('CG-CANON-JSON-1 exact', 'CG-CANON-JSON-1'),
    ('UTF-16 ordering exact', 'UTF-16 code-unit ordering'),
    ('localeCompare prohibited', 'never `localeCompare`'),
    ('canonicalizationVersion exact', 'canonicalizationVersion: "CG-CANON-JSON-1"'),
    ('schema-exact self-hash exclusion', 'schema-exact self-hash exclusion'),
    ('financing election enums exact', 'contractor_owned` / `independent_third_party_financing` / `equipment_group_in_house'),
    ('TP-LP-040 artifact version exact', 'tp-lp-040-financing-election-v1'),
    ('structured matrix required', 'structured related-party matrix rows'),
    ('manifest tuple exact', '{artifactId, artifactVersion, artifactSha256, canonicalizationVersion}'),
    ('machine-produced fixture evidence required', 'every fixture in execution evidence must be machine-produced and provenance-bound'),
    ('prose-only evidence rejected', 'Prose summaries alone are not evidence'),
]
for name, needle in positive_plan:
    check(name, needle in plan)

check('matrix version exact', matrix.get('matrixVersion') == 'relanding-probe-matrix-v1')
check('matrix lane exact', matrix.get('lane') == 'product-engineer')
check('matrix queue status declared', 'queued planning artifact' in matrix.get('status', ''))
check('matrix cites base spec', matrix.get('probeSources', {}).get('baseSpec', '').startswith('lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md'))
check('matrix cites hash addendum', matrix.get('probeSources', {}).get('hashAddendum', '').startswith('lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md'))
check('matrix cites posture gate', matrix.get('probeSources', {}).get('postureGate', '').startswith('lane-evidence/compliance/contract-generation-relanding-posture-2026-12-18.md'))
check('matrix evidence output required', matrix.get('evidenceOutputFormat', {}).get('required') is True)
check('matrix prose-only evidence rejected', matrix.get('evidenceOutputFormat', {}).get('proseOnlyEvidenceAcceptable') is False)
check('matrix evidence shape includes canonical digest fields', all(x in matrix.get('evidenceOutputFormat', {}).get('shape', '') for x in ['canonicalByteLength', 'canonicalJsonSha256', 'canonicalizationVersion', 'exit code', 'artifact hashes']))
units = matrix.get('units', [])
check('matrix has exactly nine units', len(units) == 9, str(len(units)))
check('matrix unit order U1 through U9', [u.get('unitId') for u in units] == [f'U{i}' for i in range(1, 10)], ','.join(u.get('unitId', '') for u in units))
check('every unit has substrate commits array', all(isinstance(u.get('substrateCommits'), list) for u in units))
check('every unit has revision scope array', all(isinstance(u.get('revisionScope'), list) for u in units))
check('every unit has probes array', all(isinstance(u.get('probes'), list) for u in units))
check('every unit has negative mutation array', all(isinstance(u.get('negativeMutationProbes'), list) for u in units))
check('every unit has database-backed array', all(isinstance(u.get('databaseBacked'), list) for u in units))
check('every unit has rollback checks array', all(isinstance(u.get('rollbackChecks'), list) for u in units))
check('every unit has controlled diff surfaces array', all(isinstance(u.get('controlledDiffSurfaces'), list) for u in units))
all_refs = [p for u in units for p in u.get('probes', [])]
unique_refs = sorted(set(all_refs))
check('matrix has 50 total probe references', len(all_refs) == 50, str(len(all_refs)))
check('matrix has 33 unique probe identifiers', len(unique_refs) == 33, str(len(unique_refs)))

spec_probes = [
    'APPLY-1', 'APPLY-C1-ELECTED', 'APPLY-C1-CONGRUENCE', 'APPLY-C1-WALK', 'RESERVE-ELECT-1', 'UI-C1-NO-DEFAULTS',
    'FIN-1', 'MARKUP-1', 'MARKUP-2', 'STARTUP-1', 'WALK-1', 'PURCH-1',
    'UNRESOLVED-1', 'UNRESOLVED-C2A-TARGETS', 'GEN-C2A-HARDFAIL', 'SIGN-C2A-GATE', 'SIGN-C2A-APPROVAL-AUDIT',
    'REL-1', 'REL-H0-MANAGEMENT-TEXT', 'REL-H0-EXACTLY-ONE', 'REL-H0-HASH-TAMPER', 'REL-H0-UNKNOWN-BLOCKS', 'REL-H0-IN-HOUSE'
]
for pid in spec_probes:
    check(f'matrix includes required probe {pid}', pid in unique_refs)
check('matrix omits required probe PURCH-C2-SCHEDULE', 'PURCH-C2-SCHEDULE' not in unique_refs)
check('v2 plan narrative nevertheless claims PURCH-C2-SCHEDULE in full inventory', 'PURCH-C2-SCHEDULE' in plan)
hash_probes = [
    'HASH-CG-CANON-REPRO', 'HASH-CG-KEY-ORDER-STABLE', 'HASH-CG-SELF-EXCLUSION', 'HASH-CG-NULL-ABSENT-DISTINCT',
    'HASH-CG-MONEY-INTEGRAL', 'HASH-CG-SEMANTIC-MUTATION', 'HASH-CG-METADATA-ISOLATION', 'HASH-CG-MANIFEST-RECOMPUTE',
    'FIXTURE-CG-CONSTANT-SEPARATION', 'FIXTURE-CG-WALKAWAY-FIELD-ABSENCE'
]
for pid in hash_probes:
    check(f'matrix includes hash addendum probe {pid}', pid in unique_refs)
check('matrix unique set has no unknown probe identifiers', not set(unique_refs) - set(spec_probes) - set(hash_probes) - {'PURCH-C2-SCHEDULE'}, ','.join(sorted(set(unique_refs) - set(spec_probes) - set(hash_probes))))

u8 = next((u for u in units if u.get('unitId') == 'U8'), {})
check('U8 lane supplemental probes are descriptive prose rather than stable probe identifiers', all(not str(x).startswith(('APPLY-', 'SIGN-', 'PURCH-', 'REL-', 'GEN-', 'HASH-', 'FIXTURE-')) for x in u8.get('laneSupplementalProbes', [])), str(len(u8.get('laneSupplementalProbes', []))))
u4 = next(u for u in units if u.get('unitId') == 'U4')
u5 = next(u for u in units if u.get('unitId') == 'U5')
check('U4 has empty rollback checks without rationale field', u4.get('rollbackChecks') == [] and 'rollbackRationale' not in u4)
check('U5 has empty negative rollback database fields without rationale field', u5.get('negativeMutationProbes') == [] and u5.get('databaseBacked') == [] and u5.get('rollbackChecks') == [] and 'rollbackRationale' not in u5)
check('matrix has global gates', len(matrix.get('globalGates', [])) >= 7, str(len(matrix.get('globalGates', []))))
gates = '\n'.join(matrix.get('globalGates', []))
check('global gate requires explicit authorization', 'explicit CTO or owner authorization' in gates)
check('global gate requires fresh post-authorization validation', 'fresh validation evidence regenerated against the post-authorization base' in gates)
check('global gate requires Viktor adversarial review', 'Viktor adversarial review' in gates)
check('neither artifact claims re-landing is authorized', 're-landing is authorized' not in plan and 'now authorized' not in plan and 're-landing is authorized' not in matrix_text)

commit_msg = git(['log', '-1', '--format=%B', V2_COMMIT]).stdout.decode('utf-8', errors='replace')
heartbeat = show(REVIEWED_HEAD, 'lane-evidence/product-engineer/heartbeats.md').decode('utf-8', errors='replace')
check('commit message publishes exact v2 plan hash', PLAN_SHA256 in commit_msg)
check('commit message publishes exact matrix hash', MATRIX_SHA256 in commit_msg)
check('heartbeat publishes exact v2 plan hash', PLAN_SHA256 in heartbeat)
check('heartbeat publishes exact matrix hash', MATRIX_SHA256 in heartbeat)
check('heartbeat 50-probe claim matches total matrix references', '50 probe refs' in heartbeat and len(all_refs) == 50)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Contract-generation re-landing v2 review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'v2_commit={V2_COMMIT}',
    f'plan_sha256={PLAN_SHA256}',
    f'matrix_sha256={MATRIX_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
