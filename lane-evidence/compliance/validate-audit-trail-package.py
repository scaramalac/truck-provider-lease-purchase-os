#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"audit-trail-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","P11-023","audit trail","before update or delete","0122","0123","verbatim-equal",
 "twentieth consecutive","3 rows remain","none is implemented","fifth consecutive",
 "additive evidence-only","20/20","Classification narrative accurate"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"audit-trail-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "20/20 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": audit-trail errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
