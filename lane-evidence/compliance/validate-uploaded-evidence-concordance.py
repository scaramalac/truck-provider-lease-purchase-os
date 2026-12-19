#!/usr/bin/env python3
"""Structural validator for the uploaded-evidence Dana concordance assessment."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'uploaded-evidence-dana-concordance-assessment-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'CONCORDANT IN PART, WITH ONE DIVERGENCE ADOPTED','UE-DOC-R1','a8c331943f0d91f500f2e39e0abbda20523f8c16',
 'f2afa4de2d3aac1fb74e1c60e2901e157e97eb508bf525dcfb82175e7a296705','uploaded-legal-evidence-delta-verification-2026-12-19.md',
 'vacuous','writeFile','hashDocumentObject','`409` on mismatch','re-read','download-time','deleteUncommittedObject',
 'thirteen identity/payload fields','security invoker','search_path','best-effort','non-certifying','INCONCLUSIVE',
 'additive narrowing','RE-DOC-R1','strength-of-mechanism','second','No implementation change is authorized','16/16 PASS',
 'no implementation change','uploaded-evidence-control-canon-review-2026-12-18.md','documentation-truth obligation']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'uploaded-evidence-concordance-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '16/16 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: uploaded-evidence-concordance errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
