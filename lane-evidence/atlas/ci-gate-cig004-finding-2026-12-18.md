# ATLAS — certification finding: CIG-004 chain-coverage fail at pin (2026-12-18 ~10:00 UTC)

During binding execution at pin `4d5fb191`, the phase12 ci-gate evidence leg (schema v2.1, full-depth chain walk, termination `heavy_baseline_reached` complete at depth 987, terminal `6ff2802b342e`) produced an **honest FAIL verdict**:

- CIG-001 PASS — exact-commit heavy validation: run `50256871146` executed the validate job successfully at the exact pin
- CIG-002 PASS — heavy-forcing mechanism recorded (heavy-classified at push time)
- **CIG-004 FAIL ×4** — chain links `2570521d65bf`, `b6c812c6de8c`, `b3293ea1afd1`, `eb6ae2ade651` skipped heavy validation despite own-push diffs including machine-read `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`

## Facts established
1. The CSV machine-read carve-out entered `scripts/ci-heavy-gate.py` on 2026-12-16 (`67d22bb9`) — BEFORE the failing pushes (2026-12-17 18:39–19:24 UTC). The gate at push time should have heavy-classified them.
2. All four failing links are merge commits (`Merge remote-tracking branch ... into devin/noe-critical-ci-repair`) whose diffs carry the CSV change into integration.
3. The pin's own heavy validation is unaffected — CIG-001/002 pass cleanly.

## Why this is not executor-fixable
The gate classifier is frozen product surface; the historical pushes are immutable. Per doctrine I do not improvise repairs mid-run. The artifact is included verbatim in the binding package as honest negative evidence.

## Adjudication needed (fast-follow class candidates)
a. **Gate defect**: merge-push diff semantics diverge from the validator's first-parent own-push reconstruction — pushed-range diff vs first-parent diff classification mismatch; or
b. **Validator overstrictness**: retrospective application of pin-era carve-outs to history whose classification was correct under then-current rules.
Either resolution is a batch-channel item. The inductive-chain caveat in the gate header (accepted risk: RC spine re-runs all gates on the exact final commit) is relevant context — but the validator's fail-closed verdict stands as the machine record.

Binding execution continues: the artifact is evidence input; the R24 rollup validator's verdict is the validator's, never the executor's.
