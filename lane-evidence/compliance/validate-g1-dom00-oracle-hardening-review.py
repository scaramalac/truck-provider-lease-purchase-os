from pathlib import Path
import json
import sys

p = Path(__file__).resolve().parent / 'g1-dom00-oracle-hardening-canon-review-2026-12-17.md'
errors = []
if not p.exists():
    errors.append('review artifact missing')
    text = ''
else:
    text = p.read_text(encoding='utf-8')

required = [
    '# Compliance canon review — G1-DOM-00/v0.3 hardening and V5 oracle/money hardening',
    'Reviewed integration head: `ea74ed56710fc738efc3c25a7426c741d7aec591`',
    'Reviewed off-integration design candidate: `a888272018ffe7f72ad741db603ed6e5ac4e1070`',
    '132/132 checks passed, 0 failed',
    '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
    'HDC-R1', 'HDC-R2', 'HDC-R3', 'HDC-R4',
    'Compliance design-canon PASS as a response to HDC-R1 through HDC-R4',
    'the v0.3 candidate branch touches only the two hybrid design docs',
    'PartyRelationshipEvidence',
    'ReviewArtifactRef',
    'ImmutableArtifactRef',
    'PartyRelationshipEvidence.factValue` is tri-state',
    'tenant (`organizationId`), jurisdiction scope, valid-from/valid-through time',
    'ContractCanonReadiness',
    'domainCompleteness`/`domain_complete',
    'termination/suspension/correction transitions',
    'Artifact identity canon',
    'Gate scope/validity',
    'Contract-canon projection congruence',
    'responsive off-integration candidate pending CTO/architect disposition',
    '373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2',
    '52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec',
    'canonical LF/git-blob digests, not incidental Windows CRLF working-copy digests',
    'Compliance canon-fit PASS',
    'v5-oracle-manifest-compliance-pin-2026-12-17.json',
    'canonical LF/git-blob SHA-256: `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`',
    '706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c',
    '535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3',
    '2026-12-17.compliance-pin.v1',
    'All 20 current money keys',
    '9 current non-money keys',
    'cumulative` remains non-money',
    'not approval of commercial terms, legal terms, production behavior',
    'V5_REQUIRE_ORACLE_MANIFEST=1',
    'V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1',
    'tests/fixtures/v5/oracle-manifest.json',
    'FIXTURE-DOMAIN-HANDLER-COVERAGE',
    'V4-DOCTRINE-DOMAIN-ORACLES',
    'CONTRACT-CANON-SEPARATION',
    'G1-DOM00-HDC-DISPOSITION',
    'legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)

for forbidden in ['TODO', 'FIXME', 'confidential oracle values follow', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential or placeholder text present: ' + forbidden)

# Ensure no long oracle markdown line or fixture description was copied into this evidence artifact.
ref = Path('C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json')
golden = Path('C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md')
if ref.exists():
    data = json.loads(ref.read_text(encoding='utf-8'))
    for case in data.get('cases', []):
        desc = str(case.get('description', ''))
        if len(desc) >= 20 and desc in text:
            errors.append('confidential fixture description copied into review')
if golden.exists():
    for line in golden.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if len(line) >= 40 and line in text:
            errors.append('confidential golden-spec line copied into review')
            break

out = Path(__file__).resolve().parent / 'g1-dom00-oracle-hardening-review-validation.txt'
errout = Path(__file__).resolve().parent / 'g1-dom00-oracle-hardening-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
