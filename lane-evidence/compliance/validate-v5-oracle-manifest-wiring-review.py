from pathlib import Path
import json
import sys

p = Path(__file__).resolve().parent / 'v5-oracle-manifest-wiring-canon-review-2026-12-17.md'
errors = []
if not p.exists():
    errors.append('review artifact missing')
    text = ''
else:
    text = p.read_text(encoding='utf-8')

required = [
    '# Compliance canon review — V5 oracle-manifest product wiring',
    'Reviewed integration head: `b84ec55540c622d4fb3906a039091d4207eb3950`',
    '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
    'canon-fit PASS',
    '55/55 checks passed, 0 failed',
    'tests/fixtures/v5/oracle-manifest.json',
    '1785995f0682977dc5f18bff4e64c0ba1c7e60ff',
    '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737',
    '1,131 bytes',
    '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
    'combined machinery+wiring composition all pass `git apply --check`',
    'product/evidence-boundary disposition',
    'canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes',
    'manifest file alone is inert',
    'bindingUseApproved: true` only in the patched validator\'s required-mode validation sense',
    'V5_REQUIRE_ORACLE_MANIFEST=1',
    'V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1',
    'wrong-version, wrong-digest, wrong-byte-length, missing-document, extra-document, and malformed-manifest negative controls fail closed',
    'FIXTURE-ORACLE-PIN` remains machinery/wiring-canon-fit but operationally open',
    'No landing is authorized by this review',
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

out = Path(__file__).resolve().parent / 'v5-oracle-manifest-wiring-review-validation.txt'
errout = Path(__file__).resolve().parent / 'v5-oracle-manifest-wiring-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
