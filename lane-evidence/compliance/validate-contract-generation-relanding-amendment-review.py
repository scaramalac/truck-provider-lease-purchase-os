from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'contract-generation-relanding-amendment-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — product-engineer revision-first re-landing plan amendment',
    '4d92831bef4cac651a1322ca4eda361e2eb8239d',
    '04cc1a41',
    '79389ce8100a068f6acc4e6abec25a070537c99829a262e05101f5668448c793',
    '39f4e05574c4c278cd0bbaac2a3a460c05290a67679b46d0130a737f3827ee8b',
    '9,866 canonical LF bytes, 68 lines, zero CR bytes, **not valid UTF-8**',
    'substantive revision-first responsiveness PASS for CGQ-R1 through CGQ-R3, but execution-plan sufficiency HOLD continues pending CGA-R1 through CGA-R3',
    '61/61 checks passed',
    'the amendment commit touches zero controlled product/legal surfaces',
    'substrate inventory',
    'CG-CANON-JSON-1',
    'RFC 8785/JCS UTF-16 code-unit ordering',
    'localeCompare',
    'canonicalizationVersion',
    'schema-exact self-hash exclusion',
    'tp-lp-040-financing-election-v1',
    'structured related-party matrix facts',
    'ownership basis points',
    'database-backed signing-preparation probes',
    'immutable evidence-binder artifact-store lineage',
    'Viktor adversarial review',
    'not valid UTF-8',
    'ten raw byte `0x97` CP1252 em-dash bytes',
    'modified the previously reviewed plan artifact in place',
    'no per-unit machine-readable probe/coverage matrix artifact is referenced',
    'CGA-R1 — the amended evidence artifact is not valid UTF-8',
    'CGA-R2 — evidence amendment procedure needs explicit supersession discipline',
    'CGA-R3 — probe incorporation is global, not yet per-unit execution mapping',
    'APPLY-C1-CONGRUENCE',
    'SIGN-C2A-GATE',
    'PURCH-C2-SCHEDULE',
    'REL-H0-UNKNOWN-BLOCKS',
    'GEN-C2A-HARDFAIL',
    'full probe matrix from the base specification sections 1.4/2.4/3.4/4.4',
    'first binding RC run `2b470085` at pin `4d5fb191`',
    'honest validator FAIL and 49 findings',
    'GM-R3 closed as unsatisfiable',
    'CIG-004 adjudicated as a certification-immaterial gate defect',
    'None of that canon authorizes contract-generation re-landing',
    '`CGQ-R1` substance: **materially closed**',
    '`CGQ-R4`: **partially narrowed but still open**',
    'not authorization to implement during any freeze',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'contract-generation-relanding-amendment-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=61/61' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 61/61')
exit_file = base / 'contract-generation-relanding-amendment-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'contract-generation-relanding-amendment-review-validation.txt'
errout = base / 'contract-generation-relanding-amendment-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
