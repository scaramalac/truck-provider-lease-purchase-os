#!/usr/bin/env python3
"""Structural validator for the P11-001 document inventory dedup canon review."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'document-inventory-dedup-canon-review-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'Mechanical dedup repair PASS','FAIL in multiple material respects','DI-DOC-R1','7b67aa2b4d779e336545b532a2d3b19f170ee9cf',
 'document-inventory-dedup-repair-2026-12-19.md','P11-001','21 uniform keys','source_path','which together produce',
 'build/legal-validation.json','line 143','accountable purpose','No assertion examines any purpose field',
 'unresolved dependency references','resolved_in_inventory','line 416','414','464','24 rows','P11-032',
 'Implemented but not independently verified','four consecutive','re-verification queue','23 rows',
 'document-inventory-delta-verification-2026-12-19.md','third consecutive fully-convergent','18/18 PASS','175 requirements',
 'documentation-truth obligation','no implementation change','additive evidence only','49']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'document-inventory-dedup-canon-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '18/18 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: document-inventory-dedup-review errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
