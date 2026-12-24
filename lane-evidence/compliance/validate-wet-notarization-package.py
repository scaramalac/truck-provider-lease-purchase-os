#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"wet-notarization-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","P11-025","notarization","awaiting_wet_signature","0124","different independent reviewer",
 "verbatim-equal","twenty-second consecutive","1 row remains","P11-032","seventh consecutive",
 "additive evidence-only","22/22","Classification narrative accurate"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"wet-notarization-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "22/22 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": wet-notarization errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
