#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"executed-document-integrity-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["EDI-DOC-R1","P11-022","executed document integrity","wet_signature","validated","verbatim-equal",
 "nineteenth consecutive","4 rows remain","line 389","independent review","countersignature",
 "additive evidence-only","22/22","Classification narrative accurate","overstated"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"executed-integrity-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "22/22 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": executed-integrity errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
