from pathlib import Path
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'lane-evidence' / 'compliance'
errors = []
stats = {}

def fail(message: str) -> None:
    errors.append(message)

def read(name: str) -> str:
    path = OUT / name
    if not path.exists():
        fail(f'missing artifact {name}')
        return ''
    return path.read_text(encoding='utf-8')

probe_exit = (OUT / 'v5-golden-fixture-canon-probe-exit.txt').read_text(encoding='utf-8').strip() if (OUT / 'v5-golden-fixture-canon-probe-exit.txt').exists() else 'missing'
stats['independent_probe_exit'] = probe_exit
if probe_exit != '0':
    fail('independent fixture canon probe exit is not 0')
try:
    probe = json.loads(read('v5-golden-fixture-canon-probe.txt'))
    stats['independent_probe_summary'] = probe.get('summary')
    if probe.get('summary') != {'total': 36, 'passed': 36, 'failed': 0}:
        fail('independent probe summary is not 36/36 passed')
    if probe.get('confidential_oracle_values_copied') is not False:
        fail('independent probe does not affirm confidential_oracle_values_copied=false')
    if probe.get('reference_fixture', {}).get('case_count') != 12:
        fail('independent probe reference case count is not 12')
    if probe.get('golden_fixture_spec', {}).get('numbered_item_count') != 12:
        fail('independent probe golden item count is not 12')
except json.JSONDecodeError:
    fail('independent probe output is not valid JSON')

official_exit = (OUT / 'v5-reference-fixture-official-validation-exit.txt').read_text(encoding='utf-8').strip() if (OUT / 'v5-reference-fixture-official-validation-exit.txt').exists() else 'missing'
stats['official_validation_exit'] = official_exit
if official_exit != '0':
    fail('official reference fixture validation exit is not 0')
official_text = read('v5-reference-fixture-official-validation.txt')
for phrase in ['"status": "valid"', '"caseCount": 12', '"itemCount": 12', '"syntheticOnly": true']:
    if phrase not in official_text:
        fail(f'official validation output missing {phrase}')

harness_exit = read('v5-golden-fixture-harness-test-exit.txt').strip()
stats['harness_test_exit'] = harness_exit
if harness_exit != 'inconclusive-terminated-host-saturation':
    fail('harness host execution is not recorded as inconclusive-terminated-host-saturation')
if 'inconclusive' not in read('v5-golden-fixture-harness-test-inconclusive.txt'):
    fail('harness inconclusive note missing')

review = read('v5-golden-fixture-canon-review-2026-12-17.md')
normalized_review = review.replace('**', '').lower()
for required in [
    'GFI-R1', 'GFI-R2', 'GFI-R3', 'GFI-R4', 'GFI-R5', 'GFI-R6',
    '36/36 checks passed',
    'do not close the contract-generation canon track',
    'not yet binding domain correctness evidence',
    'regeneration prohibition remains active',
    'inconclusive, not a failure and not a pass',
]:
    if required.lower() not in normalized_review:
        fail(f'review missing required content: {required}')

for artifact_name, text in [
    ('review', review),
    ('independent probe output', read('v5-golden-fixture-canon-probe.txt')),
    ('probe script', read('probe-v5-golden-fixture-canon.py')),
]:
    for forbidden in [
        '$249', '$699', '$1,495', '$2,995', '$5,995', '87.5%', '99,500', '19,900',
        '1559100', '18709200', '20149200', 'HS-A091', 'HS-A100', '80% developer', '20% HaulStrata',
    ]:
        if forbidden in text:
            fail(f'{artifact_name} appears to expose confidential oracle/commercial value: {forbidden}')

status = subprocess.run(
    ['git', 'status', '--porcelain', '--', 'lib', 'app', 'db', 'scripts', 'tests', 'legal-package', 'package.json'],
    cwd=ROOT,
    text=True,
    capture_output=True,
    check=False,
)
stats['product_source_status_lines'] = len([line for line in status.stdout.splitlines() if line.strip()])
if status.returncode != 0:
    fail('git status for product source paths failed')
elif status.stdout.strip():
    fail('product source paths have local modifications or untracked files: ' + status.stdout.strip().replace('\n', '; '))

print('V5 fixture canon review validation')
for key in sorted(stats):
    print(f'{key}: {stats[key]}')
print(f'errors: {len(errors)}')
for error in errors:
    print('ERROR: ' + error)
sys.exit(1 if errors else 0)
