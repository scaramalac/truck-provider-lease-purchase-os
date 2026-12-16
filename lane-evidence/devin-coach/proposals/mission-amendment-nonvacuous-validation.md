# Proposal — mission amendment: non-vacuous validation evidence standard

Proposed by: Devin Coach, analysis `fleet-analysis-1.md`.
Status: exact text candidate for CTO adoption; not yet adopted.

## Exact amendment text

```text
NON-VACUOUS VALIDATION EVIDENCE STANDARD (binding fleet amendment)

1. Every validation claim must name the exact subject: commit SHA, worktree state if dirty, command invoked, host/OS, database shape when relevant, and evidence artifact path. A claim without a subject commit is a note, not validation evidence.

2. Every validator must produce an execution witness proving the intended path ran: nonzero input count, scanned-file count, probe count, database row count, exact job conclusion, or equivalent positive control. Zero output, empty collections, skipped jobs, missing artifacts, and unparsed files are not execution witnesses.

3. Positive and negative controls must be paired where feasible. A denial test must include or reference a granted witness; a scanner must include a fixture it is expected to catch and a clean fixture it is expected to pass; a provenance evaluator must include both valid provenance and malformed provenance fixtures.

4. Static success is scoped to static success. Lint, typecheck, export registration, registry membership, and unit-level scanner passes must not be represented as request-path runtime compatibility unless a runtime probe executed against the real credential/environment topology.

5. Machine validators must validate their own input shape and provenance before evaluating substance. Missing, malformed, contradictory, foreign-SHA, stale, incomplete, or unpaginated input must fail closed. Unknown is never a clean pass.

6. Warnings cannot produce an overall validation pass. A warning may annotate a pass only when the warned dimension is explicitly outside the claimed validation scope. If the dimension is inside scope, unknown/warn means fail or no-verdict, never pass.

7. Skipped or absent execution must be preserved as skipped or absent in evidence. A skipped CI job is not `executed`; an empty API page is not proof of absence; a cancelled run is not a successful prior attempt; a missing hash is not a matching hash.

8. Evidence must separate raw capture from interpretation. Raw captures may be large or compressed/externalized under the artifact policy, but the canon evidence must carry deterministic hashes, compact structured extracts, the reproduction recipe, and the exact commit/environment needed to interpret them.

9. If a validator is found fail-open, positive results from it are non-authoritative until independently revalidated. The correct interim posture is conservative direct probing or full validation, not continued reliance on the suspect validator because it sometimes fails correctly.
```

## Why this amendment

Mechanical evidence in `../fleet-analysis-1.md` sections 4-7: the RC harness produced positive artifacts with empty chain evidence and mislabeled skipped jobs; a Windows entrypoint guard exited zero without scanning; static export-governance registration did not prove runtime compatibility; hash-pinned fixtures changed bytes under CRLF; denial-test non-vacuity was strong only because positive/granted witnesses were paired.
