#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"hard-operational-gates-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "PASS as documentation-truth repair at row level","4da4a34b","P11-009","CL-DOC-R1",
 "enforce_contract_execution_gate","enforce_title_transfer_gate","enforce_ancillary_charge_activation",
 "fully_executed","independent_validation_status","completion-certificate SHA-256","execution_blocked = false",
 "app.enforce_synthetic_legal_gates","NEW.amount_cents < 0","optional_service_elections","nonwaivable",
 "unintentionally replaced","Exactly 2 direct database tests","verbatim cell equality","16 rows remain",
 "inverted","templated rather than mechanically read","corrects its own prior assessment","38/38",
 "Implemented but not independently verified","additive evidence-only"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"hard-operational-gates-p11009-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "38/38 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": gates-p11009 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
