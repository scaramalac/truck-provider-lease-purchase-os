#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"signing-modes-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "PASS as documentation-truth repair","8578534f","P11-013","line 136",
 "signingMode: 'embedded'","synthetic nonbinding signing simulation","not production execution, not provider evidence and not legal approval",
 "only a recordable mode label with no operational flow","zero","phase12-functional-assurance.spec.ts",
 "rejects malformed or unknown session identifiers","mobile-width","Partially implemented","12 rows remain",
 "acceptable compression","additive evidence-only","22/22","verbatim-equal"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"signing-modes-p11013-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "22/22 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": signing-p11013 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
