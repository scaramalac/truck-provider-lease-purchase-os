#!/usr/bin/env python3
"""Structural validator for the dedup-queue batch-2 canon review."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'dedup-queue-batch2-canon-review-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'PASS as documentation-truth repair at row level','CL-DOC-R1','12443e1b','e2d6f76a','P11-004','P11-005',
 'Partially implemented','Implemented but not independently verified','systematic','32 rows','TP-LP',
 'exactly 10 tests','exactly 5','awaiting_information','contradictory authoritative facts','not_yet_applicable',
 'legalResolutionHash','remains a separate unimplemented document family',
 'no automated coverage','first consecutive clean rows','20 rows','21/21 PASS','175 requirements',
 'documentation-truth obligation','no implementation change','additive evidence only','verbatim','concordant','minor']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'dedup-queue-batch2-canon-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '21/21 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: dedup-queue-batch2-review errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
