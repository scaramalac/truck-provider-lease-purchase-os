from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'hv2-input-extraction-v2-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — HV-2 v2 adversarial-probes input-specification extraction',
    '45b13e67e64e95d929729d55018bb054e531fb76',
    '942e10c37f6c340b2ac9ff7f3c91ecb03ddbaebe',
    'HV2C-R1/HV2C-R2/HV2C-R3 closure PASS at the exact v2 batch-input bytes; canon-fit PASS as a corrective batch input; operational closure remains pending authorized landing and fresh post-landing validation',
    '88d1ef9fe4f30d045f5eb730290dcf48f5a621973d6f9f5d2379a1adcb389ff1',
    '2fc67304096dfb469949f0887670c5fa947174413653802c415ea3051b2037f6',
    '1f080aa9db0b550e7971356dba74005dfcf0f339ad6d8615ed72cc784317aa0a',
    'a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164',
    '5ac7de5a2474190b8c961cde5ea556d7ceb29cbbabfba8d6ee475d8f20d695d7',
    '118/118 checks',
    'exactly 404 deletion lines and one insertion line',
    'release-tester-phase12-ci-gate-probes/v2',
    '14,359 bytes, 461 lines',
    'all 18 probe IDs survive in original order',
    'exactly the keys `id`, `doctrine`, `expectedVerdict`, and `input`',
    'zero occurrences at any depth',
    '`actualVerdict`',
    '`mechanism`',
    '`verdictMatchesExpectation`',
    '`qualifyingRunIds`',
    '`checks`',
    'would become an input-specification fixture',
    'expectedMechanism',
    'only controlled-surface parser',
    'evidence-dependency scanner calibration strings',
    'never reads the schema label or any removed output-shaped key',
    'fixture-specifically, not as a claim that those property names are unused anywhere',
    'canonical git-blob bytes rather than unverified host-checkout bytes',
    'no schema-validation machinery exists',
    'zero CR bytes',
    'silent no-op stdin-validation trap',
    '30/30 PASS',
    'as a substitute for structural proof',
    'HV2C-R1 closed',
    'HV2C-R2 closed',
    'HV2C-R3 closed',
    'exact v2 patch is canon-fit batch input',
    'No further Compliance corrective-design residual is open for HV-2',
    'no implementation, freeze bypass, batch landing',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME']:
    if forbidden in text:
        errors.append('forbidden text present: ' + forbidden)
probe = base / 'hv2-input-extraction-v2-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=118/118' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 118/118')
out = base / 'hv2-input-extraction-v2-review-validation.txt'
errout = base / 'hv2-input-extraction-v2-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
