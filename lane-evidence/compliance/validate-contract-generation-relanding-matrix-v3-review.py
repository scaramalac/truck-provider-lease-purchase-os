from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'contract-generation-relanding-matrix-v3-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — contract-generation re-landing matrix v3/addendum',
    'fe5153e362f5d8b357fe70b4a05ef898f54becf2',
    '16ebd4fcada8f061578a855e090dfd5dcc375db0',
    'additive supersession/evidence integrity and V2M2-R2 closure PASS, but the V2M2-R1 closure claim FAILS in substance; execution-plan completeness HOLD continues pending V3M-R1 through V3M-R3',
    '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c',
    'e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8',
    '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5',
    '7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb',
    '5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e',
    'e53ee1406d5bb882043e4927ae9ada5dd3eb73d97488a63474970103ba939ba3',
    '5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638',
    '2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9',
    'a707e8a4242c75c1d6b3a536f35ffcfe0efb430ddaa38ccd0aac79927e8885e9',
    '183/183 checks',
    'exactly 51 total primary probe references and exactly 34 unique primary probe identifiers',
    'the primary probe set exactly equals the required base-specification plus canonical-hash-addendum inventory',
    'V2M2-R2 is closed at exact matrix hash',
    'SIGN-U7-SYNTH-PKG-ASSEMBLY',
    'CGREL-NC-6 lineage',
    'zero envelope rows, zero recipient rows, zero `ready_for_signature` transitions, and zero signature rows',
    'V3M-R1 — `REL-H0-EXACTLY-ONE` binding is materially incomplete',
    'two active artifacts with the **same** election value',
    'null/no-selection artifact state',
    'contractor identity mismatch',
    'equipment identity mismatch',
    'management-only selection/input',
    '`actorType`, `actorId`, `method`, `occurredAt`, `evidenceReferenceId`, and `electionRequestKey`',
    'V3M-R2 — `REL-H0-UNKNOWN-BLOCKS` binding tests the wrong object',
    'related-party matrix artifact',
    'unrecognized/unknown election enum value',
    'semantic misbinding',
    'missing evidence source',
    'missing evidence date',
    'missing evidence document object/reference',
    'polished narrative/summary text',
    'V3M-R3 — empty-array normalization remains incomplete for `revisionScope`',
    'U4 and U5 still have empty `revisionScope` arrays',
    'not merely across four selected fields',
    'machineReadableProbeBindings',
    'None of that canon authorizes product-canon re-landing',
    'no implementation or re-landing authorization created',
    'preserve the exact full 34-probe primary inventory',
    'rebinding `REL-H0-UNKNOWN-BLOCKS` to related-party matrix unknown/missing-evidence facts',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'contract-generation-relanding-matrix-v3-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=183/183' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 183/183')
exit_file = base / 'contract-generation-relanding-matrix-v3-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'contract-generation-relanding-matrix-v3-review-validation.txt'
errout = base / 'contract-generation-relanding-matrix-v3-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
