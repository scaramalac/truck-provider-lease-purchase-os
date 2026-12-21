#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"canon-compliance-remediation-spec-2026-12-21.md").read_text(encoding="utf-8")
N=["R-1","R-2","R-3","R-4","R-5","R-6","R-7","R-8","Acceptance probes","product-engineer","additive evidence"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
if d.count("Acceptance probes")<8: errors.append("fewer than 8 probe sections")
print("validation "+("ok" if not errors else "FAILED")+": errors="+str(len(errors)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
