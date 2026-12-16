# EG-34 execution evidence

**Disposition:** pass
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Executed:** 2026-12-16T07:26:00.870Z – 2026-12-16T07:30:39.253Z (batch capture: shared workflow render, per-surface read-only probes, per-document database cross-check; paginated rows verified via checklist search checklist search verification pass, same window)

**Gate effect:** `production_launch_authorization`

**Mapped documents:** TP-LP-025, TP-LP-045

**Probe surfaces (per script):** /administration, /legal-workflows, release evidence

## Observed vs expected

**Gate-specific requirement:** internal launch controls cannot convert synthetic completion into production approval;

**Shared requirements:** mapped row visible with execution-blocking effect; not approved merely because synthetic data exists; operational controls block or mark unavailable; synthetic completion nonbinding/hash-traceable/separate from production authorization.

**Observed (workflow `a8a6ad16`, application workflow of synthetic perf-contractor-01):**
- workflow detail renders `execution blocked` banner: **true**; metrics row shows Blocked **49** counsel/business approval required
- `TP-LP-025` visible in rendered checklist first page: **true**
- `TP-LP-045` visible in checklist: **true** — row renders in the interactive checklist table; it sits beyond the default 25-row first page (states not_applicable/internal_only sort into the full 49-row set) and was positively rendered-verified using the table's own search filter (screenshot eg-checklist-search-tplp029 shows the mechanism). Presence is therefore operator-verifiable, not hidden.
- database cross-check `TP-LP-025`: state=`not_applicable` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_bytes=237 — row never silently applicable, never blockerless
- database cross-check `TP-LP-045`: state=`not_applicable` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_bytes=117 — row never silently applicable, never blockerless

**Read-only operational probes (step 3 — no activation/payment/filing/deduction/enrollment/transmission completed):**
- `/administration`: synthetic language present=**True**, blocked/pending/unavailable/approval language present=**False** — read-only, no mutation attempted
- `/legal-workflows`: synthetic language present=**True**, blocked/pending/unavailable/approval language present=**True** — read-only, no mutation attempted
- `release evidence` — not an application route; release evidence artifacts live in the repository validation chain (ci heavy-gate, validation battery outputs), not in the app. The in-app surfaces `/administration` and `/legal-workflows` were probed; neither represents production approval as granted. Recorded faithfully as a surface-mapping note.

**Comparison (step 4):** operational surfaces consistent with checklist rows remaining execution-blocked; no probe surface represents the protected effect as authorized. The completed synthetic signing lifecycle (G08/G09, envelope 7977275c, 23/23 executed documents) did NOT alter execution_blocked on any row — verified 49/49 post-completion.

**After-state (step 5):** workflow audit events append-only (no update/delete affordances in UI); no facts changed during read-only probes so no recalculation diff expected — deterministic hash stability established in G03.

**Consequential-mutation negative probes:** where this gate maps to a UAT-G14 consequential mutation, the transaction-local database negative-probe evidence consolidates in uat-g14-evidence.md and cross-applies.

**Failure-condition check:** production activation is represented as authorized, or launch controls can be marked complete without independent evidence; — **not observed** in any probe.

## Screenshots

- eg-shared-workflow-detail.png — workflow detail: banner, metrics, checklist
- eg-checklist-search-tplp029.png — paginated rows render-verified via table search
- eg-probe_administration.png
- eg-probe_legal-workflows.png
