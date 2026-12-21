#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"dedup-batch3-p11010-011-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "PASS as documentation-truth repair at row level","P11-010","P11-011","CL-DOC-R1",
 "esign_provider_a","webhookAuthentication","sha256Hex(input.idempotencyKey)","syntheticEnvelopeStore",
 "requiresDirectProviderReconciliation","BoldSign","PandaDoc","2026-12-12","packaging-as-legal-decision",
 "no automated coverage; manual structural review only","reverse-direction","forward-direction",
 "verbatim-equal","14 rows remain","Five verified instances","additive evidence-only","50/50"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"dedup-batch3-p11010-011-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "50/50 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": dedup-batch3 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
