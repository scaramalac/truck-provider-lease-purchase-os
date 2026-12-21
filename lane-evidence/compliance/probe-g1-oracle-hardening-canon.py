from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
out_dir = Path(__file__).resolve().parent
patch_path = root / 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch'
packet_path = root / 'lane-evidence/software-factory/g1-dom-00-architecture-decision-packet-2026-12-17.md'
gino_path = root / 'lane-evidence/gino/g1-oracle-provenance-and-hardening-verification.md'
manifest_path = out_dir / 'v5-oracle-manifest-compliance-pin-2026-12-17.json'
currentness_path = out_dir / 'g1-oracle-hardening-currentness-2026-12-17.txt'
ref_path = Path('C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json')
golden_path = Path('C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md')

checks = []
def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def read_canonical_git_text(repo_relative_path, fallback_path):
    try:
        data = subprocess.check_output(['git', 'show', 'HEAD:' + repo_relative_path], cwd=root)
        return data.decode('utf-8')
    except Exception:
        return fallback_path.read_text(encoding='utf-8') if fallback_path.exists() else ''

patch = read_canonical_git_text('lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch', patch_path)
packet = packet_path.read_text(encoding='utf-8') if packet_path.exists() else ''
gino = gino_path.read_text(encoding='utf-8') if gino_path.exists() else ''
currentness = currentness_path.read_text(encoding='utf-8') if currentness_path.exists() else ''
patch_sha = hashlib.sha256(patch.encode('utf-8')).hexdigest()

check('patch artifact exists', patch_path.exists())
check('patch sha256 matches QA/Gino recorded digest', patch_sha == '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef', patch_sha)
check('patch line count matches QA report', len(patch.splitlines()) == 564, str(len(patch.splitlines())))

targets = re.findall(r'^diff --git a/(\S+) b/\S+$', patch, re.M)
check('patch targets exactly validation-infrastructure files', targets == [
    'scripts/validate-v5-reference-fixtures.ts',
    'tests/helpers/v5-golden-fixtures.ts',
    'tests/unit/v5-golden-fixture-harness.test.ts',
], ','.join(targets))
check('patch does not touch product/legal/db surfaces', not any(t.startswith(('app/', 'lib/', 'db/', 'legal-package/')) for t in targets))

needles = {
    'oracle manifest env pinning': 'V5_ORACLE_MANIFEST_PATH',
    'oracle manifest version pinning': 'V5_ORACLE_MANIFEST_VERSION',
    'required oracle manifest mode': 'V5_REQUIRE_ORACLE_MANIFEST',
    'manifest schema': 'v5-oracle-manifest/v1',
    'missing/extra document coverage fail-closed': 'oracle document coverage mismatch',
    'approval owner required': 'approvalOwner must be a non-empty string',
    'sha mismatch fail-closed': 'approved oracle sha256 mismatch',
    'byte length mismatch fail-closed': 'approved oracle byteLength mismatch',
    'manifest version mismatch fail-closed': 'approved oracle manifest version mismatch',
    'exact decimal parser': 'parseExactUsdDecimalToCents',
    'two-fractional-digit regex': r'(?:\.(\d{1,2}))?',
    'safe integer cent guard': 'Number.isSafeInteger(cents)',
    'tagged exact-cent object': "unit: 'usd_cents'",
    'exact actual money validation': 'assertV5ExactMoneyActual',
    'unitless money prohibited': 'unitless numbers and floating-point approximations are prohibited',
    'V5 runner uses canonical money expectation': 'canonicalExpectation: canonicalV5Expectation',
    'V5 runner validates exact actual money': 'validateActual: (actual, expected) => assertV5ExactMoneyActual(actual, expected)',
    'raw-number negative control': 'rawResults.every((result) => result.status === \'handler-error\')',
    'digest negative control': "toThrow('sha256 mismatch')",
    'byte-length negative control': "toThrow('byteLength mismatch')",
    'coverage negative control': "toThrow('missing=[v5.reference-test-fixtures]')",
}
for name, needle in needles.items():
    check(name, needle in patch)

money_keys = []
in_list = False
for line in patch.splitlines():
    if 'V5_MONEY_EXPECTATION_KEYS = Object.freeze' in line:
        in_list = True
        continue
    if in_list and line.startswith('+] as const'):
        break
    if in_list and line.startswith('+'):
        money_keys.extend(re.findall(r"'([^']+)'", line[1:]))

oracle_keys = []
oracle_descriptions = []
if ref_path.exists():
    oracle = json.loads(ref_path.read_text(encoding='utf-8'))
    for case in oracle.get('cases', []):
        oracle_descriptions.append(str(case.get('description', '')))
        for key in case.get('expected', {}):
            if key not in oracle_keys:
                oracle_keys.append(key)
non_money = {'cumulative','marketplace','billable_external_actions','unique_benefit_ids','blind_retry','billable_actions_until_verified','status','execution_permitted','billable_actions'}
oracle_money = {k for k in oracle_keys if k not in non_money}
check('host-local V5 oracle available for key-shape-only comparison', ref_path.exists())
check('all current oracle money keys covered by patch list', oracle_money.issubset(set(money_keys)), 'missing_count=' + str(len(oracle_money - set(money_keys))))
check('current oracle non-money keys are not misclassified as money', not (non_money & set(money_keys)), 'bad_count=' + str(len(non_money & set(money_keys))))
check('cumulative recipe dimension remains non-money', 'cumulative' not in money_keys)
extra_money = sorted(set(money_keys) - oracle_money)
check('extra patch money keys are limited to explicit future/legacy USD names', set(extra_money) == {'annual_usd','monthly_usd'}, ','.join(extra_money))

confidential_hits = 0
if golden_path.exists():
    for line in golden_path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if len(line) >= 40 and line in patch:
            confidential_hits += 1
for desc in oracle_descriptions:
    if len(desc) >= 20 and desc in patch:
        confidential_hits += 1
check('no long confidential oracle lines/descriptions copied into patch', confidential_hits == 0, 'hits=' + str(confidential_hits))

manifest = None
manifest_canonical_bytes = b''
try:
    manifest_canonical_bytes = manifest_path.read_bytes().replace(bytes([13, 10]), bytes([10]))
    manifest = json.loads(manifest_canonical_bytes.decode('utf-8'))
except Exception:
    pass
check('compliance oracle manifest exists and parses', isinstance(manifest, dict))
check('compliance oracle manifest canonical LF sha256/bytes exact', hashlib.sha256(manifest_canonical_bytes).hexdigest() == '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737' and len(manifest_canonical_bytes) == 1131)
if isinstance(manifest, dict):
    check('manifest schema/approval status exact', manifest.get('schemaVersion') == 'v5-oracle-manifest/v1' and manifest.get('approvalStatus') == 'approved')
    docs = manifest.get('documents', [])
    check('manifest has exactly two document pins', len(docs) == 2)
    by_id = {d.get('documentId'): d for d in docs if isinstance(d, dict)}
    check('manifest required document IDs exact', set(by_id) == {'v5.reference-test-fixtures','v4.golden-fixture-spec'})
    for docid, path in [('v5.reference-test-fixtures', ref_path), ('v4.golden-fixture-spec', golden_path)]:
        pin = by_id.get(docid, {})
        raw = path.read_bytes() if path.exists() else b''
        check(f'{docid} sha256 matches host oracle', pin.get('sha256') == hashlib.sha256(raw).hexdigest())
        check(f'{docid} byteLength matches host oracle', pin.get('byteLength') == len(raw))
        check(f'{docid} fileName matches host oracle', pin.get('fileName') == path.name)
        check(f'{docid} approval metadata present', bool(pin.get('approvalOwner')) and bool(pin.get('approvalDate')))
        check(f'{docid} initial pin has explicit empty supersession lineage', pin.get('supersedes') == [])
    manifest_text = manifest_canonical_bytes.decode('utf-8')
    check('manifest uses scoped compliance approval owner', 'synthetic-validation oracle identity only' in manifest_text)
    check('manifest version is compliance pin v1', manifest.get('manifestVersion') == '2026-12-17.compliance-pin.v1')

check('G1-DOM-00 packet exists', packet_path.exists())
check('G1-DOM-00 packet canon input head predates compliance HDC review', '7bf995b5c64c90262a15ff217f1cd4764e4293a0' in packet)
missing_hdc = [x for x in ['HDC-R1','HDC-R2','HDC-R3','HDC-R4'] if x not in packet]
check('G1-DOM-00 packet does not disposition compliance HDC residuals', len(missing_hdc) == 4, 'missing=' + ','.join(missing_hdc))
check('G1-DOM-00 packet correctly treats product implementation as blocked', 'all product implementation as blocked' in packet)
check('G1-DOM-00 packet confirms C-1/C-2/C-2A/H-0 hard dependency', 'C-1/C-2/C-2A/H-0 remediation lands and Compliance verifies it' in packet)
check('Gino provenance evidence corroborates both approved oracle digests', '706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c' in gino and '535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3' in gino)

# Off-integration v0.2 hybrid-contract hardening candidate review. The candidate is design-only;
# these checks verify vocabulary/shape, not implementation readiness.
v02_sha = 'a888272018ffe7f72ad741db603ed6e5ac4e1070'
def git_show(spec):
    r = subprocess.run(['git','show',spec], cwd=root, text=True, encoding='utf-8', errors='replace', capture_output=True)
    return r.stdout if r.returncode == 0 else ''
v02_contract = git_show(v02_sha + ':docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md')
v02_plan = git_show(v02_sha + ':docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md')
v02_diff = subprocess.run(['git','diff','--name-status','73ab663380aac679969744b2dd5e0502768e1f6c..'+v02_sha], cwd=root, text=True, encoding='utf-8', errors='replace', capture_output=True).stdout
check('v0.3 hardening candidate branch content available', bool(v02_contract and v02_plan))
check('v0.3 candidate touches only hybrid docs plus lane evidence', sorted(line.split('\t')[-1] for line in v02_diff.splitlines() if line.strip()) == [
    'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md',
    'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md',
    'lane-evidence/software-factory/g1-domain-contract-v02-hardening-2026-12-17.md',
    'lane-evidence/software-factory/g1-domain-contract-v03-hardening-2026-12-17.md',
])
check('v0.3 candidate has no product/code/db/test/script surface', not any(line.split('\t')[-1].startswith(('app/','lib/','db/','tests/','scripts/','legal-package/')) for line in v02_diff.splitlines() if line.strip()))

v02_needles = {
    'v0.3 marks HDC hardening': 'hardened for compliance residuals HDC-R1 through HDC-R4 plus follow-on artifact/tri-state fact alignment',
    'party relationship dimension added': '| Party relationship/control | direct/indirect ownership chain',
    'party evidence type present': 'interface PartyRelationshipEvidence',
    'ownership exact integer basis points': 'ownershipBasisPoints: number | null',
    'ownership null unknown zero evidenced absence': 'Null means unknown; zero means evidenced no ownership',
    'family proxy nominee support guarantee facets': 'Family, proxy, nominee, support, guarantee, financial-dependence, management-control, operations-control, and decision-independence facts',
    'missing relationship evidence never independent': 'Absence of relationship evidence is `unknown` and fails closed',
    'review artifact ref type present': 'interface ReviewArtifactRef',
    'artifact exact id version hash': 'artifactId: string;',
    'artifact reviewer authority class': 'reviewerAuthorityClass: ReviewAuthorityClass',
    'artifact jurisdiction scope': 'jurisdictionScope: string | null',
    'artifact supersession lineage': 'supersedesArtifactId: string | null',
    'classification uses exact artifact ref': 'reviewArtifact: ReviewArtifactRef | null',
    'immutable artifact ref type present': 'interface ImmutableArtifactRef',
    'artifact hash algorithm sha256': "hashAlgorithm: 'sha256'",
    'artifact canonical serialization': 'canonicalSerialization: string',
    'artifact kind typed': 'artifactKind: ArtifactKind',
    'review artifact extends immutable ref': 'interface ReviewArtifactRef extends ImmutableArtifactRef',
    'tri-state fact value type': 'type TriStateFactValue',
    'relationship direction explicit': 'relationshipDirection: RelationshipDirection',
    'through-party lineage': 'throughPartyId: string | null',
    'overlap roles machine-visible': 'overlapRoles: OverlapRole[]',
    'decision independence facts machine-visible': 'decisionIndependenceFacts: DecisionIndependenceFact[]',
    'evidence source date document refs': 'evidenceDocumentRef: ImmutableArtifactRef | null',
    'required party class omission blocking': 'omission of a required party class',
    'activation gate type present': 'type ActivationGate =',
    'source observed gate': "'source_observed_existence'",
    'synthetic analysis gate': "'synthetic_internal_analysis'",
    'contract generation gate': "'contract_package_generation'",
    'signature gate': "'signature_execution'",
    'payroll gate': "'payroll_setup_or_pay_execution'",
    'settlement gate': "'contractor_settlement_posting'",
    'external operations gate': "'external_operational_activation'",
    'termination correction gate': "'termination_suspension_or_correction_transition'",
    'gate decision audit lineage': 'decisionAuditEventId: string | null',
    'gate decision tenant identity': 'organizationId: string;',
    'gate decision jurisdiction scope': 'jurisdictionScope: string | null',
    'gate decision valid time': 'validThrough: string | null',
    'gate required evidence codes': 'requiredEvidenceCodes: string[]',

    'contract canon readiness type present': 'interface ContractCanonReadiness',
    'signed election artifact refs': 'signedElectionArtifacts: ImmutableArtifactRef[]',
    'template artifact refs': 'templateArtifactRefs: ImmutableArtifactRef[]',
    'generated artifact refs': 'generatedArtifactRefs: ImmutableArtifactRef[]',
    'unresolved signing blockers': 'unresolvedSigningBlockerCodes: string[]',
    'financing election artifact': 'financingElectionArtifact: ImmutableArtifactRef | null',
    'related party matrix artifact refs': 'relatedPartyMatrixArtifacts: ImmutableArtifactRef[]',
    'related party gate decision': 'relatedPartyGateDecision: ActivationGateDecision | null',
    'domain completeness renamed': "domainCompleteness: 'domain_complete' | 'materially_incomplete' | 'conflicted' | 'blocked'",
    'domain complete not legal readiness': 'It is **not** legal/document readiness, contract-generation readiness, signing readiness, payroll readiness',
    'null readiness never ready': '`null` or `not_evaluated` means no legal readiness inference is available; it never means ready',
    'resolver limited to source/synthetic': 'may directly mark only source-observed existence and synthetic analytical visibility',
    'probe related party canonical': 'HYB-H0-RELATED-PARTY-MATRIX',
    'probe artifact hash canonical': 'HYB-REVIEW-ARTIFACT-HASH-BIND',
    'probe legal readiness canonical': 'HYB-LEGAL-READINESS-NO-DEFAULT',
    'probe activation vocabulary canonical': 'HYB-ACTIVATION-VOCABULARY-SEPARATION',
}
for name, needle in v02_needles.items():
    check(name, needle in v02_contract)

plan_needles = {
    'plan includes HDC decision rows': 'Compliance HDC-R1 through HDC-R4 hardening decisions',
    'plan schema includes party relationship evidence': '`party_relationship_evidence`',
    'plan schema includes activation gate decisions': '`activation_gate_decisions`',
    'plan schema includes contract canon readiness': '`contract_canon_readiness`',
    'plan prohibits single activation boolean': 'no single cross-gate activation boolean',
    'plan requires exact artifact schema controls': 'exact artifact kind/version/hash/canonical serialization plus non-null reviewer identity, non-unknown authority class, scope, and valid-time fields',
    'plan resolver never converts completeness to eligibility': 'never converts domain completeness into downstream eligibility',
    'plan G1-DOM-07 acceptance includes all compliance probes': '`HYB-H0-RELATED-PARTY-MATRIX`, `HYB-REVIEW-ARTIFACT-HASH-BIND`, `HYB-LEGAL-READINESS-NO-DEFAULT`, and `HYB-ACTIVATION-VOCABULARY-SEPARATION` pass',
    'plan requires tri-state evidenced absence controls': 'explicit false, zero ownership, empty overlap roles, or negative independence facts require evidence source/date/document references',
    'plan requires gate tenant jurisdiction valid-time controls': 'gate-specific tenant/jurisdiction/valid-time, required-evidence, status/reason/authority/artifact/audit lineage',
    'plan keeps strict compliance remediation dependency': 'Compliance C-1/C-2/C-2A/H-0 implementation and independent verification must land first',
}
for name, needle in plan_needles.items():
    check(name, needle in v02_plan)

v02_confidential_hits = 0
if golden_path.exists():
    for line in golden_path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if len(line) >= 40 and (line in v02_contract or line in v02_plan):
            v02_confidential_hits += 1
for desc in oracle_descriptions:
    if len(desc) >= 20 and (desc in v02_contract or desc in v02_plan):
        v02_confidential_hits += 1
check('v0.3 candidate copies no long confidential oracle lines/descriptions', v02_confidential_hits == 0, 'hits=' + str(v02_confidential_hits))
check('integration currentness notes v0.3 remains off-integration', 'v0.3 hybrid docs exist only on off-integration candidate branch' in currentness)

for idx, label in [(1,'contract-generation controlled scope'),(2,'controlled legal-package scope'),(3,'C-1/C-2/C-2A/H-0 implementation-code surface'),(4,'hybrid docs'),(5,'V5 fixture harness/helper')]:
    check(f'currentness command {idx} empty for {label}', f'## command {idx}:' in currentness and f'# end command {idx} output; no path lines means no controlled scope changes' in currentness)
check('mechanical currentness scan exit zero', 'mechanical_scan_exit: 0' in currentness)

passed = sum(1 for _, ok, _ in checks if ok)
failed = len(checks) - passed
lines = [
    'G1/oracle hardening compliance canon probe',
    'confidential values are not emitted; only control labels, counts, approved hashes, and structural facts are reported',
    f'checks_passed: {passed}',
    f'checks_failed: {failed}',
    '',
]
for name, ok, detail in checks:
    lines.append(f"{'PASS' if ok else 'FAIL'}: {name}" + (f' — {detail}' if detail else ''))
text = '\n'.join(lines) + '\n'
(out_dir / 'g1-oracle-hardening-canon-probe.txt').write_text(text, encoding='utf-8')
print(text)
sys.exit(1 if failed else 0)
