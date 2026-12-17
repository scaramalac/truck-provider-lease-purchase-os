from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'g1-acceptance-probe-contract-canon-review-2026-12-17.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G1 acceptance-probe contract v0.1 candidate',
    'b04018c908ff522cd60712ef486bf1d98689f7fa',
    '0b34a55346d59c3d0902cf45cff26ff9ce05a52f',
    '63b7b511e83d5ea2620bf18ae86c9e25eead9821',
    'c8f4c1a052bd423694c299c3f4603ccad65e571ced4b02c5b650fdf136fb7567',
    'strong additive probe-contract baseline, but Compliance design adoption HOLD pending APC-R1 through APC-R5',
    '102/102 checks passed',
    '35,142 canonical bytes and 535 lines',
    'APC-R1 — the DS2 hardening probes are absent',
    'APC-R2 — exact evidence identity/version grammar is incomplete',
    'APC-R3 — no machine-verifiable probe-to-fixture coverage matrix exists',
    'APC-R4 — design-tier structural probe semantics remain underspecified',
    'APC-R5 — audit and reason-code evidence requirements are not conditionally enforceable',
    'G1-VOCAB-REGISTRY-ARTIFACT',
    'G1-SCOPE-REFERENCE-GRAMMAR',
    'G1-PARTY-KIND-UNKNOWN-ADAPTATION',
    'G1-REL-DERIVE-DIGEST-CONGRUENCE',
    'G1-ACCESS-REDACTION-SEMANTICS',
    'G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR',
    'G1-PROBE-COVERAGE-MATRIX-COMPLETENESS',
    'G1-DESIGN-STRUCTURAL-PROBE-METHOD',
    'G1-PROBE-AUDIT-REASON-CONDITIONALITY',
    'exact revised upstream design artifacts',
    'Scanner v22 and scanner v23 are not batch-ready',
    'v5-oracle-batch-scope-compliance-input-2026-12-17.md',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500', 'G1-PROBE-EVidence-IDENTITY-GRAMMAR']:
    if forbidden in text:
        errors.append('forbidden/confidential/noncanonical text present: ' + forbidden)
probe = base / 'g1-acceptance-probe-contract-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=102/102' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 102/102')
exit_file = base / 'g1-acceptance-probe-contract-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8') != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'g1-acceptance-probe-contract-review-validation.txt'
errout = base / 'g1-acceptance-probe-contract-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
