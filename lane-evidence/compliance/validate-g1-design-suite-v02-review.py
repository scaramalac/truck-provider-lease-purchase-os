from pathlib import Path
import json
import sys

p = Path(__file__).resolve().parent / 'g1-design-suite-v02-canon-review-2026-12-17.md'
errors = []
if not p.exists():
    errors.append('review artifact missing')
    text = ''
else:
    text = p.read_text(encoding='utf-8')

required = [
    '# Compliance canon review — G1 design-suite v0.2 hardening candidate',
    'Reviewed integration canon through: `97fff6899a232407ac0fb7a9c031006d1088eafd`',
    '7f91854c9f9b82b55c773ae238eb764d5254d254',
    '05255884a88cc541913fde53d8531a123f42e6d0',
    '46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e',
    'b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d',
    'bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72',
    'a487f55413124a2a6613cef980410bd559b757f634c080277c4ac8d60de11a5c',
    'substantial hardening-responsiveness PASS, but Compliance design adoption HOLD pending DS2-R1 through DS2-R5',
    'DS2-R1 — `HS-VOCAB-1` is a requirement shell, not yet a versioned registry artifact',
    'DS2-R2 — `ControlledScopeRef` remains raw and under-typed',
    'DS2-R3 — intrinsic party kind still lacks an unknown/unresolved state and adaptation remains vague',
    'DS2-R4 — derived-relationship digest and input/output schema are incongruent',
    'DS2-R5 — access denial, redaction, suppression, and audit-reference semantics are inconsistent',
    'G1-VOCAB-REGISTRY-ARTIFACT',
    'G1-SCOPE-REFERENCE-GRAMMAR',
    'G1-PARTY-KIND-UNKNOWN-ADAPTATION',
    'G1-REL-DERIVE-DIGEST-CONGRUENCE',
    'G1-ACCESS-REDACTION-SEMANTICS',
    '96/96 checks passed, 0 failed',
    'canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes',
    'legal redline/document regeneration remains prohibited',
    'authorizes no implementation, landing, migration, schema DDL, resolver construction, adapter construction, activation, payroll, settlement, contract generation, signing, legal-document regeneration, or production use',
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

out = Path(__file__).resolve().parent / 'g1-design-suite-v02-review-validation.txt'
errout = Path(__file__).resolve().parent / 'g1-design-suite-v02-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
