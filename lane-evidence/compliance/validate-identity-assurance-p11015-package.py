#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"identity-assurance-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "PASS as documentation-truth repair","f7e55498","P11-015","dependency-attribution",
 "authentication_level in ('standard','enhanced','high')","line 315","HG-DOC-R1",
 "authenticationLevel: recipient.authenticationLevel","no CHECK constraint","no CHECK constraint",
 "indirect fixture coverage only","identity-proofing","no extinction weight","10 rows remain",
 "verbatim-equal","additive evidence-only","21/21"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"identity-assurance-p11015-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "21/21 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": identity-p11015 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
