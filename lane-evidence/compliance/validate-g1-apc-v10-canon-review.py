from pathlib import Path
import json
import sys

base = Path(__file__).resolve().parent
p = base / 'g1-apc-v10-requirement-nullability-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G1 acceptance-probe v1.0 requirement/nullability candidate',
    '23a44390a93515dd9484684dbbc5bf002ec46083',
    '9e57f1d913a732126ee88aa19cc5ca47db39293f',
    'e23c88559b355892daa0cde50bda290abc2f24e1',
    'DS5 requirement/nullability probe-machinery responsiveness PASS, with DS5-R3 and DS5-R4 narrowly closed at the v1.0 exact bytes, but Compliance design adoption HOLD continues',
    '414fac0958c107957a37b26890ac96b1703cd7e51783a1a5dd6d78ce6866f2fb',
    'ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487',
    'b635d00c89a564726d8424c6a2727cf8475467dd97bf7bfd4e7cfc0012efe9a4',
    '43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521',
    '07b750bc066e305bacd3099f56d0e13384be88995c42698bb791f60c9354684f',
    '96b3765ee7b4a082e800dbfff31afdfd49678d053505f8d0052807c912c9edfd',
    '58/58 checks PASS, zero hard failures, one expected upstream-scope warning',
    '60/60 checks passed',
    '48 probe IDs, 110 rows, 48 positive rows, 62 negative rows',
    'HS-PROBE-COVERAGE-SCHEMA-3',
    'exactly the 23 schema-3 members',
    'exactly 37 unconditional mandatory evidence fields',
    '1,200 requirement bindings resolve exactly',
    'G1-PROBE-REQUIREMENT-COVERAGE-BINDING',
    'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE',
    'requirement_coverage_binding_failure',
    'evidence_nullability_congruence_failure',
    'all 1,694 v3 IDs preserved',
    '36 v4 additions comprising 34 birth-assigned `HSREQ-APC` IDs',
    'DS5-R3 as probe-machinery requirement-binding exactness',
    'A binding means the row participates in the probe-level evidence set',
    'DS5-R4 as probe-machinery evidence-nullability/environment/audit congruence exactness',
    'DS4-R1 — canonical object succession and controlled-vocabulary congruence remain incomplete',
    'DS4-R4 — access/artifact policy evaluation remains undetermined',
    'G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE',
    'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE',
    'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE',
    'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS',
    'No independent QA exact-hash review of the v1.0 candidate is visible',
    'does not authorize G1 implementation',
    'bootstrap-honest extraction boundary',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
compact = base / 'g1-apc-v10-canon-probe.txt'
if not compact.exists():
    errors.append('compact probe output missing')
elif 'checks_passed=60/60' not in compact.read_text(encoding='utf-8'):
    errors.append('compact probe output does not record 60/60')
exit_file = base / 'g1-apc-v10-canon-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('compact probe exit code is not recorded as zero')
validation = base / 'g1-apc-v10-machine-consumability-validation.json'
if not validation.exists():
    errors.append('machine-consumability validation json missing')
else:
    try:
        obj = json.loads(validation.read_text(encoding='utf-8'))
        if obj.get('verdict') != 'pass-with-warnings':
            errors.append('machine-consumability verdict is not pass-with-warnings')
        if obj.get('failedChecks') != []:
            errors.append('machine-consumability hard failures present')
        if len(obj.get('checks', [])) != 58:
            errors.append('machine-consumability check count is not 58')
    except Exception as exc:
        errors.append('machine-consumability validation json unreadable: ' + str(exc))
machine_exit = base / 'g1-apc-v10-machine-consumability-probe-exit.txt'
if not machine_exit.exists() or machine_exit.read_text(encoding='utf-8').strip() != '0':
    errors.append('machine-consumability probe exit code is not recorded as zero')
out = base / 'g1-apc-v10-canon-review-validation.txt'
errout = base / 'g1-apc-v10-canon-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
