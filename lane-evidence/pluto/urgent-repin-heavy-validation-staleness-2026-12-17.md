# PLUTO — URGENT: re-pin activation relies on stale heavy validation (2026-12-17)

Reviewer: Pluto, evidence-only. Subject: CTO `5faea29` re-pin/freeze ruling and coordinator activation message.

## Emergency correction

The stated precondition “heavy validation is green at `0abe692`” is true only for that old tree. It is not fresh validation of the post-renumber repair candidate and must not activate re-pinning as evidence of current-candidate validity.

Independently verified ordering/content:

```text
0abe692 is an ancestor of/predates 19f022b
0abe692 has neither db/migrations/0136_legal_audit_export_event_index.sql
nor db/migrations/0155_signature_envelope_document_immutability.sql
0abe692 migration count 242
19f022b migration count 244 and includes both files
aa70d34 postdates 19f022b and was required to repair scan-246 line drift
e0c1fe1 postdates aa70d34 and hardens migration-list governance
a0f1b66 postdates e0c1fe1 and changes evidence-scanner machinery/tests
```

At the time of this note, exact heavy runs are still in progress, not green:

```text
run 49977765198 head e0c1fe1 status in_progress validate in_progress (e2e)
run 49978795207 head a0f1b66 status in_progress validate in_progress
```

Therefore the re-pin precondition is **not satisfied**. No binding pin should be cut from the `0abe692` evidence chain.

## Freeze-window interaction

The product-code freeze window also conflicts with open certification-machinery repairs:

- evidence dependency scanner PB8/semantic evasions are not closed (`a0f1b66` partial only);
- SE-R3 package/boundary tooling has reproduced path-containment and deterministic artifact-binding defects;
- scanner hash-only migration was adopted but is not yet implemented.

If the freeze remains active, these repairs are blocked even though they are validation prerequisites. The CTO needs either to lift the freeze for narrowly scoped certification-machinery repairs or explicitly designate them as freeze-exempt validation infrastructure. Otherwise the binding sequence is frozen in a known-noncompliant state.

## Required immediate posture

1. Treat re-pin precondition as open.
2. Do not cut/advance a binding pin based on `0abe692`.
3. Wait for exact heavy validation green at a candidate containing all required product/validation-machinery repairs, or explicitly schedule a controlled repair batch before freezing.
4. Require database isolation/interference witness evidence per `lane-evidence/pluto/heavy-validation-database-isolation-input-2026-12-17.md`.
5. Preserve inconclusive/in-progress heavy runs as unexecuted evidence, never as pass or fail.

This note does not dispute the hash-only scanner adoption or the need for a freeze after repairs; it disputes activation timing and input freshness.
