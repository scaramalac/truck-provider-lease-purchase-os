# Fixture-isolation debt — defect-class enumeration for the mandatory post-pin workstream
**Date:** 2026-12-20 · **Lane:** code-health · **Input to:** CTO serial-binding adjudication R2 (post-pin fixture-isolation repair workstream) — ex-ante scan, zero canon bytes touched

## Scan method

First-pass mechanical scan of `tests/unit/**` (165 test files): regex-extracted `select … from <table> … limit 1` patterns, then filtered to files whose limit-1 selections touch **shared seeded tables** (contractors, users, equipment_units, program_options, business_config_versions, organizations, price_versions). Honest scope note: this is a deliberately inclusive superset — the true interference surface requires both shared-row selection AND parallel-write sensitivity of downstream assertions; refinement is the workstream's job, not this scan's.

## Results

**17 files** select shared seeded rows via limit-1, carrying **120 limit-1 queries** in total. CTO's F5 estimate ("10+ test files") confirmed and refined. The full inventory:

| File | limit-1 count | Shared seeded tables touched |
|---|---|---|
| database-foundation.test.ts | 41 | business_config_versions, equipment_units, ledger_accounts, legal_entities, program_options (+accounting_periods) |
| contract-generation.test.ts | 19 | contractors, equipment_units, organizations, program_options, users (+others) |
| lifecycle.test.ts | 8 | business_config_versions, contractors, organizations |
| legal-workflow-persistence.test.ts | 6 | contractors (+contract_instances) |
| lifecycle-state-idempotency.test.ts | 5 | equipment_units (+contract_instances, workflow state) |
| legal-signature-fixture.ts ⚠ fixture infra | 6 | contractors, equipment_units, program_options, users |
| performance-pipeline.test.ts | 6 | contractors (+settlement state) |
| rob-validation-guards.test.ts | 5 | contractors, legal_entities (+others) |
| rob-validation-guards-hardening.test.ts | 5 | contractors, legal_entities (+others) |
| lifecycle-state-idempotency / evidence / upload / others (8 files) | 1-4 each | contractors, users, organizations predominantly |

## Structural observations the enumeration adds beyond F5

1. **Fixture infrastructure concentrates the hazard**: `legal-signature-fixture.ts` and `helpers.ts` are not test files — they are shared fixture *infrastructure* consumed by many test files. Repairing isolation at the fixture-helper level fixes whole consumer families at once; the workstream should start there, not in the leaf test files. The 17-file count understates consumer count: every consumer of these helpers inherits the shared-row pattern transitively.
2. **The canonical smoking-gun pattern is `order by created_at limit 1`** (visible at legal-signature-fixture.ts: contractor/tractor/trailer/program all selected this way) — deterministic-first-row selection means every parallel consumer gets the *same* row, maximizing write-collision probability. Random or hash-distributed selection would already reduce collision rates but is not a correctness repair; only per-file row provisioning (or org-parallelism isolation) is.
3. **Two severity tiers visible already**: (a) files whose assertions read back state written against the shared row (the interference-sensitive class — signature/lifecycle/workflow files, matching exactly the suites that flaked in the parallel runs: rob-validation-guards, contract-generation, signature-webhook, legal-lifecycle, purchase-payment); (b) files using limit-1 for schema/structural verification only (database-foundation's 41 — lower hazard). Tier (a) is the repair-priority subset.
4. **Empirical confirmation available**: the four parallel-flake suites named in the adjudication F2 all appear in this scan's inventory — convergent detection between the failure record and the static pattern, non-vacuous cross-validation of both.

## Non-blocking registration

Per R2 this debt does not block the pin and this scan changes nothing about that: zero product-defect evidence anywhere in the class. The scan exists so the post-pin workstream opens with a map instead of a search. When the pin lands and the workstream activates, this lane can extend the enumeration to per-file consumer-graph depth and assertion-sensitivity classification if useful.
