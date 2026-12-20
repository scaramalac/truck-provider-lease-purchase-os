#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"p10-037-integration-requirements-canon-review-2026-12-20.md").read_text(encoding="utf-8")
N=["PASS","P10-037","PHASE10_INTEGRATION_REQUIREMENTS","unimplemented requirements","11","equirements","Additive evidence-only"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
print("validation "+("ok" if not errors else "FAILED")+": errors="+str(len(errors)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
