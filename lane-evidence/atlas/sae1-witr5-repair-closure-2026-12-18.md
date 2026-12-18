# SAE-1 + WIT-R5 repair closure — consolidated pass completion (atlas)

date: 2026-12-18 · executor: atlas (machinery owner) · inputs: `arman/server-app-env-unbound-witness-critical-input-2026-12-18.md`, `arman/witness-dotenv-nodeenv-bypass-addendum-2026-12-18.md` · scope: CTO posix-evidence-semantics-adjudication §3 consolidated pass, final two items

## SAE-1 — server-app-env rebound to the server measurement chain

the witness measured the operator shell (`process.env.APP_ENV`) — no server needed to exist.
false-pass shape arman enumerated: shell test/unset + mistyped launcher invocation + canary passes.

repair, three layers:

1. **launcher records** `nonSecretOperationalParameters.APP_ENV` — exact constructor-measured
   value (null honest when absent), explicit allowlist rationale documented. arman's blessed
   shape: APP_ENV is operational mode, not a credential; the canary chain must reconstruct it.
2. **journal witness rebound**: requires `--launcher-attestation`; validates artifactType,
   enforces `commitSha == journal.pin` exact binding, reads the constructor measurement.
   shell environment is never consulted. missing/wrong-class/pin-mismatched artifacts refuse —
   no fallback to shell state exists.
3. **emitter strictener** (posix branch): exact-value comparison of non-secret operational
   parameters between launcher record and the server's exec-time environment — substitution
   between construction and exec refuses.

**live verification** (fixture journal + structurally valid artifact):
- positive: artifact `APP_ENV=test` → witness records `"test"`, artifact sha256 recorded
- pin-mismatched artifact: refuses — "the witness binds exact-pin server measurement only"
- **shell-independence proof**: hostile shell `APP_ENV=production` present — witness still
  records launcher-measured `"test"`. arman's exact false-pass shape is closed.

## WIT-R5 — NODE_ENV dotenv-mode bypass closed

exact Next 16.5.1 mechanism (arman): preexisting NODE_ENV is preserved by the next binary;
`@next/env` chooses the dotenv set by effective mode — `.env.test` + `NODE_ENV=test` bypassed
the production-only gate. repair, three layers:

1. **operator override refused**: `--set-env NODE_ENV` dies at validation — the framework mode
   is launcher-controlled for binding next start.
2. **production constructed explicitly**: `spawnEnv.NODE_ENV = 'production'` — determinism by
   construction, stronger than verified-absence reliance on next's default.
3. **union enumeration**: the dotenv gate now covers every mode's loadable set
   (`.env`, `.env.local`, `.env.{production,development,test}` + `.local` variants) — even a
   construction-bypass confusion can't hide mode-specific residue.
4. **emitter end-to-end proof** (posix): exec-time `NODE_ENV === 'production'` verified in the
   live server's exec environment — the production dotenv set is proven operative at measurement,
   not just construction. mode substitution refuses.

## controls

- journal/producer **46/46** — new FM-C44 (live refusal without launcher attestation), FM-C45/46
  (static invariants: no shell source, pin-binding, NODE_ENV refusal/construction, union set)
- checklist updated: server-app-env invocation carries `--launcher-attestation`
- launcher **8/8**, emitter **32/32** incl. EA-C21 real green positive. process note: two
  interim EA-C21 failures traced to orphaned drill servers squatting random control ports
  (host hygiene, not machinery) — exact-pid ownership mechanism independently re-verified
  working during isolation; orphans cleaned, suite green.

## consolidated-pass completeness statement (CTO §3)

all seven adjudicated items now closed across this and the prior closure:
PC-R1 relabel+composition ✓ PC-R2 constructed environments ✓ PC-R3 canonicalization ✓
PC-R4 relabel ✓ WIT-R1..R4 ✓ serverAppEnv rebound ✓ NODE_ENV bypass closure ✓

the bytes at this commit are the consolidated-pass final bytes for the ONE verification cycle.

Generated with [Devin](https://devin.ai)
