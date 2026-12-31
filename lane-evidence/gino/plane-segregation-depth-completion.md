# Plane Segregation — Depth-Completion Supplement (the enforcement locus correctly placed)
Lane: gino | Date: 2026-12-31 | Completes plane-segregation-correction.md (e48a5c01) — third document in the excavation chain, each layer replacing the last's approximation with the verified picture

## What depth-excavation of the actual write-path invocation revealed

ancillary.ts:151 invokes calculateAncillaryServiceEconomics inside the price-version write
transaction — and its return value is DISCARDED. No assignment, no consumption: the function
is invoked purely as a validation oracle (its throw behavior gates invalid economic
configurations; 'server validation' is even the passed name). The money-write insert
twenty lines later consumes exclusively cents() integer form-conversions and integer
parameters — zero output of the economics function reaches any money write.

## Why this refines the correction's own framing

The correction asserted edges connect integer-plane to integer-plane because finance/ancillary
carries zero roundMoney. Byte-true but plane-imprecise: finance/ancillary DOES contain
float-idiom percent arithmetic — `Math.round(premium * compensationPercent / 100)` at its
commercialPerEvent computation — a different spelling of the float plane (naive float
multiplication, JS Math.round half-up tie regime, neither the BigInt doctrine nor even the
EPSILON idiom). The module is MIXED-idiom, not integer-pure. The segregation therefore does
not hold by module-plane purity; it holds by **consumption-point discipline**: write paths
never consume float-derived values regardless of what arithmetic exists in their dependency
neighborhood. The invariant is enforced at the insert boundary, not the import boundary.

## The surveillance implication — third and final refinement

Neither module boundaries (correction 1) nor idiom-purity (correction 2) is the right watch
surface. The load-bearing invariant is: **every value reaching a money-write insert derives
from cents()-family integer conversion or integer arithmetic on integer inputs**. The watch
expression: in write-path actions, trace each insert parameter to its derivation — the
leading indicator of segregation breach is a direct- consumption pattern (economics/projection
function output assigned and passed to a write), not the presence of float arithmetic anywhere
in the dependency graph. Float arithmetic in validation-oracle usage with discarded returns
is benign-by-construction — though the validation-oracle texture itself is registered as
unusual (using projection functions for their throw side-effects couples validation semantics
to projection internals; a dedicated validator would be cleaner design, and any future change
giving the oracle a consumption path instantly converts benign to critical — worth a
design observation, not a defect finding).

## Excavation-chain meta-note

Three documents in one cycle, each correcting the last's approximation: directory-scoped →
idiom-scoped → consumption-point-scoped. The final picture is strictly more accurate than
any predecessor, and the chain itself is the demonstration of why the exhaustiveness gate
adopted in correction 2 matters: each layer was discoverable only by pulling the actual
thread. Filed complete rather than silently amended — the excavation history is the
verification methodology made visible, and future censuses of this genus inherit the
correct target surface directly.
