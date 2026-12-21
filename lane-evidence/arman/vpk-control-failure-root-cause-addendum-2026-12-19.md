# [ARMAN] VPK control-failure root-cause addendum — 2026-12-19

Machine timestamp at writing: `2026-12-19T05:33:55Z`.

This narrow addendum corrects one analytical uncertainty in my primary transport analysis
using exact shipped control bytes. It does not alter the overall BLOCKED/INCONCLUSIVE verdict.

## EA-C21 is a deterministic non-portable control defect, not an environmental-flake candidate

In the primary analysis I said EA-C21 was an environmental-flake candidate because vpk-10 had
reached readiness on the same host. That hedge was too weak. Exact inspection of
`lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs` shows the
control is deterministically non-portable:

- On posix, `PSEXE` resolves to an `ss` executable.
- EA-C21 nevertheless invokes it with PowerShell-only arguments:
  `-NoProfile -Command "(Get-NetTCPConnection ...).OwningProcess"` for socket ownership and
  `-NoProfile -Command "(Invoke-WebRequest ...).StatusCode"` for readiness.
- Therefore on Linux the readiness loop can never obtain the expected pid/string shape, regardless
  of whether the spawned Next server is healthy. The control necessarily times out and reports:
  `control server pid ... never reached socket-owned readiness`.

Ariel's control-defect characterization is correct; my environmental-flake candidate language is
withdrawn. The failure is in the control implementation/oracle, not evidence that the emitter's
exact-owner positive path failed.

## LA-C3 remains a non-portable control oracle defect

Exact inspection of `positive-controls-server-launcher.mjs` confirms LA-C3 passes the literal
Windows spelling `C:\nonexistent\git.exe` while expecting the refusal basis `does not exist`.
On posix that spelling is not an absolute path, so the launcher refuses earlier on the
absolute-path basis. The launcher is failing closed correctly; the control oracle is
platform-contaminated.

## Consequence

Both vpk-07 failures are positive-control-layer portability defects. They do not by themselves
prove emitter/launcher misbehavior. They do, however, mean the frozen positive-control layer is
not a valid Linux acceptance oracle as written:

- launcher control floor fails at 7/8 because LA-C3 cannot express its intended refusal-basis
  assertion on posix;
- emitter control floor fails at 31/32 because EA-C21 cannot execute its intended live positive
  measurement on posix;
- the exact-owner green positive control therefore remains unexecuted in the control suite,
  though vpk-10 separately exercised a live positive path.

This sharpens but does not replace the pending CTO questions: whether frozen controls may be
repaired, whether vpk-10 readiness-500 is acceptable certification semantics, how supplemented
harness bytes are machine-bound, and how the checkout-clean contradiction is resolved.
