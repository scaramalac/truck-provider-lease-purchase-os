from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
INTEGRATION_HEAD = '23a44390a93515dd9484684dbbc5bf002ec46083'
DESIGN_COMMIT = 'e23c88559b355892daa0cde50bda290abc2f24e1'
V09_DESIGN_COMMIT = 'edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d'
BRANCH_TIP = '9e57f1d913a732126ee88aa19cc5ca47db39293f'
MATRIX_PATH = 'docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json'
PROFILE_PATH = 'docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json'
RULES_PATH = 'docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json'
APC_PATH = 'docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md'
OUT = Path(__file__).resolve().parent / 'g1-apc-v10-canon-probe.txt'
VALIDATION_JSON = Path(__file__).resolve().parent / 'g1-apc-v10-machine-consumability-validation.json'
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

def obj(rev, path):
    return json.loads(show(rev, path).decode('utf-8'))

matrix = obj(DESIGN_COMMIT, MATRIX_PATH)
profile = obj(DESIGN_COMMIT, PROFILE_PATH)
rules = obj(DESIGN_COMMIT, RULES_PATH)
apc_blob = show(DESIGN_COMMIT, APC_PATH)
apc = apc_blob.decode('utf-8')
rows = matrix.get('rows', [])
probe_ids = sorted({r.get('probeId') for r in rows})

check('design commit exists', git(['cat-file', '-t', DESIGN_COMMIT]).stdout.strip() == b'commit')
check('design branch tip exact', git(['rev-parse', 'origin/devin/g1-domain-contract-v02-hardening']).stdout.decode().strip() == BRANCH_TIP)
check('design commit is not in integration', git(['merge-base', '--is-ancestor', DESIGN_COMMIT, INTEGRATION_HEAD], check_rc=False).returncode == 1)
changed = sorted(x for x in git(['diff', '--name-only', f'{DESIGN_COMMIT}^', DESIGN_COMMIT]).stdout.decode().splitlines() if x)
expected_changed = sorted([
    'docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md',
    'docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json',
    'docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json',
])
check('design commit touches exactly three hybrid design artifacts', changed == expected_changed, ';'.join(changed))
controlled = [p for p in changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github'])]
check('design commit touches zero frozen product surfaces', not controlled, ';'.join(controlled))
check('acceptance contract valid UTF-8 LF only', b'\r' not in apc_blob and bool(apc))
check('acceptance contract has zero Unicode replacement characters', '\ufffd' not in apc)

if VALIDATION_JSON.exists():
    validation = json.loads(VALIDATION_JSON.read_text(encoding='utf-8'))
else:
    validation = {}
check('machine-consumability validation json present', bool(validation))
check('machine-consumability verdict pass-with-warnings', validation.get('verdict') == 'pass-with-warnings', str(validation.get('verdict')))
check('machine-consumability hard checks zero failures', validation.get('failedChecks') == [], str(validation.get('failedChecks')))
check('machine-consumability exactly 58 checks', len(validation.get('checks', [])) == 58, str(len(validation.get('checks', []))))
warnings = validation.get('warnings', [])
check('exactly one coordinated-scope warning', len(warnings) == 1 and warnings[0].get('name') == 'coordinated-compliance-scope-explicitly-incomplete', ','.join(w.get('name', '') for w in warnings))
measurements = validation.get('measurements', {})
check('matrix measurements exact 48 probes 110 rows', measurements.get('probeIds') == 48 and measurements.get('rows') == 110, str(measurements))
check('matrix positive negative counts exact', measurements.get('positiveRows') == 48 and measurements.get('negativeRows') == 62)
check('all rows carry requirement coverage bindings', measurements.get('rowsWithRequirementBindingFields') == 110)
check('exactly four upstream coordinated probe families remain missing', measurements.get('missingCoordinatedProbeIds') == 4)
warning_details = warnings[0].get('details', {}) if warnings else {}
check('zero rows blanket-mandate environmentRef', warning_details.get('rowsRequiringEnvironmentFieldPresence') == 0)
check('zero rows blanket-mandate auditEventRef', warning_details.get('rowsRequiringAuditEventFieldPresence') == 0)

for pid in ['G1-PROBE-REQUIREMENT-COVERAGE-BINDING', 'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE']:
    check(f'new v1.0 probe family present: {pid}', pid in probe_ids)
    check(f'new v1.0 probe family positive and negative rows: {pid}', any(r.get('probeId') == pid and r.get('controlClass') == 'positive' for r in rows) and any(r.get('probeId') == pid and r.get('controlClass') == 'negative' for r in rows))
for cls in ['requirement_coverage_binding_failure', 'evidence_nullability_congruence_failure']:
    check(f'new controlled negative class present: {cls}', cls in matrix.get('schemaControlledValues', {}).get('negativeControlClass', []))
for pid in ['G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE', 'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE', 'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE', 'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS']:
    check(f'upstream DS4 probe family still absent: {pid}', pid not in probe_ids)

check('matrix schema 3 exact', matrix.get('schemaVersion') == 'HS-PROBE-COVERAGE-SCHEMA-3')
check('matrix v8 exact', matrix.get('matrixVersion') == 'HS-PROBE-COVERAGE-2026-12-18.v8')
check('all rows exactly 23 schema-3 members', all(len(r) == 23 for r in rows))
check('all rows use fixture case v8 and probe contract v1.0', all(r.get('fixtureCaseVersion') == 'HS-FIXTURE-CASE-2026-12-18.v8' and r.get('probeVersion') == 'HS-PROBE-CONTRACT-2026-12-18.v1.0' for r in rows))
check('all rows have conditional evidence metadata', all(set(r.get('conditionalEvidenceFieldRequirements', {})) == {'applicationSchemaVersion', 'auditEventRef', 'correctsProbeRun', 'databaseShapeDigest', 'environmentRef', 'extractorRef', 'migrationManifestDigest', 'reviewArtifactRef'} for r in rows))
check('all rows have four-key operation environment audit maps', all(sorted(r.get(k, {}).keys()) == ['design_structural', 'implementation_executable', 'integration_negative', 'replay_verification'] for r in rows for k in ['operationClassByTier', 'environmentApplicabilityByTier', 'auditApplicabilityByTier']))
check('total requirement bindings exactly 1200', sum(len(r.get('requirementCoverageBindings', [])) for r in rows) == 1200)
check('design omission authority null everywhere', all(b.get('designTierOmissionAuthority') is None for r in rows for b in r.get('requirementCoverageBindings', [])))
check('design structural necessity required everywhere', all(b.get('tierNecessity', {}).get('design_structural') == 'required' for r in rows for b in r.get('requirementCoverageBindings', [])))

severity_vocab = rules.get('controlledTokenVocabularies', {}).get('contradictionSeverityTokens', {})
outcome_vocab = rules.get('controlledTokenVocabularies', {}).get('contradictionOutcomeTokens', {})
observed_severity = sorted({r.get('severity') for r in rules.get('rules', [])})
observed_outcomes = sorted({x for r in rules.get('rules', []) for x in r.get('outcomeMapping', {}).values()})
check('contradiction artifact unchanged and severity controlled tokens exact', hashlib.sha256(show(DESIGN_COMMIT, RULES_PATH)).hexdigest() == '43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521' and severity_vocab.get('ownership') == 'ruleset_local_controlled_vocabulary' and sorted(severity_vocab.get('tokens', [])) == observed_severity == ['blocking', 'inconclusive_blocking'])
check('contradiction outcome controlled tokens exact', outcome_vocab.get('ownership') == 'ruleset_local_controlled_vocabulary' and sorted(outcome_vocab.get('tokens', [])) == observed_outcomes == ['continue_other_rules', 'fail', 'inconclusive'])

inventory = profile.get('requirementInventory', [])
v3inventory = obj(V09_DESIGN_COMMIT, PROFILE_PATH).get('requirementInventory', [])
v3ids = {x.get('requirementId') for x in v3inventory}
v4ids = {x.get('requirementId') for x in inventory}
newids = sorted(v4ids - v3ids)
check('extraction inventory has exactly 1730 entries', len(inventory) == 1730, str(len(inventory)))
check('all 1694 v3 requirement IDs preserved', len(v3ids) == 1694 and v3ids <= v4ids, f'intersection={len(v3ids & v4ids)}')
check('exactly 36 v4 requirement IDs added', len(newids) == 36, str(len(newids)))
check('two added IDs are canonical probe headings', sum(1 for x in newids if x in {'G1-PROBE-REQUIREMENT-COVERAGE-BINDING', 'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE'}) == 2)
check('thirty-four added IDs are birth-assigned HSREQ APC IDs', sum(1 for x in newids if x.startswith('HSREQ-APC-')) == 34)
check('retired requirement tombstones empty', profile.get('retiredRequirementTombstones') == [])
check('profile supersedes v3 exactly', profile.get('supersedesProfileVersion') == 'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v3')
succession_rule = profile.get('generationRules', {}).get('inventorySuccessionRule', '')
check('stable requirement IDs carry identity', 'carry requirement identity' in succession_rule and 'preserve the same requirementId' in succession_rule)
check('ordinals not stable identity across profiles', 'not stable identity across successor profiles' in succession_rule)
check('retired IDs tombstoned and never reused', 'retired IDs must be represented in retiredRequirementTombstones and never reused' in succession_rule)

# Upstream DS4 residuals remain mechanically visible because upstream artifacts are unchanged.
vocab = obj(DESIGN_COMMIT, 'docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json')
source_text = show(DESIGN_COMMIT, 'docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md').decode('utf-8')
registry_types = set((vocab.get('types') or {}).keys())
for missing in ['ControlledCanonicalSubjectKind', 'ControlledActorKind', 'ControlledSourceEntityKind']:
    check(f'DS4 residual controlled type absent: {missing}', missing not in registry_types)
check('DS4 residual source still uses legacy relationship type names', 'relationshipType: PartyRelationshipType' in source_text and 'relationshipDirection: RelationshipDirection' in source_text)
check('DS5-R3 machinery visibly closed: every row has requirementCoverageBindings', all(bool(r.get('requirementCoverageBindings')) for r in rows))
check('DS5-R4 machinery visibly closed: no blanket environmentRef mandatory fields', not any('environmentRef' in r.get('mandatoryEvidenceFields', []) for r in rows))
check('DS5-R4 machinery visibly closed: no blanket auditEventRef mandatory fields', not any('auditEventRef' in r.get('mandatoryEvidenceFields', []) for r in rows))
check('DS5-R4 machinery visibly closed: every row has operation class map', all(bool(r.get('operationClassByTier')) for r in rows))

sf = show(INTEGRATION_HEAD, 'lane-evidence/software-factory/g1-acceptance-probe-v10-requirement-nullability-2026-12-18.md').decode('utf-8', errors='replace')
check('software-factory evidence discloses DS4 nonclosure', 'DS4-R1 canonical object succession congruence' in sf and 'DS4-R4 access/artifact policy boundary exactness' in sf)
check('software-factory evidence discloses no implementation authorization', 'implementation authorization' in sf and 'does not claim' in sf)
check('software-factory evidence honestly scopes semantic coverage limitation', 'not a silent claim of complete semantic coverage' in sf)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'G1 APC v1.0 canon-review compact probe',
    f'integration_head={INTEGRATION_HEAD}',
    f'design_commit={DESIGN_COMMIT}',
    f'branch_tip={BRANCH_TIP}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
