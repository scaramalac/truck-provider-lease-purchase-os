from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
out_dir = Path(__file__).resolve().parent
notice_path = root / 'lane-evidence/software-factory/g1-source-envelope-import-contract-2026-12-17.md'
currentness_path = out_dir / 'g1-source-envelope-currentness-2026-12-17.txt'
ref_path = Path('C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json')
golden_path = Path('C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md')
candidate = 'a55de89ed65ae9266c3b98d8615464cca3ab810e'
v03 = 'a888272018ffe7f72ad741db603ed6e5ac4e1070'
base = '73ab663380aac679969744b2dd5e0502768e1f6c'

checks = []
def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def run(args):
    return subprocess.run(args, cwd=root, text=True, encoding='utf-8', errors='replace', capture_output=True)

def git_show(spec, binary=False):
    if binary:
        r = subprocess.run(['git','show',spec], cwd=root, capture_output=True)
        return r.stdout if r.returncode == 0 else b''
    r = run(['git','show',spec])
    return r.stdout if r.returncode == 0 else ''

notice = notice_path.read_text(encoding='utf-8') if notice_path.exists() else ''
currentness = currentness_path.read_text(encoding='utf-8') if currentness_path.exists() else ''
source_bytes = git_show(candidate + ':docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md', binary=True)
source = source_bytes.decode('utf-8') if source_bytes else ''
domain_bytes = git_show(candidate + ':docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', binary=True)
plan_bytes = git_show(candidate + ':docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', binary=True)

check('software-factory source-envelope notice exists on integration', notice_path.exists())
check('notice identifies additive source-envelope companion', 'additive only' in notice)
check('notice disclaims Compliance acceptance', 'Compliance acceptance of the source-envelope contract' in notice)
check('notice preserves exact v0.3 artifacts', 'exact v0.3-reviewed files remain unchanged' in notice)
check('notice candidate sha exact', candidate in notice)
check('candidate commit content available', bool(source_bytes and domain_bytes and plan_bytes))

inc_diff = run(['git','diff','--name-status',v03 + '..' + candidate]).stdout
inc_files = sorted(line.split('\t')[-1] for line in inc_diff.splitlines() if line.strip())
check('candidate increment adds exactly source contract plus lane notice', inc_files == [
    'docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md',
    'lane-evidence/software-factory/g1-source-envelope-import-contract-2026-12-17.md',
], ','.join(inc_files))
full_diff = run(['git','diff','--name-status',base + '..' + candidate]).stdout
full_files = [line.split('\t')[-1] for line in full_diff.splitlines() if line.strip()]
check('full candidate branch has no frozen/product implementation surface', not any(p.startswith(('app/','lib/','db/','tests/','scripts/','docs/evidence/','legal-package/')) for p in full_files))
check('full candidate branch remains hybrid docs plus lane evidence only', sorted(full_files) == sorted([
    'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md',
    'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md',
    'docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md',
    'lane-evidence/software-factory/g1-domain-contract-v02-hardening-2026-12-17.md',
    'lane-evidence/software-factory/g1-domain-contract-v03-hardening-2026-12-17.md',
    'lane-evidence/software-factory/g1-source-envelope-import-contract-2026-12-17.md',
]))

source_sha = hashlib.sha256(source_bytes).hexdigest() if source_bytes else 'missing'
check('source contract canonical LF sha256 exact', source_sha == 'e055a752d346ac66f8632ad868ecee9f80215acbc105e11bc1e01140e041dc27', source_sha)
check('source contract line count exact', len(source.splitlines()) == 489, str(len(source.splitlines())))
check('source contract canonical byte length exact', len(source_bytes) == 26034, str(len(source_bytes)))
crlf = source_bytes.replace(bytes([10]), bytes([13,10]))
check('source contract CRLF working-copy hash matches notice', hashlib.sha256(crlf).hexdigest() == 'ba58d6a6f2c876b4981f08042e0423396d66e2c58c418cd1447a5eb42b6ff5af')
check('v0.3 domain contract unchanged exactly', hashlib.sha256(domain_bytes).hexdigest() == '373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2')
check('v0.3 implementation plan unchanged exactly', hashlib.sha256(plan_bytes).hexdigest() == '52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec')

needles = {
    'design-only binding posture': 'design-only. This document authorizes no schema migration',
    'does not amend exact v0.3 artifacts': 'It does not amend the exact Compliance-reviewed v0.3 domain-contract/implementation-plan artifacts',
    'read-only inbound posture': 'Read-only inbound posture',
    'observation is not activation': 'Observation is not activation',
    'external IDs not canonical identity': 'External IDs are not canonical identity',
    'unknown stays unknown': 'Unknown stays unknown',
    'evidence is not approval': 'Evidence is not approval',
    'replay safe': 'Replay must be safe',
    'corrections forward-only': 'Corrections are forward-only',
    'ambiguity visible': 'Ambiguity is visible',
    'no confidential oracle ingestion': 'No confidential oracle ingestion',
    'no activation by adapter capability': 'No production activation by adapter capability',
    'hybrid source envelope interface': 'interface HybridSourceEnvelope',
    'tenant identity on envelope': 'organizationId: string;',
    'provider/environment identity': 'provider: string;',
    'source revision identity': 'sourceRevision: string;',
    'entity kind type': 'type HybridSourceEntityKind',
    'capability class type': 'type HybridSourceCapabilityClass',
    'mapping disposition type': 'type HybridMappingDisposition',
    'payload sha256 algorithm': "hashAlgorithm: 'sha256';",
    'canonical serialization field': 'canonicalSerialization: string;',
    'evidence document immutable ref': 'evidenceDocumentRef: ImmutableArtifactRef | null;',
    'correction lineage field': 'correctionOf: SourceObjectRef | null;',
    'synthetic marker': 'synthetic: boolean;',
    'existing integration rows reused': 'integration_import_batches` and `integration_import_rows',
    'payroll never settlement': 'Payroll records are wage/payroll evidence and must never project as contractor settlement facts',
    'settlement never payroll validation': 'contractor settlement evidence never projects as payroll wages',
    'amount integer minor explicit currency': 'Amounts use integer minor units and explicit currency',
    'null amount unknown not zero': 'Null amount is unknown, not zero',
    'pay plan scoped terms': 'Terms evidence resolves compensation method/version only within documented scope',
    'possession not ownership': 'possession does not imply ownership',
    '1099 not approval': 'A 1099 artifact is not independent-contractor approval',
    'false zero empty evidence lineage': 'Explicit false/zero/empty facts require evidence source/date/document lineage',
    'raw evidence and review artifact distinct': 'Raw evidence document and qualified review artifact references remain distinct',
    'artifact kind preserved': 'Artifact kind must be preserved',
    'artifact existence not gate eligibility': 'Artifact existence never crosses activation gates by itself',
    'financial missing coverage not zero': 'Missing material coverage produces materially incomplete financial truth, not zero cost',
    'batch control total': 'record count and control-total hash over `(entity kind, source object ID, source revision, payload hash)` tuples in deterministic order',
    'same replay no-op': 'Same tenant/provider/environment/entity/external ID/revision/hash replay is a no-op reconciliation',
    'changed hash conflict correction': 'Same identity with a different payload hash is a conflict or correction candidate',
    'tenant isolation replay': 'Same external ID in different tenants is independent',
    'mapping approval actor evidence scope': 'Manual mapping approval must record actor, timestamp, evidence, and scope',
    'quarantine visible': 'Quarantined/unresolved rows must remain queryable for audit and remediation',
    'artifact byte mutation tamper': 'Mutating artifact bytes while retaining the same reference is tamper evidence and fails closed',
    'no production writeback': 'No capability class authorizes production write-back',
    'tenant isolation security': 'Tenant isolation is mandatory at envelope, batch, mapping, artifact reference, and canonical projection levels',
    'snapshot preserves lineage': 'source lineage for every projected fact',
    'resolver preserves tri-state': 'tri-state relationship/evidence states',
    'validation replay idempotent': 'Replaying the same envelope is idempotent',
    'validation ambiguous mappings unresolved': 'Ambiguous worker/party/VIN/payer mappings remain unresolved and visible',
    'validation artifact wrong-kind rejection': 'signed/generated/financing/matrix artifacts are not accepted as classification review artifacts',
    'validation batch mismatch blocks': 'Batch control-total mismatch blocks affected projection',
    'validation synthetic cannot masquerade': 'Synthetic/mock records are visibly synthetic and cannot masquerade as live external evidence',
    'validation confidential fixture exclusion': 'No confidential V4/V5 fixture values or production-shaped sensitive identifiers enter repository fixtures',
    'validation unknown conflicted preservation': 'Domain snapshots preserve unknown/conflicted states rather than defaulting them',
    'open physical schema decision': 'whether hybrid source envelopes extend existing `integration_import_rows`/`integration_entity_mappings` physically',
    'open migration steward ordering': 'migration numbering/order after the freeze, assigned only by the migration steward',
}
for name, needle in needles.items():
    check(name, needle in source)

validation_items = re.findall(r'^\d+\. ', source.split('## 11. Validation contract',1)[-1].split('## 12.',1)[0], re.M) if '## 11. Validation contract' in source else []
check('validation contract has fourteen numbered requirements', len(validation_items) == 14, str(len(validation_items)))

check('GSE-R1 fact: relationship review ref currently generic immutable type', 'reviewArtifactRef: ImmutableArtifactRef | null;' in source)
check('GSE-R1 fact: source contract lacks ReviewArtifactRef type usage', 'ReviewArtifactRef' not in source)
check('GSE-R2 fact: no explicit canonical-json/versioned hash grammar token', 'canonical-json' not in source.lower() and 'canonicalization version' not in source.lower())
check('GSE-R2 fact: control-total hash algorithm not explicitly stated near batch rule', 'control-total hash over `(entity kind, source object ID, source revision, payload hash)` tuples in deterministic order' in source and 'control-total sha256' not in source.lower())
check('GSE-R3 fact: no explicit stale/out-of-scope valid-time validation token', 'stale' not in source.lower() and 'valid-time evidence remains unresolved' in source)
check('GSE-R4 fact: no explicit unitless-money validation token', 'unitless' not in source.lower())
check('GSE-R5 fact: payload-specific correction key exists alongside envelope correctionOf', 'correctionOfPayrollRecordExternalKey' in source and 'correctionOf: SourceObjectRef | null;' in source)
check('GSE-R5 fact: no explicit correction congruence rule token', 'congru' not in source.lower())

confidential_hits = 0
oracle_descriptions = []
if ref_path.exists():
    try:
        data = json.loads(ref_path.read_text(encoding='utf-8'))
        oracle_descriptions = [str(c.get('description','')) for c in data.get('cases',[])]
    except Exception:
        pass
if golden_path.exists():
    for line in golden_path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if len(line) >= 40 and line in source:
            confidential_hits += 1
for desc in oracle_descriptions:
    if len(desc) >= 20 and desc in source:
        confidential_hits += 1
check('source contract copies no long confidential oracle lines/descriptions', confidential_hits == 0, 'hits=' + str(confidential_hits))
check('integration currentness notes source contract remains off-integration', 'v0.1 source-envelope contract exists only on off-integration candidate branch' in currentness)
for idx, label in [(1,'contract-generation controlled scope'),(2,'controlled legal-package scope'),(3,'C-1/C-2/C-2A/H-0 implementation-code surface'),(4,'hybrid docs'),(5,'V5 fixture harness/helper')]:
    check(f'currentness command {idx} empty for {label}', f'## command {idx}:' in currentness and f'# end command {idx} output; no path lines means no controlled scope changes' in currentness)
check('mechanical currentness scan exit zero', 'mechanical_scan_exit: 0' in currentness)

passed = sum(1 for _, ok, _ in checks if ok)
failed = len(checks) - passed
lines = [
    'G1 source-envelope compliance canon probe',
    'confidential values are not emitted; only control labels, counts, approved hashes, and structural facts are reported',
    f'checks_passed: {passed}',
    f'checks_failed: {failed}',
    '',
]
for name, ok, detail in checks:
    lines.append(('PASS' if ok else 'FAIL') + ': ' + name + ((' — ' + detail) if detail else ''))
text = '\n'.join(lines) + '\n'
(out_dir / 'g1-source-envelope-canon-probe.txt').write_text(text, encoding='utf-8')
print(text)
sys.exit(1 if failed else 0)
