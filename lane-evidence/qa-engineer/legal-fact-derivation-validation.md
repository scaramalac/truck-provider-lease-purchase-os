# Legal fact derivation and provenance validation

Timestamp: 2026-12-16T13:37:00Z
Item: 2, area 6 (authoritative legal transaction fact derivation/provenance)
Validation integration base after final rebase: `b7d7f61a5af4d98f8263a8028e0131f42ae04e98`

## Added coverage

`tests/unit/legal-fact-derivation.test.ts` adds 5 direct derivation boundary tests with 19 static assertion expressions. Test-file working-tree sha256: `3c21d359880de42daab6cd9a9e1bcfa6211bfb3dc0aee12282e2e8efa202f05a`; 34,587 bytes; 549 lines. The suite covers:

1. Complete accelerated Equipment Group transaction derivation with exact facts and all 16 provenance tuples: latest application wins; `individual` regex classification; latest contract wins over an older walkaway contract; payload transaction type wins over the contract column; Equipment Group in-house financing maps to Equipment Group ownership; mixed true/false reserve elections are preserved; explicit Illinois jurisdiction wins over Indiana governing law; service elections are sorted and restricted to affirmative pending/active rows; lifecycle aliases, direct events, case/space/hyphen normalization, unmapped-event dropping, deduplication, and first-mapped ordering are exact; `missingSources` is exactly empty.
2. Driver-count boundary inside that complete matrix: one active plus one terminated driver produces `multi_driver` even with an inactive driver present, pinning the implementation's exact `status <> 'inactive'` count rather than a stricter active-only interpretation.
3. Walkaway third-party transaction derivation with exact facts and all 16 provenance tuples: business fallback classification, one non-inactive driver as `single_driver`, payload walkaway precedence, independent financing provider mapping, all-false reserve booleans preserved because the snapshot object exists, Indiana governing-law fallback, and authoritative empty optional-service/trigger arrays.
4. Missing transaction-input row behavior with exact object/missing-source/provenance assertions: the contract `transaction_type` fallback is still treated as a carrier equipment transaction, raw unmapped `equipment_purchase` is recorded as the `equipmentTransactionType` provenance value even though no typed fact is set, ownership becomes `none`, no walkaway or financing facts are set, and missing sources are exactly ordered as approved program, financing/ownership, reserve snapshot, then transaction jurisdiction.
5. Jurisdiction boundary matrix: unrecognized `Missouri` normalizes to `other`; an empty-string jurisdiction is still a string and therefore blocks the Indiana governing-law fallback, producing exactly `['transaction jurisdiction']` and no jurisdiction provenance tuple.
6. Driver-query failure and no-contract minimum derivation through a controlled query stub: driver-count rejection is swallowed as zero active drivers, yielding `single_driver`; missing application/contract sources are exact; optional services and trigger events remain authoritative empty arrays; exact four-tuple minimum provenance is asserted.

Fixture arrangement is isolated by unique synthetic organization/contractor/service keys. Positive ancillary elections required by the service-selection matrix are arranged through the canonical exact-terms consent helper logic using the seeded synthetic user identity, exact canonical payload/hash/content, direct contractor-context evidence insertion, and top-level transaction boundaries. This test does not mutate or depend on production-like data.

## Validation results

Validation subject: QA lane commit rebased directly onto integration base `b7d7f61a5af4d98f8263a8028e0131f42ae04e98`; host `win32`; Node `v24.15.0`; local synthetic PostgreSQL database `lease_purchase_os_qa3` migrated through `0243_reconciliation_exception_disposition.sql` and seeded with synthetic seed data. Database-backed tests ran with the documented non-committed local runtime-URL shim because this workstation cannot provision the canonical CI runtime roles/passwords. CI remains the exact least-privilege runtime-lane gate.

- `NODE_OPTIONS="--require C:/Users/scara/AppData/Local/Temp/qa-pg-runtime-rewrite.js" npx vitest run tests/unit/legal-fact-derivation.test.ts --reporter=verbose --pool=threads` — exit 0; execution witness: 1 test file passed, 5/5 tests passed, duration 4.98s after the final rebase and 0243 migration.
- `npm run typecheck` — exit 0.
- `npx eslint tests/unit/legal-fact-derivation.test.ts` — exit 0.
- Gate-C repository evaluator plus positive controls — exit 0; execution witness: 0 repository violations, positive controls passed, 59 controls evaluated, runtime exact-target access count 12/12 approved. The new file adds no direct migration-owner fixture callback and no direct exact-target arrangement access, so no new Gate-C registration was required.
- `npm run scan:secrets` — exit 0 after the final rebase; execution witness: 1,691 tracked files inspected.
- `npm run scan:host-paths` — exit 0 after the final rebase; execution witness: 1,691 tracked files inspected.
- `npm run scan:ci-concurrency` — exit 0 after the final rebase; execution witness: push concurrency remains per-SHA with push cancellation disabled.
- Paired regression `tests/unit/legal-workflow-persistence.test.ts` — 7/8 tests passed. The remaining contractor database-context mutation denial test resolved rather than rejecting only under the local shim: the shim maps the contractor runtime role to the migration-owner login, which bypasses the exact least-privilege contractor runtime posture. This is a known local-harness caveat, not evidence of application behavior; the exact least-privilege denial remains a CI/runtime-lane concern.

## Synthetic-input boundary

All arranged organizations, contractors, applications, drivers, programs, contracts, service catalog rows, elections, consent evidence, and lifecycle events use unique synthetic names and vendor-neutral keys. No production identifiers, contractor data, vendor-specific identifiers, credentials, or real customer rows are used.
