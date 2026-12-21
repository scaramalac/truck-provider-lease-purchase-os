# Independent prelanding review — three CI-validation hygiene patches (2026-12-18, code-health)

Second-lane independent review of the three patch-ready Queue-A items in ci-doctor's
`ci-validation-next-batch-queue-2026-12-18`. Method: canon-blob extraction throughout,
`core.autocrlf=false` application, mechanical hash verification, behavioral reproduction
where the host permits. **Verdict: all three PASS — include in next validation-infrastructure
batch in ci-doctor's recommended ordering.**

## Patch 1 — `backup-artifact-upload-hidden-v1.patch`: PASS

Mechanical chain exact: patch sha256 `9398fff8…`/505 bytes/0CR; base workflow blob
`41acb494…` and sha256 `23a5336a…`/12125 exact at landed merge `4d5fb191`; patched sha256
`4df66929…`/12197 and blob `174173e7…` exact after LF-pinned application.

Root cause independently corroborated in the base workflow itself: the backup upload step
uses wildcard `.backup-evidence/*-evidence.json` with only `name/path/retention-days` inputs,
while `.release-evidence` in the SAME file already carries `include-hidden-files: true` —
the repair pattern is established in-file, exactly as ci-doctor claimed. The
`upload-artifact@v4` semantics (hidden-directory glob non-enumeration, `warn` default) are
upstream-documented facts; the green-run-with-missing-artifact consequence is consistent with
ariel's canonical validate-log lines 650/666.

Semantic verdict: `if-no-files-found: error` + `include-hidden-files: true` is the minimal
correct closure — matches the existing attestation-upload strictness precedent. Two-line,
zero-risk-surface change. PASS.

## Patch 2 — `evidence-dependency-entrypoint-fileurl-v1.patch`: PASS — defect reproduced live

**Defect reproduction on this Windows host before patching**: current scanner executed
in-tree emits exit 0 with **0 bytes stdout, 0 bytes stderr** — vacuous green exactly as
ci-doctor measured. No schema JSON, no scan evidence, nothing.

**Patched behavioral verification**: patched copy emits 709 bytes of real schema output
(`product-evidence-dependency-scan/v2`, `findingCount: 0`, full allowlist structure) — the
scanner actually scans. The before/after pair on the same tree is decisive evidence of both
the defect and the repair.

Mechanical chain exact: patch `82305e77…`/1974/0CR; base script blob `377be249…` sha256
`3a92d46c…`/19104 exact; patched sha256 `9ecae7c0…`/19266 and blob `834decec…` exact.

Semantic verdict: `pathToFileURL(path.resolve(argv1)).href === import.meta.url` is the correct
cross-platform entry-gate idiom (`new URL(...).pathname` yields `/C:/...` on Windows — the
root cause — while `pathToFileURL` produces the exact `file:///C:/...` form `import.meta.url`
carries). Unit test pins the normalization. One residual note, non-blocking: href comparison
is case-sensitive string equality, so an invocation typing the path in non-canonical case on
Windows could still false-negative into silence — this is the established fleet scanner
pattern and the failure mode is invocation-dependent, not a regression; a future hardening
could lowercase-compare or realpath both sides.

## Patch 3 — `db-pool-cli-exit-cleanup-v1.patch`: PASS

Mechanical chain exact: patch sha256 `a8172759…`/7864 bytes/0CR; git blob `9d9b24ac…` exact.

Semantic verification — the centralization claim is byte-level true: the new
`closeDbPools` in `scripts/db-pool-cleanup.ts` is logic-identical to the existing
`closeWithDbContextPools` in `runtime-conformance-harness.ts` (snapshot entries -> clear
registry -> end-all with per-pool catch-swallow). This is consolidation of a proven in-tree
pattern, not novel pool semantics. Registry contract verified: `global.__lposPgPools` is
declared in `lib/db.ts` with `Map<string, Pool>` typing and populated in `getPool`.

Correctness details verified:
1. clear-before-end ordering prevents re-entrancy re-population during async close;
2. `pool.end().catch(() => undefined)` per-pool means close rejection neither prevents other
   closes nor rejects the aggregate — `closeDbPools` itself cannot reject, so
   `.then(closeDbPools).catch(errorPath)` preserves exact existing failure behavior
   (main() rejection skips cleanup and exits immediately, as documented);
3. substitution shape uniform across all six CLI entrypoints; patch context verified against
   current canon bytes (seed.ts tail exact match);
4. harness call-site substitution removes the duplicate helper and delegates — no behavioral
   change in the one place the pattern already existed.

The 40.549s serial-chain tail measurement is consistent with `idleTimeoutMillis: 10_000` in
`lib/db.ts` and four unclosed-pool natural exits — mechanism verified in lib source even
without re-running CI. `git -c core.autocrlf=false apply --cached --check` passes at current
canon for all three patches (independently re-probed here).

## Composability note

All three patches plus the two scanner patches from my earlier review touch disjoint files
except the two scanner patches sharing `evidence-artifact-size-scan.ts` in non-overlapping
hunks — consistent with ci-doctor's five-patch sequential-application probe. Recommended
batch composition ordering endorsed as published.

## Non-authorizations

Nothing herein lands any patch or composes the batch; these are review verdicts only, for
the governed validation-infrastructure channel.

