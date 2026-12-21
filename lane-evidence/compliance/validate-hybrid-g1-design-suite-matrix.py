from pathlib import Path
import json
import sys

p = Path(__file__).resolve().parent / 'hybrid-g1-design-suite-compliance-matrix-2026-12-17.md'
errors = []
if not p.exists():
    errors.append('matrix artifact missing')
    text = ''
else:
    text = p.read_text(encoding='utf-8')

required = [
    '# Compliance matrix — hybrid/G1 design suite and contract-canon dependency order',
    'Reviewed integration canon through: `fca28e7881779e8dba5b390b90555f90a09d777c`',
    'synthesis of existing reviews; no new product or design approval',
    'a888272018ffe7f72ad741db603ed6e5ac4e1070',
    'e055a752d346ac66f8632ad868ecee9f80215acbc105e11bc1e01140e041dc27',
    '7801de8f38351d63447a2832ca04e4c477cbf7349edbedac46b7a05bbf3dda77',
    '5ea0eac41cf45bb9ef5b63fdaf9cc5412549e2bab97bd3e2259b3771196edd43',
    '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
    'hardened source envelope',
    'canonical entity topology',
    'snapshot resolver',
    'Step 1 — revise the source envelope first',
    'Step 2 — revise canonical entity topology against the hardened envelope',
    'Step 3 — revise the snapshot resolver against both upstream revisions',
    'Step 4 — CTO/architecture disposition before implementation',
    'Step 5 — exact-artifact re-review before adoption',
    'does **not** mean:',
    'Product contract-canon remediation remains independent and blocking',
    'no implementation hits for canonical remediation objects',
    'Illinois/V5 legal track remains downstream of product repair',
    '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737',
    'Lane routing summary',
    'legal redline/document regeneration remains prohibited',
    'not implementation-ready canon',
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
                errors.append('confidential fixture description copied into matrix')
    except Exception as exc:
        errors.append('could not validate oracle-description boundary: ' + exc.__class__.__name__)
if golden.exists():
    for line in golden.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if len(line) >= 40 and line in text:
            errors.append('confidential golden-spec line copied into matrix')
            break

out = Path(__file__).resolve().parent / 'hybrid-g1-design-suite-matrix-validation.txt'
errout = Path(__file__).resolve().parent / 'hybrid-g1-design-suite-matrix-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
