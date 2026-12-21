from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

COMMIT = 'aba7d64af3818a9518c14f394ec67246756f113e'
BRANCH_TIP = 'ac0bea6cb38f024c696e3b8fcb89e691a817e84d'
INTEGRATION_HEAD = '5400ea4f370a11e6d5f35e3ce4de51582bbde4d0'
OUT = Path(__file__).resolve().parent / 'g1-ds3-v06-hardening-probe.txt'
ROOT = Path(__file__).resolve().parents[2]

FILES = {
    'grammar': ('docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md', 'dde2960cced7c44dced6f5fb0de963ca0f419e110813991f2dd39bbcaf41fb7a', 54987, 839),
    'governance': ('docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json', '9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5', 65159, 1594),
    'source': ('docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md', '205de59c86e89ced9a73d0da8bb64b352158ff0ecca1e99ed583f7867dbb4a97', 35648, 545),
    'entity': ('docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md', '0aff8cd5f5508d14b22c3ead3a3017cd9802019229ea8dfefa0d6e8d43709372', 46138, 458),
    'resolver': ('docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md', 'e96566642cc1acbf8c36a3ad620ad986475eb68b63b857b90d4da86b56e2ea1a', 44534, 525),
    'acceptance': ('docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md', 'e91ce5b96c8829fd1dff64974416012621860730850c205b89971f5ee58a7d19', 84062, 1053),
    'coverage': ('docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json', '6a0e27639deb62400f0c3c0cc8cce148147e79b00da30e1930ccf6b44d69f268', 260610, 7290),
    'vocabulary': ('docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json', '302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba', 164680, 4912),
    'domain': ('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', '373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2', 45726, 734),
    'plan': ('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', '52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec', 25209, 301),
}
CANONICAL_JSON = {
    'governance': ('ad6de23c012f94171723125927ee2672aae94f6701ba45dbe27a7b913e7afb11', 49647),
    'coverage': ('4e8d9aad3d4cb361ad9d8562b8253174cc46a47bb19a9ea52676d2e513690d68', 198420),
    'vocabulary': ('085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931', 109645),
}

checks = []

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def git(args):
    return subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)

blobs = {}
texts = {}
objects = {}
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
    if path.endswith('.json'):
        try:
            objects[key] = json.loads(text)
            check(f'{key} JSON parses', True)
        except Exception as exc:
            objects[key] = None
            check(f'{key} JSON parses', False, str(exc))

for key, (expected_sha, expected_bytes) in CANONICAL_JSON.items():
    obj = objects.get(key)
    if obj is not None:
        canonical = json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False, allow_nan=False).encode('utf-8')
        check(f'{key} canonical JSON sha256 exact', hashlib.sha256(canonical).hexdigest() == expected_sha, hashlib.sha256(canonical).hexdigest())
        check(f'{key} canonical JSON byte length exact', len(canonical) == expected_bytes, str(len(canonical)))

# Dependency pinning and unchanged context artifacts.
pins = {
    'grammar': FILES['grammar'][1],
    'governance': FILES['governance'][1],
    'source': FILES['source'][1],
    'entity': FILES['entity'][1],
    'resolver': FILES['resolver'][1],
    'coverage': FILES['coverage'][1],
    'vocabulary': FILES['vocabulary'][1],
    'domain': FILES['domain'][1],
    'plan': FILES['plan'][1],
}
check('grammar pins vocabulary digest', pins['vocabulary'] in texts['grammar'])
check('grammar pins governance digest', pins['governance'] in texts['grammar'])
check('source pins grammar and governance digests', pins['grammar'] in texts['source'] and pins['governance'] in texts['source'])
check('entity pins grammar source governance digests', all(pins[k] in texts['entity'] for k in ['grammar', 'source', 'governance']))
check('resolver pins grammar source entity governance digests', all(pins[k] in texts['resolver'] for k in ['grammar', 'source', 'entity', 'governance']))
check('acceptance pins all upstream design digests', all(pins[k] in texts['acceptance'] for k in ['grammar', 'vocabulary', 'governance', 'coverage', 'source', 'entity', 'resolver']))
check('acceptance pins unchanged domain and plan context digests', pins['domain'] in texts['acceptance'] and pins['plan'] in texts['acceptance'])
check('acceptance pins coverage canonical JSON digest', CANONICAL_JSON['coverage'][0] in texts['acceptance'])
check('acceptance pins governance canonical JSON digest', CANONICAL_JSON['governance'][0] in texts['acceptance'])
check('acceptance pins vocabulary canonical JSON digest', CANONICAL_JSON['vocabulary'][0] in texts['acceptance'])

# Governance registry structural integrity.
gov = objects.get('governance') or {}
voc = objects.get('vocabulary') or {}
values = {tn: set(v.get('value') for v in tv.get('values', [])) for tn, tv in (voc.get('types') or {}).items()}
check('governance registry version exact', gov.get('registryVersion') == 'HS-GOV-POLICY-REG-2026-12-17.v1', str(gov.get('registryVersion')))
check('governance schema version exact', gov.get('schemaVersion') == 'HS-GOV-POLICY-REGISTRY-SCHEMA-1', str(gov.get('schemaVersion')))
check('governance status candidate', gov.get('status') == 'candidate_design_off_integration', str(gov.get('status')))
populations = (gov.get('populationRegistry') or {}).get('populations') or []
artifact_rows = (gov.get('artifactRequirementMatrix') or {}).get('rows') or []
adaptation_rows = (gov.get('rowAdaptationMatrix') or {}).get('rows') or []
access = gov.get('accessPolicy') or {}
entries = access.get('matrixEntries') or []
algorithm = access.get('orderedDecisionAlgorithm') or []
check('governance population count exact', len(populations) == 8, str(len(populations)))
check('governance artifact matrix row count exact', len(artifact_rows) == 17, str(len(artifact_rows)))
check('governance adaptation matrix row count exact', len(adaptation_rows) == 9, str(len(adaptation_rows)))
check('governance actor group count exact', len(access.get('actorAuthorityGroups') or {}) == 9, str(len(access.get('actorAuthorityGroups') or {})))
check('governance entitlement predicate count exact', len(access.get('entitlementPredicates') or {}) == 9, str(len(access.get('entitlementPredicates') or {})))
check('governance access matrix entry count exact', len(entries) == 61, str(len(entries)))
check('governance ordered algorithm step count exact', len(algorithm) == 12, str(len(algorithm)))
check('governance access policy version exact', access.get('policyVersion') == 'G1-ACCESS-2026-12-17.v2', str(access.get('policyVersion')))
check('governance access algorithm version exact', access.get('algorithmVersion') == 'HS-ACCESS-ALGO-1', str(access.get('algorithmVersion')))
check('access matrix IDs unique', len(set(e.get('entryId') for e in entries)) == len(entries))
check('access matrix same-key/precedence rows unique', len(set((e.get('sensitivityClass'), e.get('purpose'), e.get('actorGroup'), e.get('precedenceRank')) for e in entries)) == len(entries))
check('access matrix controlled sensitivity references', all(e.get('sensitivityClass') in values.get('ControlledSensitivityClass', set()) for e in entries))
check('access matrix controlled purpose references', all(e.get('purpose') in values.get('ControlledResolutionPurpose', set()) for e in entries))
check('access matrix controlled decision references', all(e.get('decision') in values.get('ControlledAccessDecision', set()) for e in entries))
check('access matrix actor groups resolve', all(e.get('actorGroup') in (access.get('actorAuthorityGroups') or {}) for e in entries))
check('access matrix predicates resolve', all(e.get('entitlementPredicate') in (access.get('entitlementPredicates') or {}) for e in entries))
check('actor group members controlled', all(a in values.get('ControlledActorAuthorityClass', set()) for members in (access.get('actorAuthorityGroups') or {}).values() for a in members))
check('matrix output granularities ranked', all(e.get('outputGranularity') in (access.get('granularityRestrictivenessRank') or {}) for e in entries))
check('matrix decisions ranked', all(e.get('decision') in (access.get('decisionRestrictivenessRank') or {}) for e in entries))
expected_steps = ['validate_context', 'prohibit_synthetic_misuse', 'subject_level_gate', 'identity_raw_gate', 'collect_applicable_sensitivities', 'match_matrix_entries', 'no_match_fail_closed', 'precedence_then_restrictiveness', 'merge_across_sensitivities', 'decision_ai_nonauthoritative', 'state_mapping', 'audit_fail_closed']
check('ordered algorithm exact step sequence', [s.get('name') for s in algorithm] == expected_steps, ','.join(s.get('name', '') for s in algorithm))

# Coverage matrix structural integrity.
cov = objects.get('coverage') or {}
rows = cov.get('rows') or []
probe_ids = set(r.get('probeId') for r in rows)
contract_heads = set(re.findall(r'^###\s+\d+(?:\.\d+)?\s+`([^`]+)`', texts['acceptance'], flags=re.M))
check('coverage matrix version exact', cov.get('matrixVersion') == 'HS-PROBE-COVERAGE-2026-12-18.v4', str(cov.get('matrixVersion')))
check('coverage schema version exact', cov.get('schemaVersion') == 'HS-PROBE-COVERAGE-SCHEMA-2', str(cov.get('schemaVersion')))
check('coverage status candidate', cov.get('status') == 'candidate_design_off_integration', str(cov.get('status')))
check('coverage row count exact', len(rows) == 86, str(len(rows)))
check('coverage probe count exact', len(probe_ids) == 41, str(len(probe_ids)))
check('coverage matrix probe IDs exactly match contract headings', probe_ids == contract_heads, 'matrix_minus_contract=' + ','.join(sorted(probe_ids - contract_heads)) + ';contract_minus_matrix=' + ','.join(sorted(contract_heads - probe_ids)))
check('coverage every probe has positive row', all(any(r.get('probeId') == p and r.get('controlClass') == 'positive' for r in rows) for p in probe_ids))
check('coverage every probe has negative row', all(any(r.get('probeId') == p and r.get('controlClass') == 'negative' for r in rows) for p in probe_ids))
check('coverage row IDs unique', len(set(r.get('rowId') for r in rows)) == len(rows))
check('coverage probe/case keys unique', len(set((r.get('probeId'), r.get('caseId')) for r in rows)) == len(rows))
check('coverage fixture case IDs unique', len(set(r.get('fixtureCase') for r in rows)) == len(rows))
check('coverage fixture digests lowercase sha256 shape', all(re.fullmatch(r'[0-9a-f]{64}', r.get('fixtureCaseSpecDigest', '')) for r in rows))
controlled = cov.get('schemaControlledValues') or {}
for field in ['auditRequirementClass', 'controlClass', 'expectedOutcomeClass', 'fixtureCaseVersion', 'negativeControlClass', 'probeVersion']:
    check(f'coverage {field} values schema-controlled', all(r.get(field) in set(controlled.get(field) or []) for r in rows))
check('coverage tiers schema-controlled', all(all(t in set(controlled.get('tier') or []) for t in r.get('tiers', [])) for r in rows))
check('coverage artifact keys resolve', all(k in (cov.get('artifactRefCatalog') or {}) for r in rows for k in r.get('requiredArtifactRefKeys', [])))
check('coverage policy keys resolve', all(k in (cov.get('policyCatalog') or {}) for r in rows for k in r.get('requiredPolicyKeys', [])))

# Positive DS3/APC hardening tokens.
positive_needles = [
    ('derived fact revision field', 'derivedFactRevision: string;'),
    ('derived correction reference field', 'correctsDerivedFactRef'),
    ('typed input derivation digest field', 'inputDerivationDigest: string | null;'),
    ('replayed superseded input control', 'replayed superseded derived input'),
    ('governance policy use interface', 'interface GovernancePolicyUse'),
    ('population policy use field', 'policyUse: GovernancePolicyUse;'),
    ('exact access matrix reference', 'Exact access-decision matrix'),
    ('probe evidence schema', 'HS-PROBE-EVIDENCE-2'),
    ('exact probe artifact ref', 'interface ExactProbeArtifactRef'),
    ('embedded policy ref', 'interface EmbeddedPolicyRef'),
    ('probe fixture ref', 'interface ProbeFixtureRef'),
    ('probe environment ref', 'interface ProbeEnvironmentRef'),
    ('design extraction grammar', 'HS-DESIGN-EXTRACT-1'),
    ('conditional audit section', '### 3.4 Conditional audit-reference requirements'),
]
joined = '\n'.join(texts[k] for k in ['grammar', 'source', 'entity', 'resolver', 'acceptance'])
for name, needle in positive_needles:
    check(name, needle in joined)
for probe in ['G1-DERIVED-FACT-REVISION-LINEAGE', 'G1-SCOPE-POLICY-ARTIFACT-IDENTITY', 'G1-ACCESS-DECISION-ALGORITHM-EXACTNESS', 'G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR', 'G1-PROBE-COVERAGE-MATRIX-COMPLETENESS', 'G1-DESIGN-STRUCTURAL-PROBE-METHOD', 'G1-PROBE-AUDIT-REASON-CONDITIONALITY']:
    check(f'DS3/APC probe present: {probe}', probe in texts['acceptance'] and probe in probe_ids)

# Mechanical evidence for remaining residuals.
design_texts = '\n'.join(texts[k] for k in ['grammar', 'source', 'entity', 'resolver'])
check('v0.3 legacy party relationship interface exists in context artifact', 'interface PartyRelationshipEvidence {' in texts['domain'])
check('no v0.4 successor party relationship interface as residual evidence', not re.search(r'interface\s+(HardenedPartyRelationshipEvidence|PartyRelationshipEvidenceV\d*|CanonicalPartyRelationshipEvidence|RelationshipEvidenceFact)\b', design_texts))
check('source envelope lacks correctionChainId as residual evidence', 'correctionChainId' not in texts['source'])
check('entity contract lacks correctionChainId field definition as residual evidence', texts['entity'].count('correctionChainId') <= 1)
check('derived input requires correction chain', 'correctionChainId: string;' in texts['grammar'])
check('source envelope uses correctionOf without chain identity evidence', 'correctionOf: SourceObjectRef | null;' in texts['source'])
check('no correctionOf-to-chain mapping rule evidence', 'correctionOf' not in texts['grammar'])
check('legacy relationship object uses correction lineage array not exact chain identity', 'correctionLineageIds: string[];' in texts['domain'])
check('legacy relationship object lacks revision and payload hash as residual evidence', 'relationshipEvidenceRevision' not in texts['domain'] and re.search(r'interface PartyRelationshipEvidence \{[^}]*payloadHash', texts['domain'], flags=re.S) is None)
rel_block_match = re.search(r'interface DerivedRelationshipFact \{(?P<body>.*?)\n\}', texts['grammar'], flags=re.S)
rel_block = rel_block_match.group('body') if rel_block_match else ''
check('derived relationship fact interface located', bool(rel_block_match))
check('derived fact has revision and correction chain', 'derivedFactRevision' in rel_block and 'correctionChainId' in rel_block)
check('derived fact omits governance policy use field as residual evidence', 'GovernancePolicyUse' not in rel_block and 'derivationPolicyUse' not in rel_block and 'policyUse' not in rel_block)
check('derivation digest claims governance-policy participation as residual contrast', 'exact governance-policy use where derivation policy consumes it' in texts['grammar'])
check('derivation policy version remains a bare string as residual evidence', 'derivationPolicyVersion: string;' in rel_block)
check('populationVersion physical shape remains string but exact-match rule exists', 'populationVersion: string;' in texts['grammar'] and 'never a bare floating label' in texts['grammar'])

# Canonical type succession and controlled-vocabulary congruence evidence.
registry_types = set((voc.get('types') or {}).keys())
for missing_type in ['ControlledCanonicalSubjectKind', 'ControlledActorKind', 'ControlledSourceEntityKind']:
    check(f'registry lacks grammar-required controlled type {missing_type} as residual evidence', missing_type not in registry_types)

def union_values(text, type_name):
    match = re.search(r'type\s+' + re.escape(type_name) + r'\s*=\s*(?P<body>.*?);', text, flags=re.S)
    return set(re.findall(r"'([^']+)'", match.group('body'))) if match else set()

def interface_body(text, type_name):
    match = re.search(r'interface\s+' + re.escape(type_name) + r'\s*(?:extends\s+[A-Za-z0-9_]+\s*)?\{(?P<body>.*?)\n\}', text, flags=re.S)
    return match.group('body') if match else ''

legacy_rel_type = union_values(texts['domain'], 'PartyRelationshipType')
legacy_direction = union_values(texts['domain'], 'RelationshipDirection')
legacy_ownership = union_values(texts['domain'], 'OwnershipType')
legacy_overlap = union_values(texts['domain'], 'OverlapRole')
legacy_artifact = union_values(texts['domain'], 'ArtifactKind')
legacy_review_authority = union_values(texts['domain'], 'ReviewAuthorityClass')
controlled_rel_type = values.get('ControlledRelationshipType', set())
controlled_direction = values.get('ControlledRelationshipDirection', set())
controlled_ownership = values.get('ControlledOwnershipType', set())
controlled_overlap = values.get('ControlledOverlapRole', set())
controlled_artifact = values.get('ControlledArtifactKind', set())
controlled_review_authority = values.get('ControlledReviewAuthorityClass', set())
check('legacy relationship type union diverges from controlled registry as residual evidence', bool(legacy_rel_type) and legacy_rel_type != controlled_rel_type and len(legacy_rel_type - controlled_rel_type) >= 8, 'legacy_only=' + ','.join(sorted(legacy_rel_type - controlled_rel_type)))
check('legacy relationship direction union diverges from controlled registry as residual evidence', bool(legacy_direction) and legacy_direction != controlled_direction and len(legacy_direction - controlled_direction) >= 3, 'legacy_only=' + ','.join(sorted(legacy_direction - controlled_direction)))
check('legacy ownership union diverges from controlled registry as residual evidence', bool(legacy_ownership) and legacy_ownership != controlled_ownership and len(legacy_ownership - controlled_ownership) >= 2, 'legacy_only=' + ','.join(sorted(legacy_ownership - controlled_ownership)))
check('legacy overlap union narrower than controlled registry as residual evidence', bool(legacy_overlap) and len(controlled_overlap - legacy_overlap) >= 8, 'controlled_not_legacy=' + ','.join(sorted(controlled_overlap - legacy_overlap)))
check('legacy artifact kind union diverges from controlled registry as residual evidence', bool(legacy_artifact) and legacy_artifact != controlled_artifact and len(legacy_artifact - controlled_artifact) >= 5, 'legacy_only=' + ','.join(sorted(legacy_artifact - controlled_artifact)))
check('legacy review authority union diverges from controlled registry as residual evidence', bool(legacy_review_authority) and legacy_review_authority != controlled_review_authority and len(legacy_review_authority - controlled_review_authority) >= 3, 'legacy_only=' + ','.join(sorted(legacy_review_authority - controlled_review_authority)))
check('source payload uses legacy relationship type names as residual evidence', all(x in texts['source'] for x in ['relationshipType: PartyRelationshipType', 'relationshipDirection: RelationshipDirection', 'ownershipType: OwnershipType | null', 'overlapRoles: OverlapRole[]']))
check('source payload uses legacy artifact authority type names as residual evidence', 'artifactKind: ArtifactKind;' in texts['source'] and 'reviewerAuthorityClass: ReviewAuthorityClass | null;' in texts['source'])
check('source observed relationship uses unregistered w2 token as residual evidence', "observedRelationshipEvidence: 'w2' | 'observed_1099'" in texts['source'] and 'observed_w2' in values.get('ControlledObservedWorkerRelationship', set()) and 'w2' not in values.get('ControlledObservedWorkerRelationship', set()))
check('source decision independence hardcodes subset of controlled scopes as residual evidence', "scope: 'leasing' | 'pricing' | 'credit' | 'disposition';" in texts['source'] and len(values.get('ControlledDecisionIndependenceScope', set())) == 6)
check('grammar provenance union mismatches registry restatement token as residual evidence', 'restatement_projection' in union_values(texts['grammar'], 'EvidenceProvenanceClass') and 'restated_projection' in values.get('ControlledProvenanceClass', set()) and 'restatement_projection' not in values.get('ControlledProvenanceClass', set()))
check('source entity kind inline union exists while controlled registry type absent', 'type HybridSourceEntityKind' in texts['source'] and 'ControlledSourceEntityKind' not in registry_types)
check('canonical subject kind inline union exists while controlled registry type absent', 'type CanonicalSubjectKind' in texts['grammar'] and 'ControlledCanonicalSubjectKind' not in registry_types)
check('actor kind inline union exists while controlled registry type absent', 'type ActorKind' in texts['grammar'] and 'ControlledActorKind' not in registry_types)

source_ref_body = interface_body(texts['domain'], 'SourceObjectRef')
artifact_ref_body = interface_body(texts['domain'], 'ImmutableArtifactRef')
review_ref_body = interface_body(texts['domain'], 'ReviewArtifactRef')
check('legacy SourceObjectRef located', bool(source_ref_body))
check('legacy SourceObjectRef uses raw source strings as residual evidence', 'sourceSystem: string;' in source_ref_body and 'sourceObjectType: string;' in source_ref_body)
check('legacy SourceObjectRef lacks tenant normalization and revision semantics as residual evidence', all(x not in source_ref_body for x in ['organizationId', 'normalizationProfile', 'normalizationVersion', 'sourceRevisionSemantics', 'vocabularyUse']))
check('no successor SourceObjectRef interface in v0.4 companions as residual evidence', not re.search(r'interface\s+(CanonicalSourceObjectRef|SourceObjectRefV\d*|HardenedSourceObjectRef)\b', design_texts))
check('legacy ImmutableArtifactRef located', bool(artifact_ref_body))
check('legacy ImmutableArtifactRef lacks tenant scope valid-time and vocabulary identity as residual evidence', all(x not in artifact_ref_body for x in ['organizationId', 'scopeRef', 'validFrom', 'validThrough', 'vocabularyUse']))
check('legacy ReviewArtifactRef uses raw string scopes as residual evidence', 'factualScope: string | null;' in review_ref_body and 'arrangementScope: string | null;' in review_ref_body and 'jurisdictionScope: string | null;' in review_ref_body)
check('no successor immutable/review artifact reference interface in v0.4 companions as residual evidence', not re.search(r'interface\s+(CanonicalImmutableArtifactRef|ImmutableArtifactRefV\d*|HardenedImmutableArtifactRef|CanonicalReviewArtifactRef|ReviewArtifactRefV\d*)\b', design_texts))

# Overlay/dimension family evidence.
overlays = access.get('dimensionOverlays') or []
family_keys = set()
for overlay in overlays:
    family_keys.update(overlay.keys())
check('dimension overlays present', len(overlays) == 5, str(len(overlays)))
check('dimension overlay objects lack dimension key mapping as residual evidence', not ({'dimensionKeys', 'dimensionKeyMap', 'factKindMap', 'memberDimensions'} & family_keys), ','.join(sorted(family_keys)))
uncontrolled_families = [o.get('dimensionFamily') for o in overlays if o.get('dimensionFamily') not in values.get('ControlledDimensionKey', set())]
check('four overlay families uncontrolled as residual evidence', len(uncontrolled_families) == 4, ','.join(str(x) for x in uncontrolled_families))
check('resolver requires dimension/fact family input', 'dimension/fact family' in texts['resolver'])
check('resolver does not define overlay family mapping as residual evidence', 'dimensionOverlays' not in texts['resolver'] and 'dimensionFamily' not in texts['resolver'])
check('access policy lacks subject-gate policy object as residual evidence', not any('subject' in k.lower() and 'gate' in k.lower() for k in access.keys()), ','.join(access.keys()))
check('algorithm nevertheless contains subject-level gate step', any(s.get('name') == 'subject_level_gate' for s in algorithm))
artifact_factuses = [r.get('factUse') for r in artifact_rows]
controlled_fact_or_assertion = values.get('ControlledFactKind', set()) | values.get('ControlledAssertionKey', set())
unregistered_factuses = [f for f in artifact_factuses if f not in controlled_fact_or_assertion]
check('artifact matrix factUse keys mostly unregistered as residual evidence', len(unregistered_factuses) == 16 and len(artifact_factuses) == 17, f'unregistered={len(unregistered_factuses)}/17')
check('access allow entries use null reasonCode evidence', sum(1 for e in entries if e.get('decision') == 'allow' and e.get('reasonCode') is None) == 20)
check('governance registry lacks matrix row nullability schema as residual evidence', not any('nullability' in k.lower() for k in gov.keys()) and not any('nullability' in k.lower() for k in access.keys()))

# Coverage matrix residual evidence.
row_keys = set()
for row in rows:
    row_keys.update(row.keys())
check('coverage rows lack requirementId binding as residual evidence', 'requirementId' not in row_keys and 'requirementIds' not in row_keys, ','.join(sorted(row_keys)))
artifact_catalog = cov.get('artifactRefCatalog') or {}
def canonical_json_bytes(obj):
    return json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False, allow_nan=False).encode('utf-8')
fixture_digest_results = []
for row in rows:
    row_minus_digest = {k: v for k, v in row.items() if k != 'fixtureCaseSpecDigest'}
    fixture_digest_results.append(hashlib.sha256(canonical_json_bytes(row_minus_digest)).hexdigest() == row.get('fixtureCaseSpecDigest'))
check('v0.6 fixture case row-minus-digest values independently recompute', len(fixture_digest_results) == 86 and all(fixture_digest_results), f'{sum(fixture_digest_results)}/86')
check('acceptance normatively defines row-minus-digest construction', 'complete matrix row object with only the `fixtureCaseSpecDigest` member omitted' in texts['acceptance'])
check('acceptance distinguishes logical specification digest from generated implementation input bytes', 'not generated implementation input bytes' in texts['acceptance'])
check('acceptance defines probe-tier-selected fixture input digest semantics', "evidence envelope's `probeTier`" in texts['acceptance'] and 'never the static union of tiers carried by the matrix row' in texts['acceptance'] and 'logical-specification equality does not satisfy the non-design-tier rule' in texts['acceptance'])
check('coverage rows use v0.6 probe and v4 fixture versions', all(r.get('probeVersion') == 'HS-PROBE-CONTRACT-2026-12-18.v0.6' and r.get('fixtureCaseVersion') == 'HS-FIXTURE-CASE-2026-12-18.v4' for r in rows))
check('coverage artifact catalog versions avoid candidate/status prose', all('candidate' not in str(v.get('artifactVersion', '')).lower() and 'context' not in str(v.get('artifactVersion', '')).lower() for v in artifact_catalog.values()))
duplicate_policy_rows = [r.get('rowId') for r in rows if len(r.get('requiredPolicyKeys', [])) != len(set(r.get('requiredPolicyKeys', [])))]
check('zero rows retain duplicate required policy keys in v0.6', len(duplicate_policy_rows) == 0, ','.join(duplicate_policy_rows))
check('coverage matrix uses schema version carrying canonical array semantics', cov.get('schemaVersion') == 'HS-PROBE-COVERAGE-SCHEMA-2', str(cov.get('schemaVersion')))
check('acceptance normatively declares matrix array ordering uniqueness semantics', 'duplicate-free logical set serialized in canonical UTF-8 byte-wise lexicographic order' in texts['acceptance'] and '`tiers`, `requiredArtifactRefKeys`, `mandatoryEvidenceFields`, and `requiredPolicyKeys` are logical sets' in texts['acceptance'])
check('acceptance matrix canonical byte-count pin is internally exact', '260,610 canonical LF bytes' in texts['acceptance'] and FILES['coverage'][2] == 260610 and '260,896 canonical LF bytes' not in texts['acceptance'])
for array_field, expected_orderings, expected_sorted in [('tiers', 5, 86), ('requiredArtifactRefKeys', 1, 86), ('requiredPolicyKeys', 15, 86), ('mandatoryEvidenceFields', 1, 86)]:
    orderings = {tuple(r.get(array_field, [])) for r in rows}
    sorted_count = sum(1 for r in rows if r.get(array_field, []) == sorted(r.get(array_field, [])))
    check(f'coverage {array_field} ordering measurements exact', len(orderings) == expected_orderings and sorted_count == expected_sorted, f'orderings={len(orderings)} sorted={sorted_count}/86')
mixed_tier_rows = [r.get('rowId') for r in rows if 'design_structural' in r.get('tiers', []) and any(t in r.get('tiers', []) for t in ['implementation_executable', 'integration_negative', 'replay_verification'])]
check('eighteen rows mix design and implementation-family tiers under explicit selector rule', len(mixed_tier_rows) == 18, str(len(mixed_tier_rows)))
check('fixture input digest selection is explicitly bound to evidence envelope probeTier', "controlling selector is the evidence envelope's `probeTier`" in texts['acceptance'] and 'never permits cross-tier evidence reuse' in texts['acceptance'] and "inconsistent with the evidence envelope's exact `probeTier`" in texts['acceptance'])
validation_section = texts['acceptance'][texts['acceptance'].find('## 12. Validation contract'):texts['acceptance'].find('## 13. Open decisions')]
validation_numbers = [int(x) for x in re.findall(r'^(\d+)\.', validation_section, flags=re.M)]
check('validation contract numbering monotonic in v0.6', validation_numbers == list(range(1, 16)), ','.join(map(str, validation_numbers)))
check('pinned objects prose exactly self-references v0.6 without stale self-reference', 'This v0.6 acceptance-probe contract composes' in texts['acceptance'] and 'This v0.3 acceptance-probe contract composes' not in texts['acceptance'] and 'This v0.4 acceptance-probe contract composes' not in texts['acceptance'] and 'This v0.5 acceptance-probe contract composes' not in texts['acceptance'])
probes_with_design = set(r.get('probeId') for r in rows if 'design_structural' in r.get('tiers', []))
check('thirty probes lack design-structural rows as residual evidence', len(probe_ids - probes_with_design) == 30, str(len(probe_ids - probes_with_design)))
check('coverage completeness counts rows but not requirement bindings as residual evidence', len(rows) == 86 and len(probe_ids) == 41 and 'requirementId' not in row_keys)
design_only = [r for r in rows if r.get('tiers') == ['design_structural']]
check('pure design rows exist', len(design_only) == 8, str(len(design_only)))
check('pure design rows all list environmentRef as mandatory evidence field', all('environmentRef' in r.get('mandatoryEvidenceFields', []) for r in design_only))
check('acceptance says environmentRef optional for design structural evidence', 'optional for `design_structural`' in texts['acceptance'])
check('coverage rows lack field nullability metadata as residual evidence', not ({'nullableEvidenceFields', 'nonNullEvidenceFields', 'fieldNullability'} & row_keys), ','.join(sorted(row_keys)))
check('pure design rows do not use explicit not_required audit class', all(r.get('auditRequirementClass') != 'not_required' for r in design_only))
check('coverage audit classes are conditional labels evidence', sorted(set(r.get('auditRequirementClass') for r in rows)) == ['required_for_sensitive_or_restricted_evidence', 'required_when_mutation_or_restricted_evidence'])
check('coverage rows lack operation class metadata as residual evidence', 'operationClass' not in row_keys and 'operationClasses' not in row_keys)
check('coverage rows include auditEventRef mandatory field without non-null semantics evidence', all('auditEventRef' in r.get('mandatoryEvidenceFields', []) for r in rows))
check('exact probe artifact ref is recursive as residual evidence', 'supersedesArtifactRef: ExactProbeArtifactRef | null;' in texts['acceptance'])
check('acceptance prohibits unbounded recursive embedding as residual contrast', 'must not rely on unbounded recursive embedding' in texts['acceptance'])

# APC-V06 residual evidence: digest-participating evidence/extraction arrays.
check('canonical grammar requires array order fixed by schema or named sort rule', 'Arrays are ordered. Their order must either be semantically fixed by the schema or canonicalized by an explicitly named sort rule' in texts['grammar'])
digest_participating_array_fields = ['sourceRefs', 'pinnedDesignRefs', 'fixtures', 'failureReasonCodes', 'crossReferenceDigests']
for array_field in digest_participating_array_fields:
    check(f'{array_field} digest-participating array field present', re.search(r'\b' + re.escape(array_field) + r'\s*:', texts['acceptance']) is not None)
ordering_section_start = texts['acceptance'].find('Matrix array ordering and uniqueness are normative')
ordering_section_end = texts['acceptance'].find('Required positive controls:', ordering_section_start)
ordering_section = texts['acceptance'][ordering_section_start:ordering_section_end] if ordering_section_start >= 0 and ordering_section_end >= 0 else ''
check('matrix array ordering section located', bool(ordering_section))
for array_field in digest_participating_array_fields:
    check(f'matrix array ordering section omits evidence/extraction array {array_field} as residual evidence', array_field not in ordering_section)
for array_field in digest_participating_array_fields:
    pattern = re.escape(array_field) + r'[^\n]{0,240}(duplicate-free|byte-wise lexicographic|semantic ordered tuple|explicitly named sort rule|sort key)'
    check(f'{array_field} lacks exact ordering uniqueness semantics as residual evidence', re.search(pattern, texts['acceptance'], flags=re.I) is None)
extraction_body = interface_body(texts['acceptance'], 'DesignStructuralExtraction')
check('design structural extraction interface located', bool(extraction_body))
check('extraction cross-reference array present in interface', 'crossReferenceDigests: string[];' in extraction_body)
check('extraction contradiction digest present in interface', 'contradictionCheckDigest: string;' in extraction_body)
check('extraction interface lacks byte-boundary member names as residual evidence', 'byteStart' not in extraction_body and 'byteEnd' not in extraction_body and 'inclusiveByteStart' not in extraction_body and 'exclusiveByteEnd' not in extraction_body)
check('extraction digest input prose uses unnamed inclusive exclusive byte positions as residual evidence', 'inclusive byte start, exclusive byte end' in texts['acceptance'] and 'byteStart' not in texts['acceptance'] and 'byteEnd' not in texts['acceptance'])
check('extraction input says canonically ordered without naming sort key as residual evidence', 'canonically ordered resolved cross-reference IDs/digests' in texts['acceptance'] and 'crossReferenceDigests sort' not in texts['acceptance'] and 'cross-reference sort key' not in texts['acceptance'])
check('extraction cross-reference item object shape absent as residual evidence', re.search(r'interface\s+(ResolvedCrossReference|CrossReferenceDigestItem|ExtractionCrossReference)\b', texts['acceptance']) is None)
extraction_input_line = next((line for line in texts['acceptance'].splitlines() if 'normative extraction input object' in line), '')
check('extraction input member list omits digest field name as residual evidence', 'excluding the digest field itself' in texts['acceptance'] and bool(extraction_input_line) and 'extractedObjectDigest' not in extraction_input_line)
check('contradiction-check input construction absent as residual evidence', texts['acceptance'].count('contradictionCheckDigest') == 1 and 'contradiction-check input digest' in texts['acceptance'])
check('versioned extraction profile member/schema absent as residual evidence', 'extractionProfile' not in texts['acceptance'] and 'extractionProfileVersion' not in texts['acceptance'])

# Exact changed-path scope.
diff = git(['diff', '--name-only', f'{COMMIT}^', COMMIT])
changed = sorted(x.strip() for x in diff.stdout.decode('utf-8').splitlines() if x.strip())
expected_changed = sorted(FILES[k][0] for k in ['acceptance', 'coverage'])
check('design commit changed exactly two docs artifacts', changed == expected_changed, ';'.join(changed))
for forbidden_prefix in ['app/', 'lib/', 'db/', 'tests/', 'scripts/', 'docs/evidence/']:
    check(f'no frozen surface path: {forbidden_prefix}', not any(p.startswith(forbidden_prefix) for p in changed))

# Integration absence of the candidate-controlled artifacts.
for key in ['grammar', 'governance', 'source', 'entity', 'resolver', 'acceptance', 'coverage']:
    path = FILES[key][0]
    tree = git(['ls-tree', INTEGRATION_HEAD, path])
    check(f'{key} candidate object absent from integration head', tree.returncode == 0 and tree.stdout == b'', f'ls-tree-bytes={len(tree.stdout)}')

# Confidential/host leakage scan.
for forbidden in ['5,995', '8,750', '3,450', '12,500', 'TODO', 'FIXME', '/Users/scara', 'C:\\Users\\scara']:
    check(f'forbidden/confidential token absent: {forbidden}', forbidden not in joined and forbidden not in json.dumps(gov) and forbidden not in json.dumps(cov))

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'G1 DS3/v0.6 hardening candidate mechanical probe',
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
