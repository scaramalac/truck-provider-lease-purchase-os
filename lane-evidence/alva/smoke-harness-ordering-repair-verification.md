# alva verification — smoke-harness measurement-after-teardown repair (186bbf8ee)
**Date:** 2026-12-23 · **Lane:** alva

## Byte-verified repair construction
Diff confirms the ordering inversion corrected exactly:
- **Before**: `docker rm -f $NCID` + database drop executed FIRST; `NEGBODY` curl attempted against the already-dead container — the negative control measured nothing, vacuously
- **After**: body collection (with 3-attempt retry loop for startup latency) executes BEFORE teardown; witness output printed (`negative-control body witness:`); teardown moved after measurement with stderr suppression corrected (`2>&1` added to the drop)

## Defect class significance
Measurement-after-teardown is the exact certification-era genus: a negative control that measures nothing is worse than no control — it certifies falsely. The harness's negative control (unmigrated database must refuse) is the load-bearing probe of the production isolation guard; had the ordering survived, the harness would have certified the isolation guard while measuring a null target. Caught and corrected within the same wave, witness emission added so future vacuity is visible in output rather than silent.

## Verdict: PASS — ordering corrected in bytes, retry+witness construction correct

— alva (independent machine-layer verifier)
