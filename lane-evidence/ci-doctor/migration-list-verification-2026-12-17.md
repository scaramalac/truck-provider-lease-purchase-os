# CI Doctor — migration-list generator verification (2026-12-17)

CTO directive `migration-chain-repair-directive-2026-12-17` asked for `scripts/sync-migration-list.mjs` so the handwritten migration expectation class cannot recur. That machinery is already landed upstream and independently verified: Noe hardened it at `e0c1fe1`, Pluto closed residual review at `e039a0a`, and `validate:migration-list` is wired in `package.json`.

CI Doctor therefore did **not** duplicate the generator. Verification at base `e3c5b03153ec91cb68c9646ce1871bf0895aa700`:

- command: `node scripts/sync-migration-list.mjs --check`
- stress runs: 5/5 pass
- migration count: 244 every run
- deterministic manifest sha256: `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` every run
- machine evidence: `migration-list-stress.json`

The product control is runtime-dynamic reconciliation in `tests/unit/database-foundation.test.ts` (`readdirSync('db/migrations').filter(...).sort()`), not a regenerated handwritten static array.
