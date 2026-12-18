#!/usr/bin/env python3
"""Compact Compliance probe for direct G1 DS4 semantic-sufficiency canon review.

Reads exact off-integration design git blobs. Expected facts include both positive
substrate and presently controlling defects; a PASS means the review facts were
reproduced, not that the design is adopted.
"""
from pathlib import Path
import hashlib
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'g1-ds4-semantic-sufficiency-canon-probe.txt'
COMMIT = 'bb802704fc24e49ddc5c9833d7d162dee3dbb82f'
INPUT_COMMIT = '8d091d148f577871707168ed4063a602f7a67372'
BRANCH_TIP = '8d091d148f577871707168ed4063a602f7a67372'
REVIEWED_INTEGRATION_HEAD = '7d5b4d8b8779a69366529984fe533f3ec8776753'
BS = chr(92)
QUOTE = chr(34)
SAFE_INT = 2**53 - 1
checks = []

def check(name, ok):
    checks.append((name, bool(ok)))

def git(args, check_result=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check_result and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def blob(commit, path):
    return git(['show', f'{commit}:{path}']).stdout

def canon_lf(data):
    return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')

def esc(value):
    out = []
    for ch in value:
        code = ord(ch)
        if ch == QUOTE:
            out.append(BS + QUOTE)
        elif ch == BS:
            out.append(BS + BS)
        elif ch == chr(8):
            out.append(BS + 'b')
        elif ch == chr(12):
            out.append(BS + 'f')
        elif ch == chr(10):
            out.append(BS + 'n')
        elif ch == chr(13):
            out.append(BS + 'r')
        elif ch == chr(9):
            out.append(BS + 't')
        elif code < 0x20:
            out.append(BS + 'u%04x' % code)
        elif 0xD800 <= code <= 0xDFFF:
            raise ValueError('unpaired surrogate')
        else:
            out.append(ch)
    return QUOTE + ''.join(out) + QUOTE

def utf16_order(keys):
    def units(text):
        raw = text.encode('utf-16-be', 'strict')
        return tuple(int.from_bytes(raw[i:i + 2], 'big') for i in range(0, len(raw), 2))
    return sorted(keys, key=units)

def canon(value):
    if value is None:
        return 'null'
    if value is True:
        return 'true'
    if value is False:
        return 'false'
    if isinstance(value, int) and not isinstance(value, bool):
        if abs(value) > SAFE_INT:
            raise ValueError('unsafe integer')
        return str(value)
    if isinstance(value, float):
        raise ValueError('floating point prohibited')
    if isinstance(value, str):
        return esc(value)
    if isinstance(value, list):
        return '[' + ','.join(canon(item) for item in value) + ']'
    if isinstance(value, dict):
        return '{' + ','.join(esc(key) + ':' + canon(value[key]) for key in utf16_order(value.keys())) + '}'
    raise TypeError(type(value).__name__)

def sha(data):
    return hashlib.sha256(data).hexdigest()

D = 'docs/'
FILES = {
    'grammar': ('HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md', 'd3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f', 64827, 975),
    'source': ('HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md', 'd9eebf13ca9b49f0c965a16cf8193fccc2f8a6dc61d1df6873acc61f310be978', 38509, 533),
    'entity': ('HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md', '4df42b89261e81c4a0887ecb81bb3c9be0c553c66aadaec5f6960bfd852d9c66', 49989, 481),
    'resolver': ('HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md', '716da0aecce69009cf2df732dd9fe16f251671d439b2dce3fd85d8f7fe8f62ef', 47206, 544),
    'vocab': ('HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json', '087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e', 210354, 6142),
    'gov': ('HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json', '365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1', 109074, 2500),
    'apc': ('HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md', 'f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166', 140946, 1505),
    'matrix': ('HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json', '6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df', 1196750, 30702),
    'extract': ('HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json', '903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193', 1271437, 32850),
    'rules': ('HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json', '43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521', 18734, 424),
    'domain': ('HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', '373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2', 45726, 734),
    'plan': ('HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', '52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec', 25209, 301),
}
raw = {}
text = {}
for key, (name, expected, size, lines) in FILES.items():
    data = canon_lf(blob(COMMIT, D + name))
    raw[key] = data
    text[key] = data.decode('utf-8')
    check(f'exact canonical LF identity {name}', sha(data) == expected and len(data) == size and data.count(b'\n') == lines)
    check(f'zero CR bytes {name}', b'\r' not in blob(COMMIT, D + name))

vocab = json.loads(raw['vocab'])
gov = json.loads(raw['gov'])
matrix = json.loads(raw['matrix'])
extract = json.loads(raw['extract'])
json_expectations = {
    'vocab': ('f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929', 141025),
    'gov': ('b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497', 84239),
    'matrix': ('df106b7dd5a76ee0fdd3469fe184321c834a5714938f38a39059b4c382ecc833', 874985),
    'extract': ('15eed95bedd791515f24da93c72550c875b419573ac92fa3196b402537770401', 1010650),
    'rules': ('24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b', 15323),
}
parsed = {'vocab': vocab, 'gov': gov, 'matrix': matrix, 'extract': extract, 'rules': json.loads(raw['rules'])}
for key, (expected, size) in json_expectations.items():
    canonical = canon(parsed[key]).encode('utf-8')
    check(f'canonical JSON identity {key}', sha(canonical) == expected and len(canonical) == size)

ident = git(['show', '-s', '--format=%H%n%P%n%s', COMMIT]).stdout.decode().splitlines()
check('design commit identity exact', ident == [COMMIT, 'a217dbeaa220d3e39630e3132b643039794ef743', 'docs(software-factory): correct G1 extraction inventory anchors'])
check('design commit contained only in off-integration branch', b'remotes/origin/devin/g1-domain-contract-v02-hardening' in git(['branch', '-a', '--contains', COMMIT]).stdout)
check('integration head does not contain successor grammar artifact', git(['cat-file', '-e', 'HEAD:docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md'], check_result=False).returncode != 0)

# DS4-R1 positive substrate.
types = vocab['types']
def active_values(type_name):
    return {x['value'] for x in types[type_name]['values'] if x.get('state') == 'active'}
for name, count in [('ControlledCanonicalSubjectKind', 11), ('ControlledActorKind', 6), ('ControlledSourceEntityKind', 11), ('ControlledArtifactFactUseKey', 17), ('ControlledRelationshipEvidenceStatus', 6), ('ControlledReasonCode', 34)]:
    check(f'{name} active controlled population exact', len(active_values(name)) == count)
check('controlled registry total shape 46 types/435 active values', len(types) == 46 and sum(1 for t in types.values() for x in t['values'] if x.get('state') == 'active') == 435)
mappings = vocab['legacyVocabularyMappings']['mappings']
check('legacy mappings 8 groups/57 entries', len(mappings) == 8 and sum(len(m['entries']) for m in mappings) == 57)
check('legacy restatement spelling exact mapped correction', any(e.get('legacyValue') == 'restatement_projection' and e.get('canonicalValue') == 'restated_projection' for m in mappings for e in m['entries']))
mapkeys = set()
mapclasses = {}
for m in mappings:
    for e in m['entries']:
        mapkeys.update(e.keys())
        mapclasses[e['mappingClass']] = mapclasses.get(e['mappingClass'], 0) + 1
check('legacy mapping entry shape only four keys', sorted(mapkeys) == ['canonicalValue', 'exactSemantics', 'legacyValue', 'mappingClass'])
check('legacy mapping class population exact', mapclasses == {'conditional_scope_dependent': 2, 'lossless_semantic_mapping': 21, 'fail_closed_unknown': 5, 'exact': 25, 'lossless_structured_refinement': 2, 'lossless_legacy_extension': 2})
check('lossless structured refinements lack machine assignment fields', not any(k in mapkeys for k in ['canonicalAssignments', 'structuredAssignments', 'requiredScopeEvidence', 'conditionSchema']))
for token in ['interface CanonicalObjectIdentityV2', 'interface SourceObjectRefV2', 'interface ImmutableArtifactRefV2', 'interface ReviewArtifactRefV2', 'correctsCanonicalObjectRef', 'correctsSourceObjectRef', 'non-recursive exact identity objects']:
    check(f'grammar succession token {token}', token in text['grammar'])
for key in ['source', 'entity', 'resolver']:
    check(f'{key} pins exact grammar digest', 'd3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f' in text[key])
    check(f'{key} pins exact vocabulary/governance digests', '087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e' in text[key] and '365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1' in text[key])
for key in ['entity', 'resolver']:
    legacy_hits = []
    for term in ['SourceObjectRef', 'ImmutableArtifactRef', 'ReviewArtifactRef']:
        legacy_hits += [line for line in text[key].splitlines() if re.search(r'\b' + term + r'\b', line)]
    check(f'{key} contains no exact legacy reference type use', legacy_hits == [])
check('source legacy type mentions are confined to explicit non-successor adaptation language', 'not valid successor payload types' in text['source'])

# DS4-R2 positive substrate.
for token in ['interface ControlledPopulationVersionRef', 'populationRegistryVersion', 'populationKey: ControlledPopulationKey', 'interface GovernancePolicyUse', 'registryCanonicalLFSha256', 'registryCanonicalJsonSha256']:
    check(f'grammar structured scope/policy token {token}', token in text['grammar'])
check('governance registry exact versions', gov['registryVersion'] == 'HS-GOV-POLICY-REG-2026-12-18.v2' and gov['populationRegistry']['populationRegistryVersion'] == 'HS-POPULATION-REG-2026-12-18.v2' and gov['artifactRequirementMatrix']['matrixVersion'] == 'HS-ARTIFACT-MATRIX-2' and gov['rowAdaptationMatrix']['matrixVersion'] == 'G1-ROW-ADAPT-2026-12-18.v2')
check('governance populations/adaptation/artifact row counts exact', len(gov['populationRegistry']['populations']) == 8 and len(gov['rowAdaptationMatrix']['rows']) == 9 and len(gov['artifactRequirementMatrix']['rows']) == 17 and len(gov['artifactRequirementMatrix']['factUseDefinitions']) == 17)
# Population dimension/value closure.
dimvals = active_values('ControlledDimensionKey')
value_types = {
    'operating_model': active_values('ControlledOperatingModel'),
    'pay_channel': active_values('ControlledPayChannel'),
    'observed_worker_relationship': active_values('ControlledObservedWorkerRelationship'),
    'classification_review': active_values('ControlledClassificationReviewStatus'),
}
pop_errors = []
condition_count = 0
for pop in gov['populationRegistry']['populations']:
    for cond in pop['membershipPredicate']['conjunction']:
        condition_count += 1
        dim = cond['dimensionKey']
        if dim not in dimvals:
            pop_errors.append(('dimension', pop['populationKey'], dim))
        for val in cond.get('values', [cond.get('value')]):
            if dim in value_types and val not in value_types[dim]:
                pop_errors.append(('value', pop['populationKey'], dim, val))
check('population membership controlled dimensions/values closed', condition_count == 9 and pop_errors == [])
defs = gov['artifactRequirementMatrix']['factUseDefinitions']
rows = gov['artifactRequirementMatrix']['rows']
check('artifact factUse definitions and matrix keys exact congruent controlled keys', sorted(d['factUseKey'] for d in defs) == sorted(r['factUse'] for r in rows) and all(d['factUseKey'] in active_values('ControlledArtifactFactUseKey') for d in defs))
member_errors = []
factkinds = active_values('ControlledFactKind')
assertions = active_values('ControlledAssertionKey')
for d in defs:
    for x in d['controlledMemberDimensions']:
        if x not in dimvals: member_errors.append(('dimension', d['factUseKey'], x))
    for x in d['controlledMemberFactKinds']:
        if x not in factkinds: member_errors.append(('factKind', d['factUseKey'], x))
    for x in d['controlledMemberAssertionKeys']:
        if x not in assertions: member_errors.append(('assertion', d['factUseKey'], x))
for ov in gov['accessPolicy']['dimensionOverlays']:
    for x in ov.get('controlledMemberDimensions', []):
        if x not in dimvals: member_errors.append(('overlayDimension', ov.get('overlayFamily'), x))
    for x in ov.get('controlledMemberFactKinds', []):
        if x not in factkinds: member_errors.append(('overlayFactKind', ov.get('overlayFamily'), x))
    for x in ov.get('controlledMemberAssertionKeys', []):
        if x not in assertions: member_errors.append(('overlayAssertion', ov.get('overlayFamily'), x))
check('artifact/access controlled member dimension-fact-assertion closure', member_errors == [])

# DS4-R3 positive substrate.
for token in ['interface AssertedPartyRelationshipEvidence', 'evidenceRevision: string', 'correctionChainId: string', 'correctsEvidenceRef', 'sourceObjectRef: SourceObjectRefV2', 'vocabularyUse: ControlledVocabularyUse', 'policyUse: GovernancePolicyUse']:
    check(f'asserted relationship evidence token {token}', token in text['grammar'])
for token in ['interface DerivedRelationshipInputRef', 'inputDerivationDigest: string | null', 'inputDigest: string', 'exact input derivation digest', 'Recursive or cyclic derivation lineage is invalid', 'replayed superseded derived input']:
    check(f'derivation lineage token {token}', token in text['grammar'])
for token in ['interface DerivedRelationshipFact', 'derivationPolicyUse: GovernancePolicyUse', 'the full canonical derived output value', 'Derivation digest is SHA-256', 'correctsDerivedFactRef']:
    check(f'derived fact/digest token {token}', token in text['grammar'])
schema_boundary = vocab['legacyVocabularyMappings']['schemaNativeEnumerationBoundary']['schemaNativeTypes']
check('schema-native boundary includes tri-state/scope/input-kind mechanics', all(x in schema_boundary for x in ['TriStateFactValue', 'ControlledScopeTarget.targetKind', 'DerivedRelationshipInputRef.inputKind']))
derivation_kinds = active_values('ControlledDerivationKind')
output_kinds = set(re.findall(r"kind: '([a-z0-9_]+)'", text['grammar']))
check('derived output discriminator literals exactly match controlled derivation kinds', output_kinds == derivation_kinds)
check('derived output discriminator literals are not classified in schema-native boundary', 'DerivedRelationshipValue.kind' not in schema_boundary)
for literal in ['evidenced_independent', 'evidenced_not_independent', 'complete', 'incomplete', 'detected', 'not_detected']:
    check(f'derived output state literal {literal} present but has no controlled type', literal in text['grammar'] and not any(literal in active_values(t) for t in types))
check('derived output state/discriminator schema-local boundary classification absent', 'DerivedRelationshipValue.state' not in schema_boundary and 'DerivedRelationshipValue.kind' not in schema_boundary)

# DS4-R4 positive machine inventory.
ap = gov['accessPolicy']
check('access policy exact inventory counts', len(ap['matrixEntries']) == 61 and len(ap['orderedDecisionAlgorithm']) == 12 and len(ap['dimensionOverlays']) == 5 and len(ap['entitlementPredicates']) == 9 and len(ap['actorAuthorityGroups']) == 9 and len(ap['identitySensitiveFieldClasses']) == 9)
check('ordered decision algorithm steps contiguous 1..12 unique', sorted(x['step'] for x in ap['orderedDecisionAlgorithm']) == list(range(1, 13)) and len({x['step'] for x in ap['orderedDecisionAlgorithm']}) == 12)
check('resolver consumes machine governance object not prose matrix authority', 'Implementations and probes must evaluate the registry object directly' in text['resolver'] and 'prose multi-decision cells are not implementation authority' in text['resolver'])
check('matrix non-null reason codes resolve to controlled registry', all(e.get('reasonCode') in active_values('ControlledReasonCode') for e in ap['matrixEntries'] if e.get('reasonCode') is not None))
check('matrix decisions/purposes/sensitivity classes controlled', all(e['decision'] in active_values('ControlledAccessDecision') and e['purpose'] in active_values('ControlledResolutionPurpose') and e['sensitivityClass'] in active_values('ControlledSensitivityClass') for e in ap['matrixEntries']))

# Controlling semantic defects.
subject_rules = ap['subjectAccessGatePolicy']['subjectProhibitionRules']
subject_reasons = [r['reasonCode'] for r in subject_rules]
missing_subject = [r for r in subject_reasons if r not in active_values('ControlledReasonCode')]
check('exact five subject-access reason codes machine-used but unregistered', missing_subject == ['access_subject_cross_tenant', 'access_subject_unresolved', 'access_synthetic_misuse', 'access_subject_gate_denied', 'access_subject_decision_conflict'])
check('controlled-value packaging boundary absent from governance artifact', 'controlledValuePackagingBoundary' not in json.dumps(gov, sort_keys=True))
check('policy-value boundary profile absent from grammar', 'HS-POLICY-VALUE-BOUNDARY' not in text['grammar'])
check('output granularity controlled type absent', 'ControlledAccessOutputGranularity' not in types)
check('identity sensitive field class controlled type absent', 'ControlledIdentitySensitiveFieldClass' not in types)
check('seven output granularity keys unclassified', sorted(ap['granularityRestrictivenessRank']) == ['dimension_state_only', 'existence_only', 'full_value', 'full_value_non_authoritative', 'no_content', 'redacted_reference_metadata', 'synthetic_labeled_full_value'])
check('nine identity field classes unclassified', sorted(x['fieldClass'] for x in ap['identitySensitiveFieldClasses']) == ['bank_account_number', 'date_of_birth', 'driver_license_number', 'government_tax_identifier', 'legal_name', 'national_identity_number', 'personal_address', 'personal_email', 'personal_phone'])
check('subject gate literals collide outside controlled gate vocabularies', 'access_gate' not in active_values('ControlledActivationGateKind') and 'denied' not in active_values('ControlledGateStatus'))
check('all five subject-gate operative conditions are natural-language strings', all(isinstance(r.get('condition'), str) for r in subject_rules) and not any('predicate' in r or 'conditionSchema' in r for r in subject_rules))
check('identity redacted-reference rules are natural-language strings', all(isinstance(x.get('redactedReferenceRule'), str) for x in ap['identitySensitiveFieldClasses']) and not any('projectionSchema' in x or 'projectionExpression' in x for x in ap['identitySensitiveFieldClasses']))
check('subject gate input schema is field list not predicate grammar', isinstance(ap['subjectAccessGatePolicy']['inputSchema'].get('requiredFields'), list) and 'predicateGrammar' not in json.dumps(ap['subjectAccessGatePolicy']))

# Matrix/probe-family semantic coverage facts.
ids = {r['probeId'] for r in matrix['rows']}
check('matrix shape 52 probes/120 rows', len(ids) == 52 and len(matrix['rows']) == 120)
families = ['G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE', 'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE', 'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE', 'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS']
check('four DS4 probe families present', all(x in ids for x in families))
for family in families:
    rows_for_family = [r for r in matrix['rows'] if r['probeId'] == family]
    check(f'{family} has exactly one positive and one negative matrix row', len(rows_for_family) == 2 and sorted(r['controlClass'] for r in rows_for_family) == ['negative', 'positive'])
fixture_cases = {r['fixtureCase'] for r in matrix['rows']}
corpus_expectations = {
    'object succession': (['OBJ-SUCC-VALID-1', 'OBJ-SUCC-LEGACY-ADAPT-VALID-1', 'OBJ-SUCC-INVALID-1', 'OBJ-SUCC-NEG-LEGACY-SUBSTITUTION'], ['OBJ-SUCC-VALID-1', 'OBJ-SUCC-INVALID-1']),
    'controlled vocabulary': (['VOCAB-USE-VALID-1', 'VOCAB-USE-LEGACY-MAP-VALID-1', 'VOCAB-USE-INVALID-1', 'VOCAB-USE-NEG-PARALLEL-UNION'], ['VOCAB-USE-VALID-1', 'VOCAB-USE-INVALID-1']),
    'relationship derivation': (['REL-EVIDENCE-VALID-1', 'REL-DERIVE-LINEAGE-VALID-1', 'REL-EVIDENCE-INVALID-1', 'REL-DERIVE-NEG-BARE-POLICY'], ['REL-EVIDENCE-VALID-1', 'REL-EVIDENCE-INVALID-1']),
    'access policy': (['POLICY-BOUNDARY-VALID-1', 'SUBJECT-GATE-VALID-1', 'POLICY-BOUNDARY-INVALID-1', 'POLICY-BOUNDARY-NEG-SHADOW-FAMILY'], ['POLICY-BOUNDARY-VALID-1', 'POLICY-BOUNDARY-INVALID-1']),
}
for label, (declared, present) in corpus_expectations.items():
    check(f'{label} declared corpus only partially matrix-bound', [x in fixture_cases for x in declared] == [x in present for x in declared] and sum(x in fixture_cases for x in declared) == 2)
check('negative row IDs cite specialized corpus names not bound as fixtureCase', 'G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE/OBJ-SUCC-NEG-LEGACY-SUBSTITUTION' in {r['rowId'] for r in matrix['rows']} and 'OBJ-SUCC-NEG-LEGACY-SUBSTITUTION' not in fixture_cases)

# Corroborating review/input artifacts.
validation_path = ROOT / 'lane-evidence/qa-engineer/g1-apc-v17-machine-consumability-validation-2026-12-18.json'
validation = json.loads(canon_lf(validation_path.read_bytes()))
check('published v1.7 machine-consumability validation exact 64/64 pass-with-warnings', validation.get('commit') == COMMIT and len(validation.get('checks', [])) == 64 and all(c.get('result') == 'pass' for c in validation.get('checks', [])) and validation.get('failedChecks') == [] and validation.get('verdict') == 'pass-with-warnings')
input_text = blob(INPUT_COMMIT, 'lane-evidence/software-factory/g1-ds4-semantic-sufficiency-input-2026-12-18.md').decode('utf-8')
check('software-factory DS4 input exists on design branch and does not request adoption', 'does **not** request adoption of v1.7 as semantically sufficient DS4 design canon' in input_text)
check('software-factory input discloses reason-code and packaging defects', 'SF-DS4SEM-1' in input_text and 'SF-DS4SEM-2' in input_text and 'controlledValuePackagingBoundary' in input_text)
check('software-factory branch tip exact input commit', git(['rev-parse', 'origin/devin/g1-domain-contract-v02-hardening']).stdout.decode().strip() == BRANCH_TIP)

passed = sum(1 for _, ok in checks if ok)
lines = [
    'G1 DS4 semantic-sufficiency compact canon probe',
    f'reviewed_integration_head={REVIEWED_INTEGRATION_HEAD}',
    f'design_commit={COMMIT}',
    f'checks_passed={passed}/{len(checks)}',
]
failed = [n for n, ok in checks if not ok]
if failed:
    lines.append('failures:')
    lines.extend('- ' + n for n in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
