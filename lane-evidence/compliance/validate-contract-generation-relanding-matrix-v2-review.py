from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'contract-generation-relanding-matrix-v2-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — contract-generation re-landing matrix v2/addendum',
    'e656322546f37b87de350fa0302d21a8eea9e83d',
    '79609615',
    'V2M-R1 correction responsiveness PASS and PURCH-C2-SCHEDULE inventory gap closed, but execution-plan completeness HOLD continues pending V2M2-R1 and V2M2-R2',
    '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c',
    'e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8',
    '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5',
    '7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb',
    '130/130 checks',
    'exactly 51 total primary probe references and exactly 34 unique primary probe identifiers',
    'the primary probe set exactly equals the required base-specification plus canonical-hash-addendum inventory',
    'V2M-R1 is closed at exact matrix hash',
    'LIFE-U8-SEQ-SUPPLEMENT',
    'LIFE-U8-CONCURRENT-EXACTLY-ONCE',
    'LIFE-U8-GOV-DISPUTE-FN',
    'LIFE-U8-EQUIP-HISTORY-TRIGGER',
    'U4/U5 empty arrays now carry explicit `analyzed - not applicable` rationale fields',
    'V2M2-R1 — database-backed congruence for H0 execution/readiness probes is incomplete',
    'REL-H0-EXACTLY-ONE',
    'REL-H0-UNKNOWN-BLOCKS',
    'V2M2-R2 — U7 still contains a non-probe-ID prose entry in a machine-readable probe array',
    'prepareSyntheticSigningPackageAction',
    'a prose sentence cannot satisfy that shape',
    'app/api/audit/export/route.ts',
    'lib/lifecycle.ts',
    'U9 also has an empty `negativeMutationProbes` array without an analyzed-not-applicable rationale',
    'None of that canon authorizes product-canon re-landing',
    'no implementation or re-landing authorization created',
    'preserve the exact full 34-probe primary inventory',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'contract-generation-relanding-matrix-v2-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=130/130' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 130/130')
exit_file = base / 'contract-generation-relanding-matrix-v2-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'contract-generation-relanding-matrix-v2-review-validation.txt'
errout = base / 'contract-generation-relanding-matrix-v2-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
