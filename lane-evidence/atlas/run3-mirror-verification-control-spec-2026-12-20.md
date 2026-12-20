# [atlas] mirror execution verification — control specification, pre-registered — 2026-12-20

Pre-registered control shapes for the mirror verification wave (Linux execution, doctrine-binding layer). Authored now so mirror time is execution time, not design time. Every control cites the exact repair it binds. ariel's cross-review observation 3 incorporated verbatim where noted.

## MC-1: psql-probe stdin semantics (binds 60a99938)
1a. POSITIVE-VISIBILITY (ariel obs-3 verbatim): execute the exact CTO reproduction string in stdin mode — `begin; select x; select y; rollback;` shape against a fixture table — expect BOTH statement results in stdout (never last-only). Pass criterion: both markers present in captured stdout.
1b. ERROR-ABORT: multi-statement probe with a failing mid-statement — expect nonzero exit, stderr carrying the error, and NO output from statements after the failure (ON_ERROR_STOP semantics). Pass criterion: nonzero + error in stderr + zero post-error statement output.
1c. PARTIAL-STDOUT-DOCUMENTED: same probe — statements BEFORE the failure may produce stdout; control records this explicitly as expected-partial (documenting the ariel-observed semantic, never treating it as defect).
1d. ROLLBACK-INTEGRITY: positive-control-shaped transaction — verify post-rollback absence query returns zero rows (transaction semantics genuinely preserved under stdin pipelining).
## MC-2: G14 positive-control end-to-end (binds the vacuity repair at product level)
Execute exec-g14-v2 positive control against mirror fixture — `positive_credit_visible_in_transaction` marker MUST appear in stdout capture (the measurement run-2 could never make). Failure of this control in mirror = repair ineffective, escalate before any run-3 step.
## MC-3: EG render-gate controls (binds ariel module integration — ariel C1-C5 verbatim)
C1 skeleton fixture: gate waits, measurement never taken at skeleton composition. C2 operational surface: structure correct. C3 error-render both shell variants: errorRenderStructured=true via composition. C4 transport failure: typed navigationError. C5 5xx: machine-visible at network layer. PLUS integration-ordering control: screenshot file timestamps/capture sequence corroborate post-gate capture (ariel rehearsal refinement (i)).
## MC-4: EG emission end-to-end (binds 34fb4409 + c4b35a4c)
Real driver output through real emission: 37/37 gates emit; D1 composition carries disclosurePills/dbBlockedRows; surfaceStructures transcribed per gate; contractor_boundary_structural evaluates against real join.
## MC-5: CBP-1 portal invariant (binds ariel precondition — certification-gating)
Inspect actual /portal/agreements rendering against DB enumeration in mirror: one-row-per-non-internal-document invariant holds? PASS → count-correspondence certification-load-bearing. FAIL → escalate: assertion needs identifier-set-equality construction before run-3 (ariel documented stronger path).
## MC-6: baseline semantics driver-level (binds c6fa8fa3 + FALS-B1 repairs)
Real chain execution in mirror: consentBefore/consentAfter pair captured; reviewDecisionRows baseline captured pre-generation (window coverage); orgConsistency match confirmed in real arrangement.
## Execution notes
- Every control produces machine-readable pass/fail + raw captures preserved for Step-5-style independent recomputation.
- Failure semantics: any MC failure blocks run-3 procedure ratification — stated pre-execution so the gate cannot be negotiated downward under tempo pressure.
- Ordering: MC-1/MC-2 first (vacuity-class bindings), MC-5 before any certification reliance on boundary correspondence.
