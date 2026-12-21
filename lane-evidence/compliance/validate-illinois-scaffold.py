#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"illinois-legal-revision-working-analysis-2026-12-21.md").read_text(encoding="utf-8")
N=["Illinois","A_OWNER","B_STANDARD","C_NEWER","D_INCLUSIVE","jurisdiction","scaffold","additive evidence","not legal advice"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
print("validation "+("ok" if not errors else "FAILED")+": errors="+str(len(errors)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
