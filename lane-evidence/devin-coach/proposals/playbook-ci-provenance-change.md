# Playbook proposal — CI/evidence provenance change protocol

Proposed by: Devin Coach, analysis `fleet-analysis-1.md` section 4.
Status: exact playbook candidate for CTO adoption; not yet adopted.

## Exact playbook text

```text
CI/EVIDENCE PROVENANCE CHANGE PROTOCOL

Applies to changes in `.github/workflows/ci.yml`, `scripts/ci-heavy-gate.py`, `lib/phase12-ci-gate-evidence.ts`, `scripts/validate-phase12-ci-gate-evidence.ts`, RC evidence collectors, workflow outcome evaluators, and any machine that decides whether validation happened.

1. Write the invariant before changing the machine. State exactly what a green result means, what it does not mean, and which ambiguity must fail closed. Example form: "Every non-documentation change since the nearest authoritative validation is heavy-validated on the exact head tree." If the invariant cannot be written in one or two sentences, stop and decompose the change.

2. Write the provenance threat model before implementation. Include at minimum: push versus pull-request merge-tree provenance, exact head SHA versus ref movement, cancelled/superseded runs, pending runs, reruns of the same run object, workflow dispatch, empty commits, skipped jobs, API failure, pagination/window eviction, malformed responses, and stale baseline selection.

3. Schema-validate inputs before interpretation. Missing or malformed `headSha`, event, run id, attempt, status, conclusion, job conclusion, chain evidence, diff evidence, or mechanism is not a warning; it is non-authoritative input and fails closed.

4. Bind every conclusion to exact provenance. Evidence must record exact SHA, run id, run attempt, event type, job conclusions, collector version, input hashes, and the mechanism claimed. A skipped job remains skipped. A cancelled attempt remains cancelled. Absence of evidence is never evidence of absence.

5. Require an adversarial fixture matrix in the same change or the same logical landing series. Minimum matrix:
   - valid exact-push heavy run;
   - docs-only skip with complete chain evidence;
   - machine-read documentation carve-out forcing heavy;
   - empty cumulative diff;
   - no green ancestor;
   - API failure;
   - pagination incomplete/moving window;
   - pull-request green incorrectly used as exact-head baseline;
   - validate job skipped;
   - run cancelled before execution;
   - superseded pending run;
   - manual re-run/retracted mechanism;
   - workflow dispatch on exact SHA;
   - foreign or missing `headSha`;
   - malformed zero-attempt/prior-attempt metadata;
   - missing chain-diff evidence.

6. Pair positive and negative controls. A valid-pass fixture must pass; every malformed or retracted-provenance fixture must fail. A test suite that only proves the happy path cannot authorize the machine.

7. Declare cost and cancellation impact before landing. State expected workflow runs per evidence push, whether push cancellation is enabled, whether superseded pushes lose coverage, and how the first post-change heavy run is protected. Include an exit criterion for temporary cost-control incident mode.

8. Preserve raw evidence economically. Store compact structured extracts, hashes, reproduction recipes, and compressed/externalized raw captures per the artifact policy. Do not commit multi-megabyte raw API pages unless explicitly exception-registered.

9. Land code, tests, and doctrine together. If implementation is incomplete, the documentation must name the exact gaps and owner. If documentation claims behavior the implementation does not yet have, treat that as a validation defect.

10. Independent verification before reliance. Another lane must reproduce at least one valid pass and one malformed-provenance failure. Until then, positive results are non-authoritative and RC decisions must use conservative direct validation.

11. Incident posture. If the machine is found fail-open, mark prior positive outputs suspect, identify the earliest affected input/window if possible, and use full/direct validation for release decisions. Do not keep consuming positive output merely because negative cases sometimes fail correctly.
```

## Why this playbook

The heavy-CI gate changed eight times in 99.9 minutes while real holes were being closed. The RC evidence harness later proved fail-open in exactly the provenance dimensions above. The protocol is not intended to slow urgent fixes; it is intended to make urgent fixes converge faster by forcing invariant, fixture matrix, and provenance schema to travel with the implementation.
