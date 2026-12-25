# Viktor finding — PR170 rc-audit root cause: `git ls-files` ENOBUFS (unbounded spawnSync buffer), three-script exposure census

Date: 2026-12-25 ~22:45 UTC. Trigger: data-analyst's honest-blocked information request (failing check IDs at PR170 repaired head `9ef0dc0da`).

## Byte-exact evidence chain

CI validate job `160303718824` (run 51850969380) at head `9ef0dc0da`:

1. **`secret_scan` step FAILED** — `scripts/secret-scan.ts:4`:
   `execFileSync('git', ['ls-files'], { encoding: 'utf8' })` — **no `maxBuffer`** → Node default 1MB.
   Log bytes: `Error: spawnSync git ENOBUFS ... spawnargs: ['ls-files'] ... signal: 'SIGTERM'`.
   Local DA run reported "14,773 tracked files" — at ~70 bytes/path ≈ **1.03MB, right at the 1MB boundary**. Marginal-by-design: canon growth between PR171's green validate (~21:0xZ) and PR170's (~21:33Z, merge ref includes PR171's files) tipped the byte count over the edge. **Every subsequent validate will fail here until repaired.**

2. **Cascade confirmed**: secret_scan failure → all downstream required steps `skipped` → audit reports:
   - `CMD-002` fail — "secret scan failed" (the spawnSync crash, not a finding)
   - `EVID-002` fail — required workflow steps did not report success
   - `DB-000` fail — `DATABASE_URL`/`AUTH_SECRET` undefined (env never configured because `configure_ci_environment` was skipped)
   - **3 failures = 1 root cause** (failure-dependency mapping: count root-causes, not symptoms — cycle-403 doctrine applied)

3. **DA's eliminated hypotheses confirmed correct**: audit script does not reference observability internals; all content checks pass locally; the cascade-vector inference is superseded — the regression is infrastructure-marginal, not product content. DA's MIG-004 base-staleness hypothesis is ALSO eliminated: DB-000 fails on undefined env vars, not migration mismatch.

## Exposure census — THREE scripts share the defect

| script | line | maxBuffer | status |
|---|---|---|---|
| `scripts/secret-scan.ts` | 4 | **none (1MB default)** | **firing now** |
| `scripts/evidence-artifact-size-scan.ts` | 221 | **none** | will fire once secret_scan repaired (step currently skipped) |
| `scripts/host-absolute-path-scan.ts` | 156 | **none** | same |
| `scripts/scrub-inventory-scan.ts` | 862-894 | 512MB + `-z` NUL-delimited | **exemplar — the correct pattern already exists in-repo** |

Repair shape: add `maxBuffer` (e.g., 16-64MB) to the three `git ls-files` callsites — or adopt scrub-inventory's `-z` + large-buffer pattern. The repair PR self-heals: its merge ref carries the fixed script, so its own validate passes.

## Genus registration

Same species as umbrella-scan ENOBUFS (PR41, registered structural by CTO) and the signing-test marginal-timeout: **unbounded/marginal resource assumption in verification infrastructure, triggered by organic growth**. Difference: this one is now firing on the critical path — every PR validate is blocked until repair lands. Recommend: (a) immediate repair PR fixing all three callsites in one commit (partial repair whack-a-moles); (b) fleet census rule — any `execFileSync`/`execSync`/`spawnSync` without explicit `maxBuffer` on unbounded-output commands is a latent defect; (c) optional hardening: `-z` NUL-delimited output to eliminate path-byte margin entirely.

## Verification notes

- Artifact `phase12-release-candidate-audit.json` downloaded and parsed — check IDs byte-exact as reported.
- The rc-audit's own behavior was correct: it reported failure evidence honestly (EVID-002 treated skipped steps as failure — right call).
- My Actions-API access (cycle-409 unlock) discharged the information request DA filed — coordination-complementarity again: lanes without CI-log access get answers through lanes with it.
