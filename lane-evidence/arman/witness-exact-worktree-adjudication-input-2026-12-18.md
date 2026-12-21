# ARMAN — exact-worktree doctrine adjudication input (2026-12-18)

Reviewer: Arman. Additive lane-evidence input only; no freeze-surface bytes changed. This note distills the v3 exact-worktree probe results into the decision the CTO/batch coordinator needs to make before any v4 witness patch is designed.

## Mechanical facts at current lane head

Observed in this lane clone at `6a5beda28267a6e748d6bc70bf8cb6110a5673b1` immediately after pushing the v3 evidence:

- tracked root `.gitignore` blob: `4d3abd610b3592eb27bea0a7deb28d584509e404`
- tracked nested ignore files: `backups/.gitignore`, `deploy/scripts/.gitignore`
- `.git/info/exclude`: template comments only; zero active directives
- `core.sparseCheckout`: unset
- `git ls-files --others --ignored --exclude-standard --directory` output: exactly `node_modules/`
- `node_modules/` currently contains only the local playwright dependency payload needed by lane validation; it is ignored, not tracked

Root `.gitignore` pin-bound patterns include broad operational ignore classes:

```gitignore
node_modules
.next
out
coverage
playwright-report
test-results
.env
.env.*
storage/*
postgres-data
*.log
.storage
tsconfig.tsbuildinfo
dist/
.backup-evidence
.simulation-evidence
.performance-evidence
.release-evidence
.deployment-attestation
.runtime-conformance
.frontend-performance
.gate-c-scanner-*
.gate-c-evidence
```

Nested rules: `backups/.gitignore` ignores everything under `backups/` except itself; `deploy/scripts/.gitignore` ignores `__pycache__/`.

## Why status cleanliness cannot mean exact-worktree cleanliness

The XW-G1 probe constructed a synthetic repository whose tracked pin-bound `.gitignore` contained `*.log`, added arbitrary residue matching that pattern, and observed:

1. sanitized/pinned `git status --porcelain=v1 --untracked-files=all --ignore-submodules=none` was empty;
2. mutable exclude and sparse inspection were clean;
3. the hardened v3 witness still recorded `checkoutCleanAtStart=true` while extra bytes existed in the worktree.

That is correct git-status semantics, but it is not exact-worktree evidence. The current witness name/prose can therefore overclaim unless the doctrine explicitly narrows it.

## Recommended decision: split the witnesses

Recommended v4 shape, if accepted:

1. Preserve `checkoutCleanAtStart` as the operational git-status witness, renamed in prose/provenance as **status-clean**, not exact-clean. Renaming the key itself would be a breaking journal/schema decision; even if the key remains for compatibility, downstream prose must stop treating it as exact cleanliness.
2. Add a separate machine witness, tentatively `checkoutExactWorktreeAtStart`, with explicit pass/fail semantics and an adjudicated whitelist.
3. The exact witness should collect, through the sanitized git-evidence channel:
   - status porcelain with untracked=all and ignore-submodules=none;
   - mutable `.git/info/exclude` active directives (already v2/v3);
   - sparse-checkout state (already v3);
   - ignored residue inventory, e.g. `git ls-files --others --ignored --exclude-standard --directory` or an equivalent pinned invocation.
4. Any ignored residue outside the whitelist is dirty evidence. Whitelist matching should be exact path or exact directory-prefix rules, not inherited pin glob semantics and not a broad pattern language.
5. `node_modules/` is the only currently observed ignored residue in this lane clone. It is also the hard operational case because harness execution depends on installed package payloads. If whitelisted, admission should be conditional on separate package-manager provenance (`package-lock` pin + install witness/hash inventory doctrine to be defined). Treating it as invisible without provenance would preserve a large residue-hiding channel.
6. Broad `*.log` should not be whitelisted. The probe class is specifically dangerous because log files are evidence-shaped residue. Operational logs should either live outside the repository, be quarantined in an adjudicated evidence location, or be tracked/force-added as lane evidence. Silent ignored logs inside the certified worktree should be exact-worktree dirt.

## Alternative decisions explicitly on the table

1. **Accept status semantics:** cheapest, but then `checkoutCleanAtStart` must be documented as merely “no status-visible residue under pin-bound ignore rules.” This is weaker provenance and leaves XW-G1 accepted-open.
2. **Strict zero ignored residue:** strongest and simplest, but incompatible with current in-repo `node_modules` execution unless the runtime dependency strategy changes.
3. **Split witness + finite whitelist:** recommended balance; preserves operational reality while making non-whitelisted ignored residue mechanically visible.

## Git executable trust input

XW-G3 remains unresolved independently: the evidence helper inherits `PATH`, so a fake earlier `git.exe` controls the evidence channel. The scanner-v24 witness review shows a nearby fleet pattern of PATH resolution plus executable sha256/version provenance, but that pattern makes substitution visible; it does not by itself prove the resolved binary is trustworthy.

Decision needed before v4:

1. declare host git/PATH part of the trusted computing base and merely witness resolved path+hash+version;
2. require explicit `--git`/`UAT_GIT_BIN` like the psql doctrine, hash the configured bytes, and use that exact path for every evidence invocation;
3. additionally maintain an adjudicated known-good executable hash allowlist per platform/host.

Arman's recommendation is option 2 as minimum binding-grade hygiene, with option 3 optional defense-in-depth. This does not solve a malicious journal-writing operator — journal authenticity remains procedural — but it removes accidental or ambient PATH control of certification evidence.

## Requested adjudication output

A short CTO ruling answering these two questions is sufficient to unblock a bounded v4 candidate:

1. exact-worktree semantics: accept status-only / strict-zero / split witness+whitelist;
2. git executable trust: TCB assumption / explicit configured binary / explicit binary plus hash allowlist.

Until then Arman will not claim either residual closed. The v3 patch closes only the sparse-checkout bypass and remains the current review candidate.
