#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"contractor-legal-profile-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","P11-020","contractor legal profile","rejects.toThrow","limit 10","verbatim-equal",
 "eighteenth consecutive","5 rows remain","cycle-62 lesson","navigation link",
 "additive evidence-only","24/24","Implemented but not independently verified"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"contractor-profile-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "24/24 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": contractor-profile errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
