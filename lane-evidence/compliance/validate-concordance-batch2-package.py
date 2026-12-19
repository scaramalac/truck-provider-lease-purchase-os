#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"concordance-assessment-batch2-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "CONCORDANT IN PART, WITH ONE DIVERGENCE ADOPTED","HG-DOC-R1","legal_gate_enforced_for_row",
 "migration-attribution compression","0114","0115","35 lines","evidence-shape leniency",
 "app.enforce_synthetic_legal_gates","fully extinguished","extinction","intermittent templating defect",
 "AP-DOC-R1","CL-DOC-R1","additive evidence-only","mechanically verify","documentation-truth only",
 "compensation-structures-delta-verification-2026-12-19.md","hard-operational-gates-delta-verification-2026-12-19.md"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"concordance-batch2-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "15/15 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": concordance-batch2 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
