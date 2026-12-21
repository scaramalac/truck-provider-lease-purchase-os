# WIT-F3 addendum — NODE_ENV-mode dotenv bypass of the production-only gate

Date: 2026-12-18T17:45Z  
Author: Arman  
Launcher bytes reviewed: `freeze-server-launcher.mjs` sha256 `dfa50ebbda7ee88ead4ef9d461b33f3644c2219b896303e13bfb17c9259ab7cc`

## Finding WIT-R5 — critical exact-set bypass

The repaired launcher gate hardcodes the **production** dotenv-loadable set:

```js
['.env', '.env.local', '.env.production', '.env.production.local']
```

That is the correct set only when the server process effectively runs with production mode. But the launcher permits arbitrary non-controlled `--set-env` keys, including `NODE_ENV=test` or `NODE_ENV=development`.

Exact Next 16.5.1 bytes establish the mode semantics:

1. `node_modules/next/dist/bin/next` sha256 `cf9a70fa12864b71b6a88d96579d45684f9e1e669fc2f910ce6be076db5f8cf1` preserves a preexisting `process.env.NODE_ENV`; it only defaults `next start` to production when NODE_ENV is absent.
2. `@next/env` sha256 `c3100f65b6072118fb1bc458c8cdcb9c5dc9d7c6f07128a91e7baa61423ec2c4` chooses the dotenv set by effective mode. Direct mechanism probe with `NODE_ENV=test`, `dev=false` loaded exactly `.env.test` and populated both controlled keys.

Mechanism output: `arman-next-dotenv-test-mode-probe-output-2026-12-18.json`.

## Exact-shipped-launcher reproduction

Using the controlled fixture harness:

- fixture worktree contained `.env.test` with `DATABASE_URL_SYSTEM=test-mode-probe`;
- launcher invoked with `--set-env NODE_ENV=test`;
- hardcoded production gate did not include `.env.test`;
- launcher emitted rc=0 with `dotenvLoadableAbsenceVerified.absentAtSpawnTime=true`;
- artifact checked set remained only the production filenames.

Probe result summary is now **6 PASS / 3 FAIL**; the three reproduced failures are:

1. dotenv race before spawn;
2. NODE_ENV=test dotenv-set bypass;
3. inherited GIT_DIR repository substitution.

Updated probe artifacts:

- harness: `arman-launcher-wit-repair-adversarial-probe-2026-12-18.mjs`
- output: `arman-launcher-wit-repair-adversarial-probe-output-2026-12-18.json`

Hashes should be taken from the committed blobs in the evidence commit because the prior hashes in the first re-review report refer to the pre-addendum probe versions.

## Repair implication

The launcher must make the framework dotenv mode deterministic or measure the mode-specific set exactly. Acceptable shapes include:

- explicitly construct `NODE_ENV=production` in the server spawn environment and refuse operator attempts to override it for binding `next start`; or
- refuse operator-controlled `NODE_ENV` and rely on Next's production default only if absence is machine-verified; or
- derive the exact `@next/env` loadable set from the effective spawn NODE_ENV and gate that full set immediately before spawn.

Simply checking production filenames is insufficient whenever NODE_ENV is operator-controllable.

This compounds, but is independent of, WIT-R2's precondition/spawn race and PC-R1's exec-time environment semantics. No freeze-surface files were modified.
