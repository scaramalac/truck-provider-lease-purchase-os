from pathlib import Path
import hashlib
import json
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = '0d4673a66f22b22fde4419a01203fb4d00df6ec5'
QA_COMMIT = '7bd26cf33fc99ee8d145e6fbc49207532c506446'
PROPOSAL = 'lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-proposal-2026-12-18.md'
VALIDATION = 'lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-validation-2026-12-18.json'
PATCH = 'lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-2026-12-18.patch'
AUDIT_MD = 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md'
FIXTURE = 'tests/fixtures/certification/adversarial-probes.json'
TEST = 'tests/unit/phase12-ci-gate-evidence.test.ts'
LANE_ORIGINAL = 'lane-evidence/release-tester/adversarial-probes.json'
EXPECTED = {
    PROPOSAL: ('92b5914bd4781351c022f310b912fabad8d106d273f5f55104afcdc3097252f9', 2610, 34),
    VALIDATION: ('64696b65bda3445724949ff5fe9281b0b7165e274c762007bc583ddaa14c0d86', 1748, 31),
    PATCH: ('4aa387e4f11e69e36ea5e9b2a5b0d04fde9b3a7473554f5b4e2da4cfa6f3e9ab', 949, 26),
    AUDIT_MD: ('4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8', 7199, 64),
    FIXTURE: ('a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164', 28803, 864),
    TEST: ('e0e42066fb371fb24d97849e8ab7905c3fc0263af0a8007d96c1a928268814eb', 26935, 477),
    LANE_ORIGINAL: ('a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164', 28803, 864),
}
OUTPUT_KEYS = ['actualVerdict', 'mechanism', 'verdictMatchesExpectation', 'qualifyingRunIds', 'checks']
INPUT_KEYS = ['id', 'doctrine', 'expectedVerdict', 'input']
POSTPATCH_LF_SHA256 = 'bb7dd73c7715531171f9151bcbf1628fa79f24dbe14ec6beae0af723a7403792'
OUT = Path(__file__).resolve().parent / 'hv2-stale-metadata-corrective-probe.txt'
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
audit = blobs[AUDIT_MD].decode('utf-8')
fixture_bytes = blobs[FIXTURE]
fixture = json.loads(fixture_bytes.decode('utf-8'))
test = blobs[TEST].decode('utf-8')
lane_original = blobs[LANE_ORIGINAL]

cp = git(['diff', '--name-only', QA_COMMIT + '^', QA_COMMIT])
changed = sorted(x for x in cp.stdout.decode().splitlines() if x)
expected_changed = sorted([PATCH, PROPOSAL, VALIDATION, 'lane-evidence/qa-engineer/heartbeats.md'])
check('qa commit changes expected lane evidence only', changed == expected_changed, ';'.join(changed))
controlled = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/'))]
check('qa commit touches zero controlled surfaces', not controlled, ';'.join(controlled))

check('patch targets adversarial probes fixture only', 'diff --git a/tests/fixtures/certification/adversarial-probes.json b/tests/fixtures/certification/adversarial-probes.json' in patch)
check('patch has exactly one diff header', patch.count('diff --git ') == 1, str(patch.count('diff --git ')))
patch_lines = patch.splitlines()
check('patch has exactly one hunk', patch.count('@@ -1,21 +1,7 @@') == 1 and sum(1 for line in patch_lines if line.startswith('@@ ')) == 1, str(sum(1 for line in patch_lines if line.startswith('@@ '))))
deletions = [line for line in patch_lines if line.startswith('-') and not line.startswith('---')]
insertions = [line for line in patch_lines if line.startswith('+') and not line.startswith('+++')]
check('patch deletion count exactly 14', len(deletions) == 14, str(len(deletions)))
check('patch insertion count exactly zero', len(insertions) == 0, str(len(insertions)))
check('patch removes top-level evaluatedAt', '-"evaluatedAt": "2026-12-16T05:34:42.900Z",'.replace('-', '-  ') in patch or '-  "evaluatedAt": "2026-12-16T05:34:42.900Z",' in patch)
check('patch removes top-level summary block', '-  "summary": {' in patch and '-    "matching": 11,' in patch)
check('patch removes seven named mismatch rows', sum(1 for line in deletions if 'P' in line and 'mismatches' not in line) == 7, str(sum(1 for line in deletions if 'P' in line and 'mismatches' not in line)))
for key in OUTPUT_KEYS:
    check('patch does not remove per-probe ' + key, ('-      "' + key + '"') not in patch)
check('patch leaves results array byte range untouched', '"results": [' in patch and '-  "results": [' not in patch)

with tempfile.TemporaryDirectory() as td:
    target = Path(td) / FIXTURE
    target.parent.mkdir(parents=True)
    target.write_bytes(fixture_bytes)
    apply_check = subprocess.run(['git', 'apply', '--check', '-'], cwd=td, input=patch_bytes, capture_output=True)
    check('patch git apply check passes against exact fixture copy', apply_check.returncode == 0, apply_check.stderr.decode('utf-8', errors='replace'))
    apply_run = subprocess.run(['git', 'apply', '-'], cwd=td, input=patch_bytes, capture_output=True)
    check('patch git apply succeeds against exact fixture copy', apply_run.returncode == 0, apply_run.stderr.decode('utf-8', errors='replace'))
    patched_raw = target.read_bytes()
    patched_lf = patched_raw.replace(b'\r\n', b'\n').replace(b'\r', b'\n')
    check('patched result canonical lf sha256 exact', hashlib.sha256(patched_lf).hexdigest() == POSTPATCH_LF_SHA256, hashlib.sha256(patched_lf).hexdigest())
    check('patched result canonical lf byte length exact', len(patched_lf) == 28366, str(len(patched_lf)))
    check('patched result canonical lf line count exact', len(patched_lf.splitlines()) == 850, str(len(patched_lf.splitlines())))
    patched = json.loads(patched_lf.decode('utf-8'))

check('original fixture parses as json', isinstance(fixture, dict))
check('original fixture result count exactly 18', len(fixture.get('results', [])) == 18, str(len(fixture.get('results', []))))
check('patched fixture result count remains exactly 18', len(patched.get('results', [])) == 18, str(len(patched.get('results', []))))
check('patched fixture removes top-level evaluatedAt', 'evaluatedAt' not in patched)
check('patched fixture removes top-level summary', 'summary' not in patched)
check('patched fixture preserves synthetic-only flag', patched.get('syntheticDevelopmentEvidenceOnly') is True)
check('patched fixture preserves productionAuthorization false', patched.get('productionAuthorization') is False)
check('patched fixture preserves schema string unchanged', patched.get('schema') == 'release-tester-phase12-ci-gate-probes/v1')

for key in INPUT_KEYS:
    check('patched input key ' + key + ' present in all 18 results', sum(key in r for r in patched['results']) == 18, str(sum(key in r for r in patched['results'])))
for key in OUTPUT_KEYS:
    count = sum(key in r for r in patched['results'])
    check('residual output-shaped key ' + key + ' remains in all 18 patched results', count == 18, str(count))
check('patched result objects retain nine keys rather than input-only extraction', all(len(r.keys()) == 9 for r in patched['results']), str(sorted(set(k for r in patched['results'] for k in r.keys()))))
check('input-only extraction key set identified', sorted(INPUT_KEYS) == ['doctrine', 'expectedVerdict', 'id', 'input'])
check('product fixture byte-identical to lane evidence original', fixture_bytes == lane_original)
check('lane evidence original and product fixture sha256 identical', hashlib.sha256(fixture_bytes).hexdigest() == hashlib.sha256(lane_original).hexdigest())
check('patched product fixture no longer byte-identical but retains output payload rows', json.loads(patched_lf.decode('utf-8'))['results'][0]['actualVerdict'] == 'pass')

check('consuming test reads artifact results array', 'artifact.results' in test)
check('consuming test uses expectedVerdict pins', 'probe.expectedVerdict' in test)
check('consuming test re-evaluates live evaluator', 'evaluatePhase12CiGateEvidence(modernizedInput)' in test)
check('consuming test requires zero mismatches', 'expect(mismatches).toEqual([])' in test)
check('consuming test type does not require output fields', 'actualVerdict' not in test and 'verdictMatchesExpectation' not in test)
for token in ['artifact.summary', 'artifact.evaluatedAt', 'artifact.actualVerdict', 'artifact.verdictMatchesExpectation', 'artifact.checks']:
    cp = git(['grep', '-F', '-n', token, REVIEWED_HEAD, '--', 'app', 'lib', 'tests', 'scripts', 'db', 'legal-package'])
    lines = [] if cp.returncode == 1 else cp.stdout.decode().splitlines()
    check('no direct consumer token ' + token, not lines, ';'.join(lines[:3]))
check('probe fixture consumer test does not read artifact mechanism', 'artifact.mechanism' not in test)
check('probe fixture consumer test does not read artifact qualifyingRunIds', 'artifact.qualifyingRunIds' not in test)
cp = git(['grep', '-F', '-n', FIXTURE, REVIEWED_HEAD, '--', 'app', 'lib', 'tests', 'scripts', 'db', 'legal-package'])
fixture_path_lines = cp.stdout.decode().splitlines() if cp.returncode == 0 else []
check('exact fixture path referenced only in scanner examples and phase12 test', len(fixture_path_lines) == 5 and sum('phase12-ci-gate-evidence.test.ts' in line for line in fixture_path_lines) == 1, str(len(fixture_path_lines)))
for token in ['actualVerdict', 'verdictMatchesExpectation']:
    cp = git(['grep', '-F', '-n', token, REVIEWED_HEAD, '--', 'app', 'lib', 'tests', 'scripts', 'db', 'legal-package'])
    lines = cp.stdout.decode().splitlines() if cp.returncode == 0 else []
    outside = [line for line in lines if FIXTURE not in line]
    check('controlled-source occurrences of ' + token + ' are fixture literals only', bool(lines) and not outside, 'total=' + str(len(lines)) + ' outside=' + str(len(outside)))

check('validation json patch sha matches artifact', validation.get('patch', {}).get('sha256') == EXPECTED[PATCH][0])
check('validation json says apply check passed', validation.get('patch', {}).get('applyCheck') == 'pass-against-pristine-head')
check('validation json reports 30/30 focused vitest', validation.get('validation', {}).get('focusedVitest') == '30/30 pass in tests/unit/phase12-ci-gate-evidence.test.ts with patch applied')
check('validation json reports json still valid', 'results count 18 unchanged' in validation.get('validation', {}).get('jsonStillValid', ''))
check('validation consumer proof scopes scan to summary/evaluatedAt only', validation.get('consumerProof', {}).get('noConsumerReadsKeys') == 'verified: nothing in tests/scripts/lib/app consumes .summary or .evaluatedAt')
check('validation omits per-probe output-key consumer proof', all(k not in json.dumps(validation) for k in ['actualVerdict', 'verdictMatchesExpectation']))

for name, needle in [
    ('proposal identifies top-level stale metadata', '`evaluatedAt: 2026-12-16T05:34:42.900Z` and a `summary` block'),
    ('proposal removal rationale correct in principle', 'removal eliminates the class'),
    ('proposal claims results entries are inputs', 'The `results` entries are probe **inputs** with `expectedVerdict` pins'),
    ('proposal claims no information lost', 'No information is lost'),
    ('proposal boundary batch input only', 'Batch input only'),
    ('audit HV2 recommends annotate or remove', 'annotate as historical-origin record or remove'),
    ('audit HV2 only names summary/evaluatedAt', '`summary`/`evaluatedAt` block'),
]:
    haystack = proposal if name.startswith('proposal') else audit
    check(name, needle in haystack)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'HV-2 stale-metadata corrective canon-review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'qa_commit={QA_COMMIT}',
    f'proposal_sha256={EXPECTED[PROPOSAL][0]}',
    f'patch_sha256={EXPECTED[PATCH][0]}',
    f'fixture_sha256={EXPECTED[FIXTURE][0]}',
    f'postpatch_canonical_lf_sha256={POSTPATCH_LF_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
