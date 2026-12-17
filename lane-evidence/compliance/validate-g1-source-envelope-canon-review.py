from pathlib import Path
import json
import sys

p = Path(__file__).resolve().parent / 'g1-source-envelope-canon-review-2026-12-17.md'
errors = []
if not p.exists():
    errors.append('review artifact missing')
    text = ''
else:
    text = p.read_text(encoding='utf-8')

required = [
    '# Compliance canon review — G1 source-envelope/import contract v0.1',
    'Reviewed integration head: `9247c72fe846c606a5dadd1e8ff05bde2e19acac`',
    'Reviewed off-integration design candidate: `a55de89ed65ae9266c3b98d8615464cca3ab810e`',
    'e055a752d346ac66f8632ad868ecee9f80215acbc105e11bc1e01140e041dc27',
    'conditional design-canon PASS-with-required-amendments',
    '89/89 checks passed, 0 failed',
    '373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2',
    '52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec',
    'read-only ingestion',
    'observation-is-not-activation',
    'payroll/settlement channel separation',
    'GSE-R1', 'GSE-R2', 'GSE-R3', 'GSE-R4', 'GSE-R5',
    'reviewArtifactRef` is typed as `ImmutableArtifactRef | null`',
    'ReviewArtifactRef',
    'Canonical hash and control-total grammar is underspecified',
    'Temporal scope enforcement is not probe-complete',
    'Exact money/measurement unit validation is not probe-complete',
    'Correction-reference congruence is underspecified',
    'versioned canonicalization grammar',
    'hash algorithm for that control-total construction',
    'stale, wrong-scope, null-validity, or out-of-range evidence',
    'unitless or ambiguous money fails closed',
    'envelope-level and payload-level correction references must be congruent',
    'G1-SRC05-CANON-DISPOSITION',
    'G1-SRC-REVIEW-ARTIFACT-TYPE-SEPARATION',
    'G1-SRC-CANONICAL-HASH-GRAMMAR',
    'G1-SRC-VALID-TIME-SCOPE',
    'G1-SRC-EXACT-UNITS',
    'G1-SRC-CORRECTION-CONGRUENCE',
    'No implementation is authorized',
    'legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)

for forbidden in ['TODO', 'FIXME', 'confidential oracle values follow', '5,995', '8,750', '3,450', '12,500']:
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

out = Path(__file__).resolve().parent / 'g1-source-envelope-canon-review-validation.txt'
errout = Path(__file__).resolve().parent / 'g1-source-envelope-canon-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
