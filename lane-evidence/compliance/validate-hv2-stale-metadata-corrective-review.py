from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'hv2-stale-metadata-corrective-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — HV-2 adversarial-probes stale-metadata corrective',
    '0d4673a66f22b22fde4419a01203fb4d00df6ec5',
    '7bd26cf33fc99ee8d145e6fbc49207532c506446',
    'top-level stale-metadata removal direction PASS, but HV-2 corrective closure HOLD pending HV2C-R1 through HV2C-R3',
    '92b5914bd4781351c022f310b912fabad8d106d273f5f55104afcdc3097252f9',
    '64696b65bda3445724949ff5fe9281b0b7165e274c762007bc583ddaa14c0d86',
    '4aa387e4f11e69e36ea5e9b2a5b0d04fde9b3a7473554f5b4e2da4cfa6f3e9ab',
    'a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164',
    'e0e42066fb371fb24d97849e8ab7905c3fc0263af0a8007d96c1a928268814eb',
    '106/106 checks',
    '14 deletion lines, and zero insertion lines',
    'bb7dd73c7715531171f9151bcbf1628fa79f24dbe14ec6beae0af723a7403792',
    '28,366 bytes, 850 lines',
    'all 18 `results` entries remain present',
    '`actualVerdict`',
    '`mechanism`',
    '`verdictMatchesExpectation`',
    '`qualifyingRunIds`',
    '`checks`',
    '`id`',
    '`doctrine`',
    '`expectedVerdict`',
    '`input`',
    'each of the five output-shaped keys remains in all 18 entries',
    'not input-only entries',
    'expectedMechanism',
    'consumer proof is mis-scoped',
    'structurally ignores extra JSON keys',
    'byte-identical to `lane-evidence/release-tester/adversarial-probes.json`',
    'extraction provenance',
    'schema consequence',
    'canonical post-patch result identity',
    'host line-ending discipline',
    'extract each probe to exactly `id`, `doctrine`, `expectedVerdict`, and `input`',
    'zero residual output-shaped keys survive',
    'must not be cited as eliminating the stale machinery-output-shaped metadata class',
    'no implementation, freeze bypass, batch landing',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME']:
    if forbidden in text:
        errors.append('forbidden text present: ' + forbidden)
probe = base / 'hv2-stale-metadata-corrective-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=106/106' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 106/106')
out = base / 'hv2-stale-metadata-corrective-review-validation.txt'
errout = base / 'hv2-stale-metadata-corrective-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
