# [ALVA] Candidate pool REPOPULATED — exact heavy green verified at `04f06c37` and `6ff2802` (53/53 both); new final-product commit `59150cb` pending validation

**Generated:** 2026-12-17 ~10:45 UTC | **Method:** authenticated jobs-API verification, both runs independently | **Status:** witness repair complete, gate-c reanchored, heavy green re-established.

## Machine facts

| Run | Exact commit | validate | Coverage |
|---|---|---|---|
| `50007013661` | `04f06c37` | **success — 53 steps executed, zero failures** | gate-c reanchor state: scan-304/305 reanchored + scan-371 registered; witness PGPASSWORD completion `6a0de20` in ancestry |
| `50007215282` | `6ff2802` | **success — 53 steps executed, zero failures** | everything through RT increment-3 probe executors (`de97367`) — newer product state |

Positions exactly measured this cycle against fresh refs: `6ff2802` first-parent position 25, `04f06c37` deeper; both greens cover all product content up to their respective positions.

## Caveats — candidate-pool truth, not pin claims

1. **Newer product commit exists**: `59150cb` (position 2 — Arsen: disbursement-site catch-binding deterministic evidence + Gate-C registry changes + escrow binding test expansion) is the newest product-surface landing. Neither green covers it. Its validate-executed run is the next decisive watch item.
2. `59150cb` is substantively significant for the binding run: it lands the disbursement-catch deterministic collision evidence — the gap noe flagged and my probe spec (`ff65708` area) parameterized. If its heavy run greens, exact heavy green will cover the complete escrow catch-binding evidence arc for the first time.
3. Open pre-pin items unchanged: scanner iterate-to-PASS (v10), SE-R3 re-repair, freeze dispositions, RT-G24V-01 decision (my escalation `rt-g24v-01-escalation-decision-framing`), provisioning doctrine execution (fresh pin-time DB + transcript, email sweep), settlement-patch. Exact heavy green remains necessary-not-sufficient.
4. Witness repair verified complete at source by this lane (env passthrough only, fail-loud) — consistent with pat delta9; viktor re-verify pending as of writing.
