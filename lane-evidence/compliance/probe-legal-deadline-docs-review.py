#!/usr/bin/env python3
"""Compact Compliance canon probe for the legal deadline engine documentation-semantics repair."""
from pathlib import Path
import csv
import hashlib
import io
import json
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'legal-deadline-docs-canon-probe.txt'
COMMIT = '3b7eacf80b964d970cd1283b22caa2c792059e7d'
PARENT = 'd99fe66f6f0521b9db9f5f97327241d1f43a187a'
REVIEWED_HEAD = 'f2cebeffe281e222141bafe1928db3c1a41cb511'
ARTIFACT = 'lane-evidence/technical-writer/legal-deadline-engine-semantics-repair-2026-12-18.md'
checks = []

def git(args, check=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def blob(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

def canon(data):
    return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')

def text_at(rev, path):
    return blob(rev, path).decode('utf-8')

def work_text(path):
    return (ROOT / path).read_text(encoding='utf-8')

def check(name, ok):
    checks.append((name, bool(ok)))

def contains(name, haystack, needles):
    check(name, all(n in haystack for n in needles))

def csv_rows(rev):
    raw = blob(rev, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').decode('utf-8').replace('\r\n', '\n')
    return list(csv.DictReader(io.StringIO(raw)))

def row_at(rev, requirement_id='P11-031'):
    return next(r for r in csv_rows(rev) if r['requirement_id'] == requirement_id)

def counts(rev):
    rows = csv_rows(rev)
    return (len(rows),
            sum(r['phase12_classification'] == 'Implemented but not independently verified' for r in rows),
            sum(r['phase12_classification'] == 'Partially implemented' for r in rows),
            sum(r['phase12_classification'] == 'Missing' for r in rows))

# Commit identity, exact artifact identity, and controlled-surface scope.
ident = git(['show', '-s', '--format=%H%n%P%n%s', COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact', ident == [COMMIT, PARENT, 'docs(technical-writer): correct legal deadline engine semantics'])
changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set', changed == [
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',
    ARTIFACT,
])
controlled = ('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/')
check('commit touched no controlled product/legal implementation surface', not any(p.startswith(controlled) for p in changed))
expected_hashes = {
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('dbd865a416ff4b9d3fede96b80dc7e0baee3b874e3bdecbce03dc6281fee307d', 48858, 66),
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('56f97f606fc734f9acf3447420dd5084fa72369726d5086dc062f1029dbe1a1b', 167042, 176),
    ARTIFACT: ('c0b7c003496595da2b68be4f5ab552b8aabd7b253bd99512843c8f3b6c30bf7b', 8652, 88),
}
for path, (sha, size, lines) in expected_hashes.items():
    data = canon(blob(COMMIT, path))
    check(f'exact canonical identity {Path(path).name}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)
check('aggregate counts unchanged exact', counts(PARENT) == counts(COMMIT) == (175, 84, 54, 5))
check('P11-031 row unchanged at reviewed head', row_at(COMMIT) == row_at('HEAD'))
row = row_at(COMMIT)
check('row remains missing and release blocking', row['phase12_classification'] == 'Missing' and row['release_candidate_blocker'] == 'yes')
contains('row carries schema absence and adjacent-boundary semantics', row['implementation_location'], [
    'workflow/required-document links',
    'free-text `deadline_type`',
    'due_at timestamptz',
    'open/met/overdue/waived_not_permitted/cancelled',
    'no migration, seed, service, route, job, or test inserts, updates, or computes a row',
    'structurally zero in ordinary application operation',
    'pending counsel-approved deadline matrix` for all 49 documents',
    'only Insurance Elections and Certificates',
    'Adjacent non-engine behavior exists',
    'None of these adjacent paths instantiates `legal_deadlines`',
])
contains('row carries missing engine capabilities', row['remaining_defects'], [
    'Counsel-approved legal deadline matrix',
    'effective-dated calculation',
    'jurisdiction/timezone rules',
    'writer/scheduler',
    'automatic met/overdue transitions',
    'escalation',
    'blocking behavior',
    'expiration/renewal automation',
    'contractor visibility',
    'evidence integrity',
])

# Exact legal_deadlines schema and occurrence boundary.
m106 = work_text('db/migrations/0106_legal_workflow_foundation.sql')
contains('0106 legal_deadlines schema shape exact', m106, [
    'create table legal_deadlines (',
    'workflow_instance_id uuid not null',
    'required_document_instance_id uuid',
    'deadline_type text not null',
    'due_at timestamptz not null',
    "status text not null default 'open' check (status in ('open','met','overdue','waived_not_permitted','cancelled'))",
    'blocking boolean not null default false',
    "evidence jsonb not null default '{}'::jsonb",
    'foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id)',
    'foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id)',
    'create index legal_deadlines_org_due_idx on legal_deadlines(organization_id,due_at,status)',
    "'legal_document_delivery_records','legal_deadlines','legal_workflow_events'",
])
page = work_text('app/(authenticated)/legal-workflows/page.tsx')
contains('legal-workflows page only counts open legal deadlines', page, [
    "(select count(*)::text from legal_deadlines where organization_id=$1 and status='open') \"openDeadlines\"",
    'deadline engine foundation present',
])
check('legal-workflows page has no deadline queue/detail surface', 'legal_deadlines' in page and 'deadline queue' not in page.lower() and '/legal-deadlines' not in page)
occurrences = []
for base in ['app', 'lib', 'db', 'tests', 'scripts', 'legal-package']:
    root = ROOT / base
    if not root.exists():
        continue
    for p in root.rglob('*'):
        if p.is_file() and p.suffix in {'.ts', '.tsx', '.js', '.jsx', '.sql', '.json', '.mjs'}:
            txt = p.read_text(encoding='utf-8', errors='ignore')
            if 'legal_deadlines' in txt:
                occurrences.append(str(p.relative_to(ROOT)).replace('\\', '/'))
check('legal_deadlines occurs only in foundation migration and command-center count', sorted(set(occurrences)) == sorted(['db/migrations/0106_legal_workflow_foundation.sql', 'app/(authenticated)/legal-workflows/page.tsx']))

# Manifest posture.
manifest = json.loads(work_text('legal-package/phase11-legal-document-manifest.json'))
entries = manifest.get('documents') or manifest.get('entries') or []
check('manifest entry count exactly 49', len(entries) == 49)
check('all 49 legal deadlines pending counsel matrix', sum(e.get('legalDeadline') == 'pending counsel-approved deadline matrix' for e in entries) == 49)
check('48 expiration values pending and one insurance tracked', sum(e.get('expirationRequirement') == 'not currently specified; pending legal retention/deadline matrix' for e in entries) == 48 and sum(e.get('expirationRequirement') == 'insurance/policy expiration must be tracked' for e in entries) == 1)
insurance = next((e for e in entries if e.get('slug') == 'insurance-elections-certificates'), {})
check('insurance entry is the expiration-tracking exception', insurance.get('title') == 'Insurance Elections and Certificates' and insurance.get('expirationRequirement') == 'insurance/policy expiration must be tracked')

# Adjacent contract deadline input/rendering behavior.
field_dictionary = work_text('lib/contracts/field-dictionary.ts')
rendering = work_text('lib/contracts/rendering.ts')
contains('contract deadline input validation exact adjacent behavior', field_dictionary, [
    'contractualDeadlines are required',
    "['payment_due','title_submission_deadline','escrow_refund_deadline']",
    'requires key, ISO date, and description',
])
contains('rendering carries deadlines as document text', rendering, [
    'const deadlines = payload.contractualDeadlines.map',
    'Contractual deadlines: ${deadlines}.',
])

# Adjacent escrow refund tracking behavior.
escrow = work_text('lib/actions/escrow.ts')
m40 = work_text('db/migrations/0040_settlement_escrow_operational_accounting.sql')
reserves_page = work_text('app/(authenticated)/escrow-reserves/page.tsx')
kpi_page = work_text('app/(authenticated)/operating-kpis/page.tsx')
kpi = work_text('lib/kpi.ts')
contains('escrow closure computes 30/45 day dates on escrow_accounts', escrow + '\n' + m40, [
    'internal_refund_due_date date',
    'legal_refund_due_date date',
    'addDaysIso(terminationDate, 30)',
    'addDaysIso(terminationDate, 45)',
    "refund_status='pending'",
])
contains('escrow refund visibility exists in UI and KPI surfaces', reserves_page + '\n' + kpi_page + '\n' + kpi, [
    'Overdue refunds',
    'internal_refund_due_date',
    'legal_refund_due_date',
    'escrow_refund_cycle_days',
    'overdue_accounts',
])

# Adjacent nonlegal workflow/tax machinery.
tax = work_text('lib/ancillary/tax-deadline-notifications.ts')
governance = work_text('lib/actions/governance.ts')
contains('ancillary tax deadline notifications are separate nonlegal machinery', tax, [
    'insert into notifications',
    'Ancillary tax/permit deadline',
    'Synthetic filing deadline',
])
contains('operational workflow deadlines are separate nonlegal machinery', governance, [
    'workflow_instances',
    'deadline_at',
    'Workflow assigned',
])

# Adjacent tests exist; direct legal deadline engine tests absent by occurrence boundary.
contract_gen_test = work_text('tests/unit/contract-generation.test.ts')
contract_render_test = work_text('tests/unit/contract-rendering.test.ts')
escrow_e2e = work_text('tests/e2e/settlement-escrow.spec.ts')
kpi_test = work_text('tests/unit/kpi-operating-calculations.test.ts')
recipient_test = work_text('tests/unit/recipient-resolution-cutover.test.ts')
contains('contract generation/rendering adjacent tests exist', contract_gen_test + '\n' + contract_render_test, [
    'contractualDeadlines are required',
    'payment_due',
    'title_submission_deadline',
    'escrow_refund_deadline',
])
contains('escrow/KPI/tax adjacent tests exist', escrow_e2e + '\n' + kpi_test + '\n' + recipient_test, [
    'Start termination refund',
    'escrow_refund_cycle_days',
    'creates ancillary deadline notifications only for governed recipients',
])
check('settlement escrow e2e does not assert exact 30/45 date strings', '2026-02-14' not in escrow_e2e and '2026-03-01' not in escrow_e2e)
check('no direct legal deadline engine test occurrence', not any(p.startswith('tests/') for p in occurrences))

# Artifact self-report and newline-provenance facts.
art = text_at(COMMIT, ARTIFACT)
contains('technical-writer artifact records principal semantic findings', art, [
    'no migration, seed, service, route, job, or test inserts, updates, or computes a `legal_deadlines` row',
    'deadline engine foundation present',
    'all 49 manifest entries still say `pending counsel-approved deadline matrix`',
    '48 say expiration is not currently specified',
    'Insurance Elections and Certificates alone says insurance/policy expiration must be tracked',
    '30/45-day refund dates on `escrow_accounts`',
    'separate nonlegal deadline/notification machinery',
    'No committed test covers legal deadline calculation, jurisdiction/timezone behavior',
])
contains('technical-writer artifact records validation claims', art, [
    'passed, 31/31 tests',
    'passed: 175 requirements',
    '84 implemented-not-independently-verified, 54 partially implemented, and 5 missing',
    'uniform CRLF',
])
md_blob = blob(COMMIT, 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
csv_blob = blob(COMMIT, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv')
check('committed markdown blob is LF-only despite artifact CRLF wording', md_blob.count(b'\r\n') == 0 and md_blob.count(b'\n') == 66)
check('committed CSV blob is uniform CRLF', csv_blob.count(b'\r\n') == 176 and csv_blob.count(b'\r') == 176)
check('newline validation claim lacks committed-blob/worktree distinction', 'working tree' not in art.lower() and 'committed blob' not in art.lower())

passed = sum(1 for _, ok in checks if ok)
lines = [
    'legal deadline engine documentation canon compact probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
failed = [n for n, ok in checks if not ok]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n}' for n in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
