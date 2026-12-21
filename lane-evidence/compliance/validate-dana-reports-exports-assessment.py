#!/usr/bin/env python3
"""Structural validation for the Dana reports/exports concordance assessment evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
assess_path = base / 'dana-reports-exports-concordance-assessment-2026-12-18.md'
probe_path = base / 'probe-dana-reports-exports-assessment.py'
probe_run_path = base / 'dana-reports-exports-assessment-probe.txt'
errors = []
required_files = [assess_path, probe_path, probe_run_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if assess_path.exists():
    a = assess_path.read_text(encoding='utf-8')
    needles = [
        'Dana CO20 Reports/Exports Delta Verification',
        'lane-evidence/dana/co20-reports-exports-delta-verification-2026-12-19.md',
        '67004bc37607e7984f1c2c475a699fec6659f27d',
        'legal-reports-exports-docs-canon-review-2026-12-18.md',
        '1492b73a2a85d980cae8e16fadef8ff71dfd981c',
        '**15/15 checks passed**, exit `0`',
        '**CONCORDANT IN PART, WITH ONE DIVERGENCE ADOPTED.**',
        'substantially corroborated but not fully accurate as written',
        'the row\'s PDF "explicit truncation notice" sentence is overbroad',
        'only conditionally (`rows.length > 32`)',
        'no field/column-specific notice for the first-7-fields truncation at all',
        'adopts it as correct',
        'RE-DOC-R1',
        'additive narrowing, not rewrite',
        'Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.',
        'no truncation notice of any kind appears',
        'silent in every export regardless of row count',
        'inventory query selects 12 fields',
        'materially truncate',
        'does not falsify the row\'s central bounded-export truths',
        'documentation-truth discipline requires exact precision',
        'not rewritten',
        'addended as follows',
        'stands for every claim reviewed except the PDF truncation-notice sentence',
        'literally true of the implementation but incomplete in the same way the row is',
        'must correct the `P11-036` row',
        'this assessment authorizes neither',
        'b484dcada615503cb59d5eace7aa1d8a31c3e39d220cfc8331488762fa02c3a8',
        '6cebc79aae30233d4dbb2fbbbb319a4e30dc3c19332e941165cb5359f4718ddf',
        'rows are queried before the guard because the guard needs `rows.length`',
        'before byte generation rather than before data query',
        '(not generic `audit_events`)',
        'csvEscape',
        'spreadsheetSafeText',
        'PK` signature',
        '%PDF` signature',
        'cardinality-only output',
        '0036',
        'redirects rather than returning route-level 401/403',
        'Partially implemented` / `release_candidate_blocker: yes',
        'INCONCLUSIVE for missing local environment',
        'environment absence, not a product failure',
        'non-certifying under the CTO Linux pivot',
        'adopt the stricter accurate reading',
        'no matrix impact; CO20 remains blocked/canon-incomplete',
        'reinforces rather than weakens',
        '**15/15 PASS**, exit `0`',
        'additive lane-evidence only',
        'documentation-precision obligation directed at the documentation lane; it authorizes no product change',
    ]
    for needle in needles:
        if needle not in a:
            errors.append(f'missing assessment needle: {needle}')
    for phrase in ['CO20 satisfied', 'production approved', 'certified compliant', 'fully corroborated as written']:
        if phrase in a and 'not fully corroborated as written' not in a:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'summary: 15/15 PASS' not in run:
        errors.append('probe run does not report summary: 15/15 PASS')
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
print('validation ok: dana-reports-exports-assessment errors=0 required_needles=' + str(len(needles)))
