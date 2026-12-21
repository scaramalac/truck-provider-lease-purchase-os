#!/usr/bin/env python3
"""Structural validation for the Compliance G1 DS4/v1.3 canon-review evidence package."""
from pathlib import Path
import json
import sys

base = Path(__file__).resolve().parent
review_path = base / 'g1-apc-v13-matrix-population-canon-review-2026-12-18.md'
currentness_path = base / 'g1-apc-v13-matrix-population-currentness-2026-12-18.txt'
compact_probe_path = base / 'probe-g1-apc-v13-canon-review.py'
machine_probe_path = base / 'probe-g1-apc-v13-machine-consumability.py'
compact_run_path = base / 'g1-apc-v13-canon-probe-run.txt'
compact_exit_path = base / 'g1-apc-v13-canon-probe-exit.txt'
machine_json_path = base / 'g1-apc-v13-machine-consumability-validation.json'
machine_exit_path = base / 'g1-apc-v13-machine-consumability-validation-exit.txt'
errors = []

for path in [review_path, currentness_path, compact_probe_path, machine_probe_path, compact_run_path, compact_exit_path, machine_json_path, machine_exit_path]:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'G1 DS4/v1.3 matrix-population corrective candidate',
        '47c7c7d420e1b3c7fd4b005bf229f403f51b260f',
        '0074194447c87a56bba76978e84931aa6b356e0c',
        '2aeffe6059f9e3b2ceaefb6e0a91e97ec01253ba',
        'd82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf',
        '62cbc848c892d1082d0cb516c0e683657cac4352',
        'narrow matrix-population corrective responsiveness PASS',
        'machine-consumability/design adoption HOLD continues pending V13-R1 through V13-R4',
        '56/61 checks PASS, 5 hard FAIL checks',
        '118/118 checks passed',
        '0b17f7968e78057076e9fa7d4516c1e84daa3ebd1d86794e2403960ceb256506',
        '0d9437928b1a6e71afb67c9d220c50da852803b053c42b90a91ef50fb5c7e0a7',
        'c529b4d525819b2cfa10abeea6359619107589b40d20cd6af0018769ff08aada',
        '2ca9cf82f17ef1f62fb9e63df180bbeed4350a74f8a5e1e4102ba4b429f585c0',
        '2fc58f1a5ce68c231f8f1a3449a93e1a2115735f3d60a928c50dfb004e4c388d',
        '52 probe IDs, 120 rows, 52 positive rows, 68 negative rows, and 1,293 requirement bindings',
        'v1.3 adds zero matrix rows relative to v1.2 and removes zero v1.2 matrix rows',
        'verify the exact matrix contains 52 probe IDs and 120 rows',
        'all DS4 upstream-design probe families',
        'extraction profile v7 supersedes v6',
        'exactly 636 inventory entries changed for the v1.3 contract byte amendments',
        'G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE',
        'G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE',
        'G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE',
        'G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS',
        '{ "unit": "usd_cents", "cents": <safe integer> }',
        'HS-EXACT-UNITS/EXACT-UNITS-NEG-2',
        'G1-SRC-EXACT-UNITS/SRC-UNITS-NEG-2',
        'V13-R1 — controlled-vocabulary artifact identity remains contradictory',
        'HS-VOCAB-REG-2026-12-17.v1',
        'HS-VOCAB-REG-2026-12-18.v2',
        '302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba',
        '085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931',
        '087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e',
        'f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929',
        'V13-R2 — matrix self-version identity remains contradictory',
        'artifactRefCatalog.probe_coverage_matrix.artifactVersion` still says `HS-PROBE-COVERAGE-2026-12-18.v9',
        'V13-R3 — extraction-profile operational pins remain contradictory',
        'policyCatalog.design_extraction_profile.policyId` is `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5',
        'exactly five stale v5 references',
        'V13-R4 — monetary-position identification binding remains unspecified',
        'representation/value exactness, not the exactness of the arithmetic process',
        'bare numeric `3400` intended as money and a bare numeric `3400` intended as a count are type-identical',
        '22-key controlled monetary inventory for the currently pinned oracle shape',
        'do not incorporate, pin, or version that inventory',
        'digest-participating `monetaryPositions` JSON-path manifest per fixture case',
        'V13-R4 is a hard implementation-machine-consumability blocker',
        'DS4-R1 remains open directly',
        'DS4-R2 remains open directly',
        'DS4-R3 cannot be closed on this substrate',
        'DS4-R4 cannot be closed on this substrate',
        'does not claim complete semantic coverage of prose paragraphs',
        'expressly declined to encode the CTO Linux binding-host pivot',
        "QA's EXACT-UNITS implementation-semantics/monetary-position identification input",
        'No v1.4 or later G1 successor design candidate was visible',
        'A v1.4 or exact successor candidate must:',
        'No implementation, migration, probe harness, product-code change, legal redline, generated-document revision, database mutation, batch landing, or freeze bypass is authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    if 'PASSED' in review or 'fully validated' in review or 'design adopted' in review:
        errors.append('review contains prohibited closure/adoption language')

if compact_run_path.exists():
    compact_run = compact_run_path.read_text(encoding='utf-8')
    if 'checks_passed=118/118' not in compact_run:
        errors.append('compact probe run does not report 118/118 checks passed')
    if 'failures:' in compact_run:
        errors.append('compact probe run contains failures')

if compact_exit_path.exists() and compact_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('compact probe exit capture is not 0')

if machine_json_path.exists():
    machine = json.loads(machine_json_path.read_text(encoding='utf-8'))
    expected_failed = ['extraction-interface-member-schema-exact', 'extraction-profile-machine-exact-closure', 'extraction-profile-version-pin-congruence', 'matrix-self-version-catalog-congruence', 'upstream-controlled-vocabulary-pin-congruence']
    if machine.get('verdict') != 'fail':
        errors.append('machine-consumability validation verdict is not expected fail')
    if sorted(machine.get('failedChecks', [])) != expected_failed:
        errors.append('machine-consumability failed check set mismatch: ' + ','.join(machine.get('failedChecks', [])))
    if len(machine.get('checks', [])) != 61:
        errors.append('machine-consumability validation does not contain exactly 61 checks')
    measurements = machine.get('measurements', {})
    if measurements.get('probeIds') != 52 or measurements.get('rows') != 120 or measurements.get('positiveRows') != 52 or measurements.get('negativeRows') != 68:
        errors.append('machine-consumability matrix measurements mismatch')
    if not any(c.get('name') == 'extraction-profile-machine-exact-closure' and c.get('details', {}).get('measurements', {}).get('byteRangeVerifiedEntries') == 1808 for c in machine.get('checks', [])):
        errors.append('machine-consumability validation did not verify all 1808 extraction byte ranges')

if machine_exit_path.exists() and machine_exit_path.read_text(encoding='utf-8').strip() != '1':
    errors.append('machine-consumability exit capture is not expected candidate-failure exit 1')

for path in [review_path, currentness_path, compact_probe_path, machine_probe_path, compact_run_path, machine_json_path]:
    if path.exists() and b'\r' in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

print(f'errors={len(errors)} required_needles={len(needles) if review_path.exists() else 0}')
for error in errors:
    print('ERROR', error)
sys.exit(1 if errors else 0)
