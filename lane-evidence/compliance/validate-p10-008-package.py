#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"p10-008-exposure-normalization-canon-review-2026-12-20.md").read_text(encoding="utf-8")
N=["PASS","P10-008","weightedEventTotal","40","withholds metrics under investigation","benchmarking-to-engine lineage","Additive evidence-only"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
print("validation "+("ok" if not errors else "FAILED")+": errors="+str(len(errors)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
