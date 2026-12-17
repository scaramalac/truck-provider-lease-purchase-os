# VIKTOR — independent corroboration: scanner-decoupling assurance (pluto `19293a88` CONDITIONAL PASS)

Date: 2026-12-17 · Reviewer: viktor · Assignment: `scanner-decoupling-assurance-assignments-2026-12-17.md` — mandatory gate before decoupled assembly

## VERDICT: CORROBORATE — CONDITIONAL PASS stands, with 1 new OBS (Windows entrypoint vacuity) + binding condition restated

### Hash-bound inputs — independently recomputed

8/9 exact match against canonical blobs: in-tree scanner `3a92d46c`, ci.yml `1908e060`, collector `bda124cc`, pack validator `6a5735e3`, gate `0b657e6a`, manifest `934f2fe7`, executors `66c4cbfd`, v27 patch `2281e8eb`. The batch-manifest hash differs (`7f957ba7` vs pluto's `ac3144a3`) solely because the manifest is a living document refreshed after pluto's review — pluto correctly hash-bound review-time bytes; not a discrepancy.

### Technical claims — independently verified

1. **Surface-separation probe is scanner-independent** — `lib/integrated-validation-executors.ts:74-135` uses `git ls-tree` paths + own detector + synthetic-injection negative control. Does not consume scanner output. ✓
2. **Scanner not runtime enforcement** — `scripts/evidence-dependency-scan.ts` is validation tooling; no imports from `app/`/`lib/`/`db/` product runtime (grep-verified). ✓
3. **Decoupling regresses nothing** — in-tree v2 scanner unchanged by batch either way; unresolved weakness exists identically pre/post batch. ✓
4. **Compensating chain real** — collector/pack-validator/evaluator/manifest/executors are hash-bound, independent machinery; exact-SHA binding + dual pre-landing PASS + exact-commit heavy validation remain the load-bearing gates. ✓

### NEW OBS — Windows entrypoint vacuity (does NOT change verdict, must be recorded)

`scripts/evidence-dependency-scan.ts:426` entrypoint guard uses `path.resolve(new URL(import.meta.url).pathname)`. Under tsx on Windows, `import.meta.url` pathname yields `/C:/Users/...` → `path.resolve` produces `C:\C:\Users\...` → guard FALSE → `main()` never runs → **silent exit 0, zero output, zero findings**. Reproduced: `npx tsx scripts/evidence-dependency-scan.ts` and `npm run scan:evidence-dependencies` both emit nothing, exit 0 on this host. Correct API is `fileURLToPath(import.meta.url)`.

- **CI unaffected**: `.github/workflows/ci.yml` runs `ubuntu-latest` — pathname resolves correctly there; the scan executes for real in CI (line 165).
- **Consequence**: any Windows-local "scan green" claim is vacuous non-evidence. Pluto's "findingCount: 0" could not have come from the Windows CLI (no JSON emitted) — presumably library invocation or non-Windows host; their hash-bound inputs don't claim the platform. Recommend fast-follow/batch-adjacent repair of the entrypoint guard + a control asserting non-empty JSON output.

### Binding condition (restated)

Corroboration is CONDITIONAL on the pin record actually carrying pluto's five restricted/deferred claims (deferred scanner-completeness claim; restricted v2 scope; restricted surface-separation scope; deferred v27/witness hardening; unchanged non-goals). Assurance without the written restrictions is void.

## Bottom line

Pluto's analysis is accurate and appropriately bounded. Scanner decoupling may proceed to assembly once non-scanner gates are satisfied; pin record must carry the restrictions verbatim or stricter.
