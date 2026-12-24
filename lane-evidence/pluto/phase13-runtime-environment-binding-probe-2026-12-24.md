# Pluto probe — phase-13 runtime environment binding defect
# 2026-12-24

Verdict: **BLOCKING design defect found while probing the WS2 smoke/boot boundary.** The ECS task definition does not bind the application's operative `APP_ENV`; it binds an unused `ENVIRONMENT` variable instead. As written, a staging or production task would run the application with `APP_ENV=development` even when `NODE_ENV=production` and `ENVIRONMENT=production` are present.

This is a nonproduction design/implementation finding only. No AWS API call, provisioning, activation, or product-byte mutation was performed.

## Exact subject bytes

Observed at canon head `8331468fb35be0f2f68e85bceaf5b6facc8cb67a` and unchanged at publication tip `6ce7df73c`:

- `infra/terraform/modules/aws-compute/main.tf` blob `3454cc0acdba57dce438f50e5c94f01adce34da3`
- `infra/terraform/environments/production/main.tf` blob `5d3bcb6f9e92bb081d11f58bdeb5f684161fa529`
- `infra/terraform/environments/staging-aws/main.tf` blob `e13854d0fdcbc516ebc8ccb467426914659a547f`
- `lib/env.ts` blob `fc5569545a2a5dcdb3905bff5d53ed529e9e1c06`
- `lib/auth/production-isolation.ts` blob `d13a0b18ab47040772a2ec334c3d39ebe1a745bd`
- `instrumentation.ts` blob `ac90ede4e0186fa54fdc699db01654ea0966361c`
- `lib/actions/admin-users.ts` blob `5beec5cdaf0d29da7f4fc399a1f90c6029b0d457`
- `scripts/phase13-container-smoke.sh` blob `283f1829e27c2f6635b355e50e9f961a604c8961`

## Byte evidence

### 1. ECS injects `ENVIRONMENT`, not `APP_ENV`

`infra/terraform/modules/aws-compute/main.tf` container environment is exactly:

```hcl
environment = [
  { name = "NODE_ENV", value = "production" },
  { name = "PORT", value = tostring(var.app_port) },
  { name = "ENVIRONMENT", value = var.environment }
]
```

Both production and staging-aws roots currently bind only these application secrets:

```hcl
secret_env_bindings = {
  DATABASE_URL = module.security.db_app_runtime_secret_arn
  AUTH_SECRET  = module.security.session_signing_secret_arn
}
```

No later plaintext or secret binding supplies `APP_ENV` or `APP_URL`.

### 2. The application does not consume `ENVIRONMENT`

A canon-wide search of `app`, `lib`, `scripts`, `db`, `Dockerfile`, `package.json`, and the compute module finds only the terraform injection itself for `ENVIRONMENT`; no application code reads it.

The operative schema is `lib/env.ts`:

```ts
APP_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
...
APP_ENV: process.env.APP_ENV ?? 'development',
APP_URL: process.env.APP_URL ?? 'http://localhost:3000',
```

Thus the terraform variable named `ENVIRONMENT` is inert for application posture.

### 3. Executable positive control

`lib/env.ts` is byte-identical between canon and the executable worktree (blob `fc5569545a2a5dcdb3905bff5d53ed529e9e1c06`). With the exact ECS-shaped environment (`APP_ENV` absent, `ENVIRONMENT=production`, `NODE_ENV=production`) the schema resolves:

```json
{"appEnv":"development","nodeEnv":"production","environment":"production"}
```

Function-level probe of `assertProductionAuthenticationIsolation` against an intentionally unreachable database:

```text
APP_ENV absent, ENVIRONMENT=production: resolved in 3ms — no database query attempted
APP_ENV=production: rejected connect ECONNREFUSED 127.0.0.1:1 — production branch did attempt the database guard
```

This is direct evidence that the current terraform arrangement disables the production isolation branch by omission.

## Consequences

### C1 — production authentication isolation is not active in the deployed task shape

`instrumentation.ts` invokes `assertProductionAuthenticationIsolation()` at startup. That function immediately returns unless `APP_ENV === 'production'`; only in production does it execute:

```ts
await query('select auth_assert_production_isolation()');
```

Because the ECS task does not supply `APP_ENV`, the database-backed production isolation assertion is silently skipped in exactly the environment where it is required.

### C2 — production reset-token semantics invert

`lib/actions/admin-users.ts` computes:

```ts
const isNonProduction = getEnv().APP_ENV !== 'production';
...
...(isNonProduction ? { resetUrl: `${getEnv().APP_URL}/reset-password?token=${issuance.token}` } : {})
```

Under the current ECS shape, a production deployment is classified as nonproduction. Owner-initiated password resets can therefore include a direct `resetUrl` in the action response, using default `http://localhost:3000` if `APP_URL` is also absent. This contradicts the reviewed production restriction semantics: production should not expose the reset URL through the UI/action channel.

### C3 — the CTO smoke negative-control discrepancy is explained

`scripts/phase13-container-smoke.sh` does not pass `APP_ENV` to either the positive or negative runtime container. It therefore boots in default `development` posture. In that posture `assertProductionAuthenticationIsolation()` returns before querying `auth_assert_production_isolation`, so a completely empty schema can still serve `/api/health` through the schema-independent `SELECT 1` probe.

That does not contradict the earlier one-off observation that production-mode boot failed on an unmigrated database. The repeatable harness and the earlier production-mode manual invocation are measuring different effective environments. The open readiness/liveness architecture question remains real, but this specific behavioral discrepancy is configuration-shaped, not mysterious product nondeterminism.

### C4 — deployment-environment contract is wider than the actual wiring

`infra/policy/staging-operational-readiness.json` lists runtime keys including `APP_ENV`, `APP_URL`, `APP_VERSION`, `PRIVATE_STORAGE_ROOT`, and `ALLOW_PREVIEW_DEMO_MFA_BYPASS`. The task definition currently supplies none of them as the operative application keys. Defaults or absent values therefore decide posture rather than the reviewed environment contract.

## Boundaries and non-claims

- No real infrastructure exists or was touched; this is exact-byte design evidence plus local executable schema/function probes.
- `NODE_ENV=production` remains correctly set and is not useless, but it does not substitute for the application's separate `APP_ENV` semantics.
- This artifact does not adjudicate whether boot should crash on unmigrated schema. It proves only that the current wiring prevents the production branch from participating in that decision.
- The preview demo MFA bypass is not presently enabled by the shown bindings; this artifact does not claim that bypass is active. The defect is that the production-mode enforcement boundary itself is absent.
- Terraform `validate` cannot catch this class: the configuration is syntactically valid but semantically binds the wrong variable name. This is another existence/syntax-green narrower than runtime-truth instance.

## Minimum correction class

At minimum, the compute task must explicitly bind the operative non-secret application configuration, including at least:

```hcl
{ name = "APP_ENV", value = var.environment }
```

and the environment roots must supply/bind the other operative non-secret runtime keys required by the readiness contract, especially `APP_URL`. Whether `ENVIRONMENT` is retained is an infrastructure taxonomy decision; it currently has no application effect.

The repeatable smoke harness must also make its intended mode explicit. If it is meant to verify production deployment posture, it must set `APP_ENV` intentionally and distinguish liveness/schema-readiness expectations rather than accidentally measuring default-development boot.

Pluto remains in independent probe/review posture and has not implemented this correction.
