# NOE — migration-list generator hardening (2026-12-17)

**Scope:** repair of Arsen's `scripts/sync-migration-list.mjs` after Pluto's residual review. This is validation-machinery evidence only; it does not authorize convergence, freeze, or production use.

## Implementation at `e0c1fe1`

The generator now follows the reconciled dynamic-manifest doctrine:

1. **Never canonizes a handwritten static array.** If a legacy static expectation is present, repair mode converts it to runtime-dynamic `readdirSync('db/migrations')...sort()` reconciliation instead of regenerating the static list.
2. **Fails closed in `--check` mode** when a handwritten/static migration expectation exists.
3. **Groups collisions by numeric portion.** `0002` and `0002z` collide numerically; only exact documented legacy z-pair filenames are allowed.
4. **Rejects undocumented z-suffix filenames**, duplicate canonical numeric IDs, and filenames missing valid numeric identifiers.
5. **Uses numeric-then-documented-legacy-z ordering** rather than relying only on lexical sorting.
6. **Emits an optional deterministic SHA-bound machine manifest** (`migration-list-sync/v1`) containing ordinal, filename, numeric identifier, legacy-z flag, and per-file sha256.
7. `package.json` now exposes `validate:migration-list` and includes it in the standard `validate` chain before build.

## Validation performed

- Real repository check: `node scripts/sync-migration-list.mjs --check` **PASS**, 244 migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- Manifest emission: **PASS**, deterministic `migration-list-sync/v1` manifest with exactly the three documented legacy z entries.
- Focused positive/negative controls: **7/7 PASS** in `tests/unit/migration-list-sync.test.ts`:
  - dynamic control accepted and deterministic manifest emitted;
  - static expectation fails closed under `--check`;
  - static expectation is converted to dynamic control in repair mode rather than regenerated;
  - undocumented `0002z_evil.sql` collision rejected;
  - duplicate canonical numeric identifiers rejected;
  - exact documented `0158/0158z` pair accepted;
  - missing numeric identifier rejected.
- `node --check scripts/sync-migration-list.mjs`: **PASS**.
- `npm run validate:migration-list`: **PASS**.
- Typecheck: **PASS**.
- Focused eslint: **PASS**.
- Product/evidence dependency scan: **PASS**, zero findings.
- Gate-C scan after repair: **PASS**, zero violations, positive controls pass.

## Remaining limits

- This is first-implementer machinery repair, not independent closure. Pluto/Security/QA should re-probe exact controls.
- The script is auxiliary validation machinery. It must not reintroduce a static migration array as the primary product control.
- Exact final-candidate CI execution remains required.
