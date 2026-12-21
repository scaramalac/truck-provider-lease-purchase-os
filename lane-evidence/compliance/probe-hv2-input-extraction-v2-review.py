from pathlib import Path
import hashlib
import json
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = '45b13e67e64e95d929729d55018bb054e531fb76'
QA_COMMIT = '942e10c37f6c340b2ac9ff7f3c91ecb03ddbaebe'
PROPOSAL = 'lane-evidence/qa-engineer/adversarial-probes-input-extraction-proposal-2026-12-18.md'
VALIDATION = 'lane-evidence/qa-engineer/adversarial-probes-input-extraction-validation-2026-12-18.json'
PATCH = 'lane-evidence/qa-engineer/adversarial-probes-input-extraction-2026-12-18.patch'
FIXTURE = 'tests/fixtures/certification/adversarial-probes.json'
TEST = 'tests/unit/phase12-ci-gate-evidence.test.ts'
LANE_ORIGINAL = 'lane-evidence/release-tester/adversarial-probes.json'
PRIOR_REVIEW = 'lane-evidence/compliance/hv2-stale-metadata-corrective-canon-review-2026-12-18.md'
EXPECTED = {
    PROPOSAL: ('88d1ef9fe4f30d045f5eb730290dcf48f5a621973d6f9f5d2379a1adcb389ff1', 7001, 51),
    VALIDATION: ('2fc67304096dfb469949f0887670c5fa947174413653802c415ea3051b2037f6', 6014, 131),
    PATCH: ('1f080aa9db0b550e7971356dba74005dfcf0f339ad6d8615ed72cc784317aa0a', 21087, 540),
    FIXTURE: ('a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164', 28803, 864),
    TEST: ('e0e42066fb371fb24d97849e8ab7905c3fc0263af0a8007d96c1a928268814eb', 26935, 477),
    LANE_ORIGINAL: ('a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164', 28803, 864),
    PRIOR_REVIEW: ('74e63e780ecc2533fbd7961ea935323056d286bd51da4ba2d3b0f33af1e94d66', 11126, 136),
}
RESULT_SHA256 = '5ac7de5a2474190b8c961cde5ea556d7ceb29cbbabfba8d6ee475d8f20d695d7'
OUTPUT_KEYS = {'actualVerdict', 'mechanism', 'verdictMatchesExpectation', 'qualifyingRunIds', 'checks'}
RETAINED_KEYS = {'id', 'doctrine', 'expectedVerdict', 'input'}
OUT = Path(__file__).resolve().parent / 'hv2-input-extraction-v2-probe.txt'
checks = []

def git(args, input_bytes=None, cwd=ROOT):
    return subprocess.run(['git'] + args, cwd=cwd, input=input_bytes, capture_output=True)

def show(rev, path):
    cp = git(['show', f'{rev}:{path}'])
    if cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp.stdout

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def walk_keys(value):
    if isinstance(value, dict):
        for key, child in value.items():
            yield key
            yield from walk_keys(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk_keys(child)

blobs = {}
for path, (digest, byte_len, line_len) in EXPECTED.items():
    blob = show(REVIEWED_HEAD, path)
    blobs[path] = blob
    check(path + ' sha256 exact', hashlib.sha256(blob).hexdigest() == digest, hashlib.sha256(blob).hexdigest())
    check(path + ' LF only', b'\r' not in blob, 'cr=' + str(blob.count(b'\r')))
    check(path + ' byte length exact', len(blob) == byte_len, str(len(blob)))
    check(path + ' line count exact', len(blob.splitlines()) == line_len, str(len(blob.splitlines())))
    try:
        blob.decode('utf-8')
        utf8 = True
    except UnicodeDecodeError:
        utf8 = False
    check(path + ' valid utf8', utf8)

proposal = blobs[PROPOSAL].decode('utf-8')
validation = json.loads(blobs[VALIDATION].decode('utf-8'))
patch_bytes = blobs[PATCH]
patch = patch_bytes.decode('utf-8')
fixture_bytes = blobs[FIXTURE]
fixture = json.loads(fixture_bytes.decode('utf-8'))
test = blobs[TEST].decode('utf-8')
prior = blobs[PRIOR_REVIEW].decode('utf-8')

cp = git(['diff', '--name-only', QA_COMMIT + '^', QA_COMMIT])
changed = sorted(x for x in cp.stdout.decode().splitlines() if x)
expected_changed = sorted([PATCH, PROPOSAL, VALIDATION, 'lane-evidence/qa-engineer/heartbeats.md'])
check('qa v2 commit changes expected lane evidence only', changed == expected_changed, ';'.join(changed))
controlled = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/'))]
check('qa v2 commit touches zero controlled surfaces', not controlled, ';'.join(controlled))

patch_lines = patch.splitlines()
deletions = [line for line in patch_lines if line.startswith('-') and not line.startswith('---')]
insertions = [line for line in patch_lines if line.startswith('+') and not line.startswith('+++')]
check('patch targets controlled adversarial probes fixture only', patch.count('diff --git a/tests/fixtures/certification/adversarial-probes.json b/tests/fixtures/certification/adversarial-probes.json') == 1)
check('patch has exactly 404 deletion lines', len(deletions) == 404, str(len(deletions)))
check('patch has exactly one insertion line', len(insertions) == 1, str(len(insertions)))
check('sole insertion is schema v2 successor label', insertions == ['+  "schema": "release-tester-phase12-ci-gate-probes/v2",'], ';'.join(insertions))
check('patch removes schema v1 line', '-  "schema": "release-tester-phase12-ci-gate-probes/v1",' in patch)
check('patch removes top-level evaluatedAt', '-  "evaluatedAt": "2026-12-16T05:34:42.900Z",' in patch)
check('patch removes top-level summary block', '-  "summary": {' in patch)
for key in sorted(OUTPUT_KEYS):
    check('patch removes per-probe output key ' + key, ('-      "' + key + '"') in patch)
check('patch inserts no replacement probe content besides schema label', all(not line.startswith('+      "') for line in insertions))

with tempfile.TemporaryDirectory() as td:
    troot = Path(td)
    subprocess.run(['git', 'init', '-q'], cwd=troot, capture_output=True)
    target = troot / FIXTURE
    target.parent.mkdir(parents=True)
    target.write_bytes(fixture_bytes)
    patch_file = troot / 'candidate.patch'
    patch_file.write_bytes(patch_bytes)
    apply_check = subprocess.run(['git', 'apply', '--check', str(patch_file)], cwd=troot, capture_output=True)
    check('isolated git apply check passes', apply_check.returncode == 0, apply_check.stderr.decode('utf-8', errors='replace'))
    apply_run = subprocess.run(['git', 'apply', str(patch_file)], cwd=troot, capture_output=True)
    check('isolated git apply succeeds', apply_run.returncode == 0, apply_run.stderr.decode('utf-8', errors='replace'))
    patched_raw = target.read_bytes()
    patched_lf = patched_raw.replace(b'\r\n', b'\n').replace(b'\r', b'\n')
    check('patched result canonical LF sha256 exact', hashlib.sha256(patched_lf).hexdigest() == RESULT_SHA256, hashlib.sha256(patched_lf).hexdigest())
    check('patched result canonical LF bytes exact', len(patched_lf) == 14359, str(len(patched_lf)))
    check('patched result canonical LF lines exact', len(patched_lf.splitlines()) == 461, str(len(patched_lf.splitlines())))
    check('patched result canonical LF has zero CR', b'\r' not in patched_lf)
    add = subprocess.run(['git', 'add', FIXTURE], cwd=troot, capture_output=True)
    staged = subprocess.run(['git', 'show', ':' + FIXTURE], cwd=troot, capture_output=True)
    check('isolated staged blob readable after apply', add.returncode == 0 and staged.returncode == 0)
    check('isolated staged blob canonical LF sha256 exact', hashlib.sha256(staged.stdout).hexdigest() == RESULT_SHA256, hashlib.sha256(staged.stdout).hexdigest())
    patched = json.loads(patched_lf.decode('utf-8'))

check('patched fixture parses as object', isinstance(patched, dict))
check('patched fixture top-level keys exact', set(patched.keys()) == {'schema', 'syntheticDevelopmentEvidenceOnly', 'productionAuthorization', 'results'}, str(sorted(patched.keys())))
check('patched schema successor label exact', patched.get('schema') == 'release-tester-phase12-ci-gate-probes/v2')
check('patched synthetic-only flag preserved true', patched.get('syntheticDevelopmentEvidenceOnly') is True)
check('patched production authorization remains false', patched.get('productionAuthorization') is False)
check('patched probe count exactly 18', len(patched.get('results', [])) == 18, str(len(patched.get('results', []))))
check('original probe count exactly 18', len(fixture.get('results', [])) == 18, str(len(fixture.get('results', []))))
check('probe IDs survive in original order', [r.get('id') for r in patched['results']] == [r.get('id') for r in fixture['results']])
check('probe doctrine text survives exactly', [r.get('doctrine') for r in patched['results']] == [r.get('doctrine') for r in fixture['results']])
check('probe expected verdicts survive exactly', [r.get('expectedVerdict') for r in patched['results']] == [r.get('expectedVerdict') for r in fixture['results']])
check('every input object deep-preserved exactly', all(patched['results'][i].get('input') == fixture['results'][i].get('input') for i in range(18)))
check('each patched result key set exactly input specification', all(set(r.keys()) == RETAINED_KEYS for r in patched['results']))
residual_keys = sorted(set(walk_keys(patched)) & OUTPUT_KEYS)
check('recursive residual output-key set empty', not residual_keys, ';'.join(residual_keys))
for key in sorted(OUTPUT_KEYS):
    check('recursive walk finds zero ' + key, key not in set(walk_keys(patched)))
check('patched fixture no longer byte-copy of lane evidence artifact', json.dumps(patched, sort_keys=True) != json.dumps(json.loads(blobs[LANE_ORIGINAL].decode('utf-8')), sort_keys=True))
check('lane evidence historical artifact remains unchanged at original hash', hashlib.sha256(blobs[LANE_ORIGINAL]).hexdigest() == EXPECTED[LANE_ORIGINAL][0])

check('only parser uses artifact results', 'artifact.results' in test)
check('consumer test uses probe id input expectedVerdict', all(x in test for x in ['probe.id', 'probe.input', 'probe.expectedVerdict']))
check('consumer test live-evaluates modernized input', 'evaluatePhase12CiGateEvidence(modernizedInput)' in test)
check('consumer test requires zero mismatches', 'expect(mismatches).toEqual([])' in test)
check('consumer test never reads schema label', 'artifact.schema' not in test and 'probe.schema' not in test)
for token in ['artifact.actualVerdict', 'artifact.mechanism', 'artifact.verdictMatchesExpectation', 'artifact.qualifyingRunIds', 'artifact.checks']:
    check('sole parser never reads ' + token, token not in test)
cp = git(['grep', '-F', '-n', FIXTURE, REVIEWED_HEAD, '--', 'app', 'lib', 'tests', 'scripts', 'db', 'legal-package'])
fixture_path_lines = cp.stdout.decode().splitlines() if cp.returncode == 0 else []
check('exact fixture path references remain scanner examples plus one parser', len(fixture_path_lines) == 5 and sum('phase12-ci-gate-evidence.test.ts' in line for line in fixture_path_lines) == 1, str(len(fixture_path_lines)))
cp = git(['grep', '-F', '-n', 'release-tester-phase12-ci-gate-probes/v1', REVIEWED_HEAD, '--', 'app', 'lib', 'tests', 'scripts', 'db', 'legal-package'])
v1_lines = cp.stdout.decode().splitlines() if cp.returncode == 0 else []
check('controlled v1 schema label only fixture literal', bool(v1_lines) and all(FIXTURE in line for line in v1_lines), str(len(v1_lines)))
check('sole parser never reads fixture schema property', 'artifact.schema' not in test)

check('validation json result hash exact', validation.get('resultFixture', {}).get('sha256') == RESULT_SHA256)
check('validation json patch hash exact', validation.get('patch', {}).get('sha256') == EXPECTED[PATCH][0])
check('validation json probe count 18', validation.get('extraction', {}).get('probeCount') == 18)
check('validation json retained keys exact', set(validation.get('extraction', {}).get('perProbeRetained', [])) == RETAINED_KEYS)
check('validation json removed keys exact', set(validation.get('extraction', {}).get('perProbeRemoved', [])) == OUTPUT_KEYS)
check('validation json schema bump v1 to v2', validation.get('extraction', {}).get('schemaDisposition', {}).get('from') == 'release-tester-phase12-ci-gate-probes/v1' and validation.get('extraction', {}).get('schemaDisposition', {}).get('to') == 'release-tester-phase12-ci-gate-probes/v2')
check('validation json zero residual output keys claimed', 'zero occurrences' in validation.get('extraction', {}).get('zeroResidualOutputKeys', ''))
check('validation json consumer conclusion exact', validation.get('consumerProof', {}).get('conclusion') == 'zero consumers of any removed key in any controlled surface')
check('validation json staged blob match claimed', validation.get('applicationVerification', {}).get('matchesCandidate') is True)
check('validation json crlf disclosure present', '461 CR bytes observed' in validation.get('applicationVerification', {}).get('crlfDisclosure', ''))
check('validation json live control 30/30 claimed', validation.get('liveControlEvidence', {}).get('result') == '30/30 PASS (1 test file)')
check('validation json batch input posture', 'batch input only' in validation.get('posture', ''))

for name, needle in [
    ('proposal superseded v1 partial hygiene', 'compliance correctly held as partial hygiene only'),
    ('proposal answers hv2c r1', 'HV2C-R1'),
    ('proposal answers hv2c r2', 'HV2C-R2'),
    ('proposal answers hv2c r3', 'HV2C-R3'),
    ('proposal exact retained key inventory', 'exactly `id`, `doctrine`, `expectedVerdict`, `input`'),
    ('proposal recursive zero residual claim', 'zero occurrences of the five removed key names survive at any depth'),
    ('proposal schema informal disclosure', 'no schema-validation machinery exists or is claimed'),
    ('proposal canonical result identity', RESULT_SHA256),
    ('proposal mechanism follow-up boundary', 'doctrine-level decision beyond QA\'s batch-input scope'),
    ('proposal isolated validation trap disclosed', 'silently no-op\'d with exit 0'),
    ('proposal batch input boundary', 'Batch input only'),
]:
    check(name, needle in proposal)
for needle in ['HV2C-R1', 'HV2C-R2', 'HV2C-R3', 'extract each probe to exactly `id`, `doctrine`, `expectedVerdict`, and `input`']:
    check('prior compliance review requirement present ' + needle[:20], needle in prior)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'HV-2 input-extraction v2 corrective canon-review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'qa_commit={QA_COMMIT}',
    f'proposal_sha256={EXPECTED[PROPOSAL][0]}',
    f'patch_sha256={EXPECTED[PATCH][0]}',
    f'result_sha256={RESULT_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
