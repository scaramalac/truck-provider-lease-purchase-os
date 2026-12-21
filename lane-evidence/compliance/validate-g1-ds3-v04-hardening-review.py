from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'g1-ds3-v04-hardening-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G1 DS3 hardening candidate and acceptance-probe v0.4',
    '0dbb44c48fac6f168b6ed08d649ad32e17142f62',
    'd78b80fb99e77053c37b9bb57b9f2131b2aeae74',
    'e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0',
    'substantial DS3/APC hardening-responsiveness PASS, including fixture-digest MC-1 responsiveness, but Compliance design adoption HOLD pending DS4-R1 through DS4-R5',
    '237/237 checks passed',
    'cc5c12504cb7db0db4f1f62cddd72731acb2e70d',
    '**260,896 canonical LF bytes**',
    '**260,800 canonical LF bytes**',
    'Eighteen rows carry `design_structural` together with at least one implementation-family tier',
    '`tiers` has 5 distinct orderings and is lexicographically sorted in 86/86 rows',
    '`requiredPolicyKeys` has 16 distinct orderings and is non-lexicographic in 86/86 rows',
    'G1-PROBE-PIN-INTERNAL-EXACTNESS',
    'G1-PROBE-FIXTURE-TIER-DIGEST-SELECTION',
    'freeze-violation enforcement ruling at `4c15ea9f`',
    "software-factory's v0.5 array-canonicality supersession notice at `1abcd27f`",
    'v0.6 probe-tier fixture-digest supersession notice at `a6c3cfd3`',
    'design commit `aba7d64af3818a9518c14f394ec67246756f113e`',
    'enforcement commit `e1c1ee24` subsequently completed byte-exact restoration of `legal-package/phase11-legal-document-manifest.json`',
    'the extended diff versus pre-violation `29767330fe834956428afd5abb8e68cc691c22fc`',
    '5fc54c20bdb80d658974a3ac929014f3e006b455f0cfca5b87ab92a4c064b3d6',
    '0674f44019dfa59b142235a6a5d50133290ecdca2fe3163a4822515610de9a00',
    'e67f3bf28911e529860f4d1435872428fa93e2b14f983950d2d37e26fe3d1d46',
    'all 86 v2 `fixtureCaseSpecDigest` values independently recompute',
    'DS3-R1 — derived-fact revision/correction identity: substantially design-responsive',
    'DS3-R2 — controlled scope/policy/matrix artifact identity: substantially design-responsive',
    'DS3-R3 — deterministic access algorithm: substantial design responsiveness',
    'DS3-R4/APC-R1 through APC-R5 — acceptance-probe machinery: substantial design responsiveness',
    'PartyRelationshipEvidencePayload',
    'DS4-R1 — canonical object/reference succession across the v0.3/v0.4 boundary is not implementation-congruent',
    'DS4-R2 — controlled vocabulary use is internally incongruent across legacy unions, inline unions, and the registry',
    'DS4-R3 — asserted relationship evidence cannot yet populate exact derivation input lineage',
    'DS4-R4 — access/artifact policy evaluation remains non-deterministic at subject, dimension-family, and fact-use boundaries',
    'DS4-R5 — probe coverage/evidence machinery is improved but still not implementation-grade',
    '`SourceObjectRef` in the v0.3 domain contract still uses raw `sourceSystem: string`',
    '`ImmutableArtifactRef` in the v0.3 domain contract has no tenant field',
    'no `ControlledCanonicalSubjectKind`, `ControlledActorKind`, or `ControlledSourceEntityKind` type',
    '`w2` is unregistered',
    '`restatement_projection`; the registry uses `restated_projection`',
    '`DerivedRelationshipInputRef` requires `inputRevision`, `correctionChainId`, `payloadHash`',
    '`derivationPolicyVersion: string`',
    'Four of five overlay families',
    'Sixteen of seventeen such keys are neither registered controlled fact kinds nor registered assertion keys',
    'QA MC-2 is not addressed',
    'Six rows retain duplicate `requiredPolicyKeys` entries',
    'Rows have no `requirementId` or requirement binding',
    'Thirty of forty-one probes have no `design_structural` row',
    '`ExactProbeArtifactRef.supersedesArtifactRef` recursively embeds the same type',
    'G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE',
    'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE',
    'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE',
    'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS',
    'G1-PROBE-MATRIX-ARRAY-SEMANTICS',
    'G1-PROBE-REQUIREMENT-COVERAGE-BINDING',
    'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE',
    'additive lane-evidence publication is permissible under CTO clarification `9f90becf`',
    'Product-engineer C-1/C-2/C-2A/H-0 remediation implementation batches are documented in lane evidence and preserved in git history',
    'They are not present as current controlled implementation state',
    'Legal redline/document regeneration therefore remains prohibited pending Compliance verification',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'g1-ds3-v04-hardening-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=237/237' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 237/237')
exit_file = base / 'g1-ds3-v04-hardening-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'g1-ds3-v04-hardening-review-validation.txt'
errout = base / 'g1-ds3-v04-hardening-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'), end='')
