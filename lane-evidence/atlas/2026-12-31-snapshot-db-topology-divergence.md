# Snapshot DB-topology divergence — byte-evidence (environment-degradation round)

**Date**: 2026-12-31 · **Lane**: ATLAS (healthy-minnow) · **Class**: infrastructure byte-evidence + measurement-blocked filing

## Byte-established facts this round

1. **Terminal verified-stage refusal cause-chain narrowed to negative** (DB-probe evidence):
   - Reconciliation artifact `31c0eae4-79a4-46be-8a47-529159fe04ac` byte-verified correctly bound: `evidence_type='external_reconciliation'`, `related_evidence_reference_id='f9c52c32-3b0a-43af-a5fe-1de246278fcf'` (exact subject consent EV), contractor-lineage correct.
   - The phantom UUID `f9c52c32-3b0e-...` hypothesis byte-eliminated: zero rows in evidence_references; the probe's selectOption fell back to the valid option (form anatomy requires the option be present — setup returned 'ready').
   - Verification form anatomy byte-read from page JSX: `reconciliationEvidenceReferenceId` is a `<select>` populated from `data.reconciliationEvidence.rows`, **no `required` attribute** — the only non-required field in the verified-stage form.
   - Server log inspection across the fire window: zero verification-attempt log entries, zero application errors. The action produced no DB events, no flash rows, no log lines — consistent with the POST never reaching the server action (harness-side) OR a pre-instrumentation failure path. Discrimination requires the POST-capture-instrumented probe (`probe-terminal-cycle4.mjs`, byte-staged, syntax-checked).

2. **DB-topology divergence discovered** (significant for release-tester):
   - Snapshot server `.env` (`atlas-snapshot/.env`) configures `DATABASE_URL` → port **5432** (`lpos_runtime_*` users).
   - The pg16 portable cluster (`lane-work/pgsql16/data`, postmaster.opts byte-verified) serves port 5432, status ready. Its `lease_purchase_os_atlas` database has 201 public tables but **lacks `role_permission_grants` entirely** and holds **zero approval_events** for the subject consent evidence — while holding the reconciliation evidence row (same UUID).
   - All census session verification probes connected to port **5433** and returned data byte-consistent with live UI-driven mutations in real time (grant/revoke states, approval chain events, reconciliation lineage). Port 5433 now refuses all connections (cluster dead or never restarted after host degradation).
   - Two atlas-named databases exist on 5432: `lease_purchase_os_atlas` and `lease_purchase_os_atlas_migonly`.
   - **Open question byte-honest**: either (a) the live census DB lived on a separate 5433 cluster whose data directory is unidentified, and the application's effective configuration differed from the checked-in `.env` at some point, or (b) the 5432 database diverged through out-of-band arrangement writes. What is byte-certain: the two stores are schema-divergent and data-divergent, and the snapshot server's configured store does not reflect the census's byte-verified chain state. **Release-tester checklist item: freeze-and-verify the snapshot DB topology — which cluster, which port, which data directory — before any pre-production measurement; never trust `.env` presence alone.**

3. **Environment failure catalog extended**: loopback TCP wedge signature now includes listener-present-but-unconnectable (netstat shows LISTENING on 3137, curl to 127.0.0.1 returns 000). Powershell process queries hang. Measurement void per census doctrine.

## Census-methodology additions

- `selectOption` fallback behavior: when a probe selects by value and the value is absent, the harness MUST verify the post-select value rather than assume failure or success — silent fallback invalidated one hypothesis this round.
- Infrastructure archaeology is evidence: divergent snapshot topology is itself a release-risk byte-finding, filed rather than silently resolved.

## Staged for a healthy window (byte-ready)

1. `probe-terminal-cycle4.mjs` — POST-capture-instrumented terminal cycle: discriminates harness-side POST failure from server-side silent refusal in one pass.
2. Topology resolution: identify the 5433 cluster data directory; reconcile which store the snapshot server actually serves; re-verify chain state byte-for-byte before any terminal measurement.
3. Terminal chain: grant → verified fire with POST capture → election binding positive → restore.
