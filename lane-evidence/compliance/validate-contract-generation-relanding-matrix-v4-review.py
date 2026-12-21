from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'contract-generation-relanding-matrix-v4-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — contract-generation re-landing matrix v4/addendum',
    'fe483e7ab65907a1dcad8439aee172c1d00424e2',
    '119a9fc1aaafd00574c3ed925201993427e9a67d',
    'matrix-v4 corrective responsiveness PASS and queue-stage execution-plan completeness PASS; V3M-R1/V3M-R2/V3M-R3 are closed as planning-artifact residuals',
    '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c',
    'e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8',
    '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5',
    '7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb',
    '5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e',
    'e53ee1406d5bb882043e4927ae9ada5dd3eb73d97488a63474970103ba939ba3',
    '2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb',
    '400f1787054974d3b69e4df6fe1e0781a489f516f6cd6fa54e8cf00479a6bc69',
    '5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638',
    '2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9',
    'a707e8a4242c75c1d6b3a536f35ffcfe0efb430ddaa38ccd0aac79927e8885e9',
    '247/247 checks',
    'exactly 51 total primary probe references and exactly 34 unique primary probe identifiers',
    'bindingSchemaVersion: relanding-probe-binding-v1',
    'SIGN-U7-SYNTH-PKG-ASSEMBLY',
    'V3M-R1 disposition — closed as a planning-artifact residual',
    'exactly one active affirmative contractor-attributed artifact',
    'zero active financing-election artifact rows',
    'null/no-selection artifact state',
    'multiple active artifacts with the same election value',
    'contractor identity mismatch',
    'equipment identity mismatch',
    'management-only or non-contractor selection evidence',
    'V3M-R2 disposition — closed as a planning-artifact residual',
    'related-party matrix artifact rather than financing-election enum/version validation',
    'H0U-NC-EVIDENCED-ABSENCE',
    'polished narrative/summary text attempting to override row-level unknowns',
    'stale or superseded matrix artifact reference/version',
    'V3M-R3 disposition — closed as a planning-artifact residual',
    'NC-1 through NC-7 individually',
    'never byte-identical closure candidates',
    'matrix-v4 evidence integrity PASS',
    'queue-stage execution-plan completeness PASS',
    'no implementation authorization created',
    'no finding closure created',
    'explicit CTO or owner authorization',
    'migration-steward numbering disposition',
    'fresh validation evidence regenerated',
    'Viktor adversarial review',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'contract-generation-relanding-matrix-v4-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=247/247' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 247/247')
exit_file = base / 'contract-generation-relanding-matrix-v4-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'contract-generation-relanding-matrix-v4-review-validation.txt'
errout = base / 'contract-generation-relanding-matrix-v4-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
