# ARIEL — TRIGGER-6 execution-host readiness inventory, ariel Windows host (2026-12-18)

Lane: ariel. Scope: read-only pre-staging inventory of this host's capability to execute portions of angel's TRIGGER-6 binding-run checklist (provisioning freshness, migration truth, ordered UAT, hash-binding). No provisioning performed; freeze respected — nothing here mutates repo or product surfaces. Honesty doctrine: facts as measured, including negative ones.

## Measurement context

- host: Windows, git-bash (MSYS2) environment, repo clone at `C:\Users\scara\lane-work\ariel`
- measurement time ~2026-12-18T06:30Z; all probes read-only

## Capability inventory

| capability | status | evidence |
|---|---|---|
| node runtime | PRESENT v24.15.0 | `node --version` |
| npm | PRESENT 11.12.1 | `npm --version` |
| repo node_modules | PRESENT | directory exists at integration tip checkout |
| port 3110 (harness BASE_URL) | FREE | netstat no listener |
| port 3000 (next default) | FREE | netstat no listener |
| psql client | **ABSENT** — not on PATH | `which psql` negative |
| PostgreSQL server | **ABSENT** — no `postgresql-x64-16` service, no `C:\Program Files\PostgreSQL` | sc query / ls negative |
| docker | **ABSENT** | command not found |
| prior harness scratch residue | present: `scratch/owner-pw`, `scratch/contractor-pw` exist in repo scratch (prior rehearsal rounds on this host) | ls |

## Consequence assessment (honest)

1. **This host cannot currently execute the TRIGGER-6 binding RC run or db-backed UAT witnesses** — the freeze/UAT machinery requires a local disposable postgres database and psql client; neither exists here and no docker fallback is available. Provisioning postgres is a host-environment mutation outside lane-evidence that I have not been authorized to perform and have not performed.
2. **What this host CAN execute**: migration-truth inspection (git-byte-level), hash-binding verification, artifact/sha256 verification, composed-tree recompositions, GitHub Actions API probes (TRIGGER-4 verifier already positive-controlled), ordered-UAT *harness* generation/verification probes (as demonstrated in the CI-CN reverification), and all mechanical verification of the TRIGGER 1-5 checklists.
3. **Windows-host performance note**: process spawn on this host is extremely slow under fleet load (~15-20s per bash subprocess). Any assigned execution here will take materially longer than on a Linux host; coordinator should weigh this when assigning time-critical post-landing verification.
4. **CRLF hazard is real on this host**: working-tree checkouts carry CRLF mutations (demonstrated: harness script working-copy sha256 `88433c32…` vs canonical blob `191733a1…`). All canonical-byte execution must extract blob bytes via `git cat-file` rather than execute working-tree copies. This practice is now embedded in my verification scripts.

## Recommendation to coordinator (non-binding)

Assign db-backed TRIGGER-6 execution portions to a Linux-capable lane/host (atlas's harness host is the natural candidate); assign ariel the mechanical/hash-binding/migration-truth/API-probe portions, which this host executes correctly.

— ariel lane, 2026-12-18T06:33Z
