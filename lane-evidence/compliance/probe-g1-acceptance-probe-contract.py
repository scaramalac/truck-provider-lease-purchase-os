from pathlib import Path
import hashlib
import subprocess
import sys

COMMIT = '63b7b511e83d5ea2620bf18ae86c9e25eead9821'
PATH = 'docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md'
EXPECTED_SHA = 'c8f4c1a052bd423694c299c3f4603ccad65e571ced4b02c5b650fdf136fb7567'
INTEGRATION_HEAD = 'b04018c908ff522cd60712ef486bf1d98689f7fa'
OUT = Path(__file__).resolve().parent / 'g1-acceptance-probe-contract-probe.txt'

checks = []

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def run_git(args):
    return subprocess.run(['git'] + args, cwd=Path(__file__).resolve().parents[2], capture_output=True)

proc = run_git(['show', f'{COMMIT}:{PATH}'])
check('git object extraction exit zero', proc.returncode == 0, f'exit={proc.returncode}')
data = proc.stdout if proc.returncode == 0 else b''
text = data.decode('utf-8', errors='replace')
lines = text.splitlines()
sha = hashlib.sha256(data).hexdigest()

check('canonical sha256 exact', sha == EXPECTED_SHA, sha)
check('canonical byte length exact', len(data) == 35142, str(len(data)))
check('line count exact', len(lines) == 535, str(len(lines)))
check('canonical LF only', b'\r' not in data, f'cr_bytes={data.count(bytes([13]))}')

required_presence = [
    ('status v0.1 additive candidate', 'v0.1 — queued off-integration additive acceptance-probe candidate'),
    ('design-only binding posture', 'design-only. This document authorizes no schema migration'),
    ('own review adoption requirement', 'Adoption requires its own CTO/architecture and Compliance review'),
    ('grammar pin exact', '46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e'),
    ('source v0.2 pin exact', 'b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d'),
    ('entity v0.2 pin exact', 'bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72'),
    ('resolver v0.2 pin exact', 'a487f55413124a2a6613cef980410bd559b757f634c080277c4ac8d60de11a5c'),
    ('domain v0.3 context pin exact', '373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2'),
    ('implementation plan v0.3 context pin exact', '52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec'),
    ('repinning rule', 'A probe result against one artifact hash must never be represented as a result against another hash'),
    ('two-tier doctrine', 'Two evidence tiers are distinct'),
    ('positive negative pairing doctrine', 'Positive and negative controls are paired'),
    ('independent recomputation doctrine', 'Independent recomputation is mandatory'),
    ('synthetic fixture doctrine', 'Synthetic fixtures must be non-confidential'),
    ('machine output doctrine', 'Machine-readable outputs are required'),
    ('unknown outcome doctrine', 'Unknown is a valid expected outcome'),
    ('fail-closed doctrine', 'Fail-closed behavior is evidence'),
    ('no cross-tier inflation doctrine', 'No cross-tier inflation'),
    ('confidential oracle doctrine', 'No confidential oracle leakage'),
    ('freeze discipline doctrine', 'Freeze discipline remains binding'),
    ('probe run evidence interface', 'interface HybridProbeRunEvidence'),
    ('probe tier field', "probeTier: 'design_structural' | 'implementation_executable' | 'integration_negative' | 'replay_verification'"),
    ('outcome class type', 'type ProbeOutcomeClass'),
    ('input digest canonical grammar rule', '`inputDigest` and `outputDigest` use `HS-CANON-JSON-1` lowercase SHA-256'),
    ('not applicable rationale rule', '`not_applicable` probe results require explicit scoped rationale'),
    ('inconclusive not pass rule', '`inconclusive` means evidence cannot support a verdict. It does not count as PASS'),
    ('fixture family source replay', '`SRC-REPLAY-1`'),
    ('fixture family correction', '`SRC-CORRECT-1`'),
    ('fixture family wrong artifact kind', '`SRC-ARTIFACT-WRONGKIND-*`'),
    ('fixture family temporal', '`SRC-TIME-*`'),
    ('fixture family exact units', '`SRC-UNITS-*`'),
    ('fixture family capacity', '`ENT-CAPACITY-1`'),
    ('fixture family overlap', '`ENT-OVERLAP-*`'),
    ('fixture family relationship chains', '`ENT-RELCHAIN-*`'),
    ('fixture family sensitive evidence', '`ENT-SENSITIVE-*`'),
    ('fixture family resolver NA', '`SNAP-NA-*`'),
    ('fixture family resolver access', '`SNAP-ACCESS-*`'),
    ('fixture family resolver replay', '`SNAP-REPLAY-*`'),
    ('shared canon byte probe', '`HS-CANON-BYTE-REPRO`'),
    ('shared control total probe', '`HS-CONTROL-TOTAL-RECOMPUTE`'),
    ('shared time probe', '`HS-TIME-BOUNDARY-NULL`'),
    ('shared source key probe', '`HS-SRCKEY-NORMALIZATION`'),
    ('shared exact units probe', '`HS-EXACT-UNITS`'),
    ('shared artifact matrix probe', '`HS-ARTIFACT-MATRIX-APPLICABILITY`'),
    ('shared relationship derivation probe', '`HS-REL-DERIVE-LINEAGE`'),
    ('shared provenance access audit probe', '`HS-PROVENANCE-ACCESS-AUDIT`'),
    ('source artifact separation probe', '`G1-SRC-REVIEW-ARTIFACT-TYPE-SEPARATION`'),
    ('source canonical hash probe', '`G1-SRC-CANONICAL-HASH-GRAMMAR`'),
    ('source valid time probe', '`G1-SRC-VALID-TIME-SCOPE`'),
    ('source exact units probe', '`G1-SRC-EXACT-UNITS`'),
    ('source correction congruence probe', '`G1-SRC-CORRECTION-CONGRUENCE`'),
    ('entity role capacity probe', '`ENT-PARTY-ROLE-CAPACITY`'),
    ('entity sourcekey probe', '`ENT-IDENTITY-SOURCEKEY-GRAMMAR`'),
    ('entity overlap probe', '`ENT-TEMPORAL-OVERLAP-GRAMMAR`'),
    ('entity derivation lineage probe', '`ENT-RELATIONSHIP-DERIVATION-LINEAGE`'),
    ('entity artifact matrix probe', '`ENT-ARTIFACT-REQUIREMENT-MATRIX`'),
    ('entity evidence access retention probe', '`ENT-EVIDENCE-ACCESS-RETENTION`'),
    ('resolver compose probe', '`SNAP-SOURCE-ENVELOPE-COMPOSE`'),
    ('resolver identity probe', '`SNAP-FACT-ACTOR-IDENTITY`'),
    ('resolver NA probe', '`SNAP-NA-EVIDENCE-GATE`'),
    ('resolver digest time probe', '`SNAP-DIGEST-TIME-GRAMMAR`'),
    ('resolver provenance access audit probe', '`SNAP-PROVENANCE-ACCESS-AUDIT`'),
    ('resolver persistence retention probe', '`SNAP-PERSISTENCE-RETENTION`'),
    ('cross suite hash pinning probe', '`G1-DESIGN-HASH-PINNING`'),
    ('cross suite frozen surface probe', '`G1-FROZEN-SURFACE-BOUNDARY`'),
    ('cross suite oracle boundary probe', '`G1-CONFIDENTIAL-ORACLE-BOUNDARY`'),
    ('cross suite activation inflation probe', '`G1-NO-ACTIVATION-INFLATION`'),
    ('digest array ordering refinement', 'Canonical digest array ordering refinement'),
    ('duplicate exact entries rule', 'duplicate exact entries are not collapsed by sorting'),
    ('probe evidence immutable lifecycle', 'Probe evidence is immutable once emitted'),
    ('acceptance sequence compliance re-review', 'Compliance re-reviews exact revised design artifacts'),
    ('implementation probes require approval', 'implementation-tier probes are implemented under approved file allowlists'),
    ('design description cannot waive implementation probe', 'A missing implementation-tier probe cannot be waived merely because the design document describes the behavior'),
    ('validation contract section', '## 12. Validation contract'),
    ('open decisions section', '## 13. Open decisions requiring disposition'),
    ('non-goals section', '## 14. Explicit non-goals'),
    ('no test harness implementation authorization', 'test harness implementation, product implementation, schema migration'),
    ('no payroll settlement contract authorization', 'payroll execution, settlement posting, contract generation, signature execution'),
]
for name, needle in required_presence:
    check(name, needle in text)

required_absent = [
    ('DS2 vocab registry probe absent', 'G1-VOCAB-REGISTRY-ARTIFACT'),
    ('DS2 scope grammar probe absent', 'G1-SCOPE-REFERENCE-GRAMMAR'),
    ('DS2 party unknown adaptation probe absent', 'G1-PARTY-KIND-UNKNOWN-ADAPTATION'),
    ('DS2 relationship digest congruence probe absent', 'G1-REL-DERIVE-DIGEST-CONGRUENCE'),
    ('DS2 access redaction probe absent', 'G1-ACCESS-REDACTION-SEMANTICS'),
    ('evidence envelope version field absent', 'evidenceEnvelopeVersion'),
    ('fixture versions field absent', 'fixtureVersions'),
    ('fixture digests field absent', 'fixtureDigests'),
    ('policy refs field absent', 'policyRefs'),
    ('vocabulary registry refs field absent', 'vocabularyRegistryRefs'),
]
for name, needle in required_absent:
    check(name, needle not in text)

forbidden = ['5,995', '8,750', '3,450', '12,500', 'TODO', 'FIXME', '/Users/scara', 'C:\\Users\\scara']
for needle in forbidden:
    check('forbidden/confidential token absent: ' + needle, needle not in text)

tree = run_git(['ls-tree', INTEGRATION_HEAD, PATH])
check('acceptance contract absent from integration head', tree.returncode == 0 and tree.stdout == b'', f'ls-tree-bytes={len(tree.stdout)}')

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines_out = [
    'G1 acceptance-probe contract mechanical probe',
    f'candidate_commit={COMMIT}',
    f'integration_head={INTEGRATION_HEAD}',
    f'canonical_sha256={sha}',
    f'bytes={len(data)}',
    f'lines={len(lines)}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines_out.append('failures:')
    lines_out.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines_out) + '\n', encoding='utf-8')
print('\n'.join(lines_out))
sys.exit(1 if failed else 0)
