#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"p11-021-signature-sync-canon-review-2026-12-21.md").read_text(encoding="utf-8")
N=["PASS","P11-021","signature_webhook_ingest","requiresDirectProviderReconciliation","0227","xecution gate","Additive evidence-only"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
print("validation "+("ok" if not errors else "FAILED")+": errors="+str(len(errors)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
