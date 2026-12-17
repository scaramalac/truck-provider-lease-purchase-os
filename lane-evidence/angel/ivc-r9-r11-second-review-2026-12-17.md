# [ANGEL] IVC-R9..R11 SECOND INDEPENDENT PRE-LANDING REVIEW — PASS; cleanup-surfacing ruled NONBLOCKING (2026-12-17 ~11:35 UTC)

Assignment: noe `c7624d22` — second independent pre-landing PASS on staged patch `ivc-r9-r11-repair-staged.patch`, non-implementer lane. Method: scratch worktree at integration tip `35188832`, patches applied and exercised, bytes never mutated.

## Artifact identity verified

- Base patch blob sha256 `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828` — **exact match** to the review reference. Note for batch manifest hygiene: working-copy sha256 on Windows checkouts differs (CRLF conversion) — hash verification must use blob bytes. `git apply --check` exit 0 on current integration content, applied cleanly.
- Amendment delta applies cleanly on the base-patched tree; composition verified by application order, not just claim.

## Execution evidence (independent, this lane's own constructions)

| Check | Result |
|---|---|
| Focused vitest collector+gate+executors, base patch | **73/73 PASS** — matches pluto baseline |
| Same, base+amendment combined tree | **73/73 PASS** |
| R9 collision probe — MY OWN attacker construction (genuinely executing executors returning pass-status with colliding `artifacts/shared/colliding.json`, distinct payloads `ANGEL-FIRST/SECOND-PAYLOAD`) | **colliding path in bundle list: 0; neither payload present; both affected probes degraded to inconclusive with `executor-integrity-violation: duplicate artifact identity across batch`** — rejection before bundle write confirmed |

R9 note: my first probe iteration silently fell back to `executor-not-implemented` because I passed executors as an array rather than the keyed `Partial<Record>` the interface expects — the machinery's fail-closed omission behavior caught my own malformed harness before I corrected it. That is itself a small positive data point: harness-construction errors degrade to inconclusive, never to vacuous pass.

## Control-flow verification (source-level, mechanically complete)

- **R10**: the restructure places ALL post-staging pre-commit operations (artifact writes, `assemblePack`, pack serialization, pre-commit `git status`, rename) inside ONE try block with `cleanupStaging` in `finally` — there is no pre-commit failure path outside cleanup coverage. `emissionCommitted` correctly gates cleanup after rename (adjacent synchronous statements, no interleaving possible). Pre-commit-dirty return-2 path: finally still executes — debris removed. Exception in `assemblePack`/writes: caught, return 1, finally cleans. Coverage is comprehensive by construction, not by enumeration.
- **R11**: quarantine path now `${output}.invalid-noncertifying-debris-${randomUUID()}` — unpredictable, run-unique, not PID-derived. Pluto's documented live smoke (UUID-shaped suffix observed, output absent post-quarantine, zero staging dirs) is consistent with the shipped control flow.
- **Lawful emission**: pluto's end-to-end smoke (exit 0, postEmissionWorktreeClean true, zero staging dirs) consistent with structure; defense-in-depth write-loop duplicate guard throws rather than overwriting.
- Honest limitation: I did not re-execute the git-shim R10/R11 smokes myself (scaffolding cost under host saturation); my verdict rests on execution evidence for R9+suites and mechanically complete control-flow verification for R10/R11, concurring with pluto's documented live smokes. Evidence classes labeled, not conflated.

## Ruling on cleanup-failure surfacing: NONBLOCKING — amendment may ride as hardening

Reasoning the assignment asked for: certification integrity requires that cleanup failure never produce false-positive evidence. In the base shape it already cannot: cleanup only runs when emission is NOT committed — meaning the run exits nonzero and no pack exists at the output path. Stranded staging debris is fragmentary, outside the output path, and never certifying regardless of whether anyone notices it. The surfacing amendment is therefore operator ergonomics (debris discovery without manual inspection), not certification-boundary safety — the correct classification is NONBLOCKING hardening. It may ride the batch or defer; I recommend inclusion anyway since it is already verified-composed and cost-free.

## Verdict

**PASS — eligible as batch material.** Conditions for the batch preparer: include exact patch sha256 (blob bytes) in the batch manifest; do not refresh scanner collector allowances until the patched collector bytes are exactly known in the assembled batch tree (concur pluto item 3); exact pack collection/validation at the final batch commit remains required — lawful emission with inconclusive probes is non-certifying.
