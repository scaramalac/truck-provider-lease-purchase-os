from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

COMMIT = 'c5cc58b80e047b7bcc00d3cc37572f5379cd3605'
BRANCH_TIP = 'c09e8075811eed01367485d0400bc760cc37de65'
INTEGRATION_HEAD = '468a66a38db89fe79878b73cdc8826e1fda94ca8'
OUT = Path(__file__).resolve().parent / 'g1-ds2-hardening-probe.txt'
ROOT = Path(__file__).resolve().parents[2]

FILES = {
    'grammar': ('docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md', 'ea29458b5118ffd14f5d08db9ab77755972d51aac79bd045ca4d3eb9c9d91275', 48917, 792),
    'registry': ('docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json', '302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba', 164680, 4912),
    'source': ('docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md', 'ad3fc92dd777e7a666f7aa83f9e52de3bfff55eb05acc153ce2279a10558a269', 35439, 545),
    'entity': ('docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md', 'a2ef610042e44a5543bff803c4c211e32d94b401629b78f688cd6b8b290892da', 44866, 457),
    'resolver': ('docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md', '62b92c413ee600216edffd4ca71fbe6162b3e8c2801aa06e6a81e71d8a7fa52d', 46153, 551),
    'acceptance': ('docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md', '38d41446a3291c51b0ca47f30ff4008e1fd22495547bf70c1213b3b7531a4ed5', 43229, 646),
    'domain': ('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', '373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2', 45726, 734),
    'plan': ('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', '52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec', 25209, 301),
}
REGISTRY_JSON_SHA = '085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931'
REGISTRY_JSON_BYTES = 109645

checks = []

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def git(args, binary=True):
    return subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)

blobs = {}
texts = {}
for key, (path, expected, expected_bytes, expected_lines) in FILES.items():
    proc = git(['show', f'{COMMIT}:{path}'])
    check(f'{key} git object extraction', proc.returncode == 0, f'exit={proc.returncode}')
    data = proc.stdout if proc.returncode == 0 else b''
    blobs[key] = data
    text = data.decode('utf-8', errors='replace')
    texts[key] = text
    sha = hashlib.sha256(data).hexdigest()
    check(f'{key} canonical sha256 exact', sha == expected, sha)
    check(f'{key} canonical byte length exact', len(data) == expected_bytes, str(len(data)))
    check(f'{key} line count exact', len(text.splitlines()) == expected_lines, str(len(text.splitlines())))
    check(f'{key} canonical LF only', b'\r' not in data, f'cr_bytes={data.count(bytes([13]))}')

# Registry parse, canonical digest, and structural integrity.
registry = None
try:
    registry = json.loads(texts['registry'])
    check('registry JSON parses', True)
except Exception as exc:
    check('registry JSON parses', False, str(exc))
if registry is not None:
    canonical = json.dumps(registry, sort_keys=True, separators=(',', ':'), ensure_ascii=False, allow_nan=False).encode('utf-8')
    check('registry canonical JSON sha256 exact', hashlib.sha256(canonical).hexdigest() == REGISTRY_JSON_SHA, hashlib.sha256(canonical).hexdigest())
    check('registry canonical JSON byte length exact', len(canonical) == REGISTRY_JSON_BYTES, str(len(canonical)))
    check('registry version exact', registry.get('registryVersion') == 'HS-VOCAB-REG-2026-12-17.v1', str(registry.get('registryVersion')))
    check('registry schema exact', registry.get('schemaVersion') == 'HS-VOCAB-REGISTRY-SCHEMA-1', str(registry.get('schemaVersion')))
    check('registry status active', registry.get('status') == 'active', str(registry.get('status')))
    types = registry.get('types', {})
    check('registry controlled type count exact', len(types) == 41, str(len(types)))
    values_count = sum(len(t.get('values', [])) for t in types.values())
    check('registry controlled value count exact', values_count == 375, str(values_count))
    type_keys_ok = all(all(k in t for k in ['meaning', 'owner', 'physicalRepresentation', 'unknownValueHandling', 'values']) for t in types.values())
    check('registry type metadata complete', type_keys_ok)
    value_keys_ok = all(all(k in v for k in ['value', 'meaning', 'validUseContexts', 'owner', 'state', 'introducedIn', 'deprecatedBy', 'supersededBy']) for t in types.values() for v in t.get('values', []))
    check('registry value metadata complete', value_keys_ok)
    dup_types = [tn for tn, t in types.items() if len([v.get('value') for v in t.get('values', [])]) != len(set(v.get('value') for v in t.get('values', [])))]
    check('registry no duplicate values per type', not dup_types, ','.join(dup_types))
    values = {tn: set(v.get('value') for v in t.get('values', [])) for tn, t in types.items()}
    resolver = texts['resolver']
    reason_section = resolver.split('## 10. Error and reason-code vocabulary', 1)[1].split('## 11.', 1)[0]
    resolver_codes = re.findall(r'^- `([^`]+)`', reason_section, flags=re.M)
    check('resolver reason-code list nonempty', len(resolver_codes) == 29, str(len(resolver_codes)))
    check('resolver reason codes registered', all(c in values.get('ControlledReasonCode', set()) for c in resolver_codes))
    for code in ['party_kind_unresolved', 'party_kind_promotion_evidence_missing', 'adaptation_matrix_conflict']:
        check(f'entity reason code registered: {code}', code in values.get('ControlledReasonCode', set()))
    scope_kinds = ['arrangement', 'worker_engagement', 'asset_arrangement', 'party', 'artifact', 'population', 'jurisdiction', 'fact_class', 'program', 'gate', 'composite', 'global_tenant', 'unscoped_not_applicable']
    check('scope cardinality kinds registered', all(s in values.get('ControlledScopeKind', set()) for s in scope_kinds))
    check('access decisions registered', all(s in values.get('ControlledAccessDecision', set()) for s in ['allow', 'redact', 'suppress', 'hard_deny']))
    actor_values = ['owner', 'operations_manager', 'finance_controller', 'system_service', 'compliance_officer', 'legal_counsel', 'payroll_administrator', 'external_qualified_reviewer', 'synthetic_test_actor']
    check('access matrix actor authorities registered', all(s in values.get('ControlledActorAuthorityClass', set()) for s in actor_values))
    sensitivity_values = ['operational_internal', 'financial_confidential', 'employment_sensitive', 'legal_compliance_sensitive', 'relationship_sensitive', 'identity_sensitive', 'synthetic_nonconfidential']
    check('access matrix sensitivity classes registered', all(s in values.get('ControlledSensitivityClass', set()) for s in sensitivity_values))
    purpose_values = ['financial_truth', 'opportunity_portfolio', 'control_risk', 'outcome_value', 'decision_ai', 'internal_analysis', 'audit_explanation']
    check('access matrix purposes registered', all(s in values.get('ControlledResolutionPurpose', set()) for s in purpose_values))

# Pinning and dependency direction.
grammar_sha = FILES['grammar'][1]
registry_sha = FILES['registry'][1]
source_sha = FILES['source'][1]
entity_sha = FILES['entity'][1]
resolver_sha = FILES['resolver'][1]
check('grammar pins registry LF digest', registry_sha in texts['grammar'])
check('grammar pins registry canonical JSON digest', REGISTRY_JSON_SHA in texts['grammar'])
check('source pins grammar digest', grammar_sha in texts['source'])
check('source pins registry digests', registry_sha in texts['source'] and REGISTRY_JSON_SHA in texts['source'])
check('entity pins grammar digest', grammar_sha in texts['entity'])
check('entity pins source digest', source_sha in texts['entity'])
check('entity pins registry digests', registry_sha in texts['entity'] and REGISTRY_JSON_SHA in texts['entity'])
check('resolver pins grammar digest', grammar_sha in texts['resolver'])
check('resolver pins source digest', source_sha in texts['resolver'])
check('resolver pins entity digest', entity_sha in texts['resolver'])
check('resolver pins registry digests', registry_sha in texts['resolver'] and REGISTRY_JSON_SHA in texts['resolver'])
for name, sha in [('grammar', grammar_sha), ('registry', registry_sha), ('source', source_sha), ('entity', entity_sha), ('resolver', resolver_sha)]:
    check(f'acceptance pins {name} digest', sha in texts['acceptance'])
check('acceptance pins registry canonical JSON digest', REGISTRY_JSON_SHA in texts['acceptance'])

# Required new DS2 probe IDs are present.
for probe in ['G1-VOCAB-REGISTRY-ARTIFACT', 'G1-SCOPE-REFERENCE-GRAMMAR', 'G1-PARTY-KIND-UNKNOWN-ADAPTATION', 'G1-REL-DERIVE-DIGEST-CONGRUENCE', 'G1-ACCESS-REDACTION-SEMANTICS']:
    check(f'DS2 probe present: {probe}', probe in texts['acceptance'])

# Old deficient shapes absent. `scopeValue` may appear only as a negative-control example in the acceptance contract, not as schema shape in the design contracts.
joined = '\n'.join(texts[k] for k in ['grammar', 'source', 'entity', 'resolver', 'acceptance'])
design_joined = '\n'.join(texts[k] for k in ['grammar', 'source', 'entity', 'resolver'])
check('old scopeValue shape absent from design contracts', 'scopeValue' not in design_joined)
check('scopeValue mention confined to acceptance negative control', texts['acceptance'].count('scopeValue') == 1 and 'free text as `scopeValue` or equivalent fails closed' in texts['acceptance'])
for old in ['inputRelationshipEvidenceIds', 'derivedValue: unknown', 'requestAuditRef']:
    check(f'old deficient shape absent: {old}', old not in joined)

# Positive hardening tokens.
positive_needles = [
    ('structured scope grammar section', '### 6.3 Structured scope reference grammar'),
    ('controlled vocabulary use interface', 'interface ControlledVocabularyUse'),
    ('unresolved intrinsic party state', '`unresolved_intrinsic` is a first-class canonical state'),
    ('row adaptation matrix identifier', 'G1-ROW-ADAPT-2026-12-17.v1'),
    ('typed derivation input ref', 'interface DerivedRelationshipInputRef'),
    ('derived output schemas', 'type DerivedRelationshipValue'),
    ('access policy version', 'G1-ACCESS-2026-12-17.v1'),
    ('access projection digest definition', '`accessProjectionDigest` is SHA-256'),
    ('noncircular audit ordering', 'Audit references are non-circular'),
    ('snapshot resolver access matrix', '### 8.1.1 Exact access-decision matrix'),
]
for name, needle in positive_needles:
    check(name, needle in joined)

# Mechanical evidence for remaining residuals.
block_match = re.search(r'interface DerivedRelationshipFact \{(?P<body>.*?)\n\}', texts['grammar'], flags=re.S)
block = block_match.group('body') if block_match else ''
check('derived relationship fact interface located', bool(block_match))
check('derived input requires revision', 'inputRevision: string;' in texts['grammar'])
check('derived input requires correction chain', 'correctionChainId: string;' in texts['grammar'])
check('derived fact lacks own revision field evidence', 'Revision' not in block and 'revision' not in block)
check('derived fact lacks own correction-chain field evidence', 'correctionChainId' not in block)
check('populationVersion remains bare string evidence', 'populationVersion: string;' in texts['grammar'])
check('undefined finance entitlement text present as residual evidence', 'finance entitlement' in texts['resolver'])
check('undefined exact audit need text present as residual evidence', 'exact audit need' in texts['resolver'])

acceptance = texts['acceptance']
for probe in ['G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR', 'G1-PROBE-COVERAGE-MATRIX-COMPLETENESS', 'G1-DESIGN-STRUCTURAL-PROBE-METHOD', 'G1-PROBE-AUDIT-REASON-CONDITIONALITY']:
    check(f'APC probe absent as residual evidence: {probe}', probe not in acceptance)
for absent in ['evidenceEnvelopeVersion', 'fixtureVersions', 'fixtureDigests', 'policyRefs', 'vocabularyRegistryRefs']:
    check(f'acceptance envelope field absent as residual evidence: {absent}', absent not in acceptance)
check('acceptance fixture ids remain plain strings evidence', 'fixtureIds: string[];' in acceptance)
check('acceptance audit ref nullable evidence', 'auditEventRef: string | null;' in acceptance)

# Exact changed-path scope.
diff = git(['diff', '--name-only', f'{COMMIT}^', COMMIT])
changed = sorted(x.strip() for x in diff.stdout.decode('utf-8').splitlines() if x.strip())
expected_changed = sorted(path for key, (path, *_rest) in FILES.items() if key in ['grammar', 'registry', 'source', 'entity', 'resolver', 'acceptance'])
check('design commit changed exactly six docs artifacts', changed == expected_changed, ';'.join(changed))
check('row adaptation machine artifact absent from design commit evidence', not any('ROW_ADAPT' in p.upper() for p in changed), ';'.join(changed))
check('access policy machine artifact absent from design commit evidence', not any('ACCESS' in p.upper() and p.endswith('.json') for p in changed), ';'.join(changed))
for forbidden_prefix in ['app/', 'lib/', 'db/', 'tests/', 'scripts/', 'docs/evidence/']:
    check(f'no frozen surface path: {forbidden_prefix}', not any(p.startswith(forbidden_prefix) for p in changed))

# Integration absence.
for key in ['grammar', 'registry', 'source', 'entity', 'resolver', 'acceptance']:
    path = FILES[key][0]
    tree = git(['ls-tree', INTEGRATION_HEAD, path])
    check(f'{key} candidate object absent from integration head', tree.returncode == 0 and tree.stdout == b'', f'ls-tree-bytes={len(tree.stdout)}')

# Confidential/host leakage scan.
for forbidden in ['5,995', '8,750', '3,450', '12,500', 'TODO', 'FIXME', '/Users/scara', 'C:\\Users\\scara']:
    check(f'forbidden/confidential token absent: {forbidden}', forbidden not in joined)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'G1 DS2 hardening candidate mechanical probe',
    f'candidate_commit={COMMIT}',
    f'candidate_branch_tip={BRANCH_TIP}',
    f'integration_head={INTEGRATION_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
