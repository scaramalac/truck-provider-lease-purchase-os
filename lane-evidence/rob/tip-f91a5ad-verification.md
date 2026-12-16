# ROB tip verification — f91a5ad (range 8440361..f91a5ad, 3 commits)

## Scope
Machine surface: fc44bd2 follow-up — freeze-seed-readiness drops the direct `users` join
(distinct-on legal_name, order by legal_name+created_at; assertions now derive from
contractors/contractor_users only — exactly my filed repair direction); signing-isolation
list reorder only (same protected-table set incl. dispute_events).

## Results
- freeze-seed-readiness: **1/1 PASS** live under separated roles — my users-RLS finding
  resolved upstream; marked RESOLVED in the finding file.
- contractor-signing-isolation: 7/7 PASS.
- Gate-C re-scan @f91a5ad: **violations=0, ready=true**, registry 388, payload 5e42799d,
  controls=pass — the systemDb-select and fixture-insert debts vanished with the rewrite
  (no new registrations needed; f91a5ad removed the offending access shapes).

## Reviewed
- angel 10f7294: 6e2f42a accepted; final closure pass queued (F-1/2/3).
- noe dbbd41b: immutable Gate-C artifact warning (chore commits already handled it).

## Open ledger
Q3 regex gap; carve-out gap; gzip-scrub advisory; env-wall-clock; spec-debris class;
alva's 3 residual findings (closure posture recorded); contract-gen canon launch-blocking.

Lane: ROB | tip verified: f91a5ad | evidence transport: rob/lane-evidence (stream 403-broken)
