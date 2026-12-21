from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'contract-generation-relanding-v2-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — product-engineer re-landing plan v2 and probe matrix',
    '933f732ec6388bc63650113d8d184170fdd8bcbc',
    '851af596',
    '8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c',
    'e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8',
    '8,907 canonical LF bytes, 63 lines, zero CR bytes, valid UTF-8',
    '10,229 canonical LF bytes, 155 lines, zero CR bytes, valid UTF-8 JSON',
    'additive supersession and evidence-integrity PASS, but execution-plan completeness HOLD continues narrowly pending V2M-R1',
    '106/106 checks passed',
    'the v2 commit touches zero controlled product/legal surfaces',
    'prior malformed artifact remains frozen at SHA-256 `79389ce8100a068f6acc4e6abec25a070537c99829a262e05101f5668448c793`',
    'original `39f4e055...` artifact and malformed `79389ce8...` artifact',
    'exactly nine ordered units U1 through U9, 50 total probe references, and 33 unique probe identifiers',
    'all ten canonical-hash addendum probes are present',
    'required base-specification probe `PURCH-C2-SCHEDULE` is absent',
    'CGA-R1 — closed',
    'CGA-R2 — closed',
    'CGA-R3 — materially narrowed but not closed',
    'V2M-R1 — bind `PURCH-C2-SCHEDULE` into the machine matrix',
    'database-backed lifecycle integration evidence',
    'zero residual/finance/purchase option',
    'mutation of any one value causing rejection and no schedule/installment rows',
    'This is a queue-plan correction, not authorization to implement',
    'U8 lane-supplemental lifecycle probes are descriptive prose strings',
    'U4/U5 use empty rollback/negative/database arrays',
    'Controlled-diff surfaces remain path classes rather than exact authorized files',
    'fixture-hallucination-vector audit',
    'golden-harness anti-circularity review',
    'None of those artifacts authorizes product-canon re-landing',
    '`CGA-R1`: **closed**',
    '`CGA-R2`: **closed**',
    '`CGA-R3`: **materially narrowed but still open** pending `V2M-R1`',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'contract-generation-relanding-v2-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=106/106' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 106/106')
exit_file = base / 'contract-generation-relanding-v2-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'contract-generation-relanding-v2-review-validation.txt'
errout = base / 'contract-generation-relanding-v2-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
