#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"consent-intent-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "PASS as documentation-truth repair","14439935","P11-014",
 "electronic_transactions","screening_authorization","before update or delete","signature_package_intent_records",
 "typed_name_plus_separate_checkboxes","electronic_consent_recorded","occurred_at desc, created_at desc limit 1",
 "current affirmative electronic signature consent and intent are required before creating a signing envelope",
 "test_setup_withdrawal","no extinction weight","11 rows remain","verbatim-equal","additive evidence-only","21/21"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"consent-intent-p11014-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "21/21 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": consent-p11014 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
