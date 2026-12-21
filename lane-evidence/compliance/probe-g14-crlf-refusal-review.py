from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = '747fb854228b680ce087c647d67accab2ffdab13'
QA_COMMIT = 'dbc6528526bb412c5aa090f2bcbaeb82ba9644ac'
RT_COMMIT = '531ac4562e548a4b93ff0edfa27ea42d90a66049'
CTO_COMMIT = '5ad0be996f9f2875be430abb8cb3f52612c7eb2a'
BASE_COMMIT = '8f7763fb8f90152dbb531dfe0e902b293e44a9fd'
PATCH_PATH = 'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-2026-12-18.patch'
PROPOSAL_PATH = 'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-proposal-2026-12-18.md'
VALIDATION_PATH = 'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-validation-2026-12-18.json'
RT_PATH = 'lane-evidence/release-tester/g14-crlf-refusal-corrective-independent-review-2026-12-18.md'
CTO_PATH = 'lane-evidence/cto/binding-run1-findings-adjudication-2026-12-18.md'
AUDIT_PATH = 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md'
PATCH_SHA256 = 'b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f'
PROPOSAL_SHA256 = '8953090dab5ccd5c24d3d5e4acbbf21660770d263986772baaea95d48f05f9d0'
VALIDATION_SHA256 = '88a07737eb768cee7dcb37d9097024ee675d3b8d102f4df9546fe386e1336060'
RT_SHA256 = '0f8a1cb24fc46ecf4fe8d3d3c8d486a1abb09f3f380e6633a9e88d4e0823fe0f'
CTO_SHA256 = '85c1cf194c1701c08f6a607c4895acb782d779e33623c059e35e66dc3a13caac'
AUDIT_SHA256 = '4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8'
ARTIFACT_SHA256 = '13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5'
EGMETA_SHA256 = 'cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d'
CANON_SHA256 = '2b31db84aee20b555b0fba0f98c6f8126fcb99bc35f3875e57e559fa9b8b64d8'
PRE_LIB_SHA256 = 'a276bc5f48756df96948a186d923e49d1644e4542c4d85189a764a149bd96937'
PRE_TEST_SHA256 = 'eb4f4d2cdbe362d559696923a7cfdfd8d35cf27d7ae9d53bbafa8fb48893d315'
OUT = Path(__file__).resolve().parent / 'g14-crlf-refusal-probe.txt'
checks = []

def git(args, input_bytes=None):
    cp = subprocess.run(['git'] + args, cwd=ROOT, input=input_bytes, capture_output=True)
    return cp

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def show(rev, path):
    cp = git(['show', f'{rev}:{path}'])
    if cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp.stdout

paths = [PATCH_PATH, PROPOSAL_PATH, VALIDATION_PATH, RT_PATH, CTO_PATH, AUDIT_PATH]
blobs = {p: show(REVIEWED_HEAD, p) for p in paths}
expected = {
    PATCH_PATH: PATCH_SHA256,
    PROPOSAL_PATH: PROPOSAL_SHA256,
    VALIDATION_PATH: VALIDATION_SHA256,
    RT_PATH: RT_SHA256,
    CTO_PATH: CTO_SHA256,
    AUDIT_PATH: AUDIT_SHA256,
}
for path, digest in expected.items():
    blob = blobs[path]
    check(path + ' sha256 exact', hashlib.sha256(blob).hexdigest() == digest, hashlib.sha256(blob).hexdigest())
    check(path + ' LF only', b'\r' not in blob, 'cr=' + str(blob.count(b'\r')))

patch = blobs[PATCH_PATH].decode('utf-8')
proposal = blobs[PROPOSAL_PATH].decode('utf-8')
rt = blobs[RT_PATH].decode('utf-8')
cto = blobs[CTO_PATH].decode('utf-8')
audit = blobs[AUDIT_PATH].decode('utf-8')
validation = json.loads(blobs[VALIDATION_PATH].decode('utf-8'))
check('patch byte length exact', len(blobs[PATCH_PATH]) == 7336, str(len(blobs[PATCH_PATH])))
check('patch line count exact', len(blobs[PATCH_PATH].splitlines()) == 138, str(len(blobs[PATCH_PATH].splitlines())))

for commit, expected_files in [
    (QA_COMMIT, [PATCH_PATH, PROPOSAL_PATH, VALIDATION_PATH, 'lane-evidence/qa-engineer/heartbeats.md']),
    (RT_COMMIT, [RT_PATH]),
    (CTO_COMMIT, [CTO_PATH]),
]:
    cp = git(['diff', '--name-only', f'{commit}^', commit])
    changed = sorted(x for x in cp.stdout.decode().splitlines() if x)
    check(commit[:8] + ' changes only expected files', changed == sorted(expected_files), ';'.join(changed))
    controlled = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/'))]
    check(commit[:8] + ' touches zero controlled product surfaces', not controlled, ';'.join(controlled))

apply_cp = git(['apply', '--check', '-'], blobs[PATCH_PATH])
check('patch applies cleanly at reviewed head', apply_cp.returncode == 0, apply_cp.stderr.decode('utf-8', errors='replace').strip())
for target in ['lib/rc-g24-g14-applicability.ts', 'tests/unit/rc-g24-uat-rollup.test.ts']:
    diff_cp = git(['diff', '--quiet', f'{BASE_COMMIT}..{REVIEWED_HEAD}', '--', target])
    check(target + ' unchanged from patch base to reviewed head', diff_cp.returncode == 0)

current_lib = show(REVIEWED_HEAD, 'lib/rc-g24-g14-applicability.ts')
current_test = show(REVIEWED_HEAD, 'tests/unit/rc-g24-uat-rollup.test.ts')
check('pre-patch lib sha256 exact at reviewed head', hashlib.sha256(current_lib).hexdigest() == PRE_LIB_SHA256, hashlib.sha256(current_lib).hexdigest())
check('pre-patch test sha256 exact at reviewed head', hashlib.sha256(current_test).hexdigest() == PRE_TEST_SHA256, hashlib.sha256(current_test).hexdigest())
check('patch is not landed in lib at reviewed head', b'contains a CR byte at offset' not in current_lib)
check('patch is not landed in test at reviewed head', b'canonicalFixtureDir' not in current_test)

artifact = show(REVIEWED_HEAD, 'tests/fixtures/certification/g14-applicability.json')
egmeta = show(REVIEWED_HEAD, 'tests/fixtures/certification/eg-meta.json')
canon = show(REVIEWED_HEAD, 'tests/fixtures/certification/g14-effect-class-canon.json')
check('committed g14 applicability artifact sha256 exact', hashlib.sha256(artifact).hexdigest() == ARTIFACT_SHA256, hashlib.sha256(artifact).hexdigest())
check('committed g14 applicability artifact is 5865 bytes LF only', len(artifact) == 5865 and b'\r' not in artifact, str(len(artifact)))
check('canonical eg-meta blob sha256 exact', hashlib.sha256(egmeta).hexdigest() == EGMETA_SHA256, hashlib.sha256(egmeta).hexdigest())
check('canonical eg-meta blob has zero CR bytes and 310 lines', egmeta.count(b'\r') == 0 and len(egmeta.splitlines()) == 310, 'cr=' + str(egmeta.count(b'\r')) + ' lines=' + str(len(egmeta.splitlines())))
check('canonical g14 canon blob sha256 exact', hashlib.sha256(canon).hexdigest() == CANON_SHA256, hashlib.sha256(canon).hexdigest())

check('audit identifies HV-3 host checkout byte hashing', 'HV-3 — derivation machinery hashes host checkout bytes' in audit)
check('audit records CRLF working-tree reproduction', 'autocrlf=true' in audit and '310 CR bytes' in audit)
check('audit recommends normalize-or-refuse', 'normalize-or-refuse non-LF input bytes' in audit)
check('audit classifies HV-3 as batch input not freeze critical', 'batch-input class, not freeze-critical' in audit)
check('audit positive confirms canonical reproduction byte-identical', 'reproduces the committed artifact **byte-identically**' in audit)

for name, needle in [
    ('proposal declares batch input only', 'batch input only'),
    ('proposal declares nothing product-side landed', 'nothing product-side landed'),
    ('proposal declares no freeze bypass', 'no freeze bypass'),
    ('proposal identifies HV-3', 'HV-3'),
    ('proposal selects refuse-on-CR', 'refuse-on-CR'),
    ('proposal rejects silent normalization rationale', 'silent normalization would allow procedural provenance violations to pass invisibly'),
    ('proposal reports pre-patch Windows positive controls red', 'positive CLI controls **already fail**'),
    ('proposal reports misattributed stale/drifted/substituted error', 'misattributed'),
    ('proposal reports focused vitest 56/56', '56/56 PASS'),
    ('proposal reports typecheck clean', 'Typecheck `tsc --noEmit`'),
    ('proposal reports byte-exact nonregression', '5,865 bytes identical'),
    ('proposal says QA deliberately does not land', 'QA deliberately does not land'),
]:
    check(name, needle in proposal)

check('validation JSON base commit exact', validation.get('baseCommit') == BASE_COMMIT)
check('validation JSON patch hash exact', validation.get('patch', {}).get('sha256') == PATCH_SHA256)
check('validation JSON patch bytes exact', validation.get('patch', {}).get('bytes') == 7336)
check('validation JSON patch zero CR bytes', validation.get('patch', {}).get('crBytes') == 0)
check('validation JSON patch surfaces exact', validation.get('patch', {}).get('surfaces') == ['lib/rc-g24-g14-applicability.ts', 'tests/unit/rc-g24-uat-rollup.test.ts'])
check('validation JSON records apply check pass', validation.get('patch', {}).get('applyCheck') == 'pass-against-pristine-head')
check('validation JSON records prepatch host dependence', 'positiveControlsPrePatch' in validation.get('prePatchEmpiricalBaseline', {}) and 'FAIL' in validation['prePatchEmpiricalBaseline']['positiveControlsPrePatch'])
check('validation JSON records 56/56 postpatch vitest', '56/56 pass' in validation.get('postPatchValidation', {}).get('focusedVitest', ''))
check('validation JSON records lib and CLI CR negative controls', any('CRLF eg-meta refuses' in x for x in validation.get('postPatchValidation', {}).get('newControls', [])) and any('real validator CLI exits 2' in x for x in validation.get('postPatchValidation', {}).get('newControls', [])))
check('validation JSON records byte-exact nonregression', '5,865 bytes identical' in validation.get('postPatchValidation', {}).get('nonRegression', ''))
check('validation JSON design choice refuse-on-CR', validation.get('designChoice', {}).get('selected', '').startswith('refuse-on-CR'))
check('validation JSON authorizes nothing', validation.get('authorizesNothing') is True)

lib_hunk = patch[patch.index('diff --git a/lib/rc-g24-g14-applicability.ts'):patch.index('diff --git a/tests/unit/rc-g24-uat-rollup.test.ts')]
check('lib hunk scans eg-meta and canon before parsing', "for (const [label, bytes] of" in lib_hunk and "let egMetaRaw" in lib_hunk and lib_hunk.index('for (const [label, bytes]') < lib_hunk.index('let egMetaRaw'))
check('lib hunk detects raw CR byte by byte offset', 'bytes.indexOf(0x0d)' in lib_hunk and 'offset ${crIndex}' in lib_hunk)
check('lib hunk refuses before hash emission', 'if (errors.length > 0) return { artifact: {}, errors };' in lib_hunk)
check('lib hunk error names canonical LF bytes', 'canonical LF bytes only' in lib_hunk)
check('lib hunk error teaches git blob extraction', 'git blob extraction' in lib_hunk)
check('lib hunk error uses overly broad never host-checkout wording', 'never host-checkout bytes' in lib_hunk)
check('lib patch is additive refusal gate', '+  for (const [label, bytes] of' in lib_hunk and '+  if (errors.length > 0) return { artifact: {}, errors };' in lib_hunk)

test_hunk = patch[patch.index('diff --git a/tests/unit/rc-g24-uat-rollup.test.ts'):]
check('test hunk adds canonicalFixtureDir', 'function canonicalFixtureDir()' in test_hunk)
check('test canonicalFixtureDir covers exact three fixtures', all(x in test_hunk for x in ['eg-meta.json', 'g14-effect-class-canon.json', 'g14-applicability.json']))
check('test canonicalFixtureDir normalizes checkout bytes rather than git blob extraction', ".split('\\r\\n').join('\\n')" in test_hunk and 'git show' not in test_hunk)
check('test hunk adds real CLI CR negative control', 'CR-contaminated derivation input fails closed with exact CR attribution through the real CLI path' in test_hunk)
check('test hunk expects exit 2 for CR contamination', 'expect(exitCode).toBe(2);' in test_hunk and "expect(output).toContain('CR byte');" in test_hunk)
check('test hunk adds lib-level CR negative control', 'CR-contaminated input refuses derivation fail-closed before any hashing' in test_hunk)
check('test hunk verifies no source hash emitted', 'expect(crContaminated.artifact.sourceEgMetaSha256).toBeUndefined();' in test_hunk)
check('test hunk uses canonical bytes for derivation positive control', 'canonicalLfBytes' in test_hunk)
check('test hunk corrupted artifact control now uses canonical fixture inputs', 'corrupted-applicability.json' in test_hunk and 'const canonical = canonicalFixtureDir();' in test_hunk)

for name, needle in [
    ('release tester verdict PASS', 'Verdict: PASS'),
    ('release tester recommends batch inclusion', 'recommend batch inclusion'),
    ('release tester endorses refuse-over-normalize', 'refuse-over-normalize'),
    ('release tester verifies patch hash', PATCH_SHA256),
    ('release tester verifies canonical artifact hash', ARTIFACT_SHA256),
    ('release tester verifies CR offset 100 attribution', 'offset 100'),
    ('release tester verifies CR offset 50 attribution', 'offset 50'),
    ('release tester verifies no hash emitted', 'no hash emitted'),
    ('release tester verifies real CLI positive control', 'correct cross-reference on all applicable gates passes through the real CLI path'),
    ('release tester notes host dependence is defect', 'host-dependence itself is the defect'),
    ('release tester OBS1 normalization not blob extraction', 'canonicalFixtureDir()'),
    ('release tester OBS1 recommends batch-2 refinement', 'batch-2 refinement'),
    ('release tester OBS2 wording overreach', 'never unverified host-checkout bytes'),
]:
    check(name, needle in rt)

check('CTO ruling hash exact input reviewed', hashlib.sha256(blobs[CTO_PATH]).hexdigest() == CTO_SHA256)
check('CTO A4 conditionally authorizes run-2', 'run-2 authorization: CONDITIONALLY AUTHORIZED' in cto)
check('CTO A4 requires B1 independent re-review PASS', 'fresh independent re-review PASS on the exact repaired bytes' in cto)
check('CTO A4 requires process prerequisites', 'fresh single-mint UAT_RUN_ID' in cto and 'zero product-surface movement' in cto)
check('CTO A4 requires autocrlf machine witness', 'autocrlf machine-witness emitted in the execution record as a machine-derived field' in cto)
check('CTO A4 requires machinery hash-listed before run start', 'hash-listed BEFORE run start' in cto)
check('CTO A4 does not name HV-3 as a self-executing condition', 'HV-3' not in cto)
check('CTO ruling says run-1 findings stand permanently', 'stand permanently in the record' in cto)

check('proposal does not claim operational HV-3 closure', 'closes HV-3' not in proposal and 'HV-3 closed' not in proposal)
check('release review does not claim operational closure before landing', 'operationally closed' not in rt and 'closes HV-3' not in rt)
check('patch itself is evidence input not landed product bytes', PATCH_PATH.startswith('lane-evidence/qa-engineer/') and b'diff --git a/lib/' in blobs[PATCH_PATH])

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'G14 CRLF-refusal corrective canon-review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'qa_commit={QA_COMMIT}',
    f'release_tester_commit={RT_COMMIT}',
    f'cto_commit={CTO_COMMIT}',
    f'patch_sha256={PATCH_SHA256}',
    f'proposal_sha256={PROPOSAL_SHA256}',
    f'validation_sha256={VALIDATION_SHA256}',
    f'release_review_sha256={RT_SHA256}',
    f'cto_ruling_sha256={CTO_SHA256}',
    f'audit_sha256={AUDIT_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
