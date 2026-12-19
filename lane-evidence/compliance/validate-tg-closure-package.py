#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"tg-doc-r1-closure-verification-2026-12-19.md").read_text(encoding="utf-8")
N=["TG-DOC-R1 CLOSED","(7 tests)","line 235","root cause","18/18","ZodError","database-dependent by construction",
 "first closed obligation","Additive evidence-only","exactly 7"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
print("validation "+("ok" if not errors else "FAILED")+": tg-closure errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
