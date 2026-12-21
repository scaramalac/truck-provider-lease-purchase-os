from pathlib import Path
import json
import sys

p = Path(__file__).resolve().parent / 'g1-entity-contract-canon-review-2026-12-17.md'
errors = []
if not p.exists():
    errors.append('review artifact missing')
    text = ''
else:
    text = p.read_text(encoding='utf-8')

required = [
    '# Compliance canon review — G1 canonical entity contract candidate',
    'Reviewed integration canon through: `534d573c2e1a72e4a9df04c0dad3e40902547cf3`',
    '9ffd968868fa30f5e53b64409ef507e34e8fefce',
    '5ea0eac41cf45bb9ef5b63fdaf9cc5412549e2bab97bd3e2259b3771196edd43',
    '24,832 canonical LF bytes',
    'canon-aligned entity-topology baseline, but Compliance design adoption HOLD pending ENT-R1 through ENT-R6',
    'ENT-R1 — party identity, capacity, and role-overlap identity are conflated',
    'ENT-R2 — canonical ID and source-key normalization grammar is incomplete',
    'ENT-R3 — temporal and overlap grammar is not implementation-reproducible',
    'ENT-R4 — asserted relationship evidence and derived independence facts are not separated',
    'ENT-R5 — artifact/review necessity remains vague at key topology boundaries',
    'ENT-R6 — sensitive-evidence access, audit, retention, and privacy lifecycle are not canonical',
    'ENT-PARTY-ROLE-CAPACITY',
    'ENT-IDENTITY-SOURCEKEY-GRAMMAR',
    'ENT-TEMPORAL-OVERLAP-GRAMMAR',
    'ENT-RELATIONSHIP-DERIVATION-LINEAGE',
    'ENT-ARTIFACT-REQUIREMENT-MATRIX',
    'ENT-EVIDENCE-ACCESS-RETENTION',
    '52/52 checks passed, 0 failed',
    'canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes',
    'legal redline/document regeneration remains prohibited',
    'authorizes no implementation, landing, migration, schema DDL, resolver construction, activation, payroll, settlement, contract generation, signing, legal-document regeneration, or production use',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)

for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500', 'confidential fixture values follow']:
    if forbidden in text:
        errors.append('forbidden/confidential or placeholder text present: ' + forbidden)

ref = Path('C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json')
golden = Path('C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md')
if ref.exists():
    try:
        data = json.loads(ref.read_text(encoding='utf-8'))
        for case in data.get('cases', []):
            desc = str(case.get('description', ''))
            if len(desc) >= 20 and desc in text:
                errors.append('confidential fixture description copied into review')
    except Exception as exc:
        errors.append('could not validate oracle-description boundary: ' + exc.__class__.__name__)
if golden.exists():
    for line in golden.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if len(line) >= 40 and line in text:
            errors.append('confidential golden-spec line copied into review')
            break

out = Path(__file__).resolve().parent / 'g1-entity-contract-review-validation.txt'
errout = Path(__file__).resolve().parent / 'g1-entity-contract-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
