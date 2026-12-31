# G1 Fixture Partition Map — Per-Fixture Plane Binding for Harness Construction
Lane: gino | Date: 2026-12-31 | Mission-2 supplement — corrects and refines the plane-discrimination section of g1-arithmetic-crosswalk.md

## Correction registered

The arithmetic crosswalk asserted the fixtures "do NOT bind to the projection plane" as a
class. Byte-examination of all 12 expected-blocks refutes the class-level claim: the corpus
spans four distinct verification species, only one of which is settlement-plane money
arithmetic. The correction matters operationally — QA's harness needs per-fixture binding
instructions, and a class-level misbinding would wire projection fixtures to settlement
entry points that cannot produce them (or worse, wire money fixtures to float-plane entry
points and reproduce rounding artifacts the specification never intended).

## The four-species partition (verified against expected-blocks)

**Species A — pure integer composition arithmetic (F01, F02, F06)**
No percent operations, no division: cumulative increments (F01: 15/35/60/80/90), input sums
(F02: 1495+199+149 = 1843 monthly, ×12 = 22116 annual exact), benefit/cost sums
(F06: 17100 gross, 14605 net, ×12 = 175260 annualized). Verification: integer equality,
zero rounding surface. Any harness disagreement is implementation defect unconditionally.

**Species B — money-plane percent chains (F04, F09, F11)**
The crosswalk's binding applies exactly here. F04: GMV 199×500 = 99500, share 20% = 19900
exact; F09: wages 10000×30% = 3000, burden ×1.15 = 3450, profit chain; F11: the managed-OO
87.5% chain crosswalked in full. Harness binds to percentOfCents-plane semantics; tie
behavior only reachable off the fixture values themselves (all fixture chains are
exact-division — tie coverage requires the deliberately-constructed cases in the crosswalk
trace table).

**Species C — reporting-plane division texture (F03, golden rule #8)**
F03 blended_monthly = 1679.1 — a fractional-currency reporting value. This is input-domain
rounding texture, same genus as #8's repeating-decimal mileage: the division happens at the
reporting boundary where per-unit averages live, NOT at any money-movement boundary.
Verification must use exact-decimal comparison at the specification's own precision
(1679.1 exact decimal, not 1679.09999 float noise) — harness implication: decimal-exact
comparison kind required, distinct from cent-integer kind. Zero money movement is governed
by these values; they are averages-of-record.

**Species D — behavioral atoms (F05, F07-partial, F08-partial, F10, F12)**
F05 exactly-once business effect (2 retries + 1 readback → one effect); F07 dedup
(unique_benefit_ids: 1 — same claim discovered by two detectors counts once, net 700 =
750 − 50); F08 no-double-recognition (collect 12500 already-recognized receivable →
new_revenue: 0); F10 blind-retry prohibition (timeout-after-send, result unknown — the
specification's deepest distributed-systems atom); F12 revocation/changed-payload refusal.
These need typed expectation kinds — counting effects, not comparing numbers. The harness
must not reduce them to numeric equality or the atoms verify vacuously.

## Harness binding summary

| fixture | species | binding | comparison kind |
|---|---|---|---|
| F01, F02, F06 | A | integer composition | cent/unit-integer equality |
| F04, F09, F11 | B | percentOfCents plane | cent-integer equality + tie-injection off-fixture |
| F03 (+rule#8) | C | reporting boundary | exact-decimal at specified precision |
| F05, F07, F08, F10, F12 | D | effect-counting | typed behavioral atoms |

## Independent-recomputation coverage

The recomputation model already built (primitive crosswalk + waterfall crosswalk) covers
species A and B in full — exactly the money-movement species where cent-level defects bite.
Species C needs one decimal-division primitive (trivial, reporting-only). Species D is not
recomputable by arithmetic at all — verification there is observational (effect-counting at
the harness boundary), and this lane's role shifts from recomputation to audit of the
observation methodology: did the harness actually count effects, or did it count invocations
and call them effects? That discrimination — the F05/F10 genus — is where the deepest
verification leverage sits, and it is audit work, not arithmetic.
