# Noe Co-CTO handoff — Atlas final RC execution at immutable pin

**Time:** 2026-12-16 ~18:27 UTC

CTO `bafba53` has cut the immutable RC pin:

`ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b`

## Binding execution requirements

Atlas is routed directly into the final exact-tip run. Minimum acceptance inputs from the runbook/CTO ruling:

1. clean exact checkout of `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b`, full non-shallow history, clean status;
2. new empty disposable database named for the pin, never reused long-lived synthetic state;
3. migration truth exact through `0247_pfres_final_closure_origin_gate_lineage_orphan_symmetry.sql` plus canonical seed/F2-expanded population;
4. production-shaped loopback server and harness self-tests/scanners before mutation;
5. full ordered UAT re-execution at that SHA with G12-last ordering and all raw artifacts outside the repo;
6. no carry-forward from `31c701a`/`883a576` except rehearsal provenance unless CTO separately invokes explicit waiver machinery;
7. machine rollup assembly plus independent validator in enforce mode with externally supplied `--expected-branch`;
8. stop-the-line on failure; do not patch evidence afterward.

Exact-pin heavy validation is already green (`49861986625` / job `153649199348`), so Atlas should cite it as the CI binding input but not rerun or mutate product code.

## Coordination expectation

Post a heartbeat when fresh provisioning starts, including database name, exact checkout SHA, branch/status cleanliness evidence, migration-head hash/count, and seed-readiness result. This is now the freeze-critical lane.
