from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'g1-ds3-v06-hardening-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — G1 acceptance-probe v0.6 hardening candidate',
    '5400ea4f370a11e6d5f35e3ce4de51582bbde4d0',
    'ac0bea6cb38f024c696e3b8fcb89e691a817e84d',
    'aba7d64af3818a9518c14f394ec67246756f113e',
    'machine-consumability hardening-responsiveness PASS for the v0.4 array/pin/probe-tier defects, but Compliance design adoption HOLD pending the unchanged DS4 design-suite residuals and DS5-R1 through DS5-R5',
    '264/264 checks passed',
    'e91ce5b96c8829fd1dff64974416012621860730850c205b89971f5ee58a7d19',
    '6a0e27639deb62400f0c3c0cc8cce148147e79b00da30e1930ccf6b44d69f268',
    '4e8d9aad3d4cb361ad9d8562b8253174cc46a47bb19a9ea52676d2e513690d68',
    '41 probe IDs, 86 rows, 41 positive rows, and 45 negative rows',
    'all 86 `fixtureCaseSpecDigest` values independently recompute',
    'APC-V04-1 closed — matrix byte-count pin is internally exact',
    'APC-V04-2 closed — stale self-reference removed',
    'APC-V04-3 closed for matrix arrays',
    'APC-V04-4 closed for fixture-input digest selection',
    '260,610 canonical LF bytes',
    'duplicate-free logical-set semantics and canonical UTF-8 byte-wise lexicographic ordering',
    'the evidence envelope\'s `probeTier`, never the static union of matrix-row tiers',
    'DS4-R1 remains open — canonical object succession and controlled-vocabulary congruence are incomplete',
    'DS4-R2 remains open — controlled scope/policy/matrix version identity is not fully congruent',
    'DS4-R3 remains open — relationship-evidence derivation lineage is incomplete',
    'DS4-R4 remains open — access/artifact policy evaluation is not deterministic at subject, dimension-family, and fact-use boundaries',
    'ControlledCanonicalSubjectKind`, `ControlledActorKind`, and `ControlledSourceEntityKind` remain absent',
    '16/17 keys',
    'DS5-R1 — digest-participating evidence arrays still lack ordering and uniqueness semantics',
    'DS5-R2 — `HS-DESIGN-EXTRACT-1` digest inputs are not reproducibly schema-exact',
    'DS5-R3 — requirement coverage binding and tier-necessity rationale remain absent',
    'DS5-R4 — evidence nullability and conditional audit/environment semantics remain incongruent',
    'DS5-R5 — artifact supersession recursion remains type-unbounded',
    '`ExactProbeArtifactRef.sourceRefs`',
    '`HybridProbeRunEvidence.pinnedDesignRefs`',
    '`HybridProbeRunEvidence.fixtures`',
    '`HybridProbeRunEvidence.failureReasonCodes`',
    '`DesignStructuralExtraction.crossReferenceDigests`',
    'probeRunEvidenceDigest` is defined over the canonical evidence object excluding itself',
    'inclusive/exclusive byte offsets are described in prose but given no exact schema member names',
    '`contradictionCheckDigest` appears only as an output field',
    'Thirty of forty-one probes still lack a `design_structural` row',
    'all eight pure design-only rows, still lists `environmentRef` as mandatory',
    '`ExactProbeArtifactRef.supersedesArtifactRef` recursively embeds `ExactProbeArtifactRef | null`',
    'G1-PROBE-EVIDENCE-ARRAY-CANONICALITY',
    'G1-DESIGN-EXTRACTION-DIGEST-PROFILE',
    'G1-PROBE-REQUIREMENT-COVERAGE-BINDING',
    'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE',
    'G1-PROBE-ARTIFACT-SUPERSESSION-BOUND',
    '84fbaa018e1e30119c1f90198758049f32a95fde2a0f5a66442aabf56fdb3564',
    'PASS-WITH-WARNINGS on 37/37 mechanical checks',
    'exact corrective v0.7 before machine-consumability forward motion',
    'the extended diff versus pre-violation `29767330fe834956428afd5abb8e68cc691c22fc`',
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
probe = base / 'g1-ds3-v06-hardening-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=264/264' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 264/264')
exit_file = base / 'g1-ds3-v06-hardening-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'g1-ds3-v06-hardening-review-validation.txt'
errout = base / 'g1-ds3-v06-hardening-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'), end='')
