# ALVA — queue item 3 evidence: reconciliation edge-case hardening

**Scope:** fuel/TMS/e-signature reconciliation edge cases, Datatruck CSV/import state edges, cross-provider identity confusion, control totals, partial windows, out-of-order records, malformed rows, duplicate identities, and fail-closed state transitions. All provider behavior remains synthetic/mock-only and read-only; no live-provider or production-writeback claim is made.

## Failing-before controls

The new controls were run against the pre-fix implementation and failed for the intended reasons:

- `tests/unit/integration-reconciliation-edge-cases.test.ts`: exit `1`; duplicate CSV headers were silently accepted, contradictory e-signature composite identifiers produced only a hash diff rather than an identity conflict, and duplicate provider envelopes were not detected (`item3-failing-before.log`).
- TMS projection controls: exit `1`; missing revision/amount/load/dispatch/contractor linkage reconciled as `matched=true`, wrong dispatch/contractor grain reconciled as `matched=true`, duplicate local/provider settlement identities were first-match ambiguous or silent, and malformed rows were silently dropped (`item3-tms-failing-before.log`).
- Datatruck state-machine control against the pre-fix `lib/integrations/datatruck-import.ts`: exit `1`; review before processing resolved as `{ status: 'reviewed' }` instead of rejecting (`item3-state-failing-before.log`).
- Post-rebase consent-state controls against upstream `1661705`: exit `1`; signed evidence with `consentAction='granted'` but missing intent evidence reconciled `matched=true`, and signed evidence with unrecognized non-granted `consentAction='revoked'` also reconciled `matched=true` (`item3-consent-null-before.log`, `item3-consent-edge-before.log`).

The validation-failed `needs_review` probe initially used the wrong expected error; the actual pre-existing machine behavior already threw `Import cannot be approved until validation and duplicate exceptions are resolved`. The final test now pins that fail-closed behavior rather than claiming a new implementation gap.

## Implemented closure

- CSV: duplicate header names now throw `Malformed CSV: duplicate header ...` instead of being collapsed by object construction.
- Datatruck import state machine:
  - processing an `imported` or `approved` batch is an exact `duplicate` replay, not re-execution;
  - unprocessable statuses reject before mutation;
  - review and approval require a processed batch (`imported` or already `approved`), closing vacuous review/approval before content exists;
  - database-backed coverage proves processed master-data-only approval remains valid after processing.
- Electronic-signature reconciliation:
  - matching requires compatible composite identity across provider envelope id, signature envelope id, and document instance id;
  - shared but contradictory identity produces an explicit conflict diff;
  - duplicate provider envelope states competing for one legal document state produce an explicit diff;
  - signed evidence additionally requires exact `granted` consent and boolean-true affirmative intent, matching the migration `0224` signing gate; null intent and every non-`granted` action fail closed as read-only differences.
- TMS settlement reconciliation:
  - revision, integer-cent amount, load, dispatch, and contractor identity are compared exactly;
  - missing linkage fields fail closed as differences rather than null-skipping;
  - malformed projection rows are explicit differences;
  - duplicate local projection identities and duplicate provider settlement-export identities are explicit differences;
  - upstream `e8a0c6e` control-total merge and amount fail-closed behavior is preserved.
- Cross-provider fuel/TMS identity confusion is pinned: a Datatruck contractor id cannot satisfy a fuel-card cardholder linkage, and a fuel-card cardholder id cannot satisfy a TMS contractor linkage.

## Passing-after validation

Exact local development validation after the fix:

```text
npm test -- tests/unit/integration-reconciliation-edge-cases.test.ts tests/unit/datatruck-import-state.test.ts tests/unit/tms-settlement-import-reconciliation.test.ts tests/unit/integration-provider-contracts.test.ts tests/unit/integration-contract-runner.test.ts tests/unit/datatruck-csv.test.ts
Test Files  6 passed (6)
Tests  89 passed (89)
EXIT:0
```

```text
eslint changed files: ESLINT_EXIT:0
npm run typecheck: TYPECHECK_EXIT:0
npm run validate:integration-contracts: INTEGRATION_EXIT:0; report "passed": true
npm run scan:secrets: EXIT:0; secret scan passed: 1118 tracked files inspected
npm run build: EXIT:0
npm run lint: EXIT:0
```

The integration contract runner continues to prove the queue-item-1 fuel positive control exactly: `fuel transaction fuel-phase14-transaction-unlinked-001 missing signed affirmative election linkage`.

A full local `npm test` attempt was not used as evidence because this lane's long-lived Windows development database is not a fresh CI-equivalent database and the run was already showing unrelated state-dependent failures in other lanes' suites. The authoritative full battery must be the exact-commit CI `validate` job after push; do not treat this local evidence file as a substitute for that CI run.

## Authoritative CI closeout added after push monitoring

The exact-push CI run `49698948287` for item-3 tip `5d11696` did **not** execute the validation jobs. GitHub marked the run `completed/cancelled`; the jobs API returned no validate-job census because the branch advanced before job startup. That cancellation is not evidence of a green validation run and is not treated as such here.

The item-3 commits are ancestors of later integrated tip `7230d55` (`git merge-base --is-ancestor 5d11696 7230d55` exits `0`). Authoritative heavy validation for the integrated tree containing them is CI run `49734392939`:

- run `49734392939`, SHA `7230d55`, conclusion `success`;
- `changes` job success, 5/5 steps;
- `validate` job success, 46 steps total — 45 success, 1 skipped, 0 failure;
- the only skipped step was the expected conditional `Upload Playwright failure diagnostics` artifact step because the Playwright suite did not fail;
- validate duration `2026-12-16T06:23:28Z` through `2026-12-16T06:40:42Z`.

Thus the exact item-3 push's own CI run is accurately recorded as cancelled-before-validation, while the complete integrated descendant tree containing the item-3 implementation passed the authoritative heavy CI battery. Raw API job/step census artifacts were captured locally at `.tmp-validation/ci-run-49698948287-jobs.json` and `.tmp-validation/ci-run-49734392939-jobs.json`.
