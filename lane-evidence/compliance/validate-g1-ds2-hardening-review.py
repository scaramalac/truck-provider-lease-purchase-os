from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'g1-ds2-hardening-canon-review-2026-12-17.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G1 DS2 hardening candidate and acceptance-probe v0.2',
    '468a66a38db89fe79878b73cdc8826e1fda94ca8',
    'c09e8075811eed01367485d0400bc760cc37de65',
    'c5cc58b80e047b7bcc00d3cc37572f5379cd3605',
    'substantial DS2 hardening-responsiveness PASS, but Compliance design adoption HOLD pending DS3-R1 through DS3-R4',
    '140/140 checks passed',
    '085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931',
    '41 controlled logical types, 375 controlled initial values',
    'DS2-R1 — vocabulary registry artifact: design-responsive',
    'DS2-R2 — structured scope grammar: substantially design-responsive',
    'DS2-R3 — unknown intrinsic party kind/adaptation: substantially design-responsive',
    'DS2-R4 — derivation digest congruence: improved but not closed',
    'DS2-R5 — access/redaction semantics: substantially design-responsive',
    'DS3-R1 — derived-fact revision/correction identity remains incongruent',
    'DS3-R2 — controlled scope/policy/matrix version identity is not fully congruent',
    'DS3-R3 — access-decision algorithm remains ambiguous despite the improved matrix',
    'DS3-R4 — acceptance-probe v0.2 does not close APC-R2 through APC-R5',
    '`DerivedRelationshipInputRef` requires `inputRevision` and `correctionChainId`',
    '`DerivedRelationshipFact` itself has no revision field and no correction-chain field',
    '`populationVersion` is a bare string',
    'finance entitlement',
    'exact audit need',
    'fixtureIds: string[]',
    'G1-DERIVED-FACT-REVISION-LINEAGE',
    'G1-SCOPE-POLICY-ARTIFACT-IDENTITY',
    'G1-ACCESS-DECISION-ALGORITHM-EXACTNESS',
    'G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR',
    'G1-PROBE-COVERAGE-MATRIX-COMPLETENESS',
    'G1-DESIGN-STRUCTURAL-PROBE-METHOD',
    'G1-PROBE-AUDIT-REASON-CONDITIONALITY',
    'CTO scanner v24 prohibition-by-class directive',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'g1-ds2-hardening-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=140/140' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 140/140')
exit_file = base / 'g1-ds2-hardening-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8') != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'g1-ds2-hardening-review-validation.txt'
errout = base / 'g1-ds2-hardening-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'))
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'))
