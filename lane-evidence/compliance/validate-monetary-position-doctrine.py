#!/usr/bin/env python3
"""Structural validation for the Compliance builder-emitted monetary-position doctrine package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'monetary-position-identification-doctrine-2026-12-18.md'
currentness_path = base / 'monetary-position-identification-currentness-2026-12-18.txt'
probe_path = base / 'probe-monetary-position-doctrine.py'
probe_run_path = base / 'monetary-position-doctrine-probe-run.txt'
probe_exit_path = base / 'monetary-position-doctrine-probe-exit.txt'
errors = []
for path in [review_path, currentness_path, probe_path, probe_run_path, probe_exit_path]:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'builder-emitted monetary-position identification for EXACT-UNITS',
        '54889ed50b899ee76e4e1c0974514d53dcaddbf1',
        '80dbb37439719184480e02b3aaa3b597ea7a3aa2',
        "QA's builder-emission refinement is canon-adopted as the preferred exact successor direction",
        'V13-R4 remains open',
        '30/30 checks passed',
        '9c92786ddec33438fde58830efaad8c778de511b7c0ebe804ff6e8e1f5bae895',
        '8764ce88879730a8e5c52177bc6651d0ee3af55e51ff9be196122154598bb24b',
        'e5d35b7b354bb997de0102a2134e73470b30a11b4c2ddd97a2ffced6944d594a',
        '{ "unit": "usd_cents", "cents": <safe integer> }',
        'The boundary certifies value-exactness of emitted positions; it does not certify the exactness of the arithmetic process that produced them.',
        'bare numeric value intended as money and the same bare numeric value intended as a count are type-identical',
        '22-key controlled monetary inventory',
        'emitted by the reviewed fixture builder as digest-participating machine-readable metadata',
        'rather than hand-declared independently per fixture case',
        'a `monetaryPositions` array of exact JSON paths',
        'duplicate-free logical set serialized in canonical UTF-8 byte-wise lexicographic order',
        'participates in the generated-object digest',
        'every object carrying a `unit` key anywhere in the projection must appear in the declared position set exactly',
        'negative-space witness probes target positions drawn from the builder-emitted set',
        'Open item 5A ownership of the fixture registry/build artifact remains a CTO/architecture decision',
        'builder-emitted `monetaryPositions` metadata in the versioned fixture registry/build artifact',
        'preserve the currently required v1.4 stale-pin corrections from V13-R1 through V13-R3',
        'No v1.4 or later G1 design successor was visible',
        'zero diff in the scan interval',
        'No implementation, migration, probe harness, product-code change, fixture mutation, legal redline, generated-document revision, database mutation, batch landing, or freeze bypass is authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append('missing review needle: ' + needle)
    prohibited = ['V13-R4 closed', 'implementation authorized', 'certifies process exactness']
    for term in prohibited:
        if term in review:
            errors.append('prohibited closure/authorization term present: ' + term)

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=30/30' not in run:
        errors.append('probe run does not report 30/30')
    if 'failures:' in run:
        errors.append('probe run contains failures')
if probe_exit_path.exists() and probe_exit_path.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit capture is not 0')
for path in [review_path, currentness_path, probe_path, probe_run_path]:
    if path.exists() and b'\r' in path.read_bytes():
        errors.append('CR byte present in ' + path.name)

print(f'errors={len(errors)} required_needles={len(needles)}')
for error in errors:
    print('ERROR', error)
sys.exit(1 if errors else 0)
