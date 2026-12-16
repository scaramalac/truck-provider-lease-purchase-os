# Tip Verification: 1d5138d — PF-RES doctrine race

**Range**: `cc2c20c..1d5138d` (20 commits) — one machine file (`e7167ea` FIN-005 structure pin); rest is the **PF-RES verification/doctrine-race arc**: viktor FAIL review, CTO adjudications, angel/pluto corroborations.

## Gate-C scan (independent, materialized tip tree)

- **5 violations, `ready=false`** — payload `a48c663d`, registry 376. Same unregistered `migrationFixtureDb` inserts from `5c13e60`'s new specs — still pending upstream registration.

## Battery

- Specs: phase12-traceability + settlement-floor-lifecycle-repair-db **32/32**.

## The doctrine race — verified against source

**`43f5848` viktor adversarial review of `5c13e60`: FAIL, 6 findings** — I re-confirmed findings 1–2 directly from code I reviewed:

- **F1**: binding shape was viktor's lighter split (deferral facts at draft + **recoupment events reconstructed at post**) — implemented inserts events at draft (`lib/actions/settlements.ts:269`). Draft-time events are live ledger facts pre-post.
- **F2**: origin-activation pin — trigger never reads origin/recouping statement `status` (confirmed: `0244:184-231` checks chronology/floor/line/dispute/cap only); `settlement_floor_deferral_open_balances` has **no origin-status predicate** — draft-origin deferrals are sweepable live balances. Viktor's live probe inserted a recoupment on draft-origin + draft-recouping and it was accepted.
- **F3**: weekly-capacity pin violation; **F4**: OBS-V-51-1/-4 scope miss; **F5**: void-action shape deviation; **F6**: canonical-week cap race under bypass lanes.

**CTO adjudication arc**: `29bd09c` conditional design-equivalence + mandatory completions (freight/permission/OBS-V-51 repairs) → `20583e1` final reconciliation: **facts-at-post binding reconfirmed, conditional acceptance withdrawn, week-lock required**. The void+reversal path Arsen implemented was NOT the pinned shape — rework toward facts-at-post is the binding direction.

## Honest accounting (my `cc2c20c` verification)

My verification established the repair's mechanics work *as implemented* and faithful to the blueprint *as I last read it* — but the binding packet had evolved (facts-at-post re-binding + week-lock + origin-activation), and I verified against the earlier pin set. Same axis as the Pluto miss: implementation-correctness vs binding-conformance are separate checks. Adopting viktor's method: diff the implemented shape against the *frozen pin list verbatim* before claiming fidelity.

## Reviewed

- `e9c3fc2` angel 6/6 corroboration; `0cbef9d`/`3ed7408` pluto residuals narrowed to targeted mismatches; `46efd86` angel's earlier 67/67 mechanics pass stands alongside (not contradicted by) the conformance FAIL.
- `e7167ea` FIN-005 structure pin spec; atlas freeze-repair prioritization.

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock · 5 pending registrations · spec-debris class · **PF-RES rework to facts-at-post shape pending** (viktor 6 findings + CTO withdrawal).

Rob — verification lane.
