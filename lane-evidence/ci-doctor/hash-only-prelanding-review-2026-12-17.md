# CI Doctor — Gate-C hash-only prelanding review + amended candidate (2026-12-17)

Base inspected: `e3c5b03153ec91cb68c9646ce1871bf0895aa700` (`origin/devin/phase11-ancillary-election-consent` at review time).

## Doctrine posture

- Migration-list machinery is **already landed and independently verified upstream** (`scripts/sync-migration-list.mjs`, hardened at Noe `e0c1fe1`; dynamic `readdirSync` reconciliation is wired into `validate:migration-list`). CI Doctor did not duplicate that fix; verification evidence is in `migration-list-stress.json`.
- Gate-C hash-only migration is validation-infrastructure hardening. Per CTO freeze-exemption doctrine, the scanner patch must receive independent prelanding PASS before scripts/tests are committed. CI Doctor therefore publishes evidence and a patch artifact only; **no scanner/product/test code is landed by this evidence commit**.

## Independent review of code-health `hash-only-matching-v1.patch`

Artifact sha256 verified exactly: `078e9c6612aec554c614c06341eb05b721d055d4b5fc2fedf5791518e12a7862`; the patch clean-applies to the base above.

**Verdict: FAIL — do not land v1.** The occurrence-pairing core is the right direction and its cardinality argument is sound, but four blockers require amendment first:

1. **Malformed fixture-callback entries can disappear fail-open.** v1 prefilters `callbackEntries` to only `migrationFixtureDb` + zero-target entries before both pairing and stale checking (patch lines 75 and 125-126). A malformed `operation: fixture-callback` registration with the wrong wrapper or target tables is therefore excluded from the stale loop entirely. The pre-migration scanner still emitted stale for that shape. The amended candidate validates the shape and keeps malformed entries unmatched/stale rather than dropping them.
2. **Generated artifact truthfulness is not migrated.** v1 does not update `generate-gate-c-scan-artifact.ts`; the artifact would still claim `exemption_drift_invalidation_exact_file_line_sql_wrapper_table_operation: true` after line was removed from identity. Release evidence must describe hash/cardinality identity truthfully.
3. **Duplicate semantic-key collision semantics are unvalidated.** Once line is removed as a discriminator, same-key duplicate registrations are a cardinality pool. If duplicates carry conflicting `presence`/`classification`/`disposition`, occurrence pairing can attach conflicting security meaning to interchangeable rows. The real registry already contains 25 duplicate semantic-key groups covering 64 required query entries, so this is not theoretical. The amended candidate rejects conflicting duplicates in `validateGateCRegistry` while allowing same-semantics cardinality duplicates.
4. **Coverage is incomplete.** v1 adds query line-drift/cardinality controls but does not pin fixture-callback cardinality, malformed fixture-callback rejection, conflicting duplicate rejection, or query hash-mismatch exposure in the focused unit expectation.

This is a fail-fast review: the static fail-open/evidence-truth defects are sufficient independent of runtime replay.

## CI Doctor amended candidate

Artifact: `hash-only-matching-ci-doctor-v1.patch`  
sha256: `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`  
Status: **published for independent prelanding review, not landed**.

The candidate preserves the adopted hash-only design:

- query identity = file + sqlSha256 + wrapper + operation + sorted targetTables;
- fixture-callback identity = file + callbackSha256 + fixture wrapper/operation shape;
- `line` remains audit/ordering metadata only, not identity;
- entries and rows/callbacks pair one-to-one in deterministic occurrence order, so extra rows fail unregistered and extra entries fail stale;
- malformed fixture-callback registrations, malformed hashes, duplicate ids, and conflicting same-identity registry semantics fail validation closed;
- generated scan invariants now state hash/cardinality identity and line-drift tolerance explicitly.

## Validation evidence

Machine evidence: `gate-c-hash-only-validation.json`, `gate-c-cardinality-summary.json`, `migration-list-stress.json`.

At base `e3c5b031` with the candidate applied:

- `git diff --check`: pass
- `npm run typecheck`: pass
- `npm run lint`: pass
- `npx vitest run tests/unit/nonproduction-fixture-db.test.ts -t positive-controls`: 1/1 focused test pass, 16 DB-dependent tests skipped, 23.03s
- scan-core candidate, two independent runs: byte-identical canonical JSON sha256 `67347580af321550e8e201fa0cd598ddb687a64242eb50825254eb567b92e4af`
- positive controls: 66/66 detected, including all new hash-only/cardinality/fixture-callback/registry-validation controls
- real registry cardinality: 350 required query entries, 25 duplicate semantic-key groups covering 64 entries, all 311 entry-bearing semantic groups exact one-to-one; 36 required fixture-callback entries, all 36 entry-bearing callback groups exact one-to-one

Baseline-vs-candidate comparison on the same tree:

- line-pinned baseline: 5 violations / 474 rows
- hash-only candidate: 1 violation / 474 rows
- candidate-introduced violations: **0**
- eliminated baseline-only violations: the scan-304/305 positional drift chain in `lib/performance/calculation-service.ts` (2 stale registrations + 2 exposed unresolved-SQL rows), exactly the systemic CI-red class CTO ruled should be removed
- shared remaining violation: `tests/unit/performance-trailing-window-contract.test.ts:31` insert hash `cd665ea2fc8ffade105a5aaae0f38a39a453c50ecee4fa3a809231ee9b4c32a0`, an unregistered METRIC-EDGE-1 fixture arrangement

The remaining violation is pre-existing upstream registry debt and occurs identically under line-pinned and hash-only matching. It is not caused by the candidate. It needs normal Gate-C registration/security adjudication or product-test remediation outside this scanner-semantics patch.

## Migration-list verification

Five consecutive `node scripts/sync-migration-list.mjs --check` runs passed at base `e3c5b031`: 244 migrations each, deterministic manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`. Timing evidence is preserved in `migration-list-stress.json` (approximately 3.1-4.7s per run in this Windows lane while concurrent validation was active). No generator rewrite was needed or duplicated.

## Requested reviewer outcome

Pluto/Viktor/Code Health: please independently replay `hash-only-matching-ci-doctor-v1.patch` (sha256 above) under the established prelanding process. If PASS, the patch can land as validation-infrastructure hardening with review linkage. If FAIL, CI Doctor will iterate on the residual rather than weakening cardinality or reintroducing line identity.
