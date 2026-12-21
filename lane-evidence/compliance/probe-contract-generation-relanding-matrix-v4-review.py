from pathlib import Path
import collections
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = 'fe483e7ab65907a1dcad8439aee172c1d00424e2'
CORRECTION_COMMIT = '119a9fc1aaafd00574c3ed925201993427e9a67d'
PLAN = 'lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md'
M1 = 'lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json'
M2 = 'lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json'
M3 = 'lane-evidence/product-engineer/relanding-probe-matrix-v3-2026-12-18.json'
M4 = 'lane-evidence/product-engineer/relanding-probe-matrix-v4-2026-12-18.json'
A2 = 'lane-evidence/product-engineer/relanding-matrix-v2-addendum-2026-12-18.md'
A3 = 'lane-evidence/product-engineer/relanding-matrix-v3-addendum-2026-12-18.md'
A4 = 'lane-evidence/product-engineer/relanding-matrix-v4-addendum-2026-12-18.md'
BASE_SPEC = 'lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md'
HASH_ADDENDUM = 'lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md'
POSTURE = 'lane-evidence/compliance/contract-generation-relanding-posture-2026-12-18.md'
EXPECTED = {
    PLAN: ('8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c', 8907, 63),
    M1: ('e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8', 10229, 155),
    M2: ('12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5', 14543, 395),
    M3: ('5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e', 19720, 451),
    M4: ('2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb', 28397, 567),
    A2: ('7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb', 2654, 35),
    A3: ('e53ee1406d5bb882043e4927ae9ada5dd3eb73d97488a63474970103ba939ba3', 3563, 39),
    A4: ('400f1787054974d3b69e4df6fe1e0781a489f516f6cd6fa54e8cf00479a6bc69', 4693, 36),
    BASE_SPEC: ('5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638', None, None),
    HASH_ADDENDUM: ('2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9', None, None),
    POSTURE: ('a707e8a4242c75c1d6b3a536f35ffcfe0efb430ddaa38ccd0aac79927e8885e9', None, None),
}
OUT = Path(__file__).resolve().parent / 'contract-generation-relanding-matrix-v4-probe.txt'
checks = []

def git(args, input_bytes=None):
    return subprocess.run(['git'] + args, cwd=ROOT, input=input_bytes, capture_output=True)

def show(rev, path):
    cp = git(['show', f'{rev}:{path}'])
    if cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp.stdout

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

blobs = {}
for path, (digest, byte_len, line_len) in EXPECTED.items():
    blob = show(REVIEWED_HEAD, path)
    blobs[path] = blob
    check(path + ' sha256 exact', hashlib.sha256(blob).hexdigest() == digest, hashlib.sha256(blob).hexdigest())
    check(path + ' LF only', b'\r' not in blob, 'cr=' + str(blob.count(b'\r')))
    try:
        blob.decode('utf-8')
        utf8 = True
    except UnicodeDecodeError:
        utf8 = False
    check(path + ' valid utf8', utf8)
    if byte_len is not None:
        check(path + ' byte length exact', len(blob) == byte_len, str(len(blob)))
        check(path + ' line count exact', len(blob.splitlines()) == line_len, str(len(blob.splitlines())))

m3 = json.loads(blobs[M3].decode('utf-8'))
m4 = json.loads(blobs[M4].decode('utf-8'))
a4 = blobs[A4].decode('utf-8')
plan = blobs[PLAN].decode('utf-8')

cp = git(['diff', '--name-only', f'{CORRECTION_COMMIT}^', CORRECTION_COMMIT])
changed = sorted(x for x in cp.stdout.decode().splitlines() if x)
check('correction commit changes exactly heartbeat matrix v4 addendum', changed == sorted(['lane-evidence/product-engineer/heartbeats.md', M4, A4]), ';'.join(changed))
controlled = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/'))]
check('correction commit touches zero controlled product surfaces', not controlled, ';'.join(controlled))
msg = git(['log', '-1', '--format=%B', CORRECTION_COMMIT]).stdout.decode('utf-8')
for needle in ['2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb', '400f1787054974d3b69e4df6fe1e0781a489f516f6cd6fa54e8cf00479a6bc69', 'Queuing artifacts only', 'no product bytes', 'no implementation', 'no re-landing authorization implied']:
    check('commit message contains ' + needle[:36], needle in msg)

check('matrix v4 version exact', m4.get('matrixVersion') == 'relanding-probe-matrix-v4')
check('matrix v4 date and lane exact', m4.get('artifactDate') == '2026-12-18' and m4.get('lane') == 'product-engineer')
check('matrix v4 queue-only status', m4.get('status') == 'queued planning artifact - no implementation or re-landing authorization implied')
check('matrix v4 binding schema version exact', m4.get('bindingSchemaVersion') == 'relanding-probe-binding-v1')
check('matrix v4 binding precedence present', isinstance(m4.get('bindingPrecedence'), str) and 'probe-specific binding object controls fixture semantics' in m4['bindingPrecedence'] and 'unit-level arrays control ownership' in m4['bindingPrecedence'])
sup = m4.get('supersedes', {})
check('matrix v4 supersedes matrix v3 exact artifact', sup.get('artifact') == M3)
check('matrix v4 supersedes matrix v3 exact hash', sup.get('canonicalLfSha256') == EXPECTED[M3][0])
check('matrix v4 additive supersession type', 'additive' in sup.get('supersessionType', '') and 'v4 is the operative matrix' in sup.get('supersessionType', ''))
check('matrix v4 supersession reason names V3M residuals', all(x in sup.get('reason', '') for x in ['V3M-R1', 'V3M-R2', 'V3M-R3']))
ps = m4.get('probeSources', {})
check('probe sources reference base spec sections', 'lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md sections 1.4/2.4/3.4/4.4' == ps.get('baseSpec'))
check('probe sources reference hash addendum', 'lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md section 5' == ps.get('hashAddendum'))
check('probe sources reference posture gate', 'lane-evidence/compliance/contract-generation-relanding-posture-2026-12-18.md section 7' == ps.get('postureGate'))
eof = m4.get('evidenceOutputFormat', {})
check('evidence output required machine readable', eof.get('required') is True and eof.get('proseOnlyEvidenceAcceptable') is False)
for needle in ['probeId', 'fixtureId', 'objectKind', 'payloadSchemaVersion', 'canonicalizationVersion', 'canonicalByteLength', 'canonicalJsonSha256', 'expectedResult', 'actualResult', 'failureReason', 'exact command', 'exit code', 'artifact hashes']:
    check('evidence output shape includes ' + needle, needle in eof.get('shape', ''))

units3 = m3.get('units', [])
units4 = m4.get('units', [])
check('exactly nine units', len(units4) == 9, str(len(units4)))
check('unit order unchanged from v3', [u.get('unitId') for u in units4] == ['U1','U2','U3','U4','U5','U6','U7','U8','U9'] and [u.get('unitId') for u in units4] == [u.get('unitId') for u in units3])
refs3 = [p for u in units3 for p in u.get('probes', [])]
refs4 = [p for u in units4 for p in u.get('probes', [])]
check('exactly 51 total primary probe references', len(refs4) == 51, str(len(refs4)))
check('exactly 34 unique primary probe identifiers', len(set(refs4)) == 34, str(len(set(refs4))))
check('primary probe multiset identical to v3', collections.Counter(refs4) == collections.Counter(refs3))
check('global gates byte-identical to v3', m4.get('globalGates') == m3.get('globalGates'))
check('exactly eight global gates', len(m4.get('globalGates', [])) == 8)
for needle in ['explicit CTO or owner authorization', 'exact integration base', 'migration steward numbering disposition', 'controlled diff scoped to authorized files only', 'no freeze or write-lock violation', 'fresh validation evidence regenerated', 'Viktor adversarial review']:
    check('global gate includes ' + needle[:30], any(needle in g for g in m4.get('globalGates', [])))

u = {x['unitId']: x for x in units4}
check('U3 PURCH-C2-SCHEDULE primary binding present', 'PURCH-C2-SCHEDULE' in u['U3']['probes'])
check('U3 PURCH-C2-SCHEDULE database backed', 'PURCH-C2-SCHEDULE' in u['U3']['databaseBacked'])
check('U3 mutation set includes eight exact values', 'PURCH-C2-SCHEDULE mutation set' in ' '.join(u['U3']['negativeMutationProbes']) and all(x in ' '.join(u['U3']['negativeMutationProbes']) for x in ['equipment identity','acquisition evidence reference','cash price','payment stream amount or count','zero residual declaration','zero finance charge declaration','zero purchase option declaration','two-week deferral window']))
check('U3 rollback zero schedule rows', any('zero purchase_schedule rows' in x and 'zero purchase_schedule_installment rows' in x for x in u['U3']['rollbackChecks']))
check('U3 controlled lifecycle surface', any('purchase-schedule lifecycle integration' in x for x in u['U3']['controlledDiffSurfaces']))

supp7 = u['U7'].get('laneSupplementalProbes', [])
sig = next((x for x in supp7 if x.get('probeId') == 'SIGN-U7-SYNTH-PKG-ASSEMBLY'), None)
check('U7 synthetic package stable probe id present', sig is not None)
if sig:
    check('U7 synthetic package databaseBacked true', sig.get('databaseBacked') is True)
    check('U7 synthetic package CGREL-NC-6 lineage', 'CGREL-NC-6' in sig.get('lineage', ''))
    check('U7 synthetic package fixture scope complete', all(x in sig.get('fixtureScope', '') for x in ['passing package assembly','correct canonical artifact hashes','template snapshot ids','package-manifest keys','tampered package assembly']))
    check('U7 synthetic package mutation cases exact', sig.get('mutationCases') == ['one artifact hash','one package-manifest key','one template snapshot id'])
    check('U7 synthetic package rollback exact', all(x in sig.get('rollbackExpectation', '') for x in ['zero envelope rows','zero recipient rows','zero ready_for_signature transitions','zero signature rows']))
check('U7 databaseBacked contains stable id', 'SIGN-U7-SYNTH-PKG-ASSEMBLY' in u['U7']['databaseBacked'])
check('U7 databaseBacked has no prose prepareSyntheticSigningPackageAction entry', not any('prepareSyntheticSigningPackageAction' in x for x in u['U7']['databaseBacked']))

for unit in units4:
    uid = unit['unitId']
    for field in ['migrationRenumbering', 'negativeMutationProbes', 'databaseBacked', 'rollbackChecks', 'revisionScope']:
        if unit.get(field) == []:
            check(uid + ' empty ' + field + ' has analyzed rationale', unit.get(field + 'Rationale', '').startswith('analyzed'), unit.get(field + 'Rationale', 'missing'))

bindings = m4.get('machineReadableProbeBindings', [])
check('machineReadableProbeBindings is array length 2', isinstance(bindings, list) and len(bindings) == 2, str(len(bindings) if isinstance(bindings, list) else type(bindings)))
bd = {x.get('probeId'): x for x in bindings if isinstance(x, dict)}
check('REL-H0-EXACTLY-ONE binding object present', 'REL-H0-EXACTLY-ONE' in bd)
check('REL-H0-UNKNOWN-BLOCKS binding object present', 'REL-H0-UNKNOWN-BLOCKS' in bd)

h0e = bd.get('REL-H0-EXACTLY-ONE', {})
check('H0E owner unit U1 database backed', h0e.get('ownerUnit') == 'U1' and h0e.get('databaseBacked') is True)
check('H0E spec reference exact sections', 'section 4.4 row REL-H0-EXACTLY-ONE' in h0e.get('specReference', '') and 'section 5.8 financing election artifact contract' in h0e.get('specReference', ''))
pd = h0e.get('passingState', {}).get('description', '')
for needle in ['exactly one active affirmative contractor-attributed', 'contractorId', 'contractInstanceId', 'tractorEquipmentUnitId', 'electionRequestKey', 'templateVersionId', 'templateVersion', 'canonicalJsonSha256', 'immutable artifact tuple', 'contractor_owned', 'independent_third_party_financing', 'equipment_group_in_house', 'unselectedStructures exactly the other two', 'actorType contractor', 'actorId', 'method', 'occurredAt', 'evidenceReferenceId']:
    check('H0E passing state includes ' + needle[:42], needle in pd)
check('H0E passing outcome precise', 'passes generation validation and signing-readiness binding' in h0e.get('passingState', {}).get('outcome', ''))
expected_h0e_ids = ['H0E-F1-ZERO-ACTIVE','H0E-F2-NULL-SELECTION','H0E-F3-MULTI-SAME-VALUE','H0E-F4-MULTI-DISTINCT-VALUE','H0E-F5-CONTRACTOR-MISMATCH','H0E-F6-EQUIPMENT-MISMATCH','H0E-F7-CONTRACT-INSTANCE-MISMATCH','H0E-F8-MANAGEMENT-ONLY']
h0e_fail = h0e.get('failureStates', [])
check('H0E exactly eight failure states', len(h0e_fail) == 8, str(len(h0e_fail)))
check('H0E failure state ids exact ordered', [x.get('stateId') for x in h0e_fail] == expected_h0e_ids)
for needle in ['zero active financing-election artifact rows', 'selectedStructure is null', 'same selectedStructure value', 'distinct selectedStructure values', 'contractorId does not match', 'tractorEquipmentUnitId does not match', 'contractInstanceId does not match', 'management-entered']:
    check('H0E failure semantics include ' + needle[:42], any(needle in x.get('description', '') for x in h0e_fail))
check('H0E all failure states fail before signing readiness', all('fails before signing readiness' in x.get('expected', '') for x in h0e_fail))
expected_h0e_mut = ['contractorAffirmation.actorType mutated to non-contractor','contractorAffirmation.actorId mutated to a non-contractor identity','contractorAffirmation.method absent or unrecognized','contractorAffirmation.occurredAt absent or malformed','contractorAffirmation.evidenceReferenceId null or non-organization-scoped','contractorAffirmation.electionRequestKey mismatched against consent evidence','electionRequestKey evidence reused across distinct election requests','selectedStructure mutated to a value outside the canonical three-member enum','unselectedStructures missing one of the two complement enum values','canonicalJsonSha256 mismatched against recomputed artifact content']
check('H0E exactly ten exact mutation cases', h0e.get('mutationCases') == expected_h0e_mut)
check('H0E rollback splits generation and signing boundaries', all(x in h0e.get('rollbackExpectation', '') for x in ['zero generated document rows','zero manifest commit','zero envelope rows','zero recipient rows','zero ready_for_signature transitions','zero signature rows']))
check('H0E machine-readable evidence output', 'machine-readable JSON' in h0e.get('evidenceOutput', '') and 'per failure state/mutation case' in h0e.get('evidenceOutput', ''))

h0u = bd.get('REL-H0-UNKNOWN-BLOCKS', {})
check('H0U owner unit U2 database backed', h0u.get('ownerUnit') == 'U2' and h0u.get('databaseBacked') is True)
check('H0U spec reference exact sections', 'section 4.4 row REL-H0-UNKNOWN-BLOCKS' in h0u.get('specReference', '') and 'section 5.9 related-party matrix artifact contract' in h0u.get('specReference', ''))
check('H0U explicitly corrects financing-election misbinding', 'not financing-election enum or artifact-version validation' in h0u.get('bindingObjectNote', '') and 'matrix v3 misbinding corrected' in h0u.get('bindingObjectNote', ''))
upd = h0u.get('passingState', {}).get('description', '')
for needle in ['complete F-RP shape', 'every required entity class', 'carrier', 'Equipment Group LLC', 'financing provider/lessor', 'material owners', 'officers/managers/control persons', 'guarantors', 'family/proxy/nominee', 'every row fact explicit', 'null or missing means unknown', 'explicit false or zero facts', 'evidence source', 'evidenceDate', 'document object/reference', 'counselReviewStatus approved_with_controls', 'executionBlocking false', 'matrix artifact hash/version/reference current']:
    check('H0U passing state includes ' + needle[:42], needle in upd)
nc = h0u.get('negativeControlState', {})
check('H0U negative control id exact', nc.get('stateId') == 'H0U-NC-EVIDENCED-ABSENCE')
check('H0U negative control distinguishes evidenced absence', 'explicit false or zero matrix facts' in nc.get('description', '') and 'must not be confused with unknown' in nc.get('description', '') and 'does not block' in nc.get('expected', ''))
expected_h0u_ids = ['H0U-F1-UNKNOWN-FACT','H0U-F2-MISSING-EVIDENCE-SOURCE','H0U-F3-MISSING-EVIDENCE-DATE','H0U-F4-MISSING-EVIDENCE-DOCUMENT','H0U-F5-OMITTED-REQUIRED-ROW','H0U-F6-POLISHED-SUMMARY-OVERRIDE','H0U-F7-HASH-TAMPER','H0U-F8-STALE-REFERENCE','H0U-F9-ENTITY-NAME-MISMATCH']
h0u_fail = h0u.get('failureStates', [])
check('H0U exactly nine failure states', len(h0u_fail) == 9, str(len(h0u_fail)))
check('H0U failure state ids exact ordered', [x.get('stateId') for x in h0u_fail] == expected_h0u_ids)
for needle in ['mandatory matrix fact null or missing', 'evidence source absent', 'evidenceDate absent', 'documentObjectId or reference absent', 'required entity-class row omitted', 'polished narrative/summary free text', 'matrix artifact content mutated one byte', 'superseded matrix artifact version or stale artifact reference', 'entity legal names mismatched']:
    check('H0U failure semantics include ' + needle[:42], any(needle in x.get('description', '') for x in h0u_fail))
check('H0U all failure states block signing readiness execution', all('blocks signing readiness/execution' in x.get('expected', '') for x in h0u_fail))
check('H0U polished summary never overrides row unknowns', any('summary text never overrides row-level unknowns' in x.get('expected', '') for x in h0u_fail))
check('H0U mutation cases exact inventory', h0u.get('mutationCases') == ['one matrix row fact null','one evidence source removed','one evidenceDate removed','one evidence documentObjectId removed','one required entity-class row deleted','one byte of canonical matrix content','one matrix artifact hash','one entity legal name'])
check('H0U rollback exact zero signing rows', all(x in h0u.get('rollbackExpectation', '') for x in ['zero envelope rows','zero recipient rows','zero ready_for_signature transitions','zero signature rows']))
check('H0U machine-readable evidence output', 'machine-readable JSON' in h0u.get('evidenceOutput', '') and 'negative control state' in h0u.get('evidenceOutput', ''))

for uid in ['U4','U5']:
    rationale = u[uid].get('revisionScopeRationale', '')
    check(uid + ' revisionScope rationale analyzed', rationale.startswith('analyzed - no itemized CGREL-NC corrective scope applies'))
    for ncitem in ['NC-1','NC-2','NC-3','NC-4','NC-5','NC-6','NC-7']:
        check(uid + ' rationale addresses ' + ncitem, ncitem in rationale)
    check(uid + ' rationale preserves substrate-not-closure rule', 'implementation input only, never byte-identical closure candidates' in rationale)
    check(uid + ' rationale preserves fresh evidence rule', 're-derived fresh' in rationale)

# Unit-level content should be unchanged from v3 except U4/U5 revisionScopeRationale additions.
for u3, u4 in zip(units3, units4):
    changed = [k for k in sorted(set(u3) | set(u4)) if u3.get(k) != u4.get(k)]
    expected_changed = ['revisionScopeRationale'] if u4['unitId'] in ('U4','U5') else []
    check(u4['unitId'] + ' unit object changes only expected rationale', changed == expected_changed, ';'.join(changed) or 'none')

for needle in [
    'binding execution matrix is now',
    '2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb',
    'matrix v1 `e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8`',
    'matrix v2 `12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5`',
    'matrix v3 `5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e`',
    'V3M-R1 corrected',
    'V3M-R2 corrected',
    'V3M-R3 corrected',
    'bindingSchemaVersion: relanding-probe-binding-v1',
    'bindingPrecedence',
    'exactly 34 unique primary probe identifiers identical to matrix v3',
    'all eight global gates byte-identical',
    'Queuing artifact only',
    'No product bytes',
    'no implementation',
    'no re-landing authorization implied',
]:
    check('addendum contains ' + needle[:44], needle in a4)
check('operative plan remains unchanged', EXPECTED[PLAN][0] in a4 and 'remains unchanged, unedited, and operative' in a4)
check('operative plan still queue/no implementation posture', 'not permission to implement' in plan or 'no implementation' in plan)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Contract-generation re-landing matrix v4 canon-review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'correction_commit={CORRECTION_COMMIT}',
    f'matrix_v4_sha256={EXPECTED[M4][0]}',
    f'addendum_v4_sha256={EXPECTED[A4][0]}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
