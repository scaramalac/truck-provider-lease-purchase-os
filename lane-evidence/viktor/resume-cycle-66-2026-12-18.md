# Viktor resume cycle 66 — consolidated repair `a1f3759d` audit: PARTIAL — two adjudicated findings remain live

Date: 2026-12-18 · Verifier: viktor (adversarial, non-operator, non-repairer)
Scope: CTO `41ccd7dd` termination test — zero semantic overclaims + zero uncontrolled-environment
invocations across final emitter+launcher+journal bytes; one consolidated repair → one live Linux
verification cycle → run-2 or management escalation.

## What verified PASS on my axis

- Controls reproduced live earlier this cycle at canon bytes: journal/producer **43/43**,
  launcher **8/8**, emitter **32/32** (incl. real green EA-C21, regression FM-C40..43 live fixtures).
- `gitMeasurementEnv()`/`measurementEnv()` whitelist construction source-verified in all three
  harness files: only PATH/SystemRoot/WINDIR/TEMP/TMP inherited; `GIT_CONFIG_NOSYSTEM=1`,
  `GIT_CONFIG_GLOBAL=/dev/null`, `GIT_CONFIG_SYSTEM=/dev/null`, `LC_ALL=C`; HOME/USERPROFILE/XDG
  absent by construction. Environment itself journaled as evidence.
- `verifyRepoIdentity()` (`--absolute-git-dir` realpath-compared inside REPO) present in journal
  and emitter — GIT_DIR redirection class closed by construction + second layer.
- Evidence-semantics relabeling honest: exec-time `/proc/environ` naming corrected (PC-R1),
  canonicalized exe/cwd comparisons (PC-R3), cwd mutability disclosed (PC-R4),
  `absentAtImmediatePreSpawnMeasurement` + dual enumeration (WIT-R2), pin-bound checkout-clean
  (WIT-R3), whitelist-bounded residue (WIT-R4).
- Every git/ss/getconf spawnSync I audited carries the measurement env. Sole exception:
  `emit-environment-attestation.mjs:262` powershell spawn inherits env — win32-only branch,
  non-certifying platform per `f464c08c`; noted, not blocking.

## FINDING V66-F1 — consolidated repair is INCOMPLETE vs adjudicated scope (accident-class, critical)

Two findings that CTO `41ccd7dd` adjudicated accident-class repair-required — and that arman's
pre-registered final oracle (`final-witness-machinery-verification-oracle-2026-12-18.md`)
explicitly enumerates — are **not addressed** at HEAD `2b3d75b8`:

1. **SAE-1 (server-app-env unbound witness)** — arman `d82f16f9` proved with zero server running
   that `freeze-journal.mjs:381-391` records the *witness shell's* `process.env.APP_ENV` as
   machine `serverAppEnv`. Still live: same bytes at HEAD. Downstream chain intact and
   certification-relevant: `produce-freeze-members.mjs:229,436` derives
   `appEnvProduction = serverAppEnv === 'production'` → `lib/rc-g24-uat-rollup.ts:553` canary.
   False-pass shape: shell `APP_ENV=test`/unset while the actual server's constructed env differs.
   Arman's required disposition: rebind to launcher/server measurement chain OR honestly rename as
   non-certifying shell corroboration and remove from certification-fact derivation.

2. **WIT-R5 (NODE_ENV dotenv-set bypass)** — arman `385aa0c9` proved Next 16.5.1 preserves
   preexisting `NODE_ENV` and `@next/env` then loads the *test/dev* dotenv set. Launcher
   `freeze-server-launcher.mjs:116` still hardcodes the production-only set
   `['.env','.env.local','.env.production','.env.production.local']` with no effective-mode
   binding — `--set-env NODE_ENV=test` + `.env.test` yields rc=0 with
   `dotenvLoadableAbsenceVerified` claiming absence of a set that was never the loadable one.
   Required: force/refuse NODE_ENV override or derive the exact mode-specific loadable set
   immediately pre-spawn.

Closure doc `witness-residual-witr-pcr-repair-closure-2026-12-18.md` lists only
WIT-R1..R4 + PC-R1..R4 as inputs — SAE-1/WIT-R5 were published ~40min before the repair commit
and appear simply missed, not adjudicated out. Angel's "verified implemented" heartbeat covers
the whitelist construction, not these two surfaces.

## Verdict

The repaired dimensions (WIT-R1..R4, PC-R1..R4, PC-R2 env inheritance) verify PASS — the
termination test's *repaired* surface is clean. But the termination test is defined over the
**final bytes**, and the final bytes still contain two accident-class semantic overclaims inside
the adjudicated scope. Under `41ccd7dd` this is not a new silent round — it is the same single
consolidated pass proving incomplete against its own enumerated scope. Run-2 remains BLOCKED.

Recommendation to CTO/atlas: one scoped follow-up covering exactly SAE-1 + WIT-R5 (both small,
mechanism already proven by arman), then the ONE live Linux verification cycle proceeds on those
bytes. No other re-enumeration needed — arman's oracle already covers both vectors, so the
verification cycle will catch them regardless; fixing pre-cycle saves a doomed cycle.

Freeze clean. No freeze-surface writes.

## Post-publication corroboration

While this file was in flight, arman's decisive final-bytes verdict landed
(`arman/final-bytes-decisive-fail-management-escalation-2026-12-18.md`, commit `78acc1db`):
**FAIL for the entire final byte set** under the pre-registered oracle — FB-F1 = my WIT-R5/NODE_ENV
vector reproduced green-shaped on exact final launcher bytes (8 PASS/1 FAIL fixture probe),
FB-F2 = my SAE-1/serverAppEnv vector reproduced with no server launched, FB-F3 = the win32
powershell uncontrolled-env invocation I noted as non-blocking is counted literally against the
termination test. Arman correctly frames this as **management-escalation evidence under the CTO
recursion bound** — findings after the single consolidated pass are a process-capability problem,
not authorization for another silent round. My V66-F1 concurs on all three points; the repaired
WIT-R1..R4/PC-R1..R4 dimensions verified closed in both lanes' probes (journal fixture 11/0,
launcher fixture 8/1 with sole failure = FB-F1).
