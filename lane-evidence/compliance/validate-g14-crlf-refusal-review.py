from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'g14-crlf-refusal-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G14 derivation CRLF-refusal corrective (HV-3)',
    '747fb854228b680ce087c647d67accab2ffdab13',
    'dbc6528526bb412c5aa090f2bcbaeb82ba9644ac',
    '531ac4562e548a4b93ff0edfa27ea42d90a66049',
    '5ad0be996f9f2875be430abb8cb3f52612c7eb2a',
    'corrective-batch canon-fit PASS as exact additive evidence input; refuse-on-CR is doctrinally correct fail-closed hardening, but HV-3 remains operationally open because the patch is not landed and no run-2 authorization expansion or machinery substitution is created',
    'b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f',
    '8953090dab5ccd5c24d3d5e4acbbf21660770d263986772baaea95d48f05f9d0',
    '88a07737eb768cee7dcb37d9097024ee675d3b8d102f4df9546fe386e1336060',
    '0f8a1cb24fc46ecf4fe8d3d3c8d486a1abb09f3f380e6633a9e88d4e0823fe0f',
    '85c1cf194c1701c08f6a607c4895acb782d779e33623c059e35e66dc3a13caac',
    '4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8',
    '13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5',
    'cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d',
    '2b31db84aee20b555b0fba0f98c6f8126fcb99bc35f3875e57e559fa9b8b64d8',
    'zero CR bytes and 310 LF-delimited lines',
    'a276bc5f48756df96948a186d923e49d1644e4542c4d85189a764a149bd96937',
    'eb4f4d2cdbe362d559696923a7cfdfd8d35cf27d7ae9d53bbafa8fb48893d315',
    '101/101 checks',
    'before parsing and before hashing',
    'evidence laundering',
    'no `sourceEgMetaSha256`, no `canonSha256`, and no applicability artifact are emitted',
    'stale, drifted, or substituted',
    'CI-invisible and host-dependent',
    'eg-meta input contains a CR byte at offset 100',
    'HV3C-O1 — harness materialization should eventually use git blob extraction',
    'host-independent by mutation-class assumption rather than by construction',
    'HV3C-O2 — refusal wording is slightly overbroad',
    'never unverified host-checkout bytes',
    'it cannot detect an LF-only semantically substituted input',
    'it cannot prove that input bytes came from controlled git blob extraction',
    'B1 launcher/emitter repair complete plus fresh independent re-review PASS',
    'machine-derived autocrlf witness emitted in the execution record',
    'all canon machinery hash-listed before run start',
    'does **not** name HV-3 repair as a self-executing run-2 condition',
    'Compliance does not expand that ruling unilaterally',
    'introducing the patch mid-run would be disqualifying',
    'HV-3 remains operationally open',
    'no run-2 authorization expansion',
    'run-1 negative evidence remains permanent',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'g14-crlf-refusal-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=101/101' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 101/101')
exit_file = base / 'g14-crlf-refusal-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'g14-crlf-refusal-review-validation.txt'
errout = base / 'g14-crlf-refusal-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
