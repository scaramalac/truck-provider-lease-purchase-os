#!/usr/bin/env python3
"""Structural validator for the uploaded legal evidence control canon review."""
from pathlib import Path
import re,sys
BASE=Path(__file__).resolve().parent
review=(BASE/'uploaded-evidence-control-canon-review-2026-12-18.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'PASS as documentation-truth repair','a8c331943f0d91f500f2e39e0abbda20523f8c16','20098933858ce1f86b45ac80cc94fdc6edbdef89',
 '91e0333a99147506e2a7fd86555cfc864e8a112d6a11de1cb69dc386dbe1b969','63,446','1d6ffc27b0f573cdaf3905a1262459ef4a12405927ecaab65268109531a3498d','4,260',
 'no `P11-*` CSV counterpart','175-requirement totals','document_objects_idempotency_key_format','^[A-Za-z0-9_-]{16,128}$','document_objects_idempotency_key_idx',
 'idempotent document upload evidence cannot be deleted','idempotent document upload identity metadata is immutable','0143',
 'scanDocumentBytesLocally(file.type, bytes)','storeDocumentBytes','stored.sha256 !== inputWithoutStorage.sha256','deleteUncommittedDocumentObject',"upload.status !== 'created'",
 'exactly thirteen identity/payload fields','document.upload_duplicate_retry','document.upload_idempotency_conflict','quarantined_at',
 'orphanedFiles','no production orphan-reconciliation control','production object-byte orphan reconciliation/remediation remains missing',
 '22/22 PASS','31/31','49 documents','185 decision rows','244 migrations','175 requirements',
 'additive evidence only','does not approve production readiness','supporting-control']
missing=[n for n in NEEDLES if n not in review]
if missing: errors.append('missing needles: '+repr(missing))
if review.count('\r'): errors.append('review contains CR')
if 'RE-DOC' in review or 'SD-DOC' in review: errors.append('unexpected directive leakage')
probe_out=BASE/'uploaded-evidence-control-canon-probe.txt'
if not probe_out.exists(): errors.append('probe output missing')
elif '22/22 PASS' not in probe_out.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
for f in ['uploaded-evidence-control-static-validation.txt','probe-uploaded-evidence-control-review.py']:
 if not (BASE/f).exists(): errors.append('missing evidence file '+f)
print(f'validation {"ok" if not errors else "FAILED"}: uploaded-evidence-control-review errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
