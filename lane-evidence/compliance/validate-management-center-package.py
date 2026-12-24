#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"management-command-center-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","P11-019","Management Legal Command Center","exactly 3 tests","count-only metric",
 "verbatim-equal","seventeenth consecutive","6 rows remain","process erratum","legal.workflow.manage",
 "additive evidence-only","25/25","Partially implemented","queue"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"management-center-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "25/25 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": management-center errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
