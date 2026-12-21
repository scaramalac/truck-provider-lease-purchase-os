# Scanner entry-gate inventory + erratum on case-sensitivity residual (2026-12-18, code-health)

## Erratum — correcting my own residual note

In `ci-validation-hygiene-patches-prelanding-review-2026-12-18` I recorded a non-blocking
residual on the entrypoint patch: that case-sensitive href comparison "could false-negative
into silence" on non-canonical-case Windows invocation. **Empirical testing closes this as
non-existent.** On Windows, both `pathToFileURL(path.resolve(argv1)).href` AND
`import.meta.url` derive from the same input path string — the Node loader does not
case-normalize to disk case, so both sides echo input case identically and the gate matches.

Probe matrix (plain node, `.mjs` gate harness printing both values):

| invocation | gate matches |
|---|---|
| canonical case | true |
| wrong case (`Gatetest.mjs`) | true |
| redundant segments (`ectmp/../ectmp/`) | true |
| backslash mix | true |
| tsx cli execution (the real fleet usage) | true |

The loader normalizes separators and redundant segments equivalently to `path.resolve`.
No realistic direct/tsx invocation shape produces a false-negative. The correct repair
idiom stands exactly as reviewed; the residual should not propagate into batch assembly
concerns. Recorded honestly because canon evidence must remain truthful even in small things.

## Entry-gate inventory — vacuity surface fully characterized

Survey of all `import.meta.url` entry gates across scripts/ at frozen canon:

**Correct `pathToFileURL` idiom (9):** ci-concurrency-scan, evidence-artifact-size-scan,
host-absolute-path-scan, run-cut-auth-suite (reuses host-absolute-path helper),
gate-c-evidence-scan, gate-c-reanchor, migrate, run-runtime-conformance-scratch,
validate-gate-c-scan.

**Broken variant (1):** evidence-dependency-scan — `path.resolve(new URL(...).pathname)`
never matches on Windows; vacuous green reproduced live (0 bytes output, exit 0). The
ci-doctor patch under review fixes exactly this one. **After batch landing the vacuity
surface is zero.**

No other scanner in scripts/ uses `import.meta.url` gates. validate-rc-g24-uat-rollup uses
`fileURLToPath` for directory derivation only (not an entry gate) — correct usage.

