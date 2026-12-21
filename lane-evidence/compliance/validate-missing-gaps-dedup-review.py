#!/usr/bin/env python3
"""Structural validator for the P11-003 missing-gaps dedup canon review."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'missing-gaps-dedup-canon-review-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'Synchronization and implementation claims PASS','FAIL in material respects','MD-DOC-R1','9b06795b','P11-003',
 'legal-workflow-rules.test.ts','legal-workflow-persistence.test.ts','toHaveLength(5)','workflowBlockers',
 'arrayContaining','substituted','additional','no test verifies blocker propagation','GAP-APPLICATION-001','GAP-PRIVACY-001',
 'five gap records','understate','inverse','negative-space','22 rows','three of four','16/16 PASS','175 requirements',
 'documentation-truth obligation','no implementation change','additive evidence only','verbatim','concordant']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'missing-gaps-dedup-canon-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '16/16 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: missing-gaps-dedup-review errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
