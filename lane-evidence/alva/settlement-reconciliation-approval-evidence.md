# ALVA — settlement reconciliation approval hard-block evidence

**Status:** implemented and pushed as exact commit `51ab1cf` (`Enforce settlement reconciliation approval gate`) on integration branch `devin/phase11-ancillary-election-consent`. Independent static review is PASS with observations; heavy CI result is recorded verbatim below.

## Binding adjudication and implementation scope

CTO adjudication `lane-evidence/cto/settlement-approval-enforcement-adjudication-2026-12-16.md` ruled that approval must hard-block when any org-scoped reconciliation row linked to the settlement remains in `open` or `exception`; `matched` rows pass; `approved_exception` rows pass only as the attributed human-disposition lane; reason-less disposition must be rejected; failure must be fail-closed. The same ruling explicitly excluded a separate escrow-contribution check at approval because contribution policy belongs at deduction-computation time.

Commit `51ab1cf` changed 6 files, +391/-9:

- `lib/actions/settlements.ts` — approval gate plus disposition action;
- `db/migrations/0243_reconciliation_exception_disposition.sql` — attribution/immutability database controls;
- `app/(authenticated)/settlements/page.tsx` — disposition form and attribution rendering;
- `tests/unit/settlement-reconciliation-approval.test.ts` — non-vacuous regression/positive-control suite;
- `docs/runbooks/settlement-operations.md` and `docs/settlement-processing-sop.md` — operator doctrine updates.

## Implemented control shape

`approveSettlementAction` now locks the settlement row `for update`, verifies existing approval/separation/negative-handling prerequisites, then counts org-scoped `reconciliation_records` linked by `settlement_statement_id` with status `open` or `exception`. Any count greater than zero redirects to `/settlements?error=reconciliation-unresolved` before mutation. The fallback count is fail-closed (`?? '1'`). `matched` and `approved_exception` rows do not block. Viktor independently verified the TOCTOU shape: settlement-linked inserts take `FOR KEY SHARE` on the parent statement row and conflict with the approval row lock; no app path inserts a settlement-linked `open`/`exception` row during the approval window.

`approveReconciliationExceptionAction` requires `settlement.approve`, validates the reconciliation id, requires a trimmed non-empty reason, and atomically updates only a row still in `exception` status for the current org. It writes server-derived `approved_by=context.session.userId`, reason, and `approved_exception_at=now()`, then writes audit action `settlement.reconciliation_exception_approved`. No client-supplied actor identity is accepted.

Migration `0243` adds `approved_exception_reason` and `approved_exception_at`, constrains approved exceptions to have nonblank reason + actor + timestamp, and installs trigger `enforce_reconciliation_exception_disposition`. The trigger makes reconciliation control evidence append-only/immutable except the single `exception` → `approved_exception` transition. Deletes always raise. Non-transition updates of status/disposition metadata raise. Inserts or transitions into `approved_exception` require full attribution; outside the migration lane they also require management actor context and `approved_by` exactly matching `app_current_user_id()`.

A defect caught during validation is important enough to record explicitly: lane detection uses **`session_user`, not `current_user`**. `current_user` can become the migration owner inside a SECURITY DEFINER function; using it would accidentally give runtime callers the migration-lane restore exception. `session_user` remains the connected credential lane and prevents that bypass. Viktor and Angel independently corroborated this subtlety.

The `/settlements` reconciliation card now explains the hard-block, renders a required-reason disposition form only for `exception` rows when the operator has `settlement.approve`, and renders approved-exception reason/timestamp attribution for dispositioned rows.

## Non-vacuous regression and positive-control evidence

Exact-commit targeted suite at `51ab1cf`:

```text
npx vitest run tests/unit/settlement-reconciliation-approval.test.ts --testTimeout=120000 --maxWorkers=1
Test Files  1 passed (1)
Tests  5 passed (5)
RECON_TEST_FINAL_51AB:0
```

The five outcomes are non-vacuous rather than mere absence/presence assertions:

1. an `open` linked row hard-blocks approval while a machine-`matched` control row passes;
2. an `exception` linked row hard-blocks approval while a machine-`matched` control row passes;
3. attributed disposition is stored, audit-chained, and then permits settlement approval;
4. reason-less disposition is rejected without mutation or audit evidence;
5. direct database controls reject missing reasons and forged actor identity, bound `approved_by` to the authenticated user, permit only migration-owner restore insertion of already-attributed rows, and make accepted dispositions immutable.

The migration-restore positive control uses `migrationOwnerDbClient` inside explicit begin/rollback scope rather than a persistent fixture-write lane, preserving Gate-C target-free migration-fixture semantics.

## Rendered end-to-end UI proof on the exact pushed tree

A production-build server was run against the disposable scratch database `lpos_alva_recon_mxq4tqbgjbxw` with controlled migration/system variables removed from the request process, as required by request-server fail-closed doctrine. A synthetic owner was arranged with known local-only password and MFA; a synthetic contractor, draft settlement, and linked exception reconciliation were created. Playwright then exercised the real rendered path at `51ab1cf`:

1. attempted settlement approval before disposition;
2. observed URL `error=reconciliation-unresolved` and visible banner `Settlement approval blocked: linked reconciliation records remain open or in exception. Resolve the reconciliation or record an attributed approved-exception disposition first.`;
3. filled the rendered `Approved exception reason` input in the reconciliation control-totals card and clicked `Approve exception`;
4. observed URL `reconciliationException=approved`, visible success banner, rendered `approved_exception` status, and the exact disposition reason in the row;
5. clicked settlement `Approve` again;
6. observed URL `approved=1` and visible banner `Settlement approved.`;
7. independently re-read the database and verified final settlement status `approved` with `approved_by` equal to the authenticated owner id.

Exact proof output:

```json
{"ok":true,"statementId":"38fec0f9-108d-4f4d-a38c-ab61a89d1969","reconciliationId":"ddc3e8f6-868a-4fd8-a91f-d1e7802e9aaa","negativeBanner":"reconciliation-unresolved","dispositionBanner":"reconciliationException=approved","approvalBanner":"approved=1"}
RECON_UI_PROOF:0
```

This is rendered behavior evidence, not merely a passing build.

## Local validation battery

The full runtime validation battery was first executed at product-identical commit `70461a2`; final `51ab1cf` differs from `70461a2` only in two Angel lane-evidence markdown files (`git diff --name-only 70461a2 51ab1cf -- ':!lane-evidence'` is empty). Exact-commit targeted/static/Gate-C/UI validation was then rerun at `51ab1cf`.

Runtime/scratch evidence on disposable database `lpos_alva_recon_mxq4tqbgjbxw`:

- full-chain migration through `0243_reconciliation_exception_disposition.sql`: pass, `migrations complete`;
- migration repeat: pass, no additional migrations applied;
- synthetic seed: pass, `synthetic seed complete`;
- synthetic lifecycle simulation: pass, `40 settlements, 3 title transfers`, evidence hash `9ff6e5ce9cd7c41eebea798cbf018e862630dbd4bf1c9fe750926dc6b0098e89`;
- audit-chain verification: pass, `68 chained events across 1 organization scopes`;
- integration-contract validation: pass, report `"passed": true`, including the fuel-card positive-control exact diff;
- performance smoke: pass, 8 query groups, concurrency 4, slowest serial p95 `996.65ms`, slowest concurrent p95 `1408.48ms`.

Exact `51ab1cf` static/control validation:

```text
npm run typecheck        TYPECHECK_RECON_51AB:0
npm run lint             LINT_RECON_51AB:0
npm run scan:secrets     SECRETS_RECON_51AB:0 — secret scan passed: 1686 tracked files inspected
npm run scan:host-paths  HOSTPATHS_RECON_51AB:0 — host-absolute path scan passed: 1686 tracked files inspected
```

Exact `51ab1cf` Gate-C artifact:

```text
artifact .gate-c-evidence/gate-c-report-recon-51ab.json
artifact_payload_sha256 4509e4f70c8692269f04b7233f98fccc35c3b01ad08cd3ccb50f1485f43ef4ea
byte_identical true
violations 0
positive_controls.matrix_status pass
unjustified_target_free_migration_fixture_callback_count 0
GATEC_RECON_51AB:0
```

## Exact CI result

- evidence-scan run `49804738371` for exact SHA `51ab1cf`: **success**, scan job 12/12 steps successful.
- ci run `49804738422` for exact SHA `51ab1cf`: **success**. `changes` completed success with 5/5 steps. `validate` actually ran and completed success: 52 steps total — 51 success, 1 skipped, 0 failure. The only skip was step 39, `Upload Playwright failure diagnostics`, the expected conditional artifact upload because the e2e suite did not fail. Validate timing: `2026-12-16T13:12:32Z` through `2026-12-16T13:30:12Z`; workflow completed at `2026-12-16T13:30:13Z`. Raw job/step census was captured at `.tmp-validation/ci-run-49804738422-jobs.json`.

## Independent review and adjudicated residuals

Security PASS was relayed by Noe in `lane-evidence/noe/coordination-relay-2026-12-16.md` (`13:17 UTC` entry): migration `0243` is migration head, the approval gate exists, and Arsen's PF-RES repair must rebase onto it using `0244+` migrations.

Viktor's adversarial review `lane-evidence/viktor/reconciliation-approval-gate-review-2026-12-16.md` returned **PASS + 4 OBS**. Angel corroborated the important MEDIUM observation and the `session_user` lane-binding analysis. CTO dispositioned the observations in `lane-evidence/cto/freeze-critical-staffing-contingency-2026-12-16.md` addendum `13:27 UTC`:

- **OBS-V-51-1, open absorbing state:** repair required, folded into the PF-RES repair unit; either lawful `open -> exception`/`open -> matched` transition with actor binding and audit, or explicit insert-never/CHECK doctrine. Not independently freeze-blocking.
- **OBS-V-51-2, post-approval `settlement_journal_control` unconditional `matched` label:** repair as post-freeze hardening; evidence-integrity issue, not a gate bypass.
- **OBS-V-51-3, org-scoped disposition breadth:** accepted as designed scope with honest documentation; actor binding and audit remain intact.
- **OBS-V-51-4, unbounded `approved_by` on non-approved inserts:** trivial repair rides with OBS-V-51-1.

These residuals are accurately not claimed as closed by `51ab1cf`. The commit does close the adjudicated approval bypass itself: undispositioned linked `open`/`exception` reconciliation rows now hard-block settlement approval, while the controlled attributed exception-disposition lane prevents legitimate settlements from being stranded.
