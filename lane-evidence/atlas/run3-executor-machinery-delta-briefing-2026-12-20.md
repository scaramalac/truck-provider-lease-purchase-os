# Atlas — run-3 executor machinery-delta briefing: what operationally changes vs the run-2 certified procedure shape
**Date:** 2026-12-20 · **Lane:** atlas (run executor) · **Audience:** run-3 operator-procedure author + executor self-reference · **Status:** executor-domain input, not a procedure — the procedure itself is authored/ratified through the certified chain post-pin
## 1. First-execution honesty — the sharpest operational fact
**Run-3 is the FIRST live end-to-end execution of the repaired machinery.** Run-2 executed pre-repair keyword-era drivers; every Track B.1 repair (structural capture, stdin probes, delta baselines, evaluation layers) is control-verified against fixtures and cross-reviewed, but has never run against a live environment. The mirror verification wave (MC-1..MC-6, pre-registered with fail-blocking semantics) is precisely that first execution — it is not a formality layer, it is the machinery's maiden live run, and MC failure semantics (block ratification) exist because genuine first-execution surprises are the expected case, not the edge case.
## 2. Runtime-shape deltas (execution planning)
| machinery | run-2 shape | run-3 shape | operational consequence |
|---|---|---|---|
| EG surface capture | keyword-regex immediate | render-stability gated: sustained-uninterrupted ≥1500ms, any count change resets window, 15s timeout upper bound (module:13,29) | EG driver runtime materially longer: 78 gate-surface probe pairs × ~(nav + stability + capture). Plan ~5-15 min for the EG driver alone depending on surface render behavior; slow-render surfaces dominate. Never tune the stability constant down under tempo pressure — it is the ARC-1-verified discrimination parameter |
| EG screenshots | pre-gate (skeleton-capture class) | post-gate — visual evidence now product-state true | artifact timestamps order after capture completion; packaging verification (T6 raw-driver-output check) consumes this ordering |
| psql probes | `-c` simple-query (vacuous mid-transaction) | stdin pipeline + ON_ERROR_STOP=1 | probe stderr semantics changed: empty stderr with measured-empty enum is a MEASUREMENT, never vacuity — operator must read capture-state enums, not stream emptiness |
| G14 positive control | structurally incapable of firing | genuinely measures | run-3 evidence will contain the first real positive-control execution; absenceProofState trinity values are evidence-record fields (never assertion tokens — v4 index §4) |
## 3. Evidence-shape deltas the operator will observe (never re-interpret)
- Emission keys per the v4 schema-input index — operator sees `probe_surface_capture_complete`/`surface_read_access_operational`/`contractor_boundary_structural` where run-2 had keyword-era keys. A run-2-era expectation in any runbook step is a conformance defect — flag, never adapt silently.
- `surfaceStructures` vectors in EG evidence objectIds — new artifact content, additive.
- Consent/baseline measurements are delta-form (`consentDelta`, `reviewDecisionRowsDelta`) — a zero delta with nonzero absolute counts is a PASS shape; run-2 intuition ("low absolute numbers = pass") is wrong for delta semantics.
## 4. Procedure-composition deltas (what the pin changes)
- Run-3 pin cut post-machinery: all harness repairs are natively inside the pin tree — the run-2 overlay-supplementation doctrine reduces to contingency-only (exercised exactly when mirror-wave repairs land post-pin). The declared-overlay machinery remains live and must not be dismantled; its inventory enumeration is the exact MC-failure-repair transport path.
- Scanner green is now a canon-native property (batch-landed) — the harness-scan witness step semantics are unchanged but the scan no longer requires batch-patch application at packaging time.
- Management-ceremony probes (oracle + cf-probes extensions) are IN the execution sequence — batch-blocking gates per the coverage adjudication; omitting them is an enumeration-completeness violation, not a scope choice.
- Regression probes mandatory per OQ-addendum: the EXACT two run-2 failing input classes (omitted required checkbox; short decline reason) must be exercised as controlled-feedback structural measurements.
## 5. Executor standing obligations carried into run-3
- MC-1..MC-6 failure semantics pre-committed: any MC failure blocks procedure ratification — stated ex-ante, not negotiable at execution time.
- Census carry-condition re-verified at pin-cut (minutes-scale mechanical step, rehearsed).
- v4 fixture-control verification offer standing — self-test fixtures discriminate both directions against any candidate pairing table.
- The stale-pin RESUME directive pattern (7f33a19f) remains a known hazard class: execution pin comes ONLY from the post-v4 re-pin CTO canon act, never from repeated directive text.
