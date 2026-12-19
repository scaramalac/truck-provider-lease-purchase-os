# Lane Evidence — Shared Approval-Event Primitive Supporting-Control Repair

**Date:** 2026-12-18
**Lane:** technical-writer
**Cycle:** 42
**Row:** supporting control — Shared approval-event primitive
**Classification:** not applicable (supporting-control rows carry no CSV classification; totals unchanged)

## Scope

Single-row documentation-truth repair of the "Shared approval-event primitive" supporting-control row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` — the final unrepaired row in the matrix. Supporting rows have no `P11-*` CSV counterpart, so the CSV is untouched. No product, test, script, migration, legal-package, or docs/evidence files were modified.

## Audit basis

- `db/migrations/0144_evidence_approval_primitives.sql`: `approval_events` typed subjects/scopes, ten-value event-type enum, payload-hash/idempotency-key format checks, decision-reason requirement for review/decision/correction events, append-only trigger.
- `db/migrations/0149_approval_exact_stage_lineage.sql` (corrected by `0150`): exact stage lineage — prepared/submitted cannot reference priors; review requires exact prepared/submitted lineage by an actor distinct from the preparer; decisions require exact review lineage by actors distinct from both reviewer and preparer; posting/verification requires exact approval lineage; correction/reversal must reference approved/verified/posted events; supersession requires decided/posted events; high-impact approvals require typed evidence.
- `db/migrations/0152_evidence_rls_approval_chain_serialization.sql`: `approval_events_single_root_idx` (one root per subject/scope) and `approval_events_prior_event_consumed_idx` (one consuming child per prior event) — chains cannot branch under concurrency; actor-isolation RLS policies close the contractor OR-bypass.
- Adoption inventory verified by exact call sites: `lib/actions/ancillary.ts` (2 sites), `lib/actions/settlements.ts` (3 sites including legacy classification confirmation at lines 681/706), `lib/integrations/datatruck-import.ts` (submitted/reviewed lifecycle at lines 422/499). No legal-workflow/dispute adoption exists.

## Corrections applied

1. Replaced the compressed feature list with exact enforcement semantics: stage-by-stage lineage rules, dual actor-distinctness (preparer and reviewer), supersession lineage, decision-reason requirements.
2. Documented the migration `0152` chain-serialization uniqueness machinery (single-root and consumed-prior indexes) and contractor OR-bypass closure.
3. Named exact migration layers (`0144`, `0146`, `0149`, `0150`, `0152`) instead of undifferentiated primitives.
4. Named the concrete adoption inventory with exact modules and named the missing legal-workflow/broader-domain adoption evidence explicitly.
5. Refined final status wording accordingly; adoption claims verified accurate and preserved.

## Validation

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50…`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals unchanged.
- Matrix uniform CRLF, zero lone LF/CR, zero trailing whitespace; diff confined to the one supporting row.

## CTO canon read this cycle

`vpk-v4-scope-adjudication-2026-12-19.md` — binding-run verification pack scope; does not affect these documentation facts. Intervening integration movement was lane-evidence-only (`non_lane_count: 0`).

## Milestone

With this row, all 37 main requirement rows and all 3 supporting-control rows in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` have completed the reconciliation pass. Subsequent cycles shift to drift re-verification: auditing rows against continuing implementation evolution and repairing any regression or newly merged drift.
