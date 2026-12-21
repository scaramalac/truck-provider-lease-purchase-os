from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'g1-ds3-v07-hardening-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G1 acceptance-probe v0.7 exactness hardening candidate',
    '97d9539b9d62c7b784401224c701bff23b0e41d5',
    '1ee36152945154ced9e522ca2aa2ee72eb9b66fe',
    '96cc06e2be616da7fb9173aaecb9894c22ff7f18',
    'narrow exactness hardening-responsiveness PASS for APC-V06-1, the schema-construction portion of APC-V06-2/DS5-R2, and DS5-R5, but Compliance design adoption HOLD pending the unchanged DS4 design-suite residuals, DS5-R3/R4, the missing coordinated probe-family additions, and DS6-R1 through DS6-R2',
    '282/282 checks passed',
    '5aefacec04e534162fae3f0bd1282a81900793a61b163dfe2302d4ecc6805d3e',
    '242abb302a52bd802c7e8952131d27e2d06ae759b505276a3b382415c1ac51f2',
    '32c7d214f288a0374560aa29938b43a0ab36f761cbe2cef0438d9b9002634558',
    '41 probe IDs, 90 rows, 41 positive rows, and 49 negative rows',
    'all 90 `fixtureCaseSpecDigest` values independently recompute',
    '272,790 canonical LF bytes',
    'APC-V06-1 / DS5-R1 closed for the stated evidence/extraction array class',
    'APC-V06-2 / DS5-R2 schema-construction portion closed',
    'DS5-R5 closed',
    'duplicate-free logical sets with canonical serialization order',
    'supersedesArtifactRef` is now typed as non-recursive `ProbeArtifactIdentityRef | null`',
    'DS4-R1 remains open — canonical object succession and controlled-vocabulary congruence are incomplete',
    'DS4-R2 remains open — controlled scope/policy/matrix version identity is not fully congruent',
    'DS4-R3 remains open — relationship-evidence derivation lineage is incomplete',
    'DS4-R4 remains open — access/artifact policy evaluation is not deterministic at subject, dimension-family, and fact-use boundaries',
    'ControlledCanonicalSubjectKind`, `ControlledActorKind`, and `ControlledSourceEntityKind` remain absent',
    '16/17 keys',
    'DS5-R3 — requirement coverage binding and tier-necessity rationale remain absent',
    'DS5-R4 — evidence nullability and conditional audit/environment semantics remain incongruent',
    'Zero of 90 matrix rows carry `requirementId` or `requirementIds`',
    'Thirty of forty-one probes still lack a `design_structural` row',
    'All 90 rows still list `environmentRef` and `auditEventRef` as mandatory evidence fields',
    'DS6-R1 — extraction-profile generation content is not machine-bound',
    'DS6-R2 — contradiction ruleset and contradiction-class vocabulary are undefined',
    'the profile literal occurs three times in the acceptance contract and nowhere else',
    'no exact machine-readable requirement inventory exists',
    'no machine-readable anchor/ordinal/table-row assignment artifact exists',
    'no direct/transitive reference-selection closure defines which references belong in `crossReferences`',
    'the rules-version literal occurs exactly once in the reviewed artifact set',
    'the controlled-vocabulary registry has no contradiction-class controlled type',
    '`detectedContradictionClasses` remains an uncontrolled `string[]`',
    'G1-PROBE-EVIDENCE-ARRAY-CANONICALITY',
    'G1-DESIGN-EXTRACTION-DIGEST-PROFILE',
    'G1-PROBE-REQUIREMENT-COVERAGE-BINDING',
    'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE',
    'G1-PROBE-ARTIFACT-SUPERSESSION-BOUND',
    'G1-DESIGN-EXTRACTION-PROFILE-ARTIFACT-EXACTNESS',
    'G1-CONTRADICTION-RULES-ARTIFACT-VOCABULARY',
    'binding-release-candidate pin selection `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`',
    'QA reached FAIL on 43/45 structural checks with two hard machine-consumability findings',
    'even a future narrow PASS on those two items would not constitute design adoption',
    'does not close C-1/C-2/C-2A/H-0',
    'Legal redline/document regeneration therefore remains prohibited pending authorized remediation landing',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'g1-ds3-v07-hardening-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=282/282' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 282/282')
exit_file = base / 'g1-ds3-v07-hardening-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'g1-ds3-v07-hardening-review-validation.txt'
errout = base / 'g1-ds3-v07-hardening-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'), end='')
