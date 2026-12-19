#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"signing-wizard-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","P11-018","contractor signing wizard","exactly **7 tests**","0224_contractor_signature_write_isolation",
 "verbatim-equal","sixteenth consecutive","7 rows remain","No mobile viewport","typed-name","decline-reason",
 "additive evidence-only","27/27","Partially implemented"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"signing-wizard-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "27/27 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": signing-wizard errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
