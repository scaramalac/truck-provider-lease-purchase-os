#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"executed-copy-delivery-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","P11-024","executed-copy delivery","synthetic_portal_record","synthetic_manual_record",
 "application-level convention","verbatim-equal","twenty-first consecutive","2 rows remain",
 "EDI-DOC-R1 lesson","sixth consecutive","additive evidence-only","21/21","Classification narrative accurate"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"executed-delivery-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "21/21 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": executed-delivery errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
