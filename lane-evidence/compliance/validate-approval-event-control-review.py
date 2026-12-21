#!/usr/bin/env python3
"""Structural validator for the shared approval-event primitive canon review."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
doc=(BASE/'approval-event-control-canon-review-2026-12-19.md').read_text(encoding='utf-8')
errors=[]
NEEDLES=[
 'FAIL in multiple material respects','AE-DOC-R1','4208d7771a464d5fe256ca8dddf8e8728663d6ce',
 'shared-approval-event-control-repair-2026-12-18.md','lib/integrations/datatruck-import.ts','line 536',
 'ancillary 1 site','settlements 2 sites','datatruck 3 sites','verified by exact call sites',
 'master-data-only','freightCount','cover the concrete adoption chains','0158','0158z','0180','0196','0199',
 'validate_approval_evidence_relevance','approval_events_single_root_idx','approval_events_prior_event_consumed_idx',
 'operation-scoped','RE-DOC-R1','UE-DOC-R1','TE-DOC-R1','reconciliation pass is','23/23 PASS','175 requirements',
 'documentation-truth obligation','no implementation change','additive evidence only','shared-approval-event-delta-verification-2026-12-19.md']
missing=[n for n in NEEDLES if n not in doc]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in doc: errors.append('document contains CR')
probe=BASE/'approval-event-control-canon-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '23/23 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: approval-event-control-review errors={len(errors)} required_needles={len(NEEDLES)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
