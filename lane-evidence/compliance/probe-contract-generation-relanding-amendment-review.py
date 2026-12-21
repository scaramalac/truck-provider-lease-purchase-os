from pathlib import Path
import hashlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = '4d92831bef4cac651a1322ca4eda361e2eb8239d'
AMEND_COMMIT = '04cc1a41'
PLAN_PATH = 'lane-evidence/product-engineer/relanding-plan-canon-compliance-2026-12-18.md'
OLD_SHA256 = '39f4e05574c4c278cd0bbaac2a3a460c05290a67679b46d0130a737f3827ee8b'
AMENDED_SHA256 = '79389ce8100a068f6acc4e6abec25a070537c99829a262e05101f5668448c793'
AMENDED_BYTES = 9866
AMENDED_LINES = 68
OUT = Path(__file__).resolve().parent / 'contract-generation-relanding-amendment-probe.txt'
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

blob = show(REVIEWED_HEAD, PLAN_PATH)
check('amended plan canonical LF sha256 exact', hashlib.sha256(blob).hexdigest() == AMENDED_SHA256, hashlib.sha256(blob).hexdigest())
check('amended plan byte length exact', len(blob) == AMENDED_BYTES, str(len(blob)))
check('amended plan line count exact', len(blob.decode('utf-8', errors='replace').splitlines()) == AMENDED_LINES, str(len(blob.decode('utf-8', errors='replace').splitlines())))
check('amended plan LF only', b'\r' not in blob, f'cr_bytes={blob.count(bytes([13]))}')
try:
    blob.decode('utf-8')
    utf8_valid = True
except UnicodeDecodeError:
    utf8_valid = False
check('amended plan is not valid UTF-8', not utf8_valid)
check('amended plan contains exactly ten raw cp1252 emdash bytes', blob.count(bytes([0x97])) == 10, str(blob.count(bytes([0x97]))))

old_blob = show(f'{AMEND_COMMIT}^', PLAN_PATH)
check('pre-amendment artifact hash matches reviewed queue artifact', hashlib.sha256(old_blob).hexdigest() == OLD_SHA256, hashlib.sha256(old_blob).hexdigest())
check('amendment commit artifact hash matches current artifact', hashlib.sha256(show(AMEND_COMMIT, PLAN_PATH)).hexdigest() == AMENDED_SHA256)
changed = sorted(x for x in git(['diff', '--name-only', f'{AMEND_COMMIT}^', AMEND_COMMIT]).stdout.decode().splitlines() if x)
check('amendment commit changes only product lane evidence', changed == sorted([PLAN_PATH, 'lane-evidence/product-engineer/heartbeats.md']), ';'.join(changed))
controlled_changed = [p for p in changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in CONTROLLED)]
check('amendment commit touches zero controlled product legal surfaces', not controlled_changed, ';'.join(controlled_changed))
status = git(['diff', '--name-status', f'{AMEND_COMMIT}^', AMEND_COMMIT, '--', PLAN_PATH]).stdout.decode().strip()
check('previously published plan was modified in place', status == 'M\t' + PLAN_PATH, status)
all_pe = git(['ls-tree', '-r', '--name-only', REVIEWED_HEAD, '--', 'lane-evidence/product-engineer']).stdout.decode().splitlines()
check('no separate product relanding supplement artifact exists', not any(('relanding' in p and p != PLAN_PATH) or 'supplement' in p.lower() for p in all_pe), str(len(all_pe)))

positive = [
    ('compliance posture artifact cited', b'contract-generation-relanding-posture-2026-12-18.md'),
    ('byte-identical closure warning absorbed', b'must NOT be treated as a byte-identical closure candidate'),
    ('corrective revision required', b'Corrective revision is required before any re-landing'),
    ('substrate inventory reframed', b'substrate inventory'),
    ('not cherry-pick list declared', b'not a cherry-pick list'),
    ('CGREL-NC-1 present', b'CGREL-NC-1'),
    ('CG-CANON-JSON-1 required', b'CG-CANON-JSON-1'),
    ('UTF-16 ordering required', b'UTF-16 code-unit ordering'),
    ('localeCompare defect named', b'localeCompare'),
    ('canonicalizationVersion required', b'canonicalizationVersion'),
    ('schema-exact self-hash exclusion required', b'schema-exact'),
    ('exact financing election enums present', b'contractor_owned` / `independent_third_party_financing` / `equipment_group_in_house'),
    ('financing election artifact version present', b'tp-lp-040-financing-election-v1'),
    ('contractor affirmation actor fields present', b'actorType`, `actorId`, `method`, `occurredAt`, `evidenceReferenceId'),
    ('spec amendment before implementation rule present', b'requiring Compliance review BEFORE implementation'),
    ('structured related-party facts required', b'structured controlled facts'),
    ('basis points required', b'ownership basis points'),
    ('row canonical hash required', b'row canonical hash'),
    ('manifest tuple exact', b'{artifactId, artifactVersion, artifactSha256, canonicalizationVersion}'),
    ('database-backed probe mandatory', b'database-backed signing-preparation probe'),
    ('immutable evidence binder mandatory', b'immutable evidence-binder artifact store'),
    ('migration rederivation mandatory', b'migration stems, numbering, downstream references, tests, and validation evidence must be re-derived'),
    ('base-spec probe matrix incorporated by reference', b'full probe matrix from the base specification sections 1.4/2.4/3.4/4.4'),
    ('HASH-CG-CANON-REPRO present', b'HASH-CG-CANON-REPRO'),
    ('HASH-CG-KEY-ORDER-STABLE present', b'HASH-CG-KEY-ORDER-STABLE'),
    ('HASH-CG-SELF-EXCLUSION present', b'HASH-CG-SELF-EXCLUSION'),
    ('HASH-CG-MANIFEST-RECOMPUTE present', b'HASH-CG-MANIFEST-RECOMPUTE'),
    ('machine-readable probe evidence mandatory', b'Machine-readable probe evidence with exact commands, exit codes, and artifact hashes is mandatory'),
    ('prose-only evidence rejected', b'prose summaries alone do not count'),
    ('Viktor adversarial review required', b'Viktor adversarial review'),
]
for name, needle in positive:
    check(name, needle in blob)

# The amendment incorporates the base matrix by reference, but exact unit-level probe identifiers remain absent.
absent_probe_ids = [
    'APPLY-C1-CONGRUENCE', 'APPLY-C1-ELECTED', 'APPLY-C1-WALK',
    'SIGN-C2A-GATE', 'SIGN-C2A-APPROVAL-AUDIT', 'PURCH-C2-SCHEDULE',
    'REL-H0-EXACTLY-ONE', 'REL-H0-HASH-TAMPER', 'REL-H0-IN-HOUSE',
    'REL-H0-MANAGEMENT-TEXT', 'REL-H0-UNKNOWN-BLOCKS', 'GEN-C2A-HARDFAIL'
]
for pid in absent_probe_ids:
    check(f'exact base probe id absent: {pid}', pid.encode() not in blob)
check('amendment adds no per-unit machine-readable probe matrix artifact reference', b'probe-matrix.json' not in blob and b'coverage matrix artifact' not in blob)
check('section 3 validation mapping remains prose-only', b'contract-generation applicability/economics suites' in blob and b'HASH-CG-CANON-REPRO' not in blob.split(b'## 4. Known re-landing hazards')[0])

closure = show(REVIEWED_HEAD, 'lane-evidence/atlas/binding-run-closure-record-2026-12-18.md')
check('binding run closure record present', b'49 findings' in closure or b'49' in closure)
check('binding run ended in validator FAIL', b'FAIL' in closure)
cto = git(['log', '--format=%H %s', '--all', '--grep=CIG-004', '-5']).stdout.decode('utf-8', errors='replace')
check('CIG-004 adjudication visible in canon', '73076a6d' in cto or 'certification-immaterial' in cto)
plan_text = blob.decode('utf-8', errors='replace')
check('plan still requires explicit authorization', 'Explicit CTO ruling or owner directive authorizing canon-compliance re-landing' in plan_text)
check('plan does not claim re-landing is now authorized', 're-landing is authorized' not in plan_text and 'now authorized' not in plan_text)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Contract-generation re-landing amendment review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'amend_commit={AMEND_COMMIT}',
    f'amended_sha256={AMENDED_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
