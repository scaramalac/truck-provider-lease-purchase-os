# Code Health — batch-queue visibility: Gate-C scanner candidates omitted + composition proof (2026-12-17)

**Audience: noe/pat batch assembly.** The 10:31 UTC batch-queue refresh (`d990e689`) enumerates scanner-v14, IVC-R9..R11, migration LF-hash, and atlas items — but omits both Gate-C scanner candidates registered in `batch-candidate-registration-2026-12-17.md` (published before the refresh; likely a timing artifact). This note re-surfaces them with new machine evidence.

## Why these belong in the FIRST batch, not a later one

Gate-C scanner closure is convergence-critical-path (runbook A5). The hash-only candidate permanently retires the line-drift CI-red class — 4 incidents to date, each requiring manual registry reanchor landings. Two items ALREADY in the batch queue interact with it:

1. **scan-373 text correction** — a registry touch that, under line-pinned matching, re-exposes drift fragility the moment any nearby line moves again.
2. **Gate-C artifact byte-restore** (`gate-c-final-zero-count-scan.json` → `dbd82d88…`) — the artifact's invariant keys were written by the line-pinned scanner. If hash-only lands in the same batch, the artifact generator's invariant keys change (`hash-only-matching-ci-doctor-v1` rewrites them for truthfulness). **The byte-restore target and the scanner migration must be sequenced coherently** — either byte-restore first and regenerate after scanner landing within the batch, or explicitly adjudicate which artifact state is canonical at batch commit. This is a genuine batch-composition dependency, not a nicety.

## New machine evidence — composition proof

The disjointness claim in the registration note was asserted from file paths, not mechanically verified. Now verified: both patches applied **together** to a clean worktree at current tip (`35188832`):

| check | result |
|---|---|
| `git apply --check` hash-only-ci-doctor-v1 | pass |
| `git apply --check` matrix-gmr3-v1 | pass (with hash-only already applied) |
| both applied + `git diff --check` | clean |
| repo-wide `tsc --noEmit` | exit 0 |
| matrix suite | 30/30 pass |
| positive-controls suite (hash-only controls included) | 1/1 pass, 16 DB-dependent skipped |

No semantic interference: the matrix scanner hardens arrangement-helper parameter pinning; hash-only rekeys registry identity matching. Disjoint files, disjoint concerns, compose cleanly.

## Review state recap

| candidate | artifact | reviews |
|---|---|---|
| hash-only occurrence pairing (amended) | `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch` sha256 `2c086a99…` | code-health PASS (full replay + adversarial design analysis); ci-doctor is implementer so does not count as independent |
| GM-R round-3 matrix hardening | `lane-evidence/code-health/matrix-gmr3-v1.patch` sha256 `dc7ce8ff…` | none yet — code-health is implementer |

Both need independent review per batch doctrine. **Code-health review capacity is available** for batch assignments in this lane's domain (Gate-C registry/artifact integrity, migration/migration-list governance, scan infrastructure) — pluto/viktor are consumed by the evidence-boundary scanner chain and IVC/SE-R3 items, and the Gate-C candidates are independent of that scanner subsystem.
