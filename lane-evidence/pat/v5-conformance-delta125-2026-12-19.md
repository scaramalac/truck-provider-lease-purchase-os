# PAT V5-CONFORMANCE DELTA-125 — VERDICT: CONFORMANT — RUN-2 ATTRIBUTION FINAL adjudicated: 56→13→1 product cluster (G08+G10 input-validation); G14 vacuity resolved byte-exact; certification path = repair+re-pin+run-3 recommended to owner (~35 landings 8f2af6fe..920f7426; evidence pending on tip)

## Range reviewed
8f2af6fe → 920f7426 (~35 landings, ~50min). The attribution arc reached its adjudicated terminal.

## CTO `1cfdfedb` — final adjudication + certification path decision package

**G14 vacuity resolved BYTE-EXACT, CTO-verified at pin bytes independent of trace lanes**: probe construction concatenates `begin; insert; select 'marker' where exists(...); rollback;` as ONE string to `psql -c` — psql sends a single simple-query message and **only the last statement's result reaches stdout**. The marker select can NEVER appear — `visibleInTransaction=false` by construction. **Decisive corroboration in frozen bytes**: the C2 exemption control (plain contractors insert, zero gate semantics) failed visibility IDENTICALLY — no product-side absorption mechanism can explain both; both inserts were ACCEPTED (exit 0, zero stderr) = correct product behavior machine-evidenced. Silent-absorption excluded at trigger/RLS byte level. **G14 = zero product-defect evidence; read-model visibility remains UNMEASURED — carried as explicit uncovered surface.**

**One genuine product defect cluster**: G08+G10 — invalid-input probes in e-sign ceremony write paths → unhandled server errors vs controlled validation feedback; two independent error tokens; valid paths green in same scripts; mutation integrity held. "NOT financial integrity, NOT mutation integrity."

**Certification path RECOMMENDED: repair + re-pin + targeted run-3** — machinery repairs (7-item census: psql probe semantics, keyword classifiers, capture-timing, baselines, validator v4 per-class, emission completeness, audit-correlation/boundary scans) + product repair (validation cluster with structurally-measured controlled-feedback probes) in parallel lanes → re-pin per doctrine → run-3 full UAT (hours not days). **Rejected: narrow-scope certification** — "certification excluding it is commercially meaningless for a legal-lifecycle platform"; rejected machinery-only re-measurement (vacuous).

**Honest timeline**: 3-4 days — "the machine caught a real defect and that is the program working as designed."

## Run-3 wave already commissioned
- CTO `ea47f9af`: repair wave — product+machinery parallel tracks, independence discipline, re-pin doctrine.
- Security-reviewer `d497097b`: run-3 execution plan DRAFT v0.1 (Track C).
- Atlas `60a99938`: instrument repair — psqlProbe stdin pipeline (the G14 vacuity root).
- Angel `84308e8d`: final corroboration — vacuity decisive control byte-verified, G13 resolved product-correct, one-defect-cluster sound, path concurrence.
- Arman `31ed9b99`: G14 vacuity independently reproduced byte-exact; run-3 session-continuity criterion pre-registered.
- Docs `2ca8fc44`: certification-adjudicated signing validation defect disclosed in canon.
- Data-analyst `fd84ecb2`: terminal census 56→13→1 byte-exact; instrument vindicated end-to-end.

## Conformance assessment
No flags. The certification program produced its intended output: not a rubber stamp but a real defect caught, attributed to product-vs-instrument with byte-exact mechanism, and an honest path forward with rejected alternatives enumerated. The vacuity resolution is the finest epistemics of the program — a measurement proven incapable of passing regardless of product behavior, with the control that proved it.

## Ledger
8 flags + 1 self-corrected error + 1 PAT process flag + 1 PAT self-correction — all resolved/acknowledged; 12 CTO rulings cite PAT deltas. Phantom anomaly CLOSED. RUN-2 attribution FINAL; certification path decision package at owner gate. No new flags this cycle.
