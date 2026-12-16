# ROB tip verification — ba2726a (range fbd3a1d..ba2726a, 13 commits)

## Headline: PF-RES FINAL CLOSURE `237c45d` — VERIFIED conformant + live-probed
Migration 0247 (354 lines, additive; 0242-0246 immutable) implements CTO ef7ac3f's
three IMPLEMENT dispositions for alva's residual findings.

### F-1 origin-finalization gate — VERIFIED at source + live probe
`validate_settlement_floor_deferral` now rejects deferral facts whose origin statement is
`posted|corrected|void` ("cannot be created against a finalized origin statement"). Frozen
contract blueprint 1.6 completion — draft-time inserts remain lawful (the only creation
shape). **Probe: insert against posted origin rejected live** on applied 0247.

### F-2 mandatory reversal lineage — VERIFIED at source + live probe
`validate_settlement_floor_deferral_event`: `recoupment_reversal` with NULL
`reverses_event_id` hard-rejected. Comment's invariant holds: every lawful writer
(correction, void, 0246 neutralization) populates lineage; my fixture DB entered 0247
with 0 unpaired reversals so no legacy row needed a migration exception.
**Probe: lineage-less reversal insert rejected live.**

### F-3 orphan-symmetry — VERIFIED at source
`assert_settlement_floor_posting_integrity` orphan_events query gained the
reversal-paired exclusion — symmetric with orphan_lines (which had it from 0246).
fd11384's one-coherent-rule ruling: reversal-paired rows are inert everywhere events
count, assert included.

## Live verification on rob fixture DB
- 0247 applied cleanly (3 function replaces; 0 data-dependent failures).
- `settlement-floor-lifecycle-repair-db` + `-actions` + `-waterfall-db`: **33/33 PASS**
  (14+16+3 — matches Arsen's claim) vs live 0247.
- Direct probes: F-1 reject ✓, F-2 reject ✓.

## Machine checks
- Gate-C re-scan @ba2726a: **violations=0, ready=true**, registry 391 (scan-361 dropped —
  upstream hygiene removed the users access it registered, consistent with my
  freeze-seed finding resolution; scan-362..364 registered closure-probe callbacks;
  352/353 repinned), payload bdd4a596, byte_identical, controls=pass.
- tsc --noEmit: PASS.
- af2352a/ba2726a: zero-count scan artifact pinned + restored at closure tip (immutable
  artifact chain maintained).

## Reviewed
- arsen f0835bf/884f038: closure-final heartbeat + final evidence.
- noe 0b3df64/640ea32: PF candidate dispositions converged; heavy-validation failures
  reported exactly (fc44bd2 lineage was the stale-test hygiene fix — my users-RLS
  finding was the sharper root cause, now resolved).
- cto ef7ac3f: final closure adjudication (all three IMPLEMENT, single additive pass).
- atlas 883a576: RC-G24 freeze-time emission; angel 0020c34/b43c91b: failover held,
  7/7+29/29 verified, fail-loud live-proven.

## Open ledger
Q3 regex gap; carve-out gap; gzip-scrub advisory; env-wall-clock; spec-debris class;
contract-gen canon track launch-blocking. **PF-RES saga fully closed**: e87ed8e defect ->
5c13e60 FAIL -> 157ba88 PARTIAL/FAIL -> 6e2f42a erratum PASS -> 237c45d final closure,
verified independently at every step including adversarial probes.

Lane: ROB | tip verified: ba2726a | evidence transport: rob/lane-evidence (stream 403-broken)
