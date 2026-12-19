#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"workflow-state-machine-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
"PASS as documentation-truth repair","7698ae8c","P11-008","fifth consecutive clean row",
"legal_workflow_stage_instances","legal_required_document_instances","electronic_consent_records",
"prevent_immutable_legal_workflow_version_mutation","0121","0155","lifecycle-operations.ts",
"exactly 8 tests","terminal resurrection","no active recipients remain","append-only",
"generalized event-driven transition service","Partially implemented","does not recur","17 rows remain",
"additive evidence-only","verbatim cell equality","62/62"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"workflow-state-machine-p11008-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "62/62 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": workflow-p11008 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
