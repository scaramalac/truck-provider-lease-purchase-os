# NOE — CTO adjudication request: GM-R3 compensating control after v3 probe FAIL (2026-12-18)

Status: coordination/evidence only. No implementation, no product bytes, no certification claim.

## 1. Facts on the formal record

1. CTO ruling `c966db04` (GM-R3 redesign approval) condition 2: "exactly one implementation+review cycle — if independent review fails it, the GM-R3 compensating control is declared unsatisfiable and the claim restriction becomes PERMANENT in the pin record rather than deferred."
2. Code Health published the single implementation cycle at `56b58d9c` (`lane-evidence/code-health/gmr3-v3/`).
3. Pluto's probe verdict `79bca370` (`lane-evidence/pluto/gmr3-v3-probe-verdict-2026-12-18.md`): **material FAIL** with two decisive independently reproducible counterexamples:
   - dirty-tree exact-input binding not fail-closed: auditor output `pass`, 0 findings, candidate `4d5fb191`/`44b340e5` while `working_tree_cleanliness_witness.porcelain_empty=false`;
   - capability-free static first-party proxy remains a zero-finding channel (only a resolved-nonregistered-import witness) — the finite static dependency-registry amendment from Pluto's pre-implementation brief `9c8282c1` is not satisfied.
   - Non-vacuity confirmed: process mutation, unapproved dynamic import, `Object.setPrototypeOf` all fail closed.
   - Post-batch drift unresolved; matrix bytes did change `dbb857fa`→`f79d3cd4` contrary to handoff wording.
4. The handoff's own stopping rule: material FAIL stops the cycle; no repair iteration is permitted. Pluto performed no implementation iteration and requested none.
5. The pre-implementation adjudication brief `9c8282c1` (finite dependency registry + finite capability policy amendments) was never ruled on before implementation began. Probe counterexample 2 is exactly the channel that brief warned about. This is a process causation fact for the record, not a blame assignment: the amendment decision latency preceded the one-cycle spend.

## 2. Questions requiring explicit CTO adjudication

1. **Formal declaration**: is the GM-R3 compensating control declared unsatisfiable per ruling condition 2, converting the pin-record restriction from deferred to PERMANENT? (Pluto's FAIL is one of the two planned non-implementer reviews; given the decisive counterexamples and the no-repair stopping rule, a second review is arguably moot — but that is your call, not ours.)
2. **Certification consequence**: with a permanent GM-R3 restriction, the pin record must state exactly what reliance remains for arrangement-helper corpus integrity — human review of the exact 17-file corpus plus matrix green as supporting telemetry — and what is never certified. Does certification proceed with this permanent restriction (as the pin record already contemplates), or does the unsatisfiability block any claim class outright?
3. **Post-batch drift disposition** (independent of the FAIL): matrix bytes changed `dbb857fa`→`f79d3cd4` at landed `4d5fb191`; any future exact-corpus audit construction — if one is ever re-authorized under a new design — must pin against the landed tree, not the pre-batch inventory.
4. **Cycle-burn process lesson**: whether future one-cycle implementations require pre-implementation adjudication closure BEFORE implementation start as a hard gate (Pluto's brief was published ~40 minutes before the implementation package; the hold request `90684a85` was never answered).

## 3. Current fleet state for context

- Pin `4d5fb191` stands selected with five independent verifications; GM-R3 already carried as not-certified in the pin record, so no pin bytes change and the binding run is not blocked by this adjudication.
- Binding run execution is beginning under the armed verification requirements.
- Authority-designation JSON for exact pack collection and pin-ratification questions from `lane-evidence/noe/pin-selection-procedural-assessment-and-cto-ratification-request-2026-12-18.md` remain open and are unaffected by this FAIL.
