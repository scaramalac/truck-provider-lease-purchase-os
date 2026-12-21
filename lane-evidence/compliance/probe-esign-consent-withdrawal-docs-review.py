#!/usr/bin/env python3
"""Compact Compliance canon probe for the technical-writer E-SIGN consent-withdrawal documentation repair."""
from pathlib import Path
import csv
import hashlib
import io
import subprocess
import sys
from collections import Counter

ROOT = Path(__file__).resolve().parents[2]
COMMIT = '12edffe56eca133e93119dae8bfbbfe2df4c24c6'
PARENT = '525968afc07b5d4e08d028799f24ffc7d51d64c4'
REVIEWED_HEAD = '192bb762c67e3e0603298f70a7b3a6235bb8403a'
OUT = Path(__file__).resolve().parent / 'esign-consent-withdrawal-docs-canon-probe.txt'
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

def text(rev, path):
    return blob(rev, path).decode('utf-8')

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

expected_hashes = {
    'docs/ARCHITECTURE-CURRENT-STATE.md': ('5cc8804bc2c9893e2fe79156bd26a405155e8296eb8372cacc92ec11dcd55ea5', 29127, 320),
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('2be4e3bbfe3435a26bdb259b69688fb50a529bfe935e1b66ee0188d9c1bb53d6', 26864, 66),
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('92584236b15b3eef44b4777a8fd00592ab6173f312b591179a4cb6a6143f8a18', 134707, 176),
    'lane-evidence/technical-writer/esign-consent-withdrawal-semantics-repair-2026-12-18.md': ('8b6b9af420502bb6f65c358577447d827f954ffd2eee485e3e640904f74ba80f', 8083, 83),
}
for path, (sha, size, lines) in expected_hashes.items():
    data = canon(blob(COMMIT, path))
    check('exact reviewed artifact identity ' + path, hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)

changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', COMMIT]).stdout.decode().splitlines()
check('commit changed exactly three docs plus one lane-evidence artifact', sorted(changed) == sorted(expected_hashes))
forbidden = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'docs/evidence/'))]
check('commit touched no frozen product/evidence surface', not forbidden, ';'.join(forbidden))
numstat = git(['show', '--format=', '--numstat', COMMIT]).stdout.decode().splitlines()
doc_numstat = [line.split('\t') for line in numstat if line.startswith('1\t1\tdocs/')]
check('each documentation file diff is exactly one changed line', len(doc_numstat) == 3)

def csv_rows(rev):
    raw = blob(rev, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').decode('utf-8').replace('\r\n', '\n')
    return list(csv.DictReader(io.StringIO(raw)))
old_row = next(r for r in csv_rows(PARENT) if r['requirement_id'] == 'P11-014')
new_row = next(r for r in csv_rows(COMMIT) if r['requirement_id'] == 'P11-014')
check('P11-014 classification downgraded implemented to partially implemented', old_row['phase12_classification'] == 'Implemented but not independently verified' and new_row['phase12_classification'] == 'Partially implemented')
check('P11-014 release blocker changed no to yes', old_row['release_candidate_blocker'] == 'no' and new_row['release_candidate_blocker'] == 'yes')
check('P11-014 dependency corrected to include 0106', new_row['database_dependencies'].startswith('0106 consent schema plus 0111-0113'))
check('P11-014 implementation states no contractor withdrawal flow', 'no contractor-facing withdrawal action or withdrawal/consequence disclosure is implemented' in new_row['implementation_location'])
check('P11-014 validation limits withdrawn evidence to test inserts', 'test-inserted withdrawn consent' in new_row['associated_tests'] and 'no test exercises an implemented contractor withdrawal flow' in new_row['associated_tests'])
counts = Counter(r['phase12_classification'] for r in csv_rows(COMMIT))
check('writer-reported commit-time classification totals exact', len(csv_rows(COMMIT)) == 175 and counts['Implemented but not independently verified'] == 86 and counts['Partially implemented'] == 50 and counts['Awaiting legal or professional approval'] == 29 and counts['Missing'] == 7 and counts['Blocked by an external dependency'] == 2 and counts['Awaiting management approval'] == 1)
head_row = next(r for r in csv_rows(REVIEWED_HEAD) if r['requirement_id'] == 'P11-014')
check('P11-014 repaired semantics remain present at reviewed head', head_row['implementation_location'] == new_row['implementation_location'] and head_row['phase12_classification'] == 'Partially implemented' and head_row['release_candidate_blocker'] == 'yes')

mig106 = text(REVIEWED_HEAD, 'db/migrations/0106_legal_workflow_foundation.sql')
check('0106 schema permits granted withdrawn expired consent actions', "action text not null check (action in ('granted','withdrawn','expired'))" in mig106)
check('0106 schema installs append-only consent trigger', 'create trigger electronic_consent_records_append_only' in mig106 and 'before update or delete on electronic_consent_records' in mig106)
mig224 = text(REVIEWED_HEAD, 'db/migrations/0224_contractor_signature_write_isolation.sql')
check('controlled contractor consent function inserts granted only', "'granted', 'typed_name_plus_separate_checkboxes', true" in mig224)
check('database consent enforcement requires latest granted confirmed consent', "if v_consent_action is distinct from 'granted' or v_consent_intent is not true" in mig224)
actions = text(REVIEWED_HEAD, 'lib/actions/legal-workflow.ts')
check('contractor-facing legal action grants consent', 'export async function grantElectronicConsentAction' in actions)
check('contractor-facing legal actions contain no withdrawal action', 'withdrawElectronicConsent' not in actions and 'withdrawConsent' not in actions)
service = text(REVIEWED_HEAD, 'lib/legal-workflow/signature-service.ts')
check('signature service envelope path requires granted confirmed consent', "consent.rows[0]?.action !== 'granted' || consent.rows[0]?.intent_confirmed !== true" in service)
check('signature service package-intent path requires granted confirmed consent', service.count('current affirmative electronic signature consent and intent are required') >= 2)
unit = text(REVIEWED_HEAD, 'tests/unit/signature-service.test.ts')
e2e = text(REVIEWED_HEAD, 'tests/e2e/legal-signing.spec.ts')
check('unit test creates withdrawn consent by direct fixture insert', "action,consent_method" in unit and "'withdrawn','test_setup_withdrawal'" in unit)
check('e2e tests create withdrawn consent by direct fixture inserts', e2e.count("'withdrawn','test_setup_withdrawal'") >= 2)
portal = text(REVIEWED_HEAD, 'app/portal/agreements/page.tsx')
check('contractor portal exposes grant form but no withdrawal control', 'action={grantElectronicConsentAction}' in portal and 'withdraw' not in portal.lower())
design = text(REVIEWED_HEAD, 'docs/PHASE11_ARCHITECTURE.md')
privacy = text(REVIEWED_HEAD, 'docs/contractor-data-privacy-spec.md')
check('design intent includes consent withdrawal', 'versioned consent, withdrawal, method and evidence' in design)
check('privacy spec requires withdrawal consequence language', 'withdrawal operational consequences' in privacy and 'ESIGN Act consent-withdrawal requirements' in privacy)
arch = text(REVIEWED_HEAD, 'docs/ARCHITECTURE-CURRENT-STATE.md')
check('architecture current-state boundary now includes missing withdrawal flow', 'contractor-facing E-SIGN consent withdrawal flow/disclosure' in arch)

artifact = text(COMMIT, 'lane-evidence/technical-writer/esign-consent-withdrawal-semantics-repair-2026-12-18.md')
check('writer artifact expressly disclaims certification/pin/hash/green-run claims', 'makes no certification, pin, hash-of-evidence, production-readiness, or green-run claim' in artifact)
check('writer artifact correctly characterizes downgrade not promotion', 'documentation-truth downgrade' in artifact and 'not scope inflation, a readiness promotion' in artifact)
check('writer artifact requests interim manual documentation review', 'explicitly requests interim manual documentation review' in artifact)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'E-SIGN consent-withdrawal documentation canon compact probe',
    f'reviewed_commit={COMMIT}',
    f'reviewed_head={REVIEWED_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_bytes(('\n'.join(lines) + '\n').encode('utf-8'))
print('\n'.join(lines))
sys.exit(1 if failed else 0)
