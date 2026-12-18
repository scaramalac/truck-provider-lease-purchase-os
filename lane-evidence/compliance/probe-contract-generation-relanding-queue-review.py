from pathlib import Path
import hashlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = 'eb1d406053224b353b4f42bf2ccce81b02261dcd'
PLAN_COMMIT = 'f27c5e03'
PLAN_PATH = 'lane-evidence/product-engineer/relanding-plan-canon-compliance-2026-12-18.md'
PLAN_SHA256 = '39f4e05574c4c278cd0bbaac2a3a460c05290a67679b46d0130a737f3827ee8b'
PLAN_BYTES = 5997
PLAN_LINES = 54
OUT = Path(__file__).resolve().parent / 'contract-generation-relanding-queue-probe.txt'
CONTROLLED = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github']
REMEDIATION_SOURCE_FILES = [
    'lib/contracts/canonical-json.ts',
    'lib/contracts/canonical-artifacts.ts',
    'lib/contracts/canonical-artifact-store.ts',
    'lib/contracts/completion-facts.ts',
    'lib/actions/canonical-contract-artifacts.ts',
]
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

def text(rev, path):
    return show(rev, path).decode('utf-8', errors='replace')

blob = show(REVIEWED_HEAD, PLAN_PATH)
plan = blob.decode('utf-8')
check('plan canonical LF sha256 exact', hashlib.sha256(blob).hexdigest() == PLAN_SHA256, hashlib.sha256(blob).hexdigest())
check('plan canonical byte length exact', len(blob) == PLAN_BYTES, str(len(blob)))
check('plan line count exact', len(plan.splitlines()) == PLAN_LINES, str(len(plan.splitlines())))
check('plan LF only', b'\r' not in blob, f'cr_bytes={blob.count(bytes([13]))}')

changed = sorted(x for x in git(['diff', '--name-only', f'{PLAN_COMMIT}^', PLAN_COMMIT]).stdout.decode().splitlines() if x)
check('plan commit changes only lane evidence', changed == sorted([PLAN_PATH, 'lane-evidence/product-engineer/heartbeats.md']), ';'.join(changed))
controlled_changed = [p for p in changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in CONTROLLED)]
check('plan commit touches zero controlled product legal surfaces', not controlled_changed, ';'.join(controlled_changed))

positive_needles = [
    ('queue-only status declared', 'queuing document only'),
    ('writes no product bytes declared', 'writes no product bytes'),
    ('implies no authorization declared', 'implies no authorization'),
    ('explicit authorization precondition', 'Explicit CTO ruling or owner directive authorizing canon-compliance re-landing'),
    ('eligibility not authorization recognized', 'eligibility is not authorization'),
    ('violation migration numbers not reserved', 'violation numbers 0248–0254 are NOT reserved'),
    ('migration steward coordination required', 'Migration numbering coordinated with the migration steward'),
    ('fresh rebase precondition', 'Fresh fetch + rebase onto the then-current integration tip'),
    ('base drift merge hazard recognized', 'must merge, not blindly cherry-pick'),
    ('CRLF provenance restriction recognized', 'pin-mandatory CRLF provenance restriction'),
    ('no partial landing promise', 'No re-landing, partial landing, or "harmless" product commit before explicit authorization'),
    ('no repeated-template authorization assumption', 'No assumption that any repeated mission template constitutes authorization'),
]
for name, needle in positive_needles:
    check(name, needle in plan)

source_commits = ['87cb4ec5', 'c9b044fe', 'f2fd1aa0', '4cffc609', 'a532a601', '07415036', '53ae0f70', '9289c4cd', '05e8d5d5', '4325b7ea']
check('ten historical source commits referenced', all(c in plan for c in source_commits), ','.join(c for c in source_commits if c in plan))
check('all referenced historical commits exist', all(git(['cat-file', '-t', c], check_rc=False).stdout.strip() == b'commit' for c in source_commits))
check('plan describes units as referencing preserved source commits', 'references its preserved source commits in integration history' in plan)
check('plan says prior lane evidence validation already exists', 'validation already exists per unit' in plan)

omissions = [
    ('canonicalization profile omitted', 'CG-CANON-JSON-1'),
    ('canonicalization version field omitted', 'canonicalizationVersion'),
    ('localeCompare defect omitted', 'localeCompare'),
    ('required contractor_owned enum omitted', 'contractor_owned'),
    ('required independent financing enum omitted', 'independent_third_party_financing'),
    ('required in-house enum omitted', 'equipment_group_in_house'),
    ('required TP-LP-040 artifact version omitted', 'tp-lp-040-financing-election-v1'),
    ('affirmation actorType field omitted', 'actorType'),
    ('affirmation evidenceReferenceId field omitted', 'evidenceReferenceId'),
    ('structured basisPoints field family omitted', 'basisPoints'),
    ('matrix row canonical hash field omitted', 'rowCanonicalJsonSha256'),
    ('canonical reproduction probe omitted', 'HASH-CG-CANON-REPRO'),
    ('canonical key-order probe omitted', 'HASH-CG-KEY-ORDER-STABLE'),
    ('self-exclusion probe omitted', 'HASH-CG-SELF-EXCLUSION'),
    ('manifest recompute probe omitted', 'HASH-CG-MANIFEST-RECOMPUTE'),
    ('H0 unknown-blocks probe omitted', 'REL-H0-UNKNOWN-BLOCKS'),
    ('generation hard-fail probe omitted', 'GEN-C2A-HARDFAIL'),
    ('nonconformance vocabulary absent', 'nonconform'),
    ('corrective-revision vocabulary absent', 'corrective revision'),
    ('byte-identical reuse warning absent', 'byte-identical'),
]
for name, needle in omissions:
    check(name, needle not in plan)

posture = text(REVIEWED_HEAD, 'lane-evidence/compliance/contract-generation-relanding-posture-2026-12-18.md')
check('binding posture artifact present at reviewed head', 'must **not** be treated as a byte-identical closure candidate' in posture)
check('binding posture requires corrective revision', 'requires corrective revision before any future re-landing' in posture)
check('binding posture requires exact canonical serialization correction', 'implement `CG-CANON-JSON-1` exactly' in posture)
check('binding posture requires structured matrix correction', 'replace narrative related-party matrix fact strings with structured controlled facts' in posture)
check('plan does not cite binding posture artifact', 'contract-generation-relanding-posture-2026-12-18.md' not in plan)
check('plan does not cite canonical hash addendum', 'contract-generation-remediation-canonical-hash-addendum-2026-12-17.md' not in plan)

absent_sources = [p for p in REMEDIATION_SOURCE_FILES if git(['cat-file', '-e', f'{REVIEWED_HEAD}:{p}'], check_rc=False).returncode != 0]
check('historical remediation source files remain absent at reviewed head', absent_sources == REMEDIATION_SOURCE_FILES, f'{len(absent_sources)}/{len(REMEDIATION_SOURCE_FILES)}')
pin = text(REVIEWED_HEAD, 'lane-evidence/cto/pin-ratification-and-authority-designation-2026-12-18.md')
check('pin ratification contains non-authorizations', 'Nothing herein authorizes production activation' in pin and 'weakening of binding-run acceptance criteria' in pin)
check('plan does not claim pin ratification is relanding authorization', 'pin ratification authorizes' not in plan and 'ratified pin authorizes' not in plan)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Contract-generation re-landing queue review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'plan_commit={PLAN_COMMIT}',
    f'plan_sha256={PLAN_SHA256}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
