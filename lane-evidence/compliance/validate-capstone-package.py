#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"capstone-verification-canon-review-2026-12-19.md").read_text(encoding="utf-8")
g=(BASE/"signing-wizard-coverage-divergence-assessment-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","capstone","VERIFIED","afc71d997f8a","72dc47f29765","175 requirements","zero mismatches",
 "orthogonal","SW-DOC-R1","CONCORDANT","Additive evidence-only"]
missing=[n for n in N if n not in d]
if missing: errors.append("capstone missing needles: "+repr(missing))
N2=["DIVERGENCE ADOPTED","SW-DOC-R1","notToBeVisible","line 80","awaiting_internal_approval",
 "keyword presence","assertion-level analysis","self-correction","overage-inflating","additive"]
missing2=[n for n in N2 if n not in g]
if missing2: errors.append("divergence missing needles: "+repr(missing2))
for name,x in [("capstone",d),("divergence",g)]:
    if chr(13) in x: errors.append(name+" CR present")
print("validation "+("ok" if not errors else "FAILED")+": capstone+divergence errors="+str(len(errors))+" required_needles="+str(len(N)+len(N2)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
