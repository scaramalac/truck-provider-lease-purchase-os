#!/usr/bin/env python3
"""Structural validator for the shared typed evidence primitive canon review."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'typed-evidence-control-canon-review-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'FAIL in one material respect','TE-DOC-R1','2ae3fc25c420356d6ab29ab42680e478edb498b1',
 'shared-typed-evidence-control-repair-2026-12-18.md','lib/integrations/datatruck-import.ts','delivery_document',
 'call sites exist only in','unique (organization_id, evidence_type, source_system, external_reference, revision_identifier)',
 'evidence_references_append_only','typed evidence requires an explicit purpose','quarantined or suspicious documents cannot satisfy typed evidence',
 '0145','0147`/`0148','0151','0152','0153`/`0154','three `recordEvidenceReference` call sites','synthetic',
 'RE-DOC-R1','UE-DOC-R1','SD-DOC-R1','third precision defect','23/23 PASS','175 requirements','no CSV counterpart',
 'documentation-truth obligation','no implementation change','additive evidence only']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'typed-evidence-control-canon-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '23/23 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: typed-evidence-control-review errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
