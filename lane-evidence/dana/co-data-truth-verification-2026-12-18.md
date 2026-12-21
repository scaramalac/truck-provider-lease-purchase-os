# DANA — CO01/CO04 data-truth verification tranche (2026-12-18)

**Lane:** dana  
**Execution HEAD:** `07f3983ab814d113f7dd269689500e95a7997567`  
**Continuity at publication preparation:** upstream advanced to `b4149fc1d4f11c5a2b6232dda56394855ed1d655`; `git diff 07f3983..b4149fc -- app lib db tests scripts` produced zero files. Three documentation-only files changed upstream and do not alter the scanned product surfaces.  
**Scope:** focused CO01/CO04 verification of source-envelope identity, revision/correction lineage, duplicate replay protection, control totals, unresolved-identity behavior, and adjacent tenant-isolation surfaces. This is not a certification decision and not a substitute for the pinned binding run.

## Environmental boundary

This host still has no usable local `.env` database role matrix, no Docker daemon, and no usable production Next build. Consequently:

- Dana did **not** execute database-backed import processing, unique-constraint behavior, RLS behavior, approval state transitions, or settlement linkage locally.
- DB-dependent behavior remains **INCONCLUSIVE** unless explicitly corroborated as independent evidence by another lane.
- The Vitest executions below are pure/mock-scope executions. They do not certify database behavior.
- Static surface scans prove only that exact bytes/needles exist at the recorded HEAD. They do not prove runtime behavior.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-data-truth-positive.mts` | `76bd2487bff143beaad4c63837f8e532332fd9c86e4b65bf72d1ebee1f0c22f2` |
| `probe-output/co-data-truth-positive.json` | `5a84ecdd9467ca1b533be3a19d05d6a37bbb361e95f2d2153d04688d8cf7bce6` |
| `probe-output/co-data-truth-positive-run.txt` | `e11c83dc88d41257c5b6911247e2433d1e4233178d21b810006d42fad4c79426` |
| `probe-co-data-truth-static-surfaces.mjs` | `3a495dc23960ac47fdc443b66e40f205118febcdb627205f59db53147b87e876` |
| `probe-output/co-data-truth-static-surfaces.json` | `3420d1ba3d30df01abf004df4764eb26d91c5e8e7152fa531428de59d438f12f` |
| `probe-output/co-data-truth-static-surfaces-run.txt` | `993c0f300eb5e6172796207df5b0c4894987df5cbd4c2cfc80cf5738f31cad81` |
| `probe-output/co-data-truth-datatruck-vitest.txt` | `10fbc7b8a1abde057c2367550f208a5a9cd496a72217358706e133af1fe1eb4b` |
| `probe-output/co-data-truth-integration-vitest-single-worker.txt` | `45e7985fc8645cb833c50ac31ac861c4ae74471c7d48b7b96748dc7fb66cd87f` |

## Reproduction commands

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-data-truth-positive.mts
node lane-evidence/dana/probe-co-data-truth-static-surfaces.mjs
./node_modules/.bin/vitest run tests/unit/datatruck-csv.test.ts --pool=forks --maxWorkers=1
./node_modules/.bin/vitest run tests/unit/integration-reconciliation-edge-cases.test.ts tests/unit/integration-provider-contracts.test.ts --pool=forks --maxWorkers=1
```

Vitest worker startup on this shared host was slow enough that an initial multi-file default-pool invocation timed out before tests started. The preserved successful executions used one forked worker as shown above. That is a local harness/environment observation, not a product failure.

## Executed positive controls — PASS within narrow pure/mock scope

`probe-output/co-data-truth-positive.json` passed independently executed controls for:

1. CSV parser integrity: quoted commas and escaped quotes parse exactly; unclosed quotes, characters after closing quotes, inconsistent row width, and duplicate headers are rejected.
2. Source identity keys: default revision equals explicit `original`; changing revision changes identity; changing entity type changes identity.
3. Payload/file hashing: payload hash is stable under key ordering, sensitive to content changes, and has exact lowercase 64-hex shape.
4. Control totals: integer-cent totals use exact bigint-style arithmetic (`100 + -25 = 75`), row/entity counts are exact, and non-integer amounts are excluded from the integer-cent total rather than rounded.
5. Validation fail-closed behavior: freight requires in-file delivery-document evidence; delivery documents must reference in-file freight; settlement-line import fails closed as unimplemented; decimal cents and malformed dates are rejected.

Repository Vitest corroboration:

- `tests/unit/datatruck-csv.test.ts`: **1 file passed, 10/10 tests passed**.
- `tests/unit/integration-reconciliation-edge-cases.test.ts` plus `tests/unit/integration-provider-contracts.test.ts`: **2 files passed, 55/55 tests passed**.

The integration suite is mock/provider-contract scope. It corroborates reconciliation and contract behavior but does not execute the live database import path.

## Static implementing surfaces located

The static probe found every expected surface needle (`surfaceScanPass=true`, zero missing files/needles). Relevant exact surfaces:

1. `db/migrations/0001_foundation.sql:557-598` defines integration import batches/rows with provider/environment, batch reference, file hash, control totals, external record id, revision identifier, correction-of-row field, voided flag, payload hash, and a composite row identity unique constraint.
2. `db/migrations/0014_integration_file_replay_protection.sql` adds a partial unique index over organization/provider/environment/file hash for exact file replay protection.
3. `db/migrations/0016_integration_hash_validation.sql` constrains file and payload hashes to lowercase 64-hex.
4. `db/migrations/0041_settlement_freight_contract_reconciliation.sql:12-36` defines freight transaction source identity at provider/contractor/external-record/revision grain, exact nonnegative integer-cent amount fields, mileage fields, status, void linkage, RLS, and a composite uniqueness constraint.
5. `db/migrations/0060_integration_infrastructure_security_hardening.sql` defines integration entity mappings with revision fields and payload hashes.
6. `lib/integrations/datatruck-import.ts:79-99` implements in-file and cross-batch duplicate external-record/revision detection.
7. `lib/integrations/datatruck-import.ts:158-175` blocks approval when validation errors exist and compares row count/gross-cent control totals before processing.
8. `lib/integrations/datatruck-import.ts` implements fail-closed unresolved contractor/equipment/document mapping behavior in the import path.
9. Tenant-isolation/RLS surface needles for integration tables and freight tables are present in migrations `0021`, `0041`, and `0042`.

This surface scan is evidence of implementation presence, not runtime proof.

## CO01/CO04 verdicts

| verification item | Dana verdict | basis / boundary |
|---|---|---|
| CO01 source-envelope identity primitives | **PASS — narrow pure primitive only** | Revision/entity-sensitive identity keys, payload hashing, exact control-total primitives, and parser/validation controls executed locally. This does not certify end-to-end transportation truth. |
| CO01 freight source grain schema surface | **ADJACENT-SURFACE / INCONCLUSIVE runtime** | Migration 0041 has exact provider/contractor/external-record/revision uniqueness and amount/date/mileage/evidence fields. Dana did not execute DB constraints or runtime import behavior. |
| CO01 duplicate external record/revision handling | **PARTIAL-EXECUTED** | Positive identity-key primitive passed; in-file and cross-batch duplicate detection is statically present. Database-backed duplicate import execution remains INCONCLUSIVE locally. |
| CO01 unresolved identity behavior | **PARTIAL-EXECUTED / static fail-closed surface** | Pure validation controls and static import paths fail closed for missing delivery evidence, unmapped contractor/equipment, malformed amounts, and malformed dates. No live DB execution. |
| CO01 revision/correction lineage | **FAIL — canon acceptance evidence absent / implementation incomplete** | Correction fields exist in schema, but runtime correction use is absent, divergent revision mappings are explicitly rejected as requiring unavailable schema support, mapping uniqueness omits revision, and no revision-chain ordering/correction execution evidence was found. |
| CO01 latent revision-void path consistency | **FAIL — static contradiction in unreachable path** | Freight `voided_by_id` is constrained as a foreign key to another freight transaction, but the approval path passes `input.actorUserId` into that parameter. Because divergent revisions are already fail-closed upstream, Dana found no evidence this path is reachable in the current import flow. This is a latent correction-path defect/consistency failure, not a claimed active production incident. |
| CO04 exact file replay protection | **PARTIAL-EXECUTED / INCONCLUSIVE runtime** | Exact-file duplicate behavior and unique-index surface are statically present; pure primitives pass. DB unique-constraint execution was not locally possible. |
| CO04 control-total reconciliation | **PARTIAL-EXECUTED** | Exact integer-cent control-total primitive passed; reconciliation mismatch fail-closed path is statically present. DB-backed processing remains INCONCLUSIVE locally. |
| CO04 universal replay scale / broad financial leakage bridge | **FAIL — evidence gap** | No new evidence was found for the broad canon-scale replay surface, bank/restricted-cash ingestion, or exact earned/invoiced/collected bridge. Prior tranche gaps remain open. |
| Tenant isolation for data-truth tables | **INCONCLUSIVE for Dana; independent narrow corroboration exists** | Dana did not execute RLS. Security-reviewer independently reports PASS for tenant and contractor isolation on `settlement_statements` in scratch live-fire artifacts `lane-evidence/security-reviewer/rls-tenant-isolation-livefire-2026-12-18.md` and `rls-contractor-isolation-livefire-2026-12-18.md`. Those artifacts explicitly do not certify every integration/freight table, so Dana does not convert them into a CO01/CO04 pass. |

## Detailed revision/correction finding

The strongest negative finding is narrower than “the import system is broken” and stronger than a mere evidence gap:

1. `integration_import_rows` schema visibly anticipates correction lineage (`correction_of_row_id`, `voided`, `correction_candidate`) at foundation lines 586-591.
2. The static probe found **zero runtime uses** of `correction_of_row_id` or `correction_candidate` in `lib/integrations/datatruck-import.ts` and no runtime use of the import-row `voided` flag.
3. `integration_entity_mappings` has a revision column, but migration 0060 line 48 makes the entity mapping unique only through `(organization_id, provider, environment, entity_type, external_record_id)` — revision is omitted — so multiple revision mappings cannot coexist under that schema.
4. The import runtime explicitly rejects a divergent revision for an already-mapped entity with `requires approved immutable revision-lineage schema support` at lines 216-218.
5. The freight schema’s `voided_by_id` foreign key targets `freight_transactions(id, organization_id)` at migration 0041 line 33, while the update at `datatruck-import.ts:553-554` supplies `input.actorUserId` as the value. If this path ever updates a row, the value is semantically an actor/user id rather than the replacement/voiding freight id the schema shape implies, and in ordinary UUID generation it would not satisfy the freight foreign key.
6. Because the divergent-revision path is blocked upstream at item 4, Dana has no evidence the inconsistent void update is reachable through the current approved flow. The correct classification is **canon revision/correction FAIL + latent static inconsistency**, not an active incident claim.

## Interpretation for the CO backlog

- The repository has meaningful source-envelope and freight-import machinery, and several exact primitives execute cleanly.
- The machinery is not yet the complete CO01 transportation-truth fabric: revision/correction lineage is explicitly incomplete, runtime DB behavior is unproven locally, and broad canonical fact derivation remains unverified.
- The machinery is not yet the complete CO04 revenue-leakage control system: exact universal replay, banking/restricted-cash ingestion, and the full financial bridge remain absent or unverified.
- The appropriate next CO01/CO04 work is a DB-backed scratch-estate probe when a compliant non-production database is available: exact file replay, divergent revision rejection, duplicate cross-batch detection, control-total mismatch rollback, unmapped identity failure, and freight/mapping lineage assertions.

## Non-claims

1. No production readiness, production integration activation, or certification claim.
2. No claim that database constraints, RLS policies, import approval workflows, or settlement linkage executed locally.
3. No claim that security-reviewer scratch evidence covers integration import rows, freight transactions, or all tenant tables.
4. No confidential CO requirement text or confidential fixture values are republished here.
