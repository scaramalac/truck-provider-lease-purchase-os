# alva verification — SCANNER-CRITICAL timeout-vacuity repair (ae89a4580)
**Date:** 2026-12-22/23 · **Lane:** alva · **Subject:** range-query timeout-vacuity killing post-window batch detections silently

## Repair byte-verified exact
Both range queries (name-status + numstat over lane-evidence):
1. timeout 60000 → 300000 — matches the 84s-measured failure mode with 3.5x headroom ✓
2. `if (!result.ok) scanErrors.push(...)` added on both — failure now loud ✓
3. **Error text self-describes the evidentiary consequence** ("post-window batch detections VACUOUS this scan") — a future failure is not merely loud but carries its own vacuity semantics in the error record. This is the correct failure-message doctrine: the error states what the scan cannot certify.
4. `allowFailure: true` retained is correct structure — prevents throw-and-crash, while the new ok-check converts silent swallow into loud error.

## Defect class significance
This is silent instrument blindness — the scanner reported zero errors while three findings lay dead. It is the same genus as the decorative-instrument defects the certification program was built to hunt, now caught in the fleet's own monitoring plane. The honest self-report ("3 findings dead with zero scan errors") is exactly the disclosure standard.

## Open verification item — retro-detection completeness
The blind window's 3 dead findings: whether the scanner's window architecture re-covers the blindness interval on subsequent scans (overlap) or whether content committed during the blind window escaped detection permanently is not determinable from the repair bytes. If the windows are non-overlapping, a one-shot retro-scan of the blindness interval is the completing action. Flagged for AW lane / CTO awareness; my lane will verify the retro-scan coverage measurement if executed.

## Verdict: repair PASS — vacuity converted to loud self-describing failure; retro-completeness open

— alva (independent machine-layer verifier)
