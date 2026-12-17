from pathlib import Path
import csv
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'lane-evidence' / 'compliance'
errors = []
stats = {}

def fail(message: str) -> None:
    errors.append(message)

def read_text(name: str) -> str:
    path = OUT / name
    if not path.exists():
        fail(f'missing artifact: {name}')
        return ''
    return path.read_text(encoding='utf-8')

matrix_path = OUT / 'illinois-41-slug-defect-matrix-2026-12-17.csv'
scan_path = OUT / 'illinois-source-scan-2026-12-17.json'
analysis_path = OUT / 'illinois-legal-revision-working-analysis-2026-12-17.md'
redlines_path = OUT / 'illinois-redline-proposals-2026-12-17.md'
addenda_path = OUT / 'v5-legal-addenda-counsel-drafts-2026-12-17.md'

if not matrix_path.exists():
    fail('missing matrix CSV')
    rows = []
else:
    rows = list(csv.DictReader(matrix_path.open(encoding='utf-8')))

stats['matrix_rows'] = len(rows)
if len(rows) != 41:
    fail(f'matrix row count {len(rows)}; expected 41')

orders = sorted(int(row['redline_order']) for row in rows) if rows else []
if orders != list(range(1, 42)):
    fail('matrix redline_order is not a complete 1..41 permutation')

ids = [row['document_id'] for row in rows]
slugs = [row['canonical_slug'] for row in rows]
if len(set(ids)) != len(ids):
    fail('duplicate document_id in matrix')
if len(set(slugs)) != len(slugs):
    fail('duplicate canonical_slug in matrix')
if not all(re.fullmatch(r'TP-LP-0(?:0[1-9]|[1-3][0-9]|4[01])', row['document_id']) for row in rows):
    fail('matrix contains document_id outside TP-LP-001..041')
if not all(row['register_status'].startswith('DRAFT CHANGE REQUIRED') for row in rows):
    fail('not every matrix row preserves DRAFT CHANGE REQUIRED register status')

allowed = {'direct', 'indirect', 'none'}
for key in ['c1_applicability_impact', 'c2_economics_impact', 'c2a_unresolved_blank_impact', 'h0_related_party_impact']:
    bad = sorted({row[key] for row in rows if row[key] not in allowed})
    if bad:
        fail(f'{key} has invalid values {bad}')

scan = json.loads(scan_path.read_text(encoding='utf-8')) if scan_path.exists() else {}
stats['scan_register_rows'] = scan.get('register_rows')
stats['scan_inventory_rows'] = scan.get('inventory_rows')
if scan.get('register_rows') != 41:
    fail('scan register_rows is not 41')
if scan.get('inventory_rows') != 49:
    fail('scan inventory_rows is not 49')
if scan.get('assessment_rows') != 32:
    fail('scan assessment_rows is not 32')
if len(scan.get('register_slugs_missing_from_assessments') or []) != 9:
    fail('scan does not report exactly 9 register slugs missing from assessments')
if scan.get('assessment_slugs_outside_41_register'):
    fail('scan reports assessment slugs outside the 41-row register')
if scan.get('register_slugs_missing_from_inventory'):
    fail('scan reports register slugs missing from inventory')
extras = scan.get('inventory_slugs_outside_41_register') or []
stats['inventory_extra_count'] = len(extras)
stats['assessment_present_count'] = sum(1 for row in rows if row.get('assessment_present') == 'True')
if stats['assessment_present_count'] != 32:
    fail('matrix does not carry exactly 32 assessment-present rows')
if len(extras) != 8:
    fail(f'expected 8 inventory extras outside register, got {len(extras)}')
if scan.get('confidential_source_copied') is not False:
    fail('scan does not affirm confidential_source_copied=false')
current_head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
stats['current_checkout_head'] = current_head
if scan.get('workspace_head') != current_head:
    fail('scan workspace head does not match current pre-commit checkout')

matrix_slugs = set(slugs)
redline_text = read_text(redlines_path.name)
headings = re.findall(r'^### (\d\d) — (TP-LP-\d{3}) `([^`]+)`', redline_text, flags=re.M)
stats['redline_heading_count'] = len(headings)
if len(headings) != 41:
    fail(f'redline heading count {len(headings)}; expected 41')
if [int(item[0]) for item in headings] != list(range(1, 42)):
    fail('redline proposal headings are not ordered 01..41')
if set(item[2] for item in headings) != matrix_slugs:
    fail('redline proposal slug set does not match matrix')
matrix_sequence = [row['canonical_slug'] for row in sorted(rows, key=lambda item: int(item['redline_order']))]
heading_sequence = [item[2] for item in sorted(headings, key=lambda item: int(item[0]))]
if heading_sequence != matrix_sequence:
    fail('redline proposal order does not match matrix redline_order sequence')
if 'NOT SOURCE MODIFICATION' not in redline_text or 'canon-compliance repair' not in redline_text:
    fail('redline proposal lacks no-source-modification/canon-repair constraint')
for shared in ['CL-1', 'CL-3', 'CL-4', 'CL-5', 'CL-6', 'CL-7', 'CL-8', 'CL-9']:
    if shared not in redline_text:
        fail(f'missing shared clause {shared}')

analysis_text = read_text(analysis_path.name)
for phrase in [
    'No legal source file, generated HTML/DOCX/PDF, migration, test, seed, or product code was modified',
    'The 41 register slugs reconcile one-for-one',
    'TP-LP-042 through TP-LP-049',
    'authorization to modify or regenerate source',
]:
    if phrase not in analysis_text:
        fail(f'analysis missing required phrase: {phrase[:60]}')

addenda_text = read_text(addenda_path.name)
stats['v5_document_id_count'] = len(set(re.findall(r'TP-V5-[A-Z]+-\d{3}', addenda_text)))
for required in [
    'TP-V5-AUTO-001',
    'TP-V5-ORDER-001',
    'TP-V5-PUB-001',
    'DRAFTS FOR COUNSEL',
    'TP-LP-042 through TP-LP-049 are already occupied',
    'One verified external business effect',
    'Affiliation, payment, referral fees or marketplace status must not influence intelligence scores',
]:
    if required not in addenda_text:
        fail(f'v5 addenda missing required content: {required[:70]}')
for forbidden in [
    '$249', '$699', '$1,495', '$2,995', '$5,995', '80% developer', '20% HaulStrata',
    'HS-A091', 'HS-A092', 'HS-A093', 'HS-A094', 'HS-A095', 'HS-A096', 'HS-A097', 'HS-A098', 'HS-A099', 'HS-A100',
]:
    if forbidden in addenda_text:
        fail(f'v5 addenda appears to copy confidential commercial detail: {forbidden}')

status = subprocess.run(
    ['git', 'status', '--porcelain', '--', 'legal-package', 'scripts/generate-legal-package-documents.ts', 'scripts/validate-legal-package.ts', 'lib/legal-package.ts', 'tests/unit/legal-parity.test.ts'],
    cwd=ROOT,
    text=True,
    capture_output=True,
    check=False,
)
stats['controlled_source_status_lines'] = len([line for line in status.stdout.splitlines() if line.strip()])
if status.returncode != 0:
    fail('git status for controlled legal paths failed')
elif status.stdout.strip():
    fail('controlled legal/product source paths have local modifications or untracked files: ' + status.stdout.strip().replace('\n', '; '))

for path in [matrix_path, scan_path, analysis_path, redlines_path, addenda_path]:
    if path.exists():
        stats[f'{path.name}_bytes'] = path.stat().st_size

print('Illinois/V5 artifact structural validation')
for key in sorted(stats):
    print(f'{key}: {stats[key]}')
print(f'errors: {len(errors)}')
for error in errors:
    print('ERROR: ' + error)
sys.exit(1 if errors else 0)
