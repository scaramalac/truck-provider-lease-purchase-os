#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"gates-attribution-repair-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["HG-DOC-R1","remains OPEN","survives verbatim","legal_gate_enforced_for_row","enforce_synthetic_legal_gates",
 "0001","0007","0038","0059","2","create trigger","verification miss","Additive evidence-only"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
print("validation "+("ok" if not errors else "FAILED")+": errors="+str(len(errors)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
