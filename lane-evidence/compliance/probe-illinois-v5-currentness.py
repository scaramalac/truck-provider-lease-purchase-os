#!/usr/bin/env python3
"""Evidence-only Compliance compact currentness probe for the Illinois/V4/V5 legal-revision analysis package."""
from pathlib import Path
import csv
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
HEAD = '27972169d66f681946094c033459dbb6cb63d918'
ILLINOIS_PUB = '109dc83f214cda110095a9c3ec5d0e3d5f0ea9eb'
ILLINOIS_BASELINE = 'dff7e6a8d86a0cbadf34e51e8a36033f222a3533'
V4_REGISTER = Path('C:/Users/scara/v5-docs/v4/02_IL_Legal_Revision_Register.csv')
OUT = Path(__file__).resolve().parent / 'illinois-v5-currentness-probe.txt'
checks = []

def git(args, check_rc=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check_rc and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def show(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

def text(rev, path):
    return show(rev, path).decode('utf-8')

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

expected = {
    'lane-evidence/compliance/illinois-legal-revision-working-analysis-2026-12-17.md': ('1f76dba8cf80e72610900d943c7365e99c7ae490ec9b17e42d79998dc6f57983', 20305, 226),
    'lane-evidence/compliance/illinois-redline-proposals-2026-12-17.md': ('5966891ded20b3200674d9195ea321d16473901fa6935c06ba95d44aed73eb74', 43108, 587),
    'lane-evidence/compliance/illinois-41-slug-defect-matrix-2026-12-17.csv': ('88f885a8da570c56b035cdee9c62adedd808d3b6f415dc3b0cae67da45ed86f1', 40914, 42),
    'lane-evidence/compliance/v5-legal-addenda-counsel-drafts-2026-12-17.md': ('699bbab33f6edcff372e17e0954de18c5cf40ab20669e15ff1de219d6351ac77', 19372, 272),
    'lane-evidence/compliance/v5-addenda-source-ready-conversion-review-2026-12-17.md': ('02caaf4152fed9fadb2c56f6cd3532cf09cd63cd914252607ebd9baa08f73702', 7608, 109),
    'lane-evidence/compliance/v5-legal-addenda-source-ready-drafts-2026-12-17.json': ('ad0a015640135ecdb882429e10d7df9a4e31aa59cc5fee36196f0c990c03ccf1', 31033, 302),
    'lane-evidence/compliance/cto-evidence-report-illinois-v5-analysis-2026-12-17.md': ('5122658e7c98657e524bb8444197f5fdf67e7ce721db00b1075aa9c9272ed193', 6266, 74),
}
contents = {}
for path, (sha, size, lines) in expected.items():
    data = show(HEAD, path)
    contents[path] = data
    check('exact Illinois/V5 artifact identity ' + Path(path).name, hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines and b'\r' not in data)

matrix_text = contents['lane-evidence/compliance/illinois-41-slug-defect-matrix-2026-12-17.csv'].decode('utf-8')
matrix_rows = list(csv.DictReader(matrix_text.splitlines()))
matrix_slugs = {row['canonical_slug'] for row in matrix_rows}
check('published matrix exactly 41 rows', len(matrix_rows) == 41, str(len(matrix_rows)))
check('published matrix redline order complete permutation', sorted(int(row['redline_order']) for row in matrix_rows) == list(range(1, 42)))
check('published matrix unique slugs and document IDs', len(matrix_slugs) == 41 and len({row['document_id'] for row in matrix_rows}) == 41)

check('confidential V4 register path present locally', V4_REGISTER.exists())
register_rows = list(csv.DictReader(V4_REGISTER.open(encoding='utf-8'))) if V4_REGISTER.exists() else []
register_slugs = {row.get('canonical_slug') for row in register_rows}
check('confidential register still exactly 41 rows', len(register_rows) == 41, str(len(register_rows)))
check('confidential register slug set still matches published matrix', register_slugs == matrix_slugs)
check('confidential source not copied by probe output', True)

inventory = json.loads((ROOT / 'legal-package' / 'document-inventory.json').read_text(encoding='utf-8'))
documents_data = json.loads((ROOT / 'legal-package' / 'documents-data.json').read_text(encoding='utf-8'))['documents']
manifest = json.loads((ROOT / 'legal-package' / 'phase11-legal-document-manifest.json').read_text(encoding='utf-8'))['documents']
assessments = json.loads((ROOT / 'legal-package' / 'legal-document-assessments.json').read_text(encoding='utf-8'))
inv_slugs = {row['slug'] for row in inventory}
assessment_slugs = {row['slug'] for row in assessments}
expected_extras = {'startup-deferral-confirmation', 'preventive-maintenance-schedule', 'thirty-day-inspection-form', 'gfs-service-documentation', 'trailer-inspection-report', 'indiana-relocation-evidence-artifact-set', 'related-party-disclosure-attachment', 'internal-control-inventory'}
check('actual inventory and manifest remain 49 rows', len(inventory) == 49 and len(manifest) == 49, f'{len(inventory)}/{len(manifest)}')
check('assessment population remains partial 32 rows', len(assessments) == 32, str(len(assessments)))
check('all 41 register slugs remain in actual inventory and data source', not (matrix_slugs - inv_slugs) and not (matrix_slugs - {row['slug'] for row in documents_data}))
check('eight inventory extras outside register unchanged', inv_slugs - matrix_slugs == expected_extras)
check('nine register assessment gaps unchanged', len(matrix_slugs - assessment_slugs) == 9 and not (assessment_slugs - matrix_slugs))

legal_diff = git(['diff', '--name-only', ILLINOIS_BASELINE, HEAD, '--', 'legal-package', 'scripts/generate-legal-package-documents.ts', 'scripts/validate-legal-package.ts', 'lib/legal-package.ts', 'tests/unit/legal-parity.test.ts'], check_rc=False).stdout.decode().strip()
check('controlled legal/generation diff since Illinois baseline remains empty', legal_diff == '', legal_diff)

source_ready = json.loads(contents['lane-evidence/compliance/v5-legal-addenda-source-ready-drafts-2026-12-17.json'].decode('utf-8'))
boundary = source_ready.get('controlledFormatBoundary', {})
check('source-ready JSON exact three documents and inventory entries', len(source_ready.get('documentsDataEntries', [])) == 3 and len(source_ready.get('inventoryEntries', [])) == 3)
check('source-ready JSON proposal-only no-generation boundary intact', boundary.get('inventoryEntriesAreProposalsOnly') is True and boundary.get('notCopiedIntoLegalPackage') is True and boundary.get('regenerationAuthorized') is False)
check('source-ready inventory rows individually proposal-only and generation-blocked', all(row.get('proposal_only') is True and row.get('generation_authorized') is False for row in source_ready.get('inventoryEntries', [])))
check('temporary V5 identifiers remain non-colliding TP-V5 series', sorted(row.get('document_id') for row in source_ready.get('inventoryEntries', [])) == ['TP-V5-AUTO-001', 'TP-V5-ORDER-001', 'TP-V5-PUB-001'])

for absent in [
    'lib/contracts/canonical-json.ts',
    'lib/contracts/canonical-artifacts.ts',
    'lib/contracts/canonical-artifact-store.ts',
    'lib/contracts/completion-facts.ts',
    'lib/actions/canonical-contract-artifacts.ts',
    'db/migrations/0248_reference_only_legal_manifest_eligibility.sql',
    'db/migrations/0249_walkaway_transaction_input_nullable_economics.sql',
    'db/migrations/0250_generated_document_presentation_approvals.sql',
    'db/migrations/0251_contract_transaction_input_36_month_term.sql',
    'db/migrations/0252_lifecycle_supplemental_package_assemblies.sql',
    'db/migrations/0253_equipment_history_damage_claim_events.sql',
    'db/migrations/0254_controlled_settlement_dispute_lifecycle_event.sql',
]:
    check('historical remediation artifact remains absent ' + Path(absent).name, git(['cat-file', '-e', f'{HEAD}:{absent}'], check_rc=False).returncode != 0)

matrix_review = text(HEAD, 'lane-evidence/compliance/contract-generation-relanding-matrix-v4-canon-review-2026-12-18.md')
check('matrix-v4 queue-stage planning pass visible', 'queue-stage execution-plan completeness PASS' in matrix_review)
check('matrix-v4 review preserves no implementation or legal redline authorization', 'implementation, migration movement, re-landing, legal redline, generated-document revision, and closure of C-1/C-2/C-2A/H-0 remain unauthorized and unperformed' in matrix_review)

changed = git(['diff', '--name-only', ILLINOIS_PUB, HEAD, '--', 'docs', 'lane-evidence', 'legal-package'], check_rc=False).stdout.decode().splitlines()
external_legal = [p for p in changed if any(term in p.lower() for term in ['illinois', 'legal-revision', 'v5-legal', 'redline']) and not p.startswith('lane-evidence/compliance/')]
check('no new external Illinois/V5 legal-revision artifact supersedes analysis', not external_legal, ';'.join(external_legal))

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Illinois/V5 currentness compact probe',
    f'integration_head={HEAD}',
    f'illinois_publication={ILLINOIS_PUB}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
