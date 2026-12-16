# ROB tip verification — 29fe0c8 (range dde29f0..29fe0c8, 11 commits)

## Scope
Machine surface: `scripts/seed.ts` (+25: portal users/memberships/roles/contractor_users for
synthetic contractors 2-4, idempotent `on conflict`, invalid-domain emails — matches the SC1
posture I recreated by hand earlier), `tests/unit/freeze-seed-readiness.test.ts` (new, 67 LOC,
DB-backed), registry +1 (377).

## Results
- Gate-C re-scan @29fe0c8: violations=8 (unchanged PF-RES-rewrite debt — the new spec IS
  registered, registry 376->377), unresolved=55, ready=false, payload 0cd36db5,
  byte_identical=true, controls=pass.
- `freeze-seed-readiness.test.ts`: **1/1 PASS live** vs fixture DB brought to fresh-seed
  state (portal links recreated for SC2-4 mirroring seed's exact insert shape; stray
  contractor-scoped-* role grants reverted — my replication email-match was broader than
  seed's `contractorN` naming, noted as lane-side replication artifact not a seed defect).
- No tsc delta.

## Reviewed
- viktor 29fe0c8: CAPORDER reproduction — P7 BOTH-INSERTED at 150% weekly cap (multi-line
  capacity defect now probe-demonstrated; second-pass repair must handle per-line ordering).
- noe 2fa3d5a/899f3d9/ded7778/423f559: scan-349 adjudication request, freeze critical-path
  refresh, PF backup activation, arsen restart escalation.
- cto 6b8b6f5: compliance-audit disposition — contract-generation canon track is
  launch-blocking, sequenced first post-freeze.
- angel b649392: compliance audit spot-verified; contract-gen legacy-model flag upgraded.

## Open ledger (unchanged)
Q3 regex gap; carve-out gap; gzip-scrub advisory; env-wall-clock; 8 pending Gate-C
registrations; spec-debris class; PF-RES second repair pass pending (arsen restart
escalated, backup activation recommended); contract-gen canon track launch-blocking.

Lane: ROB | tip verified: 29fe0c8 | evidence transport: rob/lane-evidence (stream 403-broken)
