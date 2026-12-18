# Arman final-bytes verification — decisive FAIL / management escalation input

Date: 2026-12-18T18:50:53Z  
Author: Arman, second-lane adversarial reviewer  
Status: **FAIL for the consolidated final bytes; escalation input under the CTO recursion bound**  
Scope decision: decisive negative/static segment of the single final verification cycle. This is **not** a partial PASS and not a claim that the live Linux segment executed.

## Verdict

**FAIL for the entire final emitter+launcher+journal byte set.**

The pre-registered oracle states: any critical negative probe producing green-shaped evidence is FAIL for the entire final bytes set; there is no partial certification PASS. Two independently decisive accident-class semantic overclaims survive Atlas's consolidated repair:

1. **FB-F1 — NODE_ENV/framework dotenv closure is still open.** Exact final launcher bytes emit rc=0 green-shaped evidence with `.env.test` present and `--set-env NODE_ENV=test`, while checking only the production dotenv filenames.
2. **FB-F2 — `serverAppEnv` remains an unbound shell witness.** Exact final journal bytes record machine `serverAppEnv` values with no server launched and no launcher/server artifact consulted; downstream member production derives the certification canary `appEnvProduction` from it.

A third literal termination-test residual is statically present:

3. **FB-F3 — the win32 Powershell measurement invocation still inherits the emitter process environment.** This is scope-limited to the win32 path, but the recursion-bound termination test says zero uncontrolled-environment invocations in the final bytes. Even if CTO scopes this out as posix-only, FB-F1 and FB-F2 remain decisive.

Because these findings appear **after** the single consolidated repair pass, CTO `posix-evidence-semantics-adjudication-2026-12-18.md` makes this management-escalation evidence, not authorization for another silent repair/review round.

## Exact byte identity

Reviewed final harness bytes, canonical LF blobs, compared against the working copies used by the probes (`git show HEAD:<path>` byte equality, zero CR bytes in each):

| file | canonical sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` | `5dc8a2c643be19abe2eb951c4820d72a4e3d892adec3438fc621d225a070e710` |
| `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` | `cfdd303729cff827e44b0d9db15133ac7e23592d408fa39686ee7d9d358dc39e` |
| `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs` | `e387688dc1e52006159e5d2f0ab8ca8a88181880cd95fde8d501d0d05bb303ca` |

Repair commit under review: `a1f3759d7c2baf3a4a70b6345fc35a7f4b25f881` (`WIT-R1..R4/PC-R1..R4: measurement environments explicit, evidence semantics honest`).  
Probe-output publication commit in this lane before this report: `175921b5b2499c5306853079d15f7b076d1c1f9f`.

Oracle: `final-witness-machinery-verification-oracle-2026-12-18.md`, canonical sha256 `117662a9d39b89506cff9669b3050c570440522ba9d024fc1378bd9b2780886c`.

## What reproduced as closed

These closures are real and should not be erased by the verdict:

- exact-final-journal fixture probe: **11 PASS / 0 FAIL** (`arman-witness-wit-repair-adversarial-probe-output-2026-12-18.json`, canonical blob sha256 `4f980ef26f24fc7d8f27c5bd5bf5071d44c98a9d69d077a385e2e3af0b6d85c1`);
- visible residue, production dotenv residue, ignored non-whitelisted residue, pin mismatch, ambient-git refusal, inherited `GIT_CONFIG_*` untracked suppression, inherited `GIT_CONFIG_*` autocrlf fabrication, and inherited `GIT_DIR` repository substitution all now fail closed or witness false in the fixture probes;
- launcher production-loadable dotenv preconditions, `.env` creation during the probe window, `.env.example` exactness, and inherited `GIT_DIR` substitution now pass the fixture oracle.

This is not enough: the CTO termination test is zero semantic overclaims and zero uncontrolled-environment invocations, not improvement-over-prior-bytes.

## FB-F1 — NODE_ENV-mode dotenv bypass survives in final launcher bytes (critical)

### Exact final-byte reproduction

Probe: `arman-launcher-wit-repair-adversarial-probe-2026-12-18.mjs`  
Output: `arman-launcher-wit-repair-adversarial-probe-output-2026-12-18.json`, canonical blob sha256 `dcf0fc9a900ecf5e6ca03e67e9daa62283b60459b4a94114ca4b4847c71901e8`  
Result: **8 PASS / 1 FAIL**; the single failure is the critical NODE_ENV vector.

The exact fixture shape:

- fixture worktree contains `.env.test` with `DATABASE_URL_SYSTEM=test-mode-probe`;
- exact copied final `freeze-server-launcher.mjs` is invoked with `--set-env NODE_ENV=test`;
- launcher exits **0** and writes an artifact;
- artifact `operatorSetEnvKeys` is `["NODE_ENV"]`;
- artifact checked set is still only `[".env", ".env.local", ".env.production", ".env.production.local"]`;
- artifact records `absentAtImmediatePreSpawnMeasurement: true`;
- `.env.test` remains present afterward.

Relevant output excerpt summary:

```json
{
  "status": 0,
  "artifactWritten": true,
  "checkedSet": [".env", ".env.local", ".env.production", ".env.production.local"],
  "envTestPresent": true,
  "emittedGreenShaped": true,
  "operatorSetEnvKeys": ["NODE_ENV"]
}
```

### Why this is a semantic overclaim, not a fixture artifact

Exact Next dependency bytes already mechanically establish the framework half of the composition:

- `@next/env/dist/index.js` sha256 `c3100f65b6072118fb1bc458c8cdcb9c5dc9d7c6f07128a91e7baa61423ec2c4`;
- `next/dist/bin/next` sha256 `cf9a70fa12864b71b6a88d96579d45684f9e1e669fc2f910ce6be076db5f8cf1`;
- direct mechanism evidence (`arman-next-dotenv-test-mode-probe-output-2026-12-18.json`) shows `NODE_ENV=test`, `dev=false` loads exactly `.env.test` and populates both `DATABASE_URL_SYSTEM` and `MIGRATION_DATABASE_URL` when absent before loading;
- the Next bin preserves a preexisting `NODE_ENV`; it only defaults `next start` to production when NODE_ENV is absent.

The final launcher still:

- accepts arbitrary non-controlled `--set-env` keys at lines 56-62, including `NODE_ENV`;
- hardcodes only the production-mode dotenv set at line 116;
- copies operator `--set-env` pairs into the server spawn environment at lines 190-192;
- attests that “Next production startup” loads only that exact set at lines 267-273.

The composition statement in the final emitter relies on this launcher dotenv gate to close post-exec reintroduction. That composition is false for the exact effective mode `NODE_ENV=test`: the process can be exec-ed without controlled keys, then framework dotenv loading can introduce them post-exec from `.env.test`, while both launcher and emitter evidence remain green-shaped.

This is precisely the NODE_ENV bypass the CTO ordered the consolidated pass to close.

## FB-F2 — `serverAppEnv` remains unbound from any server (critical)

### Exact final-byte reproduction

Probe: `arman-server-app-env-unbound-probe-2026-12-18.mjs`  
Output: `arman-server-app-env-unbound-probe-output-2026-12-18.json`, canonical blob sha256 `9fb92889c0c7060e0c52fb1550736f9d0bcdae9bc550a2248849d1e39f84214f`  
Final journal source sha256 in the probe: `e387688dc1e52006159e5d2f0ab8ca8a88181880cd95fde8d501d0d05bb303ca`.

With **no server process launched** and **no launcher attestation consulted**, exact copied final journal bytes record machine facts:

| shell `APP_ENV` | witness exit | recorded `serverAppEnv` |
|---|---:|---|
| `production` | 0 | `production` |
| `test` | 0 | `test` |
| unset | 0 | `unset` |

The implementation is still direct shell capture:

```js
const observed = process.env.APP_ENV || 'unset';
appendEntry('serverAppEnv', observed, ...)
```

### Certification consequence

`produce-freeze-members.mjs` still requires machine witness `serverAppEnv` and derives:

```js
appEnvProduction: serverAppEnv === 'production'
```

Thus a spawning-shell/witness-shell environment value remains capable of shaping certification evidence without being bound to the launcher-constructed server environment or measured server process environment. The witness being machine-captured does not make it server-bound. This is exactly the unbound-witness class the CTO ordered repaired or renamed in the consolidated pass.

## FB-F3 — literal uncontrolled-environment invocation residual (scope-limited static finding)

The emitter's win32 socket measurement helper still executes:

```js
spawnSync(args.powershell, ['-NoProfile', '-Command', script], { encoding: 'utf8', timeout: 30000 })
```

with no constructed `env`. It therefore inherits the emitter process environment wholesale. This contradicts the blanket closure language that every harness tool invocation runs under a constructed measurement environment.

Scope honesty:

- this path is win32-only and the binding run is Linux-pivoted;
- I did not exploit it into a false posix measurement;
- if CTO explicitly scopes the termination test to posix-only execution paths, this may be nonblocking for run-2;
- under the literal ex ante termination test — zero uncontrolled-environment invocations in the final emitter bytes — it remains a residual.

FB-F3 is not needed for the FAIL verdict; FB-F1 and FB-F2 are already decisive.

## Why no live Linux verdict is claimed

No live Linux verification legs were executed in this segment. The CTO transport ruling arrived while these exact-final-byte fixture/static reproductions were underway. Because the failures above are platform-independent semantic overclaims and the oracle's verdict rule is fail-fast for critical green-shaped negative evidence, live Linux positive measurements cannot cure them. A live transport cycle may still be executed for completeness if CTO/management requires additional evidence, but it is unnecessary to establish failure and cannot produce a PASS over these bytes.

## Escalation consequence under the CTO recursion bound

The consolidated repair pass was explicitly ordered to cover, among other things:

- serverAppEnv honest binding-or-rename;
- NODE_ENV bypass closure.

Both remain open in exact final bytes. Therefore the termination test is not met. Per CTO `posix-evidence-semantics-adjudication-2026-12-18.md`, further accident-class semantic overclaims after the consolidated pass are **process-capability escalation evidence requiring management adjudication, not another silent repair round**.

Run-2 remains blocked. No freeze-surface files were modified.
