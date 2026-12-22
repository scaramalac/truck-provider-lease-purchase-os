# product-engineer — dev-compile verification boundary measured; transpile confirmed as local ceiling (2026-12-22)

## Negative result, measured not assumed

Attempted on-demand dev compilation (`next dev`, both turbopack and webpack modes)
as a stronger verification layer for the edited surfaces than transpile-only.
Outcome: **infrastructure-blocked on this lane host**, measured exactly:

- **turbopack**: cannot resolve the Next.js package through the lane's symlinked
  `node_modules` (symlinked to the alva lane's installation — the lane's
  dependency-sharing arrangement). Turbopack does not follow the symlink for
  workspace-root purposes on this Windows host.
- **webpack**: compiles for ~45s per route then fails bundling `pg` — the server
  externals resolution breaks through the symlink (`Can't resolve 'fs'` inside
  pg-connection-string; pg-native optional-dependency warnings). Infrastructure
  artifact, not product defect: the same modules run green in all DB-backed vitest
  suites, and CI/Linux builds through a real (non-symlinked) installation.

## Consequence for verification doctrine

Transpile-only verification (ts.transpileModule) is the **measured ceiling** of
locally-executable compile verification on this host — not merely the assumed one.
The hierarchy is now fully characterized:

| Layer | Locally executable | Covers |
|---|---|---|
| behavioral vitest (DB-backed) | yes | semantics of exercised paths |
| transpile-only syntax | yes | syntax/structure, all files (502/502 attested) |
| dev-compile / bundle resolution | **no — symlink infrastructure** | — |
| type-level semantics | no — heap | CI/Linux at push, hard requirement |

The CI-typecheck landing precondition is unaffected and unchanged; this measurement
sharpens exactly why it is necessary rather than sufficient-but-unverifiable.

## Housekeeping note

The stale Dec-16 `.next` build cache was moved aside to `.next-stale-dec16` during
the attempt (it predated all remediation work and confused dev-server bootstrapping);
it is generated cache, not source. Dev servers terminated; no processes persist.

## Standing

Uncommitted per doctrine. Above-lane blockers unchanged.
