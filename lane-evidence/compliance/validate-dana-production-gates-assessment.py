#!/usr/bin/env python3
"""Structural validation for the Dana production-gates concordance assessment evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
assess_path = base / 'dana-production-gates-concordance-assessment-2026-12-18.md'
probe_path = base / 'probe-dana-production-gates-assessment.py'
probe_run_path = base / 'dana-production-gates-assessment-probe.txt'
errors = []
required_files = [assess_path, probe_path, probe_run_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if assess_path.exists():
    a = assess_path.read_text(encoding='utf-8')
    needles = [
        'Dana CO20 Production-Gates Delta Verification',
        'lane-evidence/dana/co20-production-gates-delta-verification-2026-12-19.md',
        '7fbca1cb8f4ea98cb56087a084e04b18ad8b8b42',
        'production-gates-docs-canon-review-2026-12-18.md',
        '3763e460ea3570e06eb71887c8a754fc2230dfe6',
        '**16/16 checks passed**, exit `0`',
        '**CONCORDANT — no conflict, no correction required, no upgrade implied.**',
        'corroborated as written in bounded static/pure scope',
        'PASS as documentation-truth repair',
        'b7ca90ac44e4dec3a730781a910df28ba168d2447c4082a1291f9d5f7e26d5de',
        '2fd3a6ad2f056843f235b9f3c775254706ebd5b6beb3b3ecf7bfd37250628a92',
        'no row-drift ambiguity',
        'migration `0106` CHECK constraints',
        'evidence-document-or-artifact-hash predicate',
        '0239',
        'no positive artifact-complete multi-domain unlock test exists',
        '684 implementation files',
        'evidence_submitted',
        'mockOnly: true',
        '0060',
        'Awaiting management approval',
        'consequential activation',
        'interest, reversal, and correction transaction types',
        'combined (counsel + gate), not branch-isolated',
        'limitation rather than a falsity',
        '0116',
        'certifies no runtime behavior',
        'INCONCLUSIVE because all failures preceded assertions',
        'environment absence, not a product failure',
        'non-certifying under the CTO Linux pivot',
        'complementary rather than contradictory',
        '**no matrix impact**',
        '0 satisfied, 9 verified-gap',
        '10 blocked',
        'CO20 remains blocked/canon-incomplete',
        'schema-hard-disabled legal production authorization',
        'pending independent Linux/heavy validation',
        '**16/16 PASS**, exit `0`',
        'additive lane-evidence only',
        'evidence-consistency finding, not a certification',
    ]
    for needle in needles:
        if needle not in a:
            errors.append(f'missing assessment needle: {needle}')
    for phrase in ['CO20 satisfied', 'production approved', 'certified compliant']:
        if phrase in a:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'summary: 16/16 PASS' not in run:
        errors.append('probe run does not report summary: 16/16 PASS')
    if 'FAIL ' in run:
        errors.append('probe run contains failures')

for path in required_files:
    if path.exists() and bytes([13]) in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: dana-production-gates-assessment errors=0 required_needles=' + str(len(needles)))
