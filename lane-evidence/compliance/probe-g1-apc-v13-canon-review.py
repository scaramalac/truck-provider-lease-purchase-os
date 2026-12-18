#!/usr/bin/env python3
"""Evidence-only Compliance compact canon probe for the off-integration G1 DS4/v1.3 design candidate."""
from pathlib import Path
import hashlib
import importlib.util
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
INTEGRATION_HEAD = '47c7c7d420e1b3c7fd4b005bf229f403f51b260f'
DESIGN_COMMIT = '2aeffe6059f9e3b2ceaefb6e0a91e97ec01253ba'
V12_DESIGN_COMMIT = 'd82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf'
DS4_COMMIT = '62cbc848c892d1082d0cb516c0e683657cac4352'
BRANCH_TIP = '0074194447c87a56bba76978e84931aa6b356e0c'
V12_QUEUE_COMMIT = '90d26f61195890804cf2d070831e6313cf6525ed'
MATRIX_PATH = 'docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json'
PROFILE_PATH = 'docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json'
APC_PATH = 'docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md'
GRAMMAR_PATH = 'docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md'
SOURCE_PATH = 'docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md'
ENTITY_PATH = 'docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md'
RESOLVER_PATH = 'docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md'
VOCAB_PATH = 'docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json'
GOV_PATH = 'docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json'
RULES_PATH = 'docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json'
OUT = Path(__file__).resolve().parent / 'g1-apc-v13-canon-probe.txt'
VALIDATION_JSON = Path(__file__).resolve().parent / 'g1-apc-v13-machine-consumability-validation.json'

spec = importlib.util.spec_from_file_location('v13mach', Path(__file__).resolve().parent / 'probe-g1-apc-v13-machine-consumability.py')
mach = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mach)
checks = []

def git(args, check_rc=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check_rc and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def show(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

def text(rev, path):
    return show(rev, path).decode('utf-8')

def obj(rev, path):
    return json.loads(show(rev, path).decode('utf-8'))

matrix = obj(DESIGN_COMMIT, MATRIX_PATH)
profile = obj(DESIGN_COMMIT, PROFILE_PATH)
vocab = obj(DESIGN_COMMIT, VOCAB_PATH)
gov = obj(DESIGN_COMMIT, GOV_PATH)
apc = text(DESIGN_COMMIT, APC_PATH)
grammar = text(DESIGN_COMMIT, GRAMMAR_PATH)
source = text(DESIGN_COMMIT, SOURCE_PATH)
entity = text(DESIGN_COMMIT, ENTITY_PATH)
resolver = text(DESIGN_COMMIT, RESOLVER_PATH)
rows = matrix.get('rows', [])
probe_ids = sorted({r.get('probeId') for r in rows})

check('design commit exists', git(['cat-file', '-t', DESIGN_COMMIT]).stdout.strip() == b'commit')
check('ds4 design commit exists', git(['cat-file', '-t', DS4_COMMIT]).stdout.strip() == b'commit')
check('design branch tip exact', git(['rev-parse', 'origin/devin/g1-domain-contract-v02-hardening']).stdout.decode().strip() == BRANCH_TIP)
check('v1.2 queue commit is ancestor of current branch tip', git(['merge-base', '--is-ancestor', V12_QUEUE_COMMIT, BRANCH_TIP], check_rc=False).returncode == 0)
check('reviewed v1.3 design commit is ancestor of current branch tip', git(['merge-base', '--is-ancestor', DESIGN_COMMIT, BRANCH_TIP], check_rc=False).returncode == 0)
check('ds4 commit is ancestor of v1.3 design commit', git(['merge-base', '--is-ancestor', DS4_COMMIT, DESIGN_COMMIT], check_rc=False).returncode == 0)
check('v1.3 design commit is not in integration', git(['merge-base', '--is-ancestor', DESIGN_COMMIT, INTEGRATION_HEAD], check_rc=False).returncode == 1)
check('design branch tip is not in integration', git(['merge-base', '--is-ancestor', BRANCH_TIP, INTEGRATION_HEAD], check_rc=False).returncode == 1)

v13_changed = sorted(x for x in git(['diff', '--name-only', f'{DESIGN_COMMIT}^', DESIGN_COMMIT]).stdout.decode().splitlines() if x)
check('v1.3 commit touches exactly acceptance contract matrix extraction profile', v13_changed == sorted([APC_PATH, PROFILE_PATH, MATRIX_PATH]), ';'.join(v13_changed))
ds4_changed = sorted(x for x in git(['diff', '--name-only', f'{DS4_COMMIT}^', DS4_COMMIT]).stdout.decode().splitlines() if x)
expected_ds4 = sorted([APC_PATH, GRAMMAR_PATH, VOCAB_PATH, PROFILE_PATH, ENTITY_PATH, GOV_PATH, MATRIX_PATH, RESOLVER_PATH, SOURCE_PATH])
check('ds4 commit touches exactly nine upstream design artifacts', ds4_changed == expected_ds4, ';'.join(ds4_changed))
combined_changed = sorted(set(ds4_changed) | set(v13_changed))
controlled = [p for p in combined_changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github'])]
check('combined design commits touch zero frozen controlled product surfaces', not controlled, ';'.join(controlled))

expected_hashes = {
    APC_PATH: ('0b17f7968e78057076e9fa7d4516c1e84daa3ebd1d86794e2403960ceb256506', 136956, 1503),
    GRAMMAR_PATH: ('9e776fc15d52177c4834810315d944af5d1c7ec84801ef301bc5351b9f81289f', 64764, 975),
    VOCAB_PATH: ('087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e', 210354, 6142),
    GOV_PATH: ('365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1', 109074, 2500),
    SOURCE_PATH: ('acbf6cea08bdec53b42f0ef4298db731127e8e6b34a001a95796906d320686d3', 38451, 533),
    ENTITY_PATH: ('bff3c4aa73bdbc25262322bd0a311516d3de6015933bbdd00adc8acb9a1bffc9', 49940, 481),
    RESOLVER_PATH: ('f17fcdc84b07e4098dca1f006643d1838eac8a805f0a059fa2eafb1ad77f7278', 47157, 544),
    MATRIX_PATH: ('0d9437928b1a6e71afb67c9d220c50da852803b053c42b90a91ef50fb5c7e0a7', 1196493, 30702),
    PROFILE_PATH: ('c529b4d525819b2cfa10abeea6359619107589b40d20cd6af0018769ff08aada', 1270890, 32844),
    RULES_PATH: ('43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521', 18734, 424),
    'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md': ('373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2', 45726, 734),
    'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md': ('52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec', 25209, 301),
}
for path, (sha, size, lines) in expected_hashes.items():
    data = show(DESIGN_COMMIT, path)
    check(f'exact LF identity {Path(path).name}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines and b'\r' not in data)

expected_canonical = {
    VOCAB_PATH: ('f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929', 141025),
    GOV_PATH: ('b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497', 84239),
    MATRIX_PATH: ('2ca9cf82f17ef1f62fb9e63df180bbeed4350a74f8a5e1e4102ba4b429f585c0', 874728),
    PROFILE_PATH: ('2fc58f1a5ce68c231f8f1a3449a93e1a2115735f3d60a928c50dfb004e4c388d', 1010145),
    RULES_PATH: ('24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b', 15323),
}
for path, (sha, size) in expected_canonical.items():
    canonical = mach.canon(obj(DESIGN_COMMIT, path)).encode('utf-8')
    check(f'exact canonical JSON identity {Path(path).name}', hashlib.sha256(canonical).hexdigest() == sha and len(canonical) == size)

check('matrix v11 schema3 exact', matrix.get('matrixVersion') == 'HS-PROBE-COVERAGE-2026-12-18.v11' and matrix.get('schemaVersion') == 'HS-PROBE-COVERAGE-SCHEMA-3')
check('matrix cardinality 52 probes 120 rows', len(probe_ids) == 52 and len(rows) == 120, f'{len(probe_ids)}/{len(rows)}')
check('matrix positive negative cardinality exact', sum(r.get('controlClass') == 'positive' for r in rows) == 52 and sum(r.get('controlClass') == 'negative' for r in rows) == 68)
check('matrix requirement bindings exactly 1293', sum(len(r.get('requirementCoverageBindings', [])) for r in rows) == 1293)
check('all rows use probe contract v1.3 fixture case v11', all(r.get('probeVersion') == 'HS-PROBE-CONTRACT-2026-12-18.v1.3' and r.get('fixtureCaseVersion') == 'HS-FIXTURE-CASE-2026-12-18.v11' for r in rows))
check('every probe has positive and negative rows', all(any(r.get('probeId') == pid and r.get('controlClass') == 'positive' for r in rows) and any(r.get('probeId') == pid and r.get('controlClass') == 'negative' for r in rows) for pid in probe_ids))

v12matrix = obj(V12_DESIGN_COMMIT, MATRIX_PATH)
pairs_v12 = {(r.get('probeId'), r.get('caseId')) for r in v12matrix.get('rows', [])}
pairs_v13 = {(r.get('probeId'), r.get('caseId')) for r in rows}
check('v1.3 adds zero matrix rows relative to v1.2', not (pairs_v13 - pairs_v12), str(sorted(pairs_v13 - pairs_v12)))
check('v1.3 removes zero v1.2 matrix rows', not (pairs_v12 - pairs_v13))
check('v1.3 preserves exactly same 52 probe IDs as v1.2', {r.get('probeId') for r in v12matrix.get('rows', [])} == set(probe_ids))
check('v1.3 matrix population positive control corrected', 'verify the exact matrix contains 52 probe IDs and 120 rows at this candidate version' in apc and '48 probe IDs and 110 rows' not in apc)
check('v1.3 coverage-family positive control includes DS4 families', 'all DS4 upstream-design probe families' in apc)

for pid in ['G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE', 'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE', 'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE', 'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS']:
    check(f'upstream DS4 probe family present positive and negative {pid}', pid in probe_ids and any(r.get('probeId') == pid and r.get('controlClass') == 'positive' for r in rows) and any(r.get('probeId') == pid and r.get('controlClass') == 'negative' for r in rows))
for pid, neg in [('HS-EXACT-UNITS', 'EXACT-UNITS-NEG-2'), ('G1-SRC-EXACT-UNITS', 'SRC-UNITS-NEG-2')]:
    row = next((r for r in rows if r.get('probeId') == pid and r.get('caseId') == neg), None)
    check(f'wrong unit-tag negative row exact {neg}', row is not None and row.get('controlClass') == 'negative' and row.get('expectedOutcomeClass') == 'rejected')

money_terms = [
    '{ "unit": "usd_cents", "cents": <safe integer> }',
    'raw numbers, strings, missing or wrong unit tags, fractional/unsafe cents, and alternative objects are noncanonical',
    'bare numeric correct cents',
    'a correct numeric cent value returned as a bare number',
    'missing/wrong `usd_cents` unit tag',
]
for term in money_terms:
    check(f'money representation exact term present: {term[:45]}', term in apc)
check('money representation scope does not replace broader domain money grammar', 'does not replace the broader multi-currency domain money grammar' in apc)

inventory = profile.get('requirementInventory', [])
v6profile = obj(V12_DESIGN_COMMIT, PROFILE_PATH)
v6ids = {x.get('requirementId') for x in v6profile.get('requirementInventory', [])}
v7ids = {x.get('requirementId') for x in inventory}
v6byid = {x.get('requirementId'): x for x in v6profile.get('requirementInventory', [])}
v7byid = {x.get('requirementId'): x for x in inventory}
check('extraction profile v7 exact and supersedes v6', profile.get('profileVersion') == 'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v7' and profile.get('supersedesProfileVersion') == 'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v6')
check('extraction inventory exactly 1808 entries', len(inventory) == 1808)
check('all 1808 v6 requirement IDs preserved with zero additions', len(v6ids) == 1808 and v6ids == v7ids)
check('exactly 636 inventory entries changed for v1.3 byte amendments', sum(1 for x in v6ids if v6byid[x] != v7byid[x]) == 636)
check('retired tombstones preserved exactly from v6', profile.get('retiredRequirementTombstones') == v6profile.get('retiredRequirementTombstones') and len(profile.get('retiredRequirementTombstones', [])) == 15)
check('semantic extraction bootstrap boundary explicit', 'does not claim complete semantic coverage of prose paragraphs' in profile.get('generationRules', {}).get('inventoryCoverageBoundary', ''))

for type_name, count in [('ControlledCanonicalSubjectKind', 11), ('ControlledActorKind', 6), ('ControlledSourceEntityKind', 11), ('ControlledArtifactFactUseKey', 17), ('ControlledRelationshipEvidenceStatus', 6), ('ControlledRelationshipType', 12), ('ControlledRelationshipDirection', 6)]:
    values = vocab.get('types', {}).get(type_name, {}).get('values', [])
    check(f'controlled vocabulary type {type_name} exact count', len(values) == count, str(len(values)))
check('controlled vocabulary registry v2 cardinality exact', vocab.get('registryVersion') == 'HS-VOCAB-REG-2026-12-18.v2' and len(vocab.get('types', {})) == 46 and sum(len(t.get('values', [])) for t in vocab.get('types', {}).values()) == 435)
check('legacy vocabulary mappings present with schema-native boundary', len(vocab.get('legacyVocabularyMappings', {}).get('mappings', [])) == 8 and 'schemaNativeEnumerationBoundary' in vocab.get('legacyVocabularyMappings', {}))
check('source relationship payload uses controlled relationship types', 'relationshipType: ControlledRelationshipType;' in source and 'relationshipDirection: ControlledRelationshipDirection;' in source)
check('legacy relationship raw type names absent from source payload', 'relationshipType: PartyRelationshipType' not in source and 'relationshipDirection: RelationshipDirection' not in source)

for term in ['interface CanonicalObjectIdentityV2', 'interface SourceObjectRefV2', 'interface ImmutableArtifactRefV2', 'interface ReviewArtifactRefV2', 'interface AssertedPartyRelationshipEvidence', 'interface DerivedRelationshipInputRef', 'interface ControlledPopulationVersionRef', 'interface GovernancePolicyUse']:
    check(f'grammar successor shape present {term}', term in grammar)
for term in ['inputRevision: string', 'correctionChainId: string', 'inputDerivationDigest: string | null', 'payloadSha256: string']:
    check(f'relationship lineage field present {term}', term in grammar)
check('derived input carries exact revision and correction lineage rules', 'inputId` alone is insufficient' in grammar and 'inputRevision` must equal the referenced fact' in grammar)
check('relationship evidence derivation probe section exact', 'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE' in apc and 'bare derivation-policy strings fails closed' in apc)

check('governance registry v2 exact', gov.get('registryVersion') == 'HS-GOV-POLICY-REG-2026-12-18.v2')
check('artifact matrix v2 exact with 17 rows and 17 fact-use definitions', gov.get('artifactRequirementMatrix', {}).get('matrixVersion') == 'HS-ARTIFACT-MATRIX-2' and len(gov.get('artifactRequirementMatrix', {}).get('rows', [])) == 17 and len(gov.get('artifactRequirementMatrix', {}).get('factUseDefinitions', [])) == 17)
check('access policy exact versions and machine entries', gov.get('accessPolicy', {}).get('policyVersion') == 'G1-ACCESS-2026-12-18.v3' and gov.get('accessPolicy', {}).get('algorithmVersion') == 'HS-ACCESS-ALGO-1' and len(gov.get('accessPolicy', {}).get('matrixEntries', [])) == 61 and len(gov.get('accessPolicy', {}).get('orderedDecisionAlgorithm', [])) == 12)
check('row adaptation matrix v2 exact', gov.get('rowAdaptationMatrix', {}).get('matrixVersion') == 'G1-ROW-ADAPT-2026-12-18.v2' and len(gov.get('rowAdaptationMatrix', {}).get('rows', [])) == 9)
check('resolver consumes exact machine-readable access registry', 'exact machine-readable `accessPolicy` member of governance policy registry artifact `HS-GOV-POLICY-REG-2026-12-18.v2`' in resolver)
check('access algorithm shadow/prose boundary explicit', 'This contract intentionally does not restate matrix cells as prose' in resolver)
check('access probe section exact subject and artifact boundary requirements', 'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS' in apc and 'family-as-wildcard interpretation' in apc)

old_vocab_lf = '302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba'
old_vocab_json = '085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931'
new_vocab_lf = '087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e'
new_vocab_json = 'f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929'
check('defect V13-R1 grammar still pins v1 registry version', 'HS-VOCAB-REG-2026-12-17.v1' in grammar)
check('defect V13-R1 grammar still pins v1 registry LF digest', old_vocab_lf in grammar)
check('defect V13-R1 grammar still pins v1 registry canonical JSON digest', old_vocab_json in grammar)
check('defect V13-R1 grammar entirely lacks v2 registry identity', 'HS-VOCAB-REG-2026-12-18.v2' not in grammar and new_vocab_lf not in grammar and new_vocab_json not in grammar)
check('defect V13-R1 source pairs v2 version with stale v1 canonical JSON digest', 'HS-VOCAB-REG-2026-12-18.v2' in source and old_vocab_json in source)
check('defect V13-R2 matrix artifact catalog still says matrix v9', matrix.get('artifactRefCatalog', {}).get('probe_coverage_matrix', {}).get('artifactVersion') == 'HS-PROBE-COVERAGE-2026-12-18.v9')
check('defect V13-R3 matrix policy catalog still says extraction profile v5', matrix.get('policyCatalog', {}).get('design_extraction_profile', {}).get('policyId') == 'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5')
check('defect V13-R3 acceptance extraction input schema still says profile v5', "extractionProfileVersion: 'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5';" in apc)
check('defect V13-R3 acceptance contains five operational stale profile-v5 references', apc.count('HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5') == 5)
check('acceptance top-level pin table correctly says extraction profile v7', '| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v7` | `c529b4d525819b2cfa10abeea6359619107589b40d20cd6af0018769ff08aada` |' in apc)

if VALIDATION_JSON.exists():
    validation = json.loads(VALIDATION_JSON.read_text(encoding='utf-8'))
else:
    validation = {}
check('machine-consumability validation json present', bool(validation))
check('machine-consumability validation exactly 61 checks', len(validation.get('checks', [])) == 61, str(len(validation.get('checks', []))))
check('machine-consumability validation verdict fail', validation.get('verdict') == 'fail', str(validation.get('verdict')))
expected_failed = ['extraction-interface-member-schema-exact', 'extraction-profile-machine-exact-closure', 'extraction-profile-version-pin-congruence', 'matrix-self-version-catalog-congruence', 'upstream-controlled-vocabulary-pin-congruence']
check('machine-consumability failure set exactly the five pin/schema residuals', sorted(validation.get('failedChecks', [])) == expected_failed, ','.join(validation.get('failedChecks', [])))
check('machine validation verified all 1808 extraction byte ranges', any(c.get('name') == 'extraction-profile-machine-exact-closure' and c.get('details', {}).get('measurements', {}).get('byteRangeVerifiedEntries') == 1808 for c in validation.get('checks', [])))
measurements = validation.get('measurements', {})
check('machine measurements exact 52 probes 120 rows', measurements.get('probeIds') == 52 and measurements.get('rows') == 120)
check('machine measurements positive negative exact', measurements.get('positiveRows') == 52 and measurements.get('negativeRows') == 68)
check('machine validation has exactly one bootstrap-limit warning', len(validation.get('warnings', [])) == 1 and validation.get('warnings', [{}])[0].get('name') == 'semantic-prose-coverage-explicitly-bootstrap-limited')

sf = text(INTEGRATION_HEAD, 'lane-evidence/software-factory/g1-acceptance-probe-v13-matrix-population-consistency-2026-12-18.md')
check('software-factory v1.3 queue evidence present on integration', 'G1 acceptance-probe v1.3 matrix-population consistency candidate' in sf)
check('software-factory v1.3 evidence does not claim DS4 closure', 'does not declare closure of DS4-R1–R4' in sf)
check('software-factory v1.3 evidence states narrow population correction scope', 'corrects the matrix-population positive control to 52 probe IDs and 120 rows' in sf and 'all DS4 upstream-design probe families' in sf)
check('software-factory v1.3 evidence discloses no Linux doctrine encoding', 'does **not** expand scope to encode that doctrine' in sf)
comp = text(INTEGRATION_HEAD, 'lane-evidence/compliance/g1-apc-v12-money-representation-canon-review-2026-12-18.md')
check('compliance v1.2 review visible and identifies defects carried into v1.3', 'V12-R1 through V12-R3' in comp and 'v1.3 still carries the central defects' in comp)
qa_exact_units = text(INTEGRATION_HEAD, 'lane-evidence/qa-engineer/exact-units-implementation-semantics-analysis-2026-12-18.md')
check('qa exact-units implementation-semantics input visible', 'monetary-position identification problem' in qa_exact_units)
check('qa exact-units input confirms tagged-object outer representation enforcement', 'tagged object vs bare number is parse-layer distinguishable' in qa_exact_units)
check('qa exact-units input identifies integral-float residual inside cents', 'Integral-float invisibility persists inside the cents field' in qa_exact_units)
check('qa exact-units input identifies monetary-position specification gap', 'controlled monetary position set must be explicitly identified' in qa_exact_units)
check('qa exact-units input requires declared positions before implementation', 'does not implement before position identification exists' in qa_exact_units)
qa_names = git(['ls-tree', '-r', '--name-only', INTEGRATION_HEAD, 'lane-evidence/qa-engineer'], check_rc=False).stdout.decode()
check('no independent QA v1.3 review visible on integration', 'v13' not in qa_names and 'v1.3' not in qa_names)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'G1 DS4/APC v1.3 canon-review compact probe',
    f'integration_head={INTEGRATION_HEAD}',
    f'design_commit={DESIGN_COMMIT}',
    f'ds4_commit={DS4_COMMIT}',
    f'branch_tip={BRANCH_TIP}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
