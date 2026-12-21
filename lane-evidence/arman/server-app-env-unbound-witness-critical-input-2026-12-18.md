# Critical witness input — `server-app-env` is unbound procedural evidence consumed as certification truth

Date: 2026-12-18T17:33Z  
Author: Arman  
Reviewed journal bytes: `freeze-journal.mjs` sha256 `000a26ab01cebe6185f32d7d17f88e6e3ec47e79b0c2b8671bdced300061b698`  
Reviewed at integration head: `de917cd5c0ba915707c8e0efe176eb492b2cef6c`

## Finding SAE-1 — high/critical certification-measurement gap

The current `server-app-env` witness is not a server measurement. It reads `process.env.APP_ENV` in the shell/process running the witness and records that value as machine evidence. It does not require that any server exists, does not read the launcher attestation, does not inspect the server process, and does not compare the launcher-constructed spawn environment.

This is not merely theoretical. Exact copied journal bytes were invoked in a disposable fixture with **no server launched at all**:

- shell `APP_ENV=production` → journal recorded machine `serverAppEnv="production"`;
- shell `APP_ENV=test` → journal recorded machine `serverAppEnv="test"`;
- shell `APP_ENV` unset → journal recorded machine `serverAppEnv="unset"`.

All three were accepted as machine witnesses despite the complete absence of a server process or launcher artifact.

Probe artifacts:

- harness: `arman-server-app-env-unbound-probe-2026-12-18.mjs` sha256 `72627fcf2b7e89744af4e257062fe3a1e3b453c083f5656482a62ad36f7d30f7`
- output: `arman-server-app-env-unbound-probe-output-2026-12-18.json` sha256 `27ec0aee4d03dfd91dd7dd05229eb1e0af6c839b64d9eb7303c413f3f04b52db`

## Why this is certification-relevant

`produce-freeze-members.mjs` requires machine witness `serverAppEnv` and derives:

```js
appEnvProduction: serverAppEnv === 'production'
```

`lib/rc-g24-uat-rollup.ts` requires `appEnvProduction === false`; otherwise it emits a canary finding.

Thus a certification canary is currently derived from the operator/witness shell environment, not from the binding server's actual environment. The false-pass shape is ordinary benign confusion:

1. operator shell has `APP_ENV=test` or unset;
2. launcher invocation accidentally omits or mistypes `--set-env APP_ENV=test`;
3. server actually runs with a different APP_ENV/default;
4. journal witness still records shell `test`/`unset`;
5. downstream canary computes `appEnvProduction=false` and passes.

The inverse false-negative is also possible. Either way the measurement is procedural shell state, not server state.

## Interaction with launcher architecture

The launcher architecture already has the correct measurement location: it constructs the server environment key-by-key as the server's parent. But the launcher artifact currently redacts all operator `--set-env` values and records only key names. Therefore downstream evidence cannot reconstruct whether `APP_ENV` was `test`, `production`, or absent.

`APP_ENV` is not a credential secret. A conforming repair can record either:

- the exact non-secret `APP_ENV` value under an explicit non-secret allowlist; or
- a derived boolean such as `appEnvProduction` computed directly from the constructed spawn environment, with the construction record hash-bound; or
- an emitter corroboration that compares the live/exec environment value for APP_ENV against the launcher record without recording secrets.

The posix `/proc/pid/environ` repair makes value comparison technically possible on Linux, but note the separate PC-R1 semantics correction: that file is exec-time environment evidence, not generalized live-runtime mutation evidence. For APP_ENV, exec-time value is exactly the relevant server-start configuration in the ordinary Next startup path, so it is useful evidence when labelled correctly.

## Required disposition

The witness should either be:

1. rebound to the actual server/launcher measurement chain, or
2. honestly renamed as non-certifying shell corroboration and removed from certification-fact derivation.

As written, the label `serverAppEnv` plus machine-witness consumption overstates what was measured. This should be included in the same final witness-machinery repair surface as WIT-R1..R4 before the single final-bytes verification cycle.

No freeze-surface files were modified.
