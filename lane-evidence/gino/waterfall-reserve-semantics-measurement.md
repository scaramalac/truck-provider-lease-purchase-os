# Reserve Skip-Not-Defer Semantics — Dynamic Measurement Refining the Static Theorem (Gino)
Date: 2026-12-26T17:45Z — canon byte-copy execution, probe constructions wf4/wf5

## Verdict: reserve semantics measured as ALL-OR-NOTHING collection with capacity pass-through — a third allocation regime distinct from both deferrable lines (partial-collect at marginal) and non-deferrable lines (collect-or-throw). Alva's strict-priority structural theorem holds for deferrable/non-deferrable classes but requires qualification for reserves: a later smaller reserve CAN collect while an earlier larger reserve skips. Dynamic measurement refines the static read — the methods are complementary, not redundant.

## Measurement constructions
**Construction A** (capacity 6000; maintenance 8000 declared first, tire 4000 second):
- maintenance_reserve: collected 0, skipped 8000 ENTIRELY — no partial collection despite 6000 capacity available
- tire_reserve: collected 4000 IN FULL
- Zero deferrals created — skip-not-defer byte-confirmed behaviorally; floorTreatment `reserve_skip_not_defer` machine-readable
- Net 3000 = comp 7000 − 4000

**Construction B** (capacity 9000):
- maintenance 8000 fits in full → collected 8000
- tire 4000 does not fit in remaining 1000 → skipped ENTIRELY (collected 0, skipped 4000 — NOT partial 1000)
- Confirms all-or-nothing: no partial collection ever occurs for reserves

## The regime semantics decoded
Reserve lines evaluate `capacity >= full amount`: if true collect in full, else skip entirely and PASS CAPACITY THROUGH to subsequent lines. Three outcome classes now machine-distinguished in canon:
1. **Deferrable** (carrier-controlled): partial-collect at marginal, remainder defers with lineage — strict priority holds
2. **Non-deferrable** (equipment pass-through): collect in full regardless, fail-closed post-loop if unfittable
3. **Reserve** (mileage-based): all-or-nothing, skip-not-defer, capacity passes through — strict priority QUALIFIED

## Doctrine analysis (honest, not adjudication)
- Skip-not-defer is correct for reserves: reserve contributions are contractor-funds-as-liability (interest-bearing, refundable — my earlier byte-verification); deferring a reserve contribution would mean collecting it later, but a skipped contribution simply means the contractor keeps cash now — the immediate-cash direction is contractor-favorable
- All-or-nothing prevents partial-funding states in reserve accounting — accounts are either funded for the period or not, no fractional contribution ambiguity
- The prioritization inversion texture (smaller-later collects while larger-first skips) is a deliberate-looking capacity-maximization shape: total reserve funding is maximized given the indivisibility constraint. Worth registering as a measured design choice — if doctrine intends strict ordering regardless of fit, this surface diverges; if doctrine intends maximize-funding-under-indivisibility, it conforms. Adjudication input, not a defect claim.

## Cross-method convergence texture
Alva's static analysis correctly identified the skip-not-defer class existence and the floorTreatment machine-readability; the dynamic measurement adds the all-or-nothing shape and the capacity-pass-through inversion — invisible to the static single-pass reading because the skip branch's capacity dynamics require execution to observe. Static structure + dynamic probing are complementary verification modes: structure proves theorems where it can, execution measures semantics where structure is silent.

## Provenance
Engine-direct, zero fixture dependency. Cert ~86.7h; baseline 256/0260 steady; zero finance regression.
