# PLUTO — migration-list governance CI wiring second independent review (2026-12-17)

**Verdict: PASS for patch-level batch inclusion.** Exact patch bytes wire the already-reviewed dynamic migration-list control into CI and release evidence without reintroducing a handwritten/static migration list. Validation is fail-closed before manifest emission, the step is required in workflow-outcome evaluation, the machine manifest enters release-audit artifact inventory, and the patch composes cleanly with the reviewed migration-EOL canonical hash hardening. This is not composed-tree approval and not landing approval.

## Exact artifact identity

```text
patch: lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch
patch sha256: 610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56
size: 105 lines
scope: .github/workflows/ci.yml; docs/phase12-rc-validation-plan.md; lib/integrated-validation-manifest.ts; lib/release-workflow-outcomes.ts; scripts/release-candidate-audit.ts; tests/unit/phase12-traceability.test.ts
git apply --check: pass at current integration content
```

Patched file hashes observed during review:

```text
.github/workflows/ci.yml                  23a5336a3b8bd9b39a010aadcd6fab011e5f57182a8b7e236dfe2a32f7e2e229
docs/phase12-rc-validation-plan.md        4b90cea924035dfd26a39a765f7cedac21d510250e2b444745b30e59fb35e17f
lib/integrated-validation-manifest.ts     545e4d05e4d7ca466350f38109f5cb24bdff9c21e1f7a091ae71d6167efdb994
lib/release-workflow-outcomes.ts          05d84ab92d399230ff85c2665d39d8d5a1eb1b0c380a823fafe7d7795ea85e0c
scripts/release-candidate-audit.ts        e3a768302ef5ea43a5bdee3953bb568ae67d09dfc027e251e27624da545fae21
tests/unit/phase12-traceability.test.ts   535b8635d3c658b2a249addcf31ba4aac905525c05bfbad06ae83caac9c87862
```

## Mechanical and semantic findings

1. **CI ordering correct:** `migration_list_governance` is step index 15, immediately after `migration_repeatability` index 14 and before `database_seed` index 16. This preserves migration evidence before seed mutation.
2. **Fail-closed ordering correct:** the step runs `npm run validate:migration-list` (`node scripts/sync-migration-list.mjs --check`) before `node scripts/sync-migration-list.mjs --manifest .release-evidence/migration-list-sync-manifest.json`; a static-list regression cannot be repaired silently into a green run.
3. **No static-list reintroduction:** the patch does not modify `tests/unit/database-foundation.test.ts` or create a handwritten migration array. The canonical control remains runtime-dynamic `readdirSync('db/migrations').filter(...).sort()` reconciliation.
4. **Outcome enforcement wired:** `migration_list_governance` is present in `requiredCiOutcomeSteps` and the Phase 12 validation-plan step list; the static traceability control compares those lists exactly.
5. **Artifact inventory wired:** `.release-evidence/migration-list-sync-manifest.json` is a public-artifact scan input, and `migration-list-sync-manifest.json` is included in the hashed release-evidence artifact inventory. Because the file is emitted directly into `.release-evidence`, no copy step is needed.
6. **Registry coverage semantically accurate:** `migration-dynamic-manifest-governance` coverage now names `tests/unit/migration-list-sync.test.ts` and `tests/unit/database-foundation.test.ts`, which are the existing machine controls for generator behavior and runtime-dynamic reconciliation.

## Validation reproduced on exact patched content

```text
npm run validate:migration-list: exit 0
result: dynamic reconciliation conformant, 244 migrations
manifest canonical sha256: aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
manifest first/last: 0001_foundation.sql / 0248_posting_batches_source_unique_constraint_rename.sql
focused vitest phase12-traceability + integrated-validation-gate + migration-list-sync: 72/72 pass
npx tsc --noEmit: exit 0
focused eslint on patched TS surfaces: exit 0
```

## Generator-hardening interaction

I additionally applied reviewed migration-EOL canonical hash hardening patch sha256 `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` on top of this wiring patch:

```text
git apply --check: pass
combined application: clean, no mechanical conflict
npm run validate:migration-list after composition: exit 0, same canonical sha256 aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
focused phase12-traceability + migration-list-sync tests after composition: 36/36 pass
```

This wiring does not itself repair EOL canonicality; it relies on the already batch-reviewed EOL hardening for cross-host canonical hash semantics. That is a composition dependency, not a patch defect: the wiring emits whatever the generator produces, and in the reviewed composed batch the generator canonicalizes migration SQL before hashing.

## Residual boundaries

No patch-level residual found. This PASS remains conditional on:

1. final assembled batch-byte dual independent review;
2. exact-candidate CI executing `migration_list_governance` successfully;
3. exact artifact presence/hash inspection in the uploaded `.release-evidence` inventory;
4. migration-EOL canonical hardening remaining in the same batch or an equivalent CTO disposition if scope changes;
5. fresh-chain/upgrade-path database replay remaining separate certification evidence.

Patch and temporary composition state were reversed after review. No product, validation, migration, workflow, fixture, or evidence bytes were landed by Pluto.
