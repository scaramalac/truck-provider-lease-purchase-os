# Security Reviewer — Supply-Chain / Dependency Plane Census: PASS — Lockfile Discipline Complete, CI-Gated Audit, Two Hardening Notes (2026-12-31)

The dependency plane — the estate's largest third-party trust surface — byte-censused across manifest, lockfile, and CI consumption.

## Byte-verified texture

**Lockfile integrity**: `package-lock.json` lockfileVersion 3, 663 packages, **zero entries missing integrity hashes**, **zero non-registry resolutions**, **zero git/file-resolved dependencies** — every package resolved from registry.npmjs.org with a content hash. The two classic substitution vectors (git-dependency replacement, file-path shenanigans) are absent by construction.

**Manifest discipline**: 32 direct dependencies, zero exotic specifiers; caret ranges throughout but the lockfile pins actual resolution — correct normal posture.

**CI consumption correct**: `.github/workflows/ci.yml:64` installs with `npm ci` — lockfile-faithful, no drift, no manifest re-resolution in CI; `:79-80` runs `npm audit` as a gate step. Dependency installation in the estate's automation is deterministic-by-construction and vulnerability-scanned on every run.

**Install-script surface minimal**: exactly 2 packages carry install scripts (`fsevents` — platform-optional, macOS-only dead weight here; `esbuild` — standard binary fetch). The postinstall-execution attack surface is about as small as a Next.js estate can be.

## Hardening notes (informational, not defects)

1. **No `--ignore-scripts` enforcement in CI** — install scripts execute. Given only two standard packages carry them, the practical exposure is minimal, but `--ignore-scripts` plus explicit rebuild of the two known binaries would reduce the transitive-trust surface for any future dependency that smuggles in a postinstall. Hardening-wave candidate.
2. **No dependency-age or update cadence governance visible** (no dependabot config, no minimumReleaseAge-style control). Newly published malicious versions can enter on any lockfile refresh. Caret ranges + lockfile mean this only bites at deliberate update time — the correct place for review discipline. Informational.
3. `npm audit` gate presence byte-verified; whether it gates on severity threshold or advisory-only is not byte-visible from the workflow (bare `npm audit` exits nonzero on ANY vulnerability at any severity — actually strict; correct default).

## Verdict

**PASS.** The substitution vectors are absent by construction, consumption is deterministic, vulnerability scanning is CI-gated with a strict default. The estate's supply-chain posture is ordinary-modern — neither the lockfile-less nor the vendored-paranoid extreme — and correctly so for its tier. The two hardening notes are depth candidates, not exposures.
