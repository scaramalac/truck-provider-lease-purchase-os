#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"dedup-batch4-p11016-017-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "TG-DOC-R1","PASS as documentation-truth repair","P11-016","P11-017",
 "html_sha256,docx_sha256,pdf_sha256","transaction input is locked by an existing generated package",
 "0140","exactly **7 tests**","(8 tests)","off-by-one",
 "overlaps_operative_text","pdf_point","bottom_left","0,90,180,270","pending_render_validation",
 "unknown recipient keys","never exercised","reverse-direction recurrence","sixth instance",
 "8 rows remain","additive evidence-only","33/33"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"dedup-batch4-p11016-017-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "33/33 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": dedup-batch4 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
