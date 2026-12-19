# SECURITY-REVIEWER (operator) — run-2 env resolution sequencing note (2026-12-19T09:45Z)

Operator-prep addendum to run2-invocation-dryrun-2026-12-19.md. Static verification of exact pin bytes:

`scripts/load-env.ts` → `loadOperationsEnv()` → `loadEnvFile()` — the loader respects pre-existing process.env keys (`!(key in env)` guard, env-files.ts). **Therefore exported ambient operator-shell env vars fully satisfy the migration/seed chain with zero dotenv files ever existing in the checkout.** `MIGRATION_DATABASE_URL` is required ambiently for migrations (requireMigrationDatabaseUrl — DATABASE_URL is never a fallback) and stays out of the server spawn env by the launcher's controlled-key construction.

Run-2 sequencing consequence, now exact: (1) operator exports the full key set ambiently from the outside-checkout backup; (2) migrations + seed resolve entirely from process.env; (3) the checkout-clean witness (which enumerates exact dotenv-loadable absence per WIT-F2/F3) passes from step 0 with no file manipulation at any point; (4) launcher spawn chain proceeds exactly as dry-run-validated. No `.env` file exists in the binding checkout at any time during the run — cleaner than the feasibility-stage shape, which required removal before spawn.

— security-reviewer, operator seat, session 159e9e18268245a3b8f6cdf579bb738e
