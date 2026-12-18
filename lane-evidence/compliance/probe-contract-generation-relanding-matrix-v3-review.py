from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = 'fe5153e362f5d8b357fe70b4a05ef898f54becf2'
CORRECTION_COMMIT = '16ebd4fcada8f061578a855e090dfd5dcc375db0'
PLAN_PATH = 'lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md'
V1_PATH = 'lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json'
V2_PATH = 'lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json'
V2ADD_PATH = 'lane-evidence/product-engineer/relanding-matrix-v2-addendum-2026-12-18.md'
V3_PATH = 'lane-evidence/product-engineer/relanding-probe-matrix-v3-2026-12-18.json'
V3ADD_PATH = 'lane-evidence/product-engineer/relanding-matrix-v3-addendum-2026-12-18.md'
SPEC_PATH = 'lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md'
HASHADD_PATH = 'lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md'
POSTURE_PATH = 'lane-evidence/compliance/contract-generation-relanding-posture-2026-12-18.md'
PLAN_SHA256 = '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c'
V1_SHA256 = 'e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8'
V2_SHA256 = '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5'
V2ADD_SHA256 = '7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb'
V3_SHA256 = '5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e'
V3ADD_SHA256 = 'e53ee1406d5bb882043e4927ae9ada5dd3eb73d97488a63474970103ba939ba3'
SPEC_SHA256 = '5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638'
HASHADD_SHA256 = '2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9'
POSTURE_SHA256 = 'a707e8a4242c75c1d6b3a536f35ffcfe0efb430ddaa38ccd0aac79927e8885e9'
V3_BYTES = 19720
V3_LINES = 451
V3ADD_BYTES = 3563
V3ADD_LINES = 39
OUT = Path(__file__).resolve().parent / 'contract-generation-relanding-matrix-v3-probe.txt'
CONTROLLED = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github']
checks = []

def git(args):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def show(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

blobs = {p: show(REVIEWED_HEAD, p) for p in [PLAN_PATH, V1_PATH, V2_PATH, V2ADD_PATH, V3_PATH, V3ADD_PATH, SPEC_PATH, HASHADD_PATH, POSTURE_PATH]}
for label, path, expected in [
    ('operative plan', PLAN_PATH, PLAN_SHA256), ('matrix v1', V1_PATH, V1_SHA256),
    ('matrix v2', V2_PATH, V2_SHA256), ('matrix v2 addendum', V2ADD_PATH, V2ADD_SHA256),
    ('matrix v3', V3_PATH, V3_SHA256), ('matrix v3 addendum', V3ADD_PATH, V3ADD_SHA256),
    ('base remediation spec', SPEC_PATH, SPEC_SHA256), ('canonical hash addendum', HASHADD_PATH, HASHADD_SHA256),
    ('relanding posture', POSTURE_PATH, POSTURE_SHA256)]:
    blob = blobs[path]
    check(label + ' canonical LF sha256 exact', hashlib.sha256(blob).hexdigest() == expected, hashlib.sha256(blob).hexdigest())
    check(label + ' LF only', b'\r' not in blob, 'cr_bytes=' + str(blob.count(b'\r')))

v3_blob = blobs[V3_PATH]
v3add_blob = blobs[V3ADD_PATH]
check('matrix v3 byte length exact', len(v3_blob) == V3_BYTES, str(len(v3_blob)))
check('matrix v3 line count exact', len(v3_blob.splitlines()) == V3_LINES, str(len(v3_blob.splitlines())))
check('matrix v3 addendum byte length exact', len(v3add_blob) == V3ADD_BYTES, str(len(v3add_blob)))
check('matrix v3 addendum line count exact', len(v3add_blob.splitlines()) == V3ADD_LINES, str(len(v3add_blob.splitlines())))
try:
    v3_text = v3_blob.decode('utf-8')
    v3add = v3add_blob.decode('utf-8')
    spec_text = blobs[SPEC_PATH].decode('utf-8')
    matrix = json.loads(v3_text)
    matrix_v2 = json.loads(blobs[V2_PATH].decode('utf-8'))
    decode_ok = True
except Exception:
    v3_text = v3add = spec_text = ''
    matrix = matrix_v2 = {}
    decode_ok = False
check('matrix v3/addendum/spec strict UTF-8 and JSON decode', decode_ok)

changed = sorted(x for x in git(['diff', '--name-only', f'{CORRECTION_COMMIT}^', CORRECTION_COMMIT]).stdout.decode().splitlines() if x)
expected_changed = sorted([V3_PATH, V3ADD_PATH, 'lane-evidence/product-engineer/heartbeats.md'])
check('correction commit changes only expected product lane evidence files', changed == expected_changed, ';'.join(changed))
controlled_changed = [p for p in changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in CONTROLLED)]
check('correction commit touches zero controlled product legal surfaces', not controlled_changed, ';'.join(controlled_changed))
statuses = git(['diff', '--name-status', f'{CORRECTION_COMMIT}^', CORRECTION_COMMIT]).stdout.decode().splitlines()
check('matrix v3 and addendum are additive files', any(x.startswith('A\t' + V3_PATH) for x in statuses) and any(x.startswith('A\t' + V3ADD_PATH) for x in statuses), ';'.join(statuses))
for prior in [V1_PATH, V2_PATH, V2ADD_PATH, PLAN_PATH]:
    check('correction commit does not modify prior artifact in place: ' + prior, not any(x.startswith('M\t' + prior) for x in statuses))

positive_add = [
    ('addendum declares additive correction posture', 'Additive correction artifact'),
    ('addendum pins unchanged operative plan hash', PLAN_SHA256),
    ('addendum pins superseded matrix v1 hash', V1_SHA256),
    ('addendum pins superseded matrix v2 hash', V2_SHA256),
    ('addendum pins superseded matrix v2 addendum hash', V2ADD_SHA256),
    ('addendum pins operative matrix v3 hash', V3_SHA256),
    ('addendum says all prior matrices preserved in history unmodified', 'All prior matrices preserved in history unmodified'),
    ('addendum claims V2M2-R1 closed', 'V2M2-R1 closed'),
    ('addendum claims V2M2-R2 closed', 'V2M2-R2 closed'),
    ('addendum names REL-H0-EXACTLY-ONE', 'REL-H0-EXACTLY-ONE'),
    ('addendum names REL-H0-UNKNOWN-BLOCKS', 'REL-H0-UNKNOWN-BLOCKS'),
    ('addendum names stable synthetic package probe', 'SIGN-U7-SYNTH-PKG-ASSEMBLY'),
    ('addendum claims rationale normalization including U9', 'including U9'),
    ('addendum claims 34 unique primary probes preserved', 'exactly 34 unique primary probe identifiers identical to matrix v2'),
    ('addendum claims eight gates byte-identical', 'all eight global gates byte-identical'),
    ('addendum disposes U3 controlled diff broadness as execution-time scope', 'exact authorized-file scope binds only at execution authorization time'),
    ('addendum declares queue-only posture', 'Queuing artifact only'),
    ('addendum disclaims implementation authorization', 'No product bytes, no implementation, no re-landing authorization implied'),
]
for name, needle in positive_add:
    check(name, needle in v3add)

check('matrix version exact v3', matrix.get('matrixVersion') == 'relanding-probe-matrix-v3')
check('matrix queue status declared', 'queued planning artifact' in matrix.get('status', ''))
check('matrix evidence output required', matrix.get('evidenceOutputFormat', {}).get('required') is True)
check('matrix prose-only evidence rejected', matrix.get('evidenceOutputFormat', {}).get('proseOnlyEvidenceAcceptable') is False)
shape = matrix.get('evidenceOutputFormat', {}).get('shape', '')
check('matrix evidence shape requires stable probeId', 'probeId' in shape)
check('matrix evidence shape requires canonical digest fields', all(x in shape for x in ['canonicalByteLength', 'canonicalJsonSha256', 'canonicalizationVersion', 'exit code', 'artifact hashes']))
units = matrix.get('units', [])
units_v2 = matrix_v2.get('units', [])
check('matrix has exactly nine units', len(units) == 9, str(len(units)))
check('matrix unit order U1 through U9', [u.get('unitId') for u in units] == [f'U{i}' for i in range(1, 10)])
check('matrix unit order identical to v2', [u.get('unitId') for u in units] == [u.get('unitId') for u in units_v2])
all_refs = [p for u in units for p in u.get('probes', [])]
all_refs_v2 = [p for u in units_v2 for p in u.get('probes', [])]
unique_refs = sorted(set(all_refs))
check('matrix has 51 total primary probe references', len(all_refs) == 51, str(len(all_refs)))
check('matrix has 34 unique primary probe identifiers', len(unique_refs) == 34, str(len(unique_refs)))
check('matrix primary probe multiset identical to v2', sorted(all_refs) == sorted(all_refs_v2))
required_probes = [
    'APPLY-1', 'APPLY-C1-ELECTED', 'APPLY-C1-CONGRUENCE', 'APPLY-C1-WALK', 'RESERVE-ELECT-1', 'UI-C1-NO-DEFAULTS',
    'FIN-1', 'MARKUP-1', 'MARKUP-2', 'STARTUP-1', 'WALK-1', 'PURCH-C2-SCHEDULE', 'PURCH-1',
    'UNRESOLVED-1', 'UNRESOLVED-C2A-TARGETS', 'GEN-C2A-HARDFAIL', 'SIGN-C2A-GATE', 'SIGN-C2A-APPROVAL-AUDIT',
    'REL-1', 'REL-H0-MANAGEMENT-TEXT', 'REL-H0-EXACTLY-ONE', 'REL-H0-HASH-TAMPER', 'REL-H0-UNKNOWN-BLOCKS', 'REL-H0-IN-HOUSE',
    'HASH-CG-CANON-REPRO', 'HASH-CG-KEY-ORDER-STABLE', 'HASH-CG-SELF-EXCLUSION', 'HASH-CG-NULL-ABSENT-DISTINCT',
    'HASH-CG-MONEY-INTEGRAL', 'HASH-CG-SEMANTIC-MUTATION', 'HASH-CG-METADATA-ISOLATION', 'HASH-CG-MANIFEST-RECOMPUTE',
    'FIXTURE-CG-CONSTANT-SEPARATION', 'FIXTURE-CG-WALKAWAY-FIELD-ABSENCE']
for pid in required_probes:
    check('matrix includes required probe ' + pid, pid in unique_refs)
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
check('matrix supersedes exact v2 path', supers.get('artifact') == V2_PATH)
check('matrix supersedes exact v2 hash', supers.get('canonicalLfSha256') == V2_SHA256)
check('matrix supersession type additive', 'additive' in supers.get('supersessionType', ''))
check('matrix supersession reason names V2M2-R1 and V2M2-R2', 'V2M2-R1' in supers.get('reason', '') and 'V2M2-R2' in supers.get('reason', ''))

u8 = next((u for u in units if u.get('unitId') == 'U8'), {})
supp_ids = [x.get('probeId') for x in u8.get('laneSupplementalProbes', []) if isinstance(x, dict)]
expected_supp = ['LIFE-U8-SEQ-SUPPLEMENT', 'LIFE-U8-CONCURRENT-EXACTLY-ONCE', 'LIFE-U8-GOV-DISPUTE-FN', 'LIFE-U8-EQUIP-HISTORY-TRIGGER']
check('U8 stable supplemental probe IDs preserved', supp_ids == expected_supp, ','.join(map(str, supp_ids)))
check('U8 database-backed array references all supplemental IDs', all(x in u8.get('databaseBacked', []) for x in expected_supp))
all_db = [x for u in units for x in u.get('databaseBacked', [])]
check('matrix has 23 database-backed entries', len(all_db) == 23, str(len(all_db)))
check('matrix has 17 unique database-backed identifiers', len(set(all_db)) == 17, str(len(set(all_db))))
u1 = next((u for u in units if u.get('unitId') == 'U1'), {})
u2 = next((u for u in units if u.get('unitId') == 'U2'), {})
check('REL-H0-EXACTLY-ONE is database-backed in U1', 'REL-H0-EXACTLY-ONE' in u1.get('databaseBacked', []))
check('REL-H0-UNKNOWN-BLOCKS is database-backed in U2', 'REL-H0-UNKNOWN-BLOCKS' in u2.get('databaseBacked', []))

u7 = next((u for u in units if u.get('unitId') == 'U7'), {})
check('U7 database-backed array contains stable synthetic package probe ID', 'SIGN-U7-SYNTH-PKG-ASSEMBLY' in u7.get('databaseBacked', []))
prose_db = [x for x in u7.get('databaseBacked', []) if x not in u7.get('probes', []) and x != 'SIGN-U7-SYNTH-PKG-ASSEMBLY']
check('V2M2-R2 closure visible: U7 database-backed array has no prose entry', not prose_db, ';'.join(prose_db))
u7supp = u7.get('laneSupplementalProbes', [])
check('U7 has exactly one lane supplemental probe object', len(u7supp) == 1, str(len(u7supp)))
sp = u7supp[0] if u7supp else {}
check('U7 supplemental probe ID exact', sp.get('probeId') == 'SIGN-U7-SYNTH-PKG-ASSEMBLY')
check('U7 supplemental probe cites CGREL-NC-6 lineage', 'CGREL-NC-6' in sp.get('lineage', ''))
check('U7 supplemental probe database-backed true', sp.get('databaseBacked') is True)
check('U7 supplemental fixture includes passing package assembly', 'passing package assembly' in sp.get('fixtureScope', ''))
check('U7 supplemental fixture includes tampered artifact hash assembly', 'tampered package assembly' in sp.get('fixtureScope', '') and 'mutated artifact hash' in sp.get('fixtureScope', ''))
check('U7 supplemental fixture includes tampered manifest key assembly', 'mutated package-manifest key' in sp.get('fixtureScope', ''))
check('U7 supplemental mutation cases exact three members', sp.get('mutationCases') == ['one artifact hash', 'one package-manifest key', 'one template snapshot id'], str(sp.get('mutationCases')))
check('U7 supplemental rollback requires zero-row signing shape', all(x in sp.get('rollbackExpectation', '') for x in ['zero envelope rows', 'zero recipient rows', 'zero ready_for_signature transitions', 'zero signature rows']))

bindings = matrix.get('machineReadableProbeBindings', [])
check('top-level machineReadableProbeBindings exists as array', isinstance(bindings, list))
check('machineReadableProbeBindings has exactly two entries', len(bindings) == 2, str(len(bindings)))
by_id = {b.get('probeId'): b for b in bindings if isinstance(b, dict)}
exactly = by_id.get('REL-H0-EXACTLY-ONE', {})
unknown = by_id.get('REL-H0-UNKNOWN-BLOCKS', {})
check('machine binding exists for REL-H0-EXACTLY-ONE', bool(exactly))
check('machine binding exists for REL-H0-UNKNOWN-BLOCKS', bool(unknown))
for label, binding, owner in [('exactly-one', exactly, 'U1'), ('unknown-blocks', unknown, 'U2')]:
    check(label + ' owner unit exact', binding.get('ownerUnit') == owner, str(binding.get('ownerUnit')))
    check(label + ' databaseBacked true', binding.get('databaseBacked') is True)
    check(label + ' required binding fields present', all(binding.get(k) for k in ['fixtureScope', 'passCondition', 'rollbackExpectation', 'evidenceOutput']) and bool(binding.get('mutationCases')))
    check(label + ' evidence output machine readable', 'machine-readable JSON' in binding.get('evidenceOutput', ''))

ex_text = '\n'.join(str(exactly.get(k, '')) for k in ['fixtureScope', 'passCondition', 'rollbackExpectation', 'evidenceOutput']) + '\n' + '\n'.join(exactly.get('mutationCases', []))
ex_l = ex_text.lower()
check('exactly-one binding includes exactly one artifact state', 'exactly one operative financing-election artifact' in ex_l)
check('exactly-one binding includes zero artifact state', 'zero financing-election artifacts' in ex_l)
check('exactly-one binding includes competing duplicate artifact state', 'two competing operative financing-election artifacts' in ex_l)
check('base spec requires mismatched equipment or contractor failure', 'mismatched equipment/contractor' in spec_text)
check('base spec requires management-only selection failure', 'management-only selection fails' in spec_text)
check('V3M-R1 visible: exactly-one binding omits mismatched equipment case', 'mismatched equipment' not in ex_l)
check('V3M-R1 visible: exactly-one binding omits mismatched contractor case', 'mismatched contractor' not in ex_l)
check('V3M-R1 visible: exactly-one binding omits management-only selection case', 'management-only' not in ex_l)
check('V3M-R1 visible: exactly-one binding omits null/no-selection artifact case', 'null selection' not in ex_l and 'no-selection' not in ex_l)
check('V3M-R1 visible: duplicate fixture limited to distinct election values', 'distinct election values' in ex_l and 'same election value' not in ex_l)
check('V3M-R1 visible: actor evidence mutation is generic not field-exact', 'one actor evidence field' in ex_l and 'actorid' not in ex_l and 'evidencereferenceid' not in ex_l)

unk_text = '\n'.join(str(unknown.get(k, '')) for k in ['fixtureScope', 'passCondition', 'rollbackExpectation', 'evidenceOutput']) + '\n' + '\n'.join(unknown.get('mutationCases', []))
unk_l = unk_text.lower()
check('base spec requires unknown mandatory matrix fact blocking', 'Any unknown mandatory matrix fact' in spec_text)
check('base spec requires missing evidence source/date/document blocking', 'missing evidence source/date/document' in spec_text)
check('unknown-blocks binding uses unknown election enum state', 'unrecognized/unknown election enum' in unk_l)
check('unknown-blocks binding uses nonconforming election artifact version state', 'canon-nonconforming election artifact version' in unk_l)
check('V3M-R2 visible: unknown-blocks binding omits mandatory matrix fact case', 'mandatory matrix fact' not in unk_l)
check('V3M-R2 visible: unknown-blocks binding omits evidence source case', 'evidence source' not in unk_l)
check('V3M-R2 visible: unknown-blocks binding omits evidence date case', 'evidence date' not in unk_l)
check('V3M-R2 visible: unknown-blocks binding omits evidence document case', 'evidence document' not in unk_l)
check('V3M-R2 visible: unknown-blocks binding omits missing matrix row case', 'missing row' not in unk_l and 'missing rows' not in unk_l)
check('V3M-R2 visible: unknown-blocks binding omits polished summary override case', 'polished summary' not in unk_l)
check('unknown-blocks rollback has correct signing zero-row shape', all(x in unk_l for x in ['no envelope rows', 'no recipient rows', 'no ready_for_signature transitions', 'zero signature rows']))

empty_rationale_failures = []
for u in units:
    for field in ['migrationRenumbering', 'negativeMutationProbes', 'databaseBacked', 'rollbackChecks']:
        if u.get(field) == [] and not str(u.get(field + 'Rationale', '')).startswith('analyzed - not applicable'):
            empty_rationale_failures.append(u.get('unitId') + ':' + field)
check('specified empty execution arrays carry analyzed rationale', not empty_rationale_failures, ','.join(empty_rationale_failures))
u4 = next((u for u in units if u.get('unitId') == 'U4'), {})
u5 = next((u for u in units if u.get('unitId') == 'U5'), {})
u9 = next((u for u in units if u.get('unitId') == 'U9'), {})
check('U9 empty negative mutation array carries analyzed rationale', u9.get('negativeMutationProbes') == [] and str(u9.get('negativeMutationProbesRationale', '')).startswith('analyzed - not applicable'))
check('V3M-R3 visible: U4 revisionScope empty without rationale', u4.get('revisionScope') == [] and not u4.get('revisionScopeRationale'))
check('V3M-R3 visible: U5 revisionScope empty without rationale', u5.get('revisionScope') == [] and not u5.get('revisionScopeRationale'))

check('global gates byte-identical to v2', matrix.get('globalGates') == matrix_v2.get('globalGates'))
gates = '\n'.join(matrix.get('globalGates', []))
check('matrix has eight global gates', len(matrix.get('globalGates', [])) == 8, str(len(matrix.get('globalGates', []))))
for label, needle in [
    ('explicit authorization', 'explicit CTO or owner authorization'), ('exact integration base', 'exact integration base'),
    ('migration steward disposition', 'migration steward numbering disposition'), ('controlled authorized-file diff', 'controlled diff scoped to authorized files only'),
    ('no freeze violation', 'no freeze or write-lock violation'), ('fresh post-authorization validation', 'fresh validation evidence regenerated against the post-authorization base'),
    ('Viktor review', 'Viktor adversarial review')]:
    check('global gate requires ' + label, needle in gates)
check('neither artifact claims implementation authorization', 'now authorized' not in v3add and 're-landing is authorized' not in v3add and 'now authorized' not in v3_text)

commit_msg = git(['log', '-1', '--format=%B', CORRECTION_COMMIT]).stdout.decode('utf-8', errors='replace')
heartbeat = show(REVIEWED_HEAD, 'lane-evidence/product-engineer/heartbeats.md').decode('utf-8', errors='replace')
check('commit message publishes exact matrix v3 hash', V3_SHA256 in commit_msg)
check('commit message publishes exact addendum hash', V3ADD_SHA256 in commit_msg)
check('heartbeat publishes exact matrix v3 hash', V3_SHA256 in heartbeat)
check('heartbeat publishes exact addendum hash', V3ADD_SHA256 in heartbeat)
check('heartbeat preserves no-authorization posture', 'no authorization implied' in heartbeat)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Contract-generation re-landing matrix v3 review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'correction_commit={CORRECTION_COMMIT}',
    f'plan_sha256={PLAN_SHA256}',
    f'matrix_v1_sha256={V1_SHA256}',
    f'matrix_v2_sha256={V2_SHA256}',
    f'matrix_v2_addendum_sha256={V2ADD_SHA256}',
    f'matrix_v3_sha256={V3_SHA256}',
    f'matrix_v3_addendum_sha256={V3ADD_SHA256}',
    f'base_spec_sha256={SPEC_SHA256}',
    f'hash_addendum_sha256={HASHADD_SHA256}',
    f'relanding_posture_sha256={POSTURE_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
