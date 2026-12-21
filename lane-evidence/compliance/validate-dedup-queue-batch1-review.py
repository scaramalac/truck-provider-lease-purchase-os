#!/usr/bin/env python3
"""Structural validator for the dedup-queue batch-1 canon review."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'dedup-queue-batch1-canon-review-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'PASS as documentation-truth repair','FAIL in one material respect','MM-DOC-R1','DI-DOC-R1','e1ff9e80','9fef5403',
 'P11-021','P11-002','signature-webhook-control-plane','five test files','0118-0123','0121_manual_execution_independent_review',
 '0248_posting_batches_source_unique_constraint_rename','automated regeneration/freshness verification','258','155',
 'cell equality','manual regeneration comparison','approval posture','23 duplicated rows','20/20 PASS','175 requirements',
 'documentation-truth obligation','no implementation change','additive evidence only','verbatim','concordant']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'dedup-queue-batch1-canon-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '20/20 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: dedup-queue-batch1-review errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
