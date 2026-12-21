from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'identity-assurance-docs-canon-review-2026-12-17.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('identity assurance docs review missing')
required = [
    'Compliance Canon Review — Identity-Assurance Documentation-Truth Repair',
    '6191d622fabfc653bae80268fe99cef746d25c15',
    '0ca6af757306f0d2c5143b9762faf0f8051e128c',
    'interim manual documentation review',
    '**PASS as documentation-truth repair.**',
    'f3188f90cf90558c21287dd453fd1dfe1bcc2b56a4c88eb696a57403e184ed69',
    '6d3eb72f89b4c743793176b2240260864c340f20facd9071ddd598ccdba0d43b',
    '540473c377d8c329ce30982b34e235367799d6178389c0e1095bb66370cee969',
    'authentication_level` to `standard`, `enhanced`, or `high`',
    'copies caller-supplied `recipient.authenticationLevel`',
    'authentication_method` as non-null free text',
    'copies caller-supplied `input.authenticationMethod`',
    'No snake-case `authentication_level` or `authentication_method` assertion occurrence',
    'reduces rather than expands claimed validation coverage',
    'IA-DOC-R1 — persistence proof remains absent',
    'IA-DOC-R2 — labels are not assurance',
    'IA-DOC-R3 — free-text authentication method is not a controlled evidence vocabulary',
    'does not authorize product implementation',
    'does not close C-1/C-2/C-2A/H-0',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', 'fully certified']:
    if forbidden in text:
        errors.append('forbidden/overclaim text present: ' + forbidden)
out = base / 'identity-assurance-docs-review-validation.txt'
errout = base / 'identity-assurance-docs-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    sys.stdout.write(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
sys.stdout.write(out.read_text(encoding='utf-8'))
