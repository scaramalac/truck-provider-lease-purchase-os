#!/usr/bin/env python3
"""Structural validator for the combined supporting-controls concordance assessment."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'supporting-controls-dana-concordance-assessment-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'CONCORDANT on both assessments','TE-DOC-R2','TE-DOC-R1','AE-DOC-R1','RE-DOC-R1','UE-DOC-R1',
 'shared-typed-evidence-delta-verification-2026-12-19.md','shared-approval-event-delta-verification-2026-12-19.md',
 'typed-evidence-control-canon-review-2026-12-19.md','approval-event-control-canon-review-2026-12-19.md',
 '0167','0185','subject_content_hash','subjectContentHash','external-reconciliation','bound active contractor-user',
 'master-data-only','freightCount','approved-stage call','0158','0158z','0196','0199',
 'fully convergent','no conflict','16/16 PASS','additive evidence only','documentation-truth obligation',
 'no implementation change']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'supporting-controls-concordance-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '16/16 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: supporting-controls-concordance errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
