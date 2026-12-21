from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
INTEGRATION_HEAD = 'b912e158e127d55c6f816d0677502862e2c5d710'
DESIGN_COMMIT = 'edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d'
V08_DESIGN_COMMIT = 'd7553b4851cdc45b3eda5e5752223d1823068517'
BRANCH_TIP = '09b3ba005c0f62d2ea8a67bbbc9043ce17080ce1'
MATRIX_PATH = 'docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json'
PROFILE_PATH = 'docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json'
RULES_PATH = 'docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json'
OUT = Path(__file__).resolve().parent / 'g1-apc-v09-canon-probe.txt'
VALIDATION_JSON = Path(__file__).resolve().parent / 'g1-apc-v09-machine-consumability-validation.json'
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
rows = matrix.get('rows', [])
probe_ids = sorted({r.get('probeId') for r in rows})

check('design commit exists', git(['cat-file', '-t', DESIGN_COMMIT]).stdout.strip() == b'commit')
check('design branch tip exact', git(['rev-parse', 'origin/devin/g1-domain-contract-v02-hardening']).stdout.decode().strip() == BRANCH_TIP)
check('design commit is not in integration', git(['merge-base', '--is-ancestor', DESIGN_COMMIT, INTEGRATION_HEAD], check_rc=False).returncode == 1)
changed = sorted(x for x in git(['diff', '--name-only', f'{DESIGN_COMMIT}^', DESIGN_COMMIT]).stdout.decode().splitlines() if x)
expected_changed = sorted([
    'docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md',
    'docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json',
    'docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json',
    'docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json',
])
check('design commit touches exactly four hybrid design artifacts', changed == expected_changed, ';'.join(changed))
controlled = [p for p in changed if any(p == c or p.startswith(c.rstrip('/') + '/') for c in ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github'])]
check('design commit touches zero frozen product surfaces', not controlled, ';'.join(controlled))

if VALIDATION_JSON.exists():
    validation = json.loads(VALIDATION_JSON.read_text(encoding='utf-8'))
else:
    validation = {}
check('machine-consumability validation json present', bool(validation))
check('machine-consumability verdict pass-with-warnings', validation.get('verdict') == 'pass-with-warnings', str(validation.get('verdict')))
check('machine-consumability hard checks zero failures', validation.get('failedChecks') == [], str(validation.get('failedChecks')))
check('machine-consumability exactly 52 hard checks', len(validation.get('checks', [])) == 52, str(len(validation.get('checks', []))))
warnings = validation.get('warnings', [])
check('exactly one coordinated-scope warning', len(warnings) == 1 and warnings[0].get('name') == 'coordinated-compliance-scope-explicitly-incomplete', ','.join(w.get('name', '') for w in warnings))
measurements = validation.get('measurements', {})
check('matrix measurements exact 46 probes 106 rows', measurements.get('probeIds') == 46 and measurements.get('rows') == 106, str(measurements))
check('matrix positive negative counts exact', measurements.get('positiveRows') == 46 and measurements.get('negativeRows') == 60)
check('matrix has zero requirement binding rows as residual evidence', measurements.get('rowsWithRequirementBindingFields') == 0)
check('matrix missing exactly two coordinated probe families as residual evidence', measurements.get('missingCoordinatedProbeIds') == 2)
check('all rows mandate environmentRef as residual evidence', (warnings[0].get('details', {}) if warnings else {}).get('rowsRequiringEnvironmentFieldPresence') == 106)
check('all rows mandate auditEventRef as residual evidence', (warnings[0].get('details', {}) if warnings else {}).get('rowsRequiringAuditEventFieldPresence') == 106)

for pid in ['G1-PROBE-EVIDENCE-ARRAY-CANONICALITY', 'G1-PROBE-ARTIFACT-SUPERSESSION-BOUND']:
    check(f'new v0.9 probe family present: {pid}', pid in probe_ids)
    check(f'new v0.9 probe family positive and negative rows: {pid}', any(r.get('probeId') == pid and r.get('controlClass') == 'positive' for r in rows) and any(r.get('probeId') == pid and r.get('controlClass') == 'negative' for r in rows))
for pid in ['G1-PROBE-REQUIREMENT-COVERAGE-BINDING', 'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE']:
    check(f'coordinated probe family still absent: {pid}', pid not in probe_ids)
for cls in ['evidence_array_canonicality_failure', 'artifact_supersession_bound_failure']:
    check(f'new controlled negative class present: {cls}', cls in matrix.get('schemaControlledValues', {}).get('negativeControlClass', []))

severity_vocab = rules.get('controlledTokenVocabularies', {}).get('contradictionSeverityTokens', {})
outcome_vocab = rules.get('controlledTokenVocabularies', {}).get('contradictionOutcomeTokens', {})
observed_severity = sorted({r.get('severity') for r in rules.get('rules', [])})
observed_outcomes = sorted({x for r in rules.get('rules', []) for x in r.get('outcomeMapping', {}).values()})
check('contradiction severity controlled tokens exact', severity_vocab.get('ownership') == 'ruleset_local_controlled_vocabulary' and sorted(severity_vocab.get('tokens', [])) == observed_severity == ['blocking', 'inconclusive_blocking'])
check('contradiction outcome controlled tokens exact', outcome_vocab.get('ownership') == 'ruleset_local_controlled_vocabulary' and sorted(outcome_vocab.get('tokens', [])) == observed_outcomes == ['continue_other_rules', 'fail', 'inconclusive'])

inventory = profile.get('requirementInventory', [])
v2inventory = obj(V08_DESIGN_COMMIT, PROFILE_PATH).get('requirementInventory', [])
v2ids = {x.get('requirementId') for x in v2inventory}
v3ids = {x.get('requirementId') for x in inventory}
newids = sorted(v3ids - v2ids)
check('extraction inventory has exactly 1694 entries', len(inventory) == 1694, str(len(inventory)))
check('all 1670 v2 requirement IDs preserved', len(v2ids) == 1670 and v2ids <= v3ids, f'intersection={len(v2ids & v3ids)}')
check('exactly 24 v3 requirement IDs added', len(newids) == 24, str(len(newids)))
check('two added IDs are canonical probe headings', sum(1 for x in newids if x in {'G1-PROBE-EVIDENCE-ARRAY-CANONICALITY', 'G1-PROBE-ARTIFACT-SUPERSESSION-BOUND'}) == 2)
check('twenty-two added IDs are birth-assigned HSREQ APC IDs', sum(1 for x in newids if x.startswith('HSREQ-APC-')) == 22)
check('retired requirement tombstones empty', profile.get('retiredRequirementTombstones') == [])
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
check('DS5-R3 residual zero rows carry requirementId fields', not any('requirementId' in r or 'requirementIds' in r for r in rows))
check('DS5-R4 residual every row mandates environmentRef', all('environmentRef' in r.get('mandatoryEvidenceFields', []) for r in rows))
check('DS5-R4 residual every row mandates auditEventRef', all('auditEventRef' in r.get('mandatoryEvidenceFields', []) for r in rows))
check('rows carry no field-nullability metadata', not any('fieldNullability' in r or 'conditionalRequiredness' in r or 'operationClass' in r for r in rows))

sf = show(INTEGRATION_HEAD, 'lane-evidence/software-factory/g1-acceptance-probe-v09-probe-machinery-canonicality-2026-12-18.md').decode('utf-8', errors='replace')
check('software-factory evidence discloses DS4 and DS5 nonclosure', 'DS4-R1 canonical object succession congruence' in sf and 'DS5-R3 requirement coverage/tier-necessity binding' in sf and 'DS5-R4 evidence nullability/conditional audit-environment congruence' in sf)
check('software-factory evidence discloses no implementation authorization', 'no implementation authorization' in sf and 'does not claim' in sf)
check('software-factory artifact incorrectly references DS4-R5 though only R1-R4 exist', 'DS4-R1 through DS4-R5' in sf)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'G1 APC v0.9 canon-review compact probe',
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
