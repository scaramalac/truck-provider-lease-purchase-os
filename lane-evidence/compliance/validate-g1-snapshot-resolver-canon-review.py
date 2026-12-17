from pathlib import Path
import json
import sys

p = Path(__file__).resolve().parent / 'g1-snapshot-resolver-canon-review-2026-12-17.md'
errors = []
if not p.exists():
    errors.append('review artifact missing')
    text = ''
else:
    text = p.read_text(encoding='utf-8')

required = [
    '# Compliance canon review — G1 dimension snapshot resolver contract candidate',
    'Reviewed integration canon through: `9f6cdfdce1edf2d574beaa552398860fa6721873`',
    'f10e656abf8d05eea9f448a560e5f0ad4b335e88',
    '7801de8f38351d63447a2832ca04e4c477cbf7349edbedac46b7a05bbf3dda77',
    '24,286 canonical LF bytes',
    'canon-aligned design baseline, but Compliance design adoption HOLD pending SSR-R1 through SSR-R6',
    'SSR-R1 — source-envelope dependency is not yet composable',
    'SSR-R2 — canonical fact, subject, actor, and vocabulary identity grammar is missing',
    'SSR-R3 — `not_applicable` can become a completeness bypass',
    'SSR-R4 — digest and time grammar are not implementation-reproducible',
    'SSR-R5 — provenance, access control, purpose limitation, and read-audit requirements are absent',
    'SSR-R6 — persistence, retention, restatement, and privacy lifecycle are unresolved',
    'SNAP-SOURCE-ENVELOPE-COMPOSE',
    'SNAP-FACT-ACTOR-IDENTITY',
    'SNAP-NA-EVIDENCE-GATE',
    'SNAP-DIGEST-TIME-GRAMMAR',
    'SNAP-PROVENANCE-ACCESS-AUDIT',
    'SNAP-PERSISTENCE-RETENTION',
    '57/57 checks passed, 0 failed',
    'canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes',
    'legal redline/document regeneration remains prohibited',
    'authorizes no implementation, landing, migration, resolver construction, activation, payroll, settlement, contract generation, signing, legal-document regeneration, or production use',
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

out = Path(__file__).resolve().parent / 'g1-snapshot-resolver-review-validation.txt'
errout = Path(__file__).resolve().parent / 'g1-snapshot-resolver-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
