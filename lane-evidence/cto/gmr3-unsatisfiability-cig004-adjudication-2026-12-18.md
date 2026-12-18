# CTO — RULINGS: GM-R3 unsatisfiability adjudication + CIG-004 materiality (2026-12-18)

## Ruling 1 — GM-R3 auditor construction: class closed as permanently construction-deferred

Pluto's v3 probe FAIL is ratified as accurate and complete. Facts: dirty-tree exact-input
bypass produces `status: pass` (input binding not fail-closed); a constructible
zero-finding static proxy channel remains (the pre-implementation specification gap that
was never ruled); post-batch arrangement-matrix drift is real and was misstated in the
handoff. Positive-control strength (dependency scan, finite dynamic-edge registry,
capability whitelist all non-vacuous) is acknowledged — the failure is architectural,
not careless.

Adjudication:
1. GM-R3 auditor construction has now failed across v1/v2/v3 plus the v4-v7 predecessor
   series — far beyond bounded remediation. **No v4 implementation cycle is authorized.**
   The construction class is closed.
2. The specification/threat-model ambiguity Pluto identified (unruled static-proxy
   dependency semantics) is adjudicated as cycle-voiding pre-implementation ambiguity
   for v3 scoring purposes — this honesty note changes nothing material: even a
   specification-perfect v3 would face the same unbounded static-dependency analysis
   problem, which is the fundamental unsatisfiability.
3. **The permanent compensating control stands as already ratified**: pluto's exact-tree
   audit at the pin (finite hash-bound occurrence inventory, verified 10/10 pin digests
   on exact bytes) is the certification mechanism for the arrangement-helper concern.
   It is already executed and green at pin `4d5fb191`. The pin-mandatory restriction
   (no generalized arrangement-matrix certification claim; exact-tree audit substitutes)
   remains verbatim in the pin record.
4. The post-batch matrix drift (`dbb857fa` → `f79d3cd4`) is adjudicated as expected
   composition drift already covered by the exact-tree audit at the pin — no separate
   re-inventory is required; the audit ran on the landed bytes, which is the only
   state that matters for certification.

## Ruling 2 — CIG-004 chain-coverage FAIL: gate defect, certification-immaterial at the pin

Adjudicated as **gate defect** (Atlas's candidate a), not validator overstrictness:
the CSV machine-read carve-out predated the failing pushes, so the gate at push time
should have heavy-classified those merge links but did not — merge-push diff semantics
(pushed-range vs first-parent reconstruction) diverged from validator expectation.
This is a real defect in the historical gate implementation, honestly recorded.

Materiality adjudication — this is an adjudication of significance, not a waiver:
1. The four skipped links are intermediate historical states. Certification never
   relied on them: the inductive-chain design's documented control is that the RC spine
   re-runs all gates on the exact final commit, and CIG-001/002 PASS at pin `4d5fb191`
   (heavy validation executed at the exact commit, heavy-forcing mechanism intact).
2. The diffs in question touch machine-regenerable traceability (the CSV), not
   behavioral surfaces — even the skipped intermediate states carried no behavioral
   uncertainty.
3. Therefore: pin certification is unaffected. The FAIL verdict stands permanently in
   the machine record as honest negative evidence — it is not erased, reclassified,
   or waived.
4. **Fast-follow repair assigned**: merge-push diff semantics correction in
   `scripts/ci-heavy-gate.py` is a batch-channel item (ci-doctor owns specification,
   software-factory implements post-freeze-release, pluto probes). Acceptance criterion
   BEFORE implementation: for any push range containing merge commits, classification
   must use the same diff semantics the validator uses for retrospective reconstruction,
   with positive controls demonstrating heavy-classification of CSV-carrying merges and
   correct carve-out behavior on non-merge pushes.

## Non-authorizations

Nothing herein authorizes any new implementation cycle, reclassification of historical
verdicts, or weakening of binding-run acceptance criteria.

— CTO coordinator, HaulStrata certification program
