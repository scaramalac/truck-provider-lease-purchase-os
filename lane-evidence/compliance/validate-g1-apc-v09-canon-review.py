from pathlib import Path
import json
import sys

base = Path(__file__).resolve().parent
p = base / 'g1-apc-v09-machine-consumability-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G1 acceptance-probe v0.9 probe-machinery canonicality candidate',
    'b912e158e127d55c6f816d0677502862e2c5d710',
    '09b3ba005c0f62d2ea8a67bbbc9043ce17080ce1',
    'edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d',
    'narrow probe-machinery canonicality hardening PASS, including DS6-R1/DS6-R2 closure at the v0.9 exact bytes, but Compliance design adoption HOLD continues',
    'c414f0fefc163aa1f52f579e02b75fbfaca1b503c32e5588111d27fe8bd81e8c',
    'a5b58e697a7130c98a2c427df20c92fa89a2e511e81056aec0c558193de56a27',
    '6aefb0d22b6d3dba4644614d09beeb9c93af3e4f885b87a3b6520f8b15853280',
    '43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521',
    '1fe16dd60044d6a4a603bfc61d22fc75508cfc26a44b50f18e5226297de08e31',
    '4fef429eafb14b186e57154f96d6a26231a76c48a8850c60e0d74e139e9b8b50',
    '24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b',
    '52/52 hard checks PASS, zero hard failures, one expected coordinated-scope warning',
    '46/46 checks passed',
    '46 probe IDs, 106 matrix rows, 46 positive rows, 60 negative rows',
    'HS-PROBE-COVERAGE-2026-12-18.v7',
    'blocking`, `inconclusive_blocking',
    'continue_other_rules`, `fail`, `inconclusive',
    'G1-PROBE-EVIDENCE-ARRAY-CANONICALITY',
    'G1-PROBE-ARTIFACT-SUPERSESSION-BOUND',
    'evidence_array_canonicality_failure',
    'artifact_supersession_bound_failure',
    'all 1,670 v2 extraction requirement IDs are preserved',
    'exactly 24 v3 IDs are added: two canonical probe-heading IDs and 22 birth-assigned `HSREQ-APC` IDs',
    'stable requirement IDs the identity carrier',
    'DS6-R1 closed at the v0.9 exact bytes',
    'DS6-R2 closed at the v0.9 exact bytes',
    'DS4-R1 — canonical object succession and controlled-vocabulary congruence remain incomplete',
    'DS4-R4 — access/artifact policy evaluation remains undetermined',
    'DS5-R3 — requirement coverage binding remains absent',
    'DS5-R4 — evidence nullability/conditional audit-environment congruence remains absent',
    'Zero of 106 matrix rows carry `requirementId` or `requirementIds`',
    'All 106 rows still mandate `environmentRef` and `auditEventRef`',
    'G1-PROBE-REQUIREMENT-COVERAGE-BINDING',
    'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE',
    'there is no DS4-R5 in the Compliance review',
    'None of that canon authorizes G1 implementation',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
compact = base / 'g1-apc-v09-canon-probe.txt'
if not compact.exists():
    errors.append('compact probe output missing')
elif 'checks_passed=46/46' not in compact.read_text(encoding='utf-8'):
    errors.append('compact probe output does not record 46/46')
exit_file = base / 'g1-apc-v09-canon-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('compact probe exit code is not recorded as zero')
validation = base / 'g1-apc-v09-machine-consumability-validation.json'
if not validation.exists():
    errors.append('machine-consumability validation json missing')
else:
    try:
        obj = json.loads(validation.read_text(encoding='utf-8'))
        if obj.get('verdict') != 'pass-with-warnings':
            errors.append('machine-consumability verdict is not pass-with-warnings')
        if obj.get('failedChecks') != []:
            errors.append('machine-consumability hard failures present')
        if len(obj.get('checks', [])) != 52:
            errors.append('machine-consumability check count is not 52')
    except Exception as exc:
        errors.append('machine-consumability validation json unreadable: ' + str(exc))
machine_exit = base / 'g1-apc-v09-machine-consumability-probe-exit.txt'
if not machine_exit.exists() or machine_exit.read_text(encoding='utf-8').strip() != '0':
    errors.append('machine-consumability probe exit code is not recorded as zero')
out = base / 'g1-apc-v09-canon-review-validation.txt'
errout = base / 'g1-apc-v09-canon-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
