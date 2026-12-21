# DANA — CO04 universal integration-authority deep verification tranche (2026-12-18)

**Lane:** dana  
**Execution HEAD:** `1a92f6ac34c8441410c782bbbd67ab560d4b3292`  
**Canon refresh before tranche:** freeze-violation enforcement ruling, staging-abort/rebuild ruling, and lane-evidence additivity clarification read; additive Dana lane-evidence only. Product-surface diff remained zero versus the restoration base when checked earlier in this continuity.  
**Scope:** CO04 universal integration authority: shared governed ingestion contract, pagination/cursor behavior, retry/rate-limit handling, idempotent replay, control totals, revision/late-correction detection, duplicate ambiguity, mock/production boundary, provider coverage uniformity, and the canonical failure matrix.

## Environmental boundary

This host still has no usable local `.env` database role matrix, no Docker daemon, and no production Next build. Therefore:

- Dana did **not** execute DB-backed integration imports, RLS, migrations, ledger writes, provider connectivity, or live-fire ingestion.
- All positive execution below is pure synthetic adapter/idempotency/reconciliation machinery. It does not certify production connectivity or DB ingestion behavior.
- Static scans prove exact needle presence/absence at the recorded HEAD only. Zero-hit scans are evidence gaps, not proof that no differently named implementation exists.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-integration-authority-deep-positive.mts` | `f3d3562da620f1513e0d882cbcde9d65d565215d935c789516b97ac29e533da3` |
| `probe-co-integration-authority-deep-static.mjs` | `0295aecd6ae1fed7b0f8d9cbacdeeb63d41e2ca46bd922a259dea49dc3ef2bc0` |
| `probe-output/co-integration-authority-deep-positive.json` | `31ddca6c1b9d4bf6ac04b92fe04879575be39568f7c0a935a167e68a146a6ce3` |
| `probe-output/co-integration-authority-deep-positive-run.txt` | `53c2eba02bfb88dece7934169b7b2f1932229d5b933087c7b0f3a02433729432` |
| `probe-output/co-integration-authority-deep-static.json` | `4f17cf578088d0298d0fa0ea937ce4d69e066d2496a74748408a435fca888904` |
| `probe-output/co-integration-authority-deep-static-run.txt` | `3cfd3b6a1883ff817b5be541fefa666d7782741875f417bee4e32850b8f1e5fb` |
| `probe-output/co-integration-authority-deep-vitest.txt` | `8c1f081f8f9e3bada21711f81e89b1dbf425b6dfdc5ed400d1c4d164f4eaf028` |

## Reproduction commands

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-integration-authority-deep-positive.mts
node lane-evidence/dana/probe-co-integration-authority-deep-static.mjs
./node_modules/.bin/vitest run \
  tests/unit/tms-settlement-import-reconciliation.test.ts \
  tests/unit/integration-reconciliation-edge-cases.test.ts \
  tests/unit/eld-gps-reconciliation-edge-cases.test.ts \
  tests/unit/accounting-journal-export-reconciliation.test.ts \
  tests/unit/integration-provider-contracts.test.ts \
  tests/unit/integration-contract-runner.test.ts \
  --pool=forks --maxWorkers=1
```

## Executed positive controls — synthetic adapter contract only

The deep positive probe passed all six control groups (`pass:true`). Exact facts executed:

1. **1,000-row cursor pagination + operation replay:** 1,000 synthetic `load_tender` rows were pulled in exact page counts `137 x 7`, then `41`, then `0`; all 1,000 revision-qualified identities were unique; control totals counted exactly 1,000 rows with a 64-hex payload hash. The same idempotent operation key replayed byte-identically without re-executing the underlying pull.
2. **Retry/rate-limit adjacent behavior:** a retryable failure with provider-supplied retry delay slept exactly the supplied delay through the injected sleeper, then succeeded; ordinary retryable failures produced exact 250 ms then 500 ms backoff delays before success. No wall-clock sleep was used in the probe.
3. **Revision/late-correction adjacent behavior:** revision-qualified identity differed between two revisions; a projection carrying an older revision produced an explicit revision-difference mismatch; the matching revision reconciled cleanly.
4. **Duplicate ambiguity:** two provider settlement-export states competing for the same external settlement identity produced an explicit duplicate-provider-state difference and suppressed misleading pairwise amount comparison.
5. **Control-total mismatch:** expected row-count/hash mismatches were reported explicitly, and reconciliation did not mutate provider fixture state.
6. **Mock-only boundary:** mock health was ready only in development, disabled in staging/production, and capabilities remained `mockOnly:true`, `productionActivated:false`, and `productionWritebackEnabled:false`.

Important boundary: the 1,000-row replay test proves cursor pagination plus operation-level idempotent replay in the synthetic mock adapter. It is **not** the canonical full ingestion acceptance because it did not execute DB ingestion, provider connectivity, source snapshots/cursors, cross-provider matrix, or production-like credentials.

## Executed Vitest evidence

Six integration test files passed **6/6 files, 123/123 tests** (`exit:0`). Relevant positive coverage included:

- cursor pagination without loss/duplication;
- identical pull replay through the idempotency store without re-execution;
- fail-closed key-conflict behavior when the same idempotency key is reused for a different request;
- count/hash reconciliation mismatches reported without provider-state mutation;
- duplicate projection/provider states rejected rather than silently selected;
- ambiguous duplicate identities excluded from pairwise comparison;
- provider-contract synthetic-only behavior.

This is strong narrow mock/fixture evidence. It remains non-DB and synthetic-provider scope.

## Static scan results

The scan covered **678** tracked files under `app/`, `lib/`, `db`, `tests`, and `scripts`.

### Exact canon fixture scan

Exact canonical fixture phrases scanned had **zero total hits**. In particular, no exact 1,000-rows-replayed-twice / 1,000-unique-eligible acceptance evidence and no exact failure-matrix evidence was found.

### Semantic and co-occurrence scan

Relevant results:

- Shared-adapter-contract co-occurrence (`cursor`, `idempotency`, `control totals`, `reconcile`, `health`) existed in exactly three files: `lib/integrations/contract-runner.ts`, `lib/integrations/mock-providers.ts`, and `tests/unit/integration-provider-contracts.test.ts`.
- Full authority failure-matrix co-occurrence (pagination, rate limit, late correction, credential revocation, unmapped driver, inconsistent odometer) existed in **zero files**.
- Provider-inventory co-occurrence across Datatruck/ELD/accounting/fuel/repair/insurance/bank/load/FMCSA existed only in `scripts/seed.ts`.
- Zero semantic hits remained for `credential revocation`, `unmapped driver`, `inconsistent odometer`, `stale flag(s)`, `late correction`, `snapshot_cursor_backfill`, `read-only by default`, `no forced joins`, and `production approved`.
- `provider outage` has hits only in synthetic performance-seed outage/exclusion data, not integration-authority outage state machinery.
- `odometer` appears in vehicle/telematics contexts, but no inconsistent-odometer integration validation was found.
- `unmapped contractor` exists in Datatruck CSV import fail-closed logic, but the canonical matrix also requires unmapped-driver handling and no `unmapped driver` implementation hit was found.

### Expected adjacent implementation surfaces — all present

All expected needles were present after correction of scanner mistakes; missing expected needle count is zero. Confirmed surfaces include:

1. `lib/integrations/contracts.ts` — provider-neutral envelope, revision identifier, payload hash, cursor/control-total request fields, idempotency-required capability, production activation/writeback defaults false.
2. `lib/integrations/mock-providers.ts` — cursor pagination, invalid cursor rejection, control totals, reconciliation projections, health/mock boundary.
3. `lib/integrations/idempotency.ts` — exclusive execution, request-hash key-conflict fail-closed behavior, retryable-failure non-caching.
4. `lib/integrations/retry.ts` / `retry-executor.ts` — bounded attempts, exponential backoff, provider retry delay handling.
5. `lib/integrations/csv.ts` — revision-qualified identity key, duplicate header and row validation, control totals.
6. `lib/integrations/datatruck-import.ts` — duplicate row/revision detection within file and across earlier batches, control-total equality, immutable revision-lineage unsupported fail-closed path, unmapped contractor/truck fail-closed handling.
7. `db/migrations/0001_foundation.sql`, `0014_integration_file_replay_protection.sql`, and `0060_integration_infrastructure_security_hardening.sql` — import batch/row schema, correction lineage fields, exact-file replay protection, production-writeback disabled constraint, credential-reference format constraint, and entity mappings.
8. `scripts/seed.ts` — broad provider inventory rows, several marked adapter-interface-only with no live connection configured.
9. `app/(authenticated)/integrations/page.tsx` — operator inventory display of integration connection state/capabilities.
10. Focused reconciliation and contract tests — negative duplicate/ambiguity/hash/count/retry controls.

## Provider coverage finding

The implementation has a meaningful provider-neutral mock adapter framework for a subset of provider types, plus Datatruck CSV import machinery. However, provider coverage is not uniform in the canonical sense:

- some provider systems are implemented as synthetic adapters;
- several high-risk systems exist only as adapter-interface metadata in seed data, including bank/repair/insurance-adjacent connectivity;
- no load-board adapter implementation evidence was found;
- Datatruck is file/CSV ingestion rather than the same cursor/provider API path;
- DB-backed import lineage and replay protections exist statically but were not executed locally.

This is a partial architecture, not completed uniform integration authority across every system capable of changing ledger or compliance truth.

## Verdicts

| verification item | Dana verdict | basis / boundary |
|---|---|---|
| Shared provider-neutral contract primitives | **PASS — narrow pure/synthetic scope** | Contracts, envelopes, revision identity, payload hashes, control totals, cursor fields, idempotency, retry, reconciliation, and health boundaries are implemented and executed in mock scope. |
| Cursor pagination without loss/duplication | **PASS — narrow synthetic adapter scope** | Exact 1,000-row page shape and unique identity execution passed. Not DB ingestion or live-provider proof. |
| Operation-level idempotent replay | **PASS — narrow synthetic adapter scope** | Identical key replay did not re-execute and returned byte-identical result. Key-conflict behavior covered by tests. |
| Retry/rate-limit behavior | **PASS — adjacent narrow pure scope** | Retry-after and exact exponential backoff executed through injected sleeper. This is not a provider-specific rate-limit policy matrix. |
| Revision/late-correction detection | **PARTIAL** | Revision-qualified identity and stale revision mismatch machinery execute. Full governed late-correction lineage/backfill correction lifecycle is not evidenced. |
| Duplicate ambiguity controls | **PASS — narrow reconciliation scope** | Duplicate projection/provider states explicitly detected; ambiguous identities excluded from misleading pairwise comparisons. |
| Control totals | **PASS — narrow synthetic reconciliation scope** | Count/hash mismatch execution passed; reconciliation did not mutate provider state. |
| Mock-only / no-production-activation boundary | **PASS — narrow static+mock execution** | Production/staging mock health disabled; activation/writeback false by construction in the tested adapter. |
| Canonical 1,000-row full ingestion replay acceptance | **FAIL — exact acceptance evidence absent** | Exact fixture scan zero; executed probe is a narrower synthetic adapter replay and not full governed ingestion. |
| Uniform authority across all ledger/compliance-changing systems | **FAIL — incomplete coverage** | Several providers are adapter-interface-only; no load-board implementation; Datatruck path differs; no evidence that all systems share one completed governed ingestion authority. |
| Credential revocation handling | **FAIL — evidence gap** | Zero exact/semantic implementation hits. |
| Unmapped-driver handling | **FAIL — evidence gap** | Unmapped contractor/truck fail-closed handling exists in Datatruck, but no unmapped-driver implementation hit. |
| Inconsistent-odometer validation | **FAIL — evidence gap** | Odometer terms exist in unrelated vehicle/telematics contexts; no integration validation hit. |
| Provider outage stale-source flags | **FAIL — evidence gap** | Performance seed contains synthetic outage exclusion data, but no integration authority stale-source flag machinery was found. |
| Backfill/overlapping-window governance | **FAIL — evidence gap / incomplete** | `backfill` hits are unrelated migration/financial lineage uses; no integration snapshot/cursor/backfill matrix found. |
| DB-backed import replay/RLS/runtime behavior | **INCONCLUSIVE** | Strong static migrations/tests exist, but Dana cannot execute DB locally. No runtime verdict claimed. |

## Correction/refinement to prior Dana findings

The integration framework is stronger than a simple “small-scale mock-only” dismissal: there is real shared contract machinery, extensive negative reconciliation coverage, idempotency key-conflict fail-closed behavior, exact file replay protection schema, and useful fail-closed Datatruck validation. However, it still does not meet the full CO04 canon acceptance because provider coverage is incomplete, several matrix cases are absent, and DB/live ingestion behavior is unexecuted.

## Highest-value next verification target

When a valid scratch/heavy-validation estate exists, execute the full DB-backed ingestion matrix:

1. exact-file replay protection across organization/provider/environment/file hash;
2. duplicate external record/revision rows rejected or controlled through sanctioned lineage;
3. correction lineage accepted only through approved immutable revision support;
4. unmapped contractor/truck/driver fail-closed paths;
5. import control totals matching validated row payload exactly;
6. RLS and actor attribution on integration import batches/rows;
7. provider outage/credential revocation/stale-source behavior once implementing surfaces exist.

Separately, product implementation work is required before canon verification can close the missing credential-revocation, unmapped-driver, inconsistent-odometer, stale-source, backfill/overlap, and uniform provider-coverage gaps. Dana does not perform or propose landing that work under the freeze.

## Non-claims

1. No production readiness, certification, deployment, activation, or pinned binding-run claim.
2. No live-provider connectivity claim.
3. No DB-backed ingestion/runtime claim.
4. No claim that synthetic adapter replay is the full canonical integration acceptance.
5. No confidential CO source text is republished here.
