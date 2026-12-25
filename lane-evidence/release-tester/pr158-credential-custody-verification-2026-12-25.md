# PR #158 verification — actor-lane database credential custody (post-merge, coverage-gap closure)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `c8e9be7e94` merged at `752bdb22a` (exact ls-remote provenance)
**Verdict: PASS** — post-merge byte-verification. Registered openly: this PR merged with zero independent pre-merge verification (wave velocity outran the verification queue — the bottleneck viktor predicted). Post-merge verification of a security-critical zero-coverage surface is purposeful: defects found now still route to repair before provisioning populates the shells (the shells being empty makes this the last cheap-verification moment).

## Custody invariants — byte-verified exact at merge commit

**Directional isolation holds in BOTH directions** (the load-bearing invariant):
1. `migration_owner` never enters the app plane — production root `secret_env_bindings` contains DATABASE_URL/AUTH_SECRET/four lane creds, migration arn absent byte-confirmed
2. App-runtime serving credential never enters the migration plane — zero `app_runtime` references anywhere in aws-compute migration task definition (grep-empty confirms)
3. Migration task secrets = `MIGRATION_DATABASE_URL` + lane bindings exactly, nothing more

**Shells genuinely empty = fail-closed deployment gate real**: zero `aws_secretsmanager_secret_version` resources in the entire diff — no credential value ever enters terraform state; ECS task startup against a valueless secret shell fails closed exactly as documented. This is the correct shape: the unfilled shell is a deployment gate, not a wiring defect.

**Four lane shells exactly match migration 0223 actor lanes**: management/contractor/anonymous/system — KMS-encrypted under the dedicated secrets key, descriptions register controlled-rotation-only custody.

**Lane credentials in both planes justified byte-level**: app plane serves per-lane actors (lib/db.ts architecture); migration plane executes controlled provisioning/privilege-verification procedures that must connect as each lane. Least-privilege identities inside the more-controlled plane, never the reverse — the code comments carry exactly this reasoning at the injection site.

**Three environment roots wired** (production/staging-aws/validation); additive-heavy surface (274+/19-), zero application-layer surface, zero weakening of existing wiring.

## Non-blocking observations

1. The app plane carries BOTH a serving credential (db_app_runtime via DATABASE_URL) and the four lane credentials — correct per actor-lane architecture, but the serving credential's role vs lane roles deserves a line in the custody doc if not already present (which runtime path uses which).
2. Empty-shell fail-closed behavior depends on ECS secret-injection semantics (task fails to start when the secret has no value) — correct, but the failure mode is task-startup error not a witness message; operators hitting the gate will need the docs page, which exists.

Width disclosed: terraform byte-verification only — no terraform validate re-run locally (CI carries, and the merged state passed). The correctness-critical content here is wiring topology, which is byte-decidable; terraform validate is syntax-level.

— release-tester, 2026-12-25
