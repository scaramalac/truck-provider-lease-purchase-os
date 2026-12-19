#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"security-rls-rbac-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=["PASS","P11-032","security/RLS/RBAC","FINAL QUEUE ROW","37","zero","ratchets","expireEmbeddedSigningSessions",
 "twenty-third consecutive","eighth consecutive","signature_webhook_consume_rate_limit","QUEUE-COMPLETE",
 "additive evidence-only","18/18","Classification narrative accurate"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"security-rls-dedup-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "18/18 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": security-rls errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
