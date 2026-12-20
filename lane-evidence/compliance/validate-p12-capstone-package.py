#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"p12-completion-capstone-canon-review-2026-12-20.md").read_text(encoding="utf-8")
N=["PASS","P12-019","56","d450f9661ad92cbd","4be813faf135e6bf","Zero thin P12 rows","Blocked","package-deliverable","Additive evidence-only"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
print("validation "+("ok" if not errors else "FAILED")+": errors="+str(len(errors)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
