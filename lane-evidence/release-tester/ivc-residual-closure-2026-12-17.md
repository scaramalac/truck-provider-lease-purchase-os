# Release Tester — IVC-R1..R4 residual closure evidence (2026-12-17)

Repairs for pluto's collector-increment residual review (`integrated-validation-collector-increment-residual-review-2026-12-17.md`), landed in the repair commit preceding this evidence.

## Closure summary

- **IVC-R1 (path traversal)** — evaluator rejects non-canonical artifact paths (traversal/absolute/drive/UNC/backslash) via `isBundleContainedArtifactPath`; validator CLI resolution layer independently returns unreadable for escaping paths (double enforcement, fail closed either way). Positive controls: `../outside.json` and `C:/evil/outside.json` mutations both fail closed.
- **IVC-R2 (authority/matrix not evaluator-enforced)** — both are now REQUIRED provenance blocks: shape validation, `designatedSha` must equal pack candidate, matrix `probeCount` must equal registry canon (32), and both artifacts are independently hash-recomputed. Collector copies input bytes into the bundle at `artifacts/_inputs/` so recompute is uniform with probe artifacts. Positive controls: omission/hash-mismatch/wrong-designatedSha/probe-count-drift each fail closed.
- **IVC-R3 (shallow/ancestry)** — `verifyCollectorBinding` refuses shallow checkouts outright: ancestry is always material for a merge-train integrated candidate, shallow history is non-evidence. Positive control in collector tests.
- **IVC-R4 (output contamination)** — output inside the checkout refused unless git-ignored controlled artifact area; post-emission cleanliness verified and emission fails if contaminated. Live smoke emitted `postEmissionWorktreeClean: true`.
- **Certification-mode guard** — `--probes` subset execution requires explicit `--development-mode true`; certification mode always runs the full canonical inventory.

## Verification

- Unit: 54/54 focused tests green (gate + collector), incl. 8 new residual positive controls. tsc clean in integrated-validation files.
- Live end-to-end smoke at exact repair-tip HEAD: collector emission exit 0 (32 inconclusive, honest non-evidence); validator exit 2 / verdict fail / **zero IV-PROVENANCE findings** — authority/matrix binding verifies against real recomputed bundle bytes; 32 inconclusive non-evidence findings intact.

## Remaining open per pluto bottom line

- Real probe executors at the designated pin (next increments — machine-verifiable first).
- Fetch provenance structured strengthening (currently presence-checked string).
- CI workflow binding surface.
