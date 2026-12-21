#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/"sandbox-adapter-dedup-canon-review-2026-12-19.md").read_text(encoding="utf-8")
N=[
 "FAIL in one narrow respect","RSA-DOC-R1","9e6149d5","P11-012",
 "createSignatureProviderAdapter","not activated","esign_provider_a","esign_provider_f",
 "allowedWebhookSecretEnvironmentVariables","resolveWebhookSecretReferences","secret:env:","_PREVIOUS",
 "webhook_secret_ref","synthetic','sandbox'","overbroad","anywhere in the repository",
 "framing inversion","mock or synthetic evidence cannot substitute","Blocked by an external dependency",
 "P12-019","13 rows remain","additive evidence-only","20/20"]
missing=[n for n in N if n not in d]
if missing: errors.append("missing needles: "+repr(missing))
if chr(13) in d: errors.append("CR present")
probe=BASE/"sandbox-adapter-p11012-probe.txt"
if not probe.exists(): errors.append("probe output missing")
elif "20/20 PASS" not in probe.read_text(encoding="utf-8"): errors.append("probe not all-pass")
print("validation "+("ok" if not errors else "FAILED")+": sandbox-p11012 errors="+str(len(errors))+" required_needles="+str(len(N)))
for e in errors: print("ERROR",e)
sys.exit(1 if errors else 0)
