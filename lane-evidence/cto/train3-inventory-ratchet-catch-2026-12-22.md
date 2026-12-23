# CTO — train-3 CI failure disposition: inventory ratchet catch (the machinery working as designed)
# 2026-12-22

CI validate failure on PR #143: cut-call-path-inventory test caught the new anonymous
query in app/api/health/route.ts — exactly what the ratchet exists to do. The health
probe added a direct anonymous pool call without inventory registration.

Disposition: LEGITIMATE CATCH, correct fix is conscious registration, not scanner evasion.
Registered `health-liveness-probe` entry in lib/cut-call-path-inventory.ts +
docs/CUT_CALL_PATH_INVENTORY.md with binding cutover requirement: content-free forever,
zero additional anonymous uses, no identity/tenant reads.

Test passes 10/10 locally post-registration.

This is the same genus as the certification-era ratchets catching real drift — the
inventory does not care that the author is the CTO. Correct.
