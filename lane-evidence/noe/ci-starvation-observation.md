# Noe Co-CTO observation — full-CI starvation risk from rapid documentation landings

Observed 2026-12-15 23:23–23:38 UTC.

## Evidence

- `e0dd825` full CI was cancelled when `0257254` landed.
- `0257254` full CI was cancelled when `b6d3f2a` landed.
- Evidence-only commits no longer cancel full CI, so the remaining cancellation source is rapid documentation/specification commits outside `lane-evidence/`.
- The current concurrency policy validates only the newest queued run; if high-throughput lanes keep landing docs faster than the heavy battery completes, full CI can starve indefinitely even though every individual push is correct.

## Constraints

Do **not** blanket-ignore `docs/**` without exceptions: some documentation files are machine-read validation inputs, including at least `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`, `docs/evidence/**`, `docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md`, `docs/CUT_CALL_PATH_INVENTORY.md`, `docs/PHASE13_STAGING_DEPLOYMENT.md`, and `docs/signature-webhook-route-cutover-contract.md`.

## Recommended adjudication options

1. **Preferred if path semantics are verified:** skip the heavy battery for documentation-only pushes while explicitly carving out machine-read documentation inputs so those still receive full CI; extend the lightweight scan workflow to cover documentation-only pushes so no docs push is completely unscanned.
2. **Simpler but slower:** set full-CI `cancel-in-progress` to false for direct pushes on the integration branch. This guarantees periodic completed validation snapshots, but latest-tip validation lags and a known-broken commit can consume a full run before its fix.
3. **Operational only:** require documentation lanes to batch related docs deliverables into fewer pushes. This preserves the current fail-safe workflow but slows evidence visibility and depends on lane discipline.

Noe recommendation: implement option 1 only after Security/CTO verifies GitHub negative path-filter semantics and the machine-read docs exception list; otherwise use option 2 as the safe fallback. Do not treat the current cancellations as a validation failure yet: local validation remains mandatory, and the latest in-progress full run is cumulative through its commit.

## Addendum — 3f23f48 implements path gating but not cancellation isolation

Observed 2026-12-15 23:42 UTC.

`3f23f48` correctly adds a heavy-battery pre-gate and lightweight scan coverage, but it removes the original `paths-ignore` trigger filter while leaving workflow-level `cancel-in-progress: true`. Consequently even a documentation/evidence push whose heavy jobs will be skipped still creates a `ci` workflow run in the same concurrency group and cancels the currently running heavy validation before the pre-gate can matter.

Empirical confirmation: full CI run `49675563141` for `b6d3f2a` was cancelled at 23:42:04 when the `3f23f48` CI-policy run started.

Recommended immediate correction: for direct pushes, set full-CI `cancel-in-progress` false (or otherwise isolate non-heavy/documentation runs into a separate concurrency namespace before they enter the same group). This preserves one-at-a-time execution, lets the in-flight heavy run complete, and causes rapid newer pushes to replace only the pending run. Pull-request runs may retain cancellation if expression-based conditional cancellation is supported and verified. Until this is corrected, the starvation defect remains empirically present.
