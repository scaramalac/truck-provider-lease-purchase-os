#!/usr/bin/env python3
"""Structural validation for the Compliance Illinois/V5 currentness-addendum evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'illinois-v5-analysis-currentness-addendum-2026-12-18.md'
currentness_path = base / 'illinois-v5-analysis-currentness-2026-12-18.txt'
probe_path = base / 'probe-illinois-v5-currentness.py'
probe_run_path = base / 'illinois-v5-currentness-probe.txt'
errors = []

for path in [review_path, currentness_path, probe_path, probe_run_path]:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Illinois/V4 legal-revision working analysis and V5 source-ready package',
        '27972169d66f681946094c033459dbb6cb63d918',
        '109dc83f214cda110095a9c3ec5d0e3d5f0ea9eb',
        '39/39 checks passed',
        'remain current at the reviewed integration head',
        'does **not** become authorization to redline, regenerate, copy, land, activate, or certify anything',
        '1f76dba8cf80e72610900d943c7365e99c7ae490ec9b17e42d79998dc6f57983',
        '5966891ded20b3200674d9195ea321d16473901fa6935c06ba95d44aed73eb74',
        '88f885a8da570c56b035cdee9c62adedd808d3b6f415dc3b0cae67da45ed86f1',
        '699bbab33f6edcff372e17e0954de18c5cf40ab20669e15ff1de219d6351ac77',
        '02caaf4152fed9fadb2c56f6cd3532cf09cd63cd914252607ebd9baa08f73702',
        'ad0a015640135ecdb882429e10d7df9a4e31aa59cc5fee36196f0c990c03ccf1',
        '5122658e7c98657e524bb8444197f5fdf67e7ce721db00b1075aa9c9272ed193',
        'C:/Users/scara/v5-docs/v4/02_IL_Legal_Revision_Register.csv',
        'does not copy confidential register contents into evidence',
        'register row count: exactly **41**',
        'exact complete permutation **1 through 41**',
        'confidential register slug set: exactly equal to the published matrix slug set',
        'no added, removed, or renamed V4 register slug',
        'still contains **49** inventory rows',
        'still contains **49** manifest rows',
        'still contains **32** assessment rows',
        'exactly **9** register slugs remain absent',
        'startup-deferral-confirmation',
        'internal-control-inventory',
        'dff7e6a8d86a0cbadf34e51e8a36033f222a3533',
        'controlled diff remains empty',
        'legal-package/',
        'scripts/generate-legal-package-documents.ts',
        'tests/unit/legal-parity.test.ts',
        'exactly three `documentsDataEntries` and exactly three `inventoryEntries`',
        'inventoryEntriesAreProposalsOnly: true',
        'notCopiedIntoLegalPackage: true',
        'regenerationAuthorized: false',
        'temporaryIdentifiersMustBeReassignedBeforeCanonUse: true',
        'proposal_only: true',
        'generation_authorized: false',
        'TP-V5-AUTO-001',
        'TP-V5-ORDER-001',
        'TP-V5-PUB-001',
        'queue-stage execution-plan completeness PASS',
        'implementation, migration movement, re-landing, legal redline, generated-document revision, and closure of C-1/C-2/C-2A/H-0 remain unauthorized and unperformed',
        'canonical-json.ts',
        '0248` through `0254',
        'No remediated integration tip currently exists',
        'working population baseline for the 41 Illinois/V4 legal-revision slugs',
        'controlled-format preparation baseline for the three V5 addenda',
        'legal sufficiency or legal advice',
        'authority to copy proposals into `legal-package/`',
        'authority to regenerate documents',
        'closure of C-1/C-2/C-2A/H-0',
        'A new Compliance delta review is required',
        'confidential V4 register row count, slug set, ordering, or document-ID mapping',
        'preservation, not regeneration',
        'no such superseding artifact was visible through the reviewed head',
        'No implementation, migration, probe harness production change, product-code change, legal redline, generated-document revision, legal-package copy, database mutation, batch landing, freeze bypass, certification, or release activation is authorized',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    prohibited = ['regeneration is authorized', 'legal redline authorized', 'C-1/C-2/C-2A/H-0 are closed', 'ready for execution or publication without further review']
    for phrase in prohibited:
        if phrase in review:
            errors.append(f'prohibited authorization/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=39/39' not in run:
        errors.append('probe run does not report checks_passed=39/39')
    if 'failures:' in run:
        errors.append('probe run contains failures')

for path in [review_path, currentness_path, probe_path, probe_run_path]:
    if path.exists() and b'\r' in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: illinois-v5-currentness-addendum errors=0 required_needles=' + str(len(needles)))
