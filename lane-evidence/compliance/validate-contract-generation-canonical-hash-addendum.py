from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'contract-generation-remediation-canonical-hash-addendum-2026-12-17.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('addendum missing')
required = [
    'Contract-Generation Remediation Addendum — Canonical Hash and Fixture-Constant Precision',
    '0ca6af757306f0d2c5143b9762faf0f8051e128c',
    'contract-generation-remediation-spec-2026-12-16.md',
    '`CG-CANON-JSON-1` canonical serialization profile',
    'RFC 8785/JCS property-name ordering (UTF-16 code-unit ordering)',
    'Money values are integer cents',
    'Null and absent fields are distinct',
    'A self-referential hash field is never included in its own hash input',
    'artifact row IDs or database object IDs whose sole purpose is object identity',
    'artifactId',
    'artifactVersion',
    'artifactSha256',
    'canonicalizationVersion',
    'F-ACC acceptance-oracle values**, not universal program constants',
    'weeklyWalkawayPaymentCents` value in the shape is a fixture/example value',
    'HASH-CG-CANON-REPRO',
    'HASH-CG-KEY-ORDER-STABLE',
    'HASH-CG-SELF-EXCLUSION',
    'HASH-CG-NULL-ABSENT-DISTINCT',
    'HASH-CG-MONEY-INTEGRAL',
    'HASH-CG-SEMANTIC-MUTATION',
    'HASH-CG-METADATA-ISOLATION',
    'HASH-CG-MANIFEST-RECOMPUTE',
    'FIXTURE-CG-CONSTANT-SEPARATION',
    'FIXTURE-CG-WALKAWAY-FIELD-ABSENCE',
    'canonicalByteLength',
    'does **not** adopt, implement, or depend on the unadopted G1 artifacts',
    'does not authorize implementation during the freeze',
    'prohibition on legal redline/document regeneration',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
if 'Unicode code-point/UTF-8 byte ordering consistent with RFC 8785' in text:
    errors.append('incorrect JCS ordering wording remains')
out = base / 'contract-generation-canonical-hash-addendum-validation.txt'
errout = base / 'contract-generation-canonical-hash-addendum-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    sys.stdout.write(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
sys.stdout.write(out.read_text(encoding='utf-8'))
