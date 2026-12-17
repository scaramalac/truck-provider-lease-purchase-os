from pathlib import Path
import sys

p = Path(__file__).resolve().parent / 'v5-oracle-batch-scope-compliance-input-2026-12-17.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('artifact missing')
required = [
    'V5 oracle-manifest/oracle-machinery batch scope-cut',
    '05ffc01a114e1f7165afe8b6ae77e95b00b13a23',
    '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
    '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
    '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737',
    'authoritative Compliance approval metadata **for oracle identity pinning only**',
    'The manifest file alone is inert',
    'machinery-first order',
    'If the binding RC/certification record relies on V5 golden-fixture harness results as oracle-pinned validation evidence',
    'cannot be represented as binding oracle-pinned validation',
    'deferral is permissible from a Compliance standpoint',
    'V5_REQUIRE_ORACLE_MANIFEST=1',
    'V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1',
    'The non-coherent outcome would be silent deferral',
    'legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
out = Path(__file__).resolve().parent / 'v5-oracle-batch-scope-validation.txt'
errout = Path(__file__).resolve().parent / 'v5-oracle-batch-scope-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
