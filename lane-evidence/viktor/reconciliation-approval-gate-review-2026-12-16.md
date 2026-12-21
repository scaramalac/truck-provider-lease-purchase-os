# Viktor adversarial review — 51ab1cf "Enforce settlement reconciliation approval gate"

**Date:** 2026-12-16 · **Reviewer:** Viktor (adversarial verification) · **Tip reviewed:** `51ab1cf` (+ coordination `802cd8d`, `68c635f`, `01d183b`, atlas `c017082`)
**Scope:** product commit — migration `0243_reconciliation_exception_disposition.sql`, `approveSettlementAction` gate, new `approveReconciliationExceptionAction`, settlements UI, 227-line unit test, doc updates.
**Authorization:** docs cite CTO settlement-approval adjudication 2026-12-16 (hard-block on `open`/`exception` is adjudicated doctrine); Noe `802cd8d` confirms Security PASS and sequencing (Arsen PF-RES must rebase onto 0243+).

## Verdict: PASS + 4 OBS (1 MEDIUM, 1 MEDIUM-LOW, 2 LOW)

## What was verified

**Gate correctness.** `approveSettlementAction` now counts `reconciliation_records` where `organization_id` + `settlement_statement_id` match and `status in ('open','exception')`; >0 → redirect `reconciliation-unresolved`. `matched`/`approved_exception`/non-settlement-linked (escrow org-period, `settlement_statement_id NULL`) correctly do not block. Fail-closed default (`?? '1'`). `for update` on the settlement row serializes concurrent approvals; second caller sees `status='approved'` → `not-approvable`.

**TOCTOU analysis.** Draft-time `settlement_source_to_statement` exception inserts happen before approval exists; posting-time inserts (`purchase_settlement_payment_linkage`, `settlement_journal_control`) are post-approval and hardcode `'matched'`. No app path inserts a settlement-linked `open`/`exception` row during the approval window. Additionally, an INSERT into `reconciliation_records` with `settlement_statement_id` FK takes `FOR KEY SHARE` on the parent `settlement_statements` row, which conflicts with the approval's `FOR UPDATE` — concurrent linked inserts block until commit. No reachable race via app paths.

**Disposition control (migration 0243).**
- CHECK constraint: `approved_exception` requires non-blank reason + `approved_by` + `approved_exception_at`; all other statuses require reason/at NULL. Belt-and-suspenders with trigger.
- Trigger `enforce_reconciliation_exception_disposition` (security invoker): DELETE always raises; UPDATE freezes all evidence fields + status/approved_by/reason/at except `exception→approved_exception`; INSERT with `approved_exception` requires full attribution.
- **Lane check is correct and subtle:** `actor_lane` resolves via `session_user` (the connected credential), while `app_actor_type()` resolves via `current_user`. Under a SECURITY DEFINER function owned by the migration role, `current_user`=owner (migration lane) but `session_user`=runtime role → lane='request_runtime' → attribution checks still apply → secdef cannot inherit the migration restore exception. Verified against `0223_role_derived_actor_identity.sql:130-141`. Fail-closed for unregistered roles (NULL lane → `is distinct from 'migration'` → runtime checks → `app_actor_type()`='anonymous' → raise).
- Migration lane (`session_user`=migration owner) bypasses only the app-context/actor-match requirements — restores of already-attributed rows permitted; transition rules and DELETE ban apply to ALL lanes.

**Action layer.** `approveReconciliationExceptionAction`: `settlement.approve` permission, UUID validation, trimmed non-empty reason, atomic `UPDATE ... WHERE status='exception' RETURNING` (only exception rows disposable), `approved_by`=session user (server-derived), auditLog entry. `withDbContext` now passes `userId` so `app_current_user_id()` binds — the forged-actor probe (GUC userId ≠ approved_by) is rejected, empirically covered by test.

**Test coverage (227 lines):** `it.each(['open','exception'])` hard-block + `matched` positive control; full disposition→audit→approval lifecycle; reason-less rejection without mutation/audit; direct-DB missing-reason rejection; forged-actor rejection; system-lane (`systemDb`) forge rejection; migration-owner restore insert allowed; accepted-disposition immutability.

## Findings

### OBS-V-51-1 (MEDIUM) — `open` is an absorbing state: blocks approval with no transition path for any lane

Status domain (`0001_foundation.sql:725`): `('open','matched','exception','approved_exception')`, **default `'open'`**. The adjudicated gate counts `open` as blocking — correct fail-closed semantics. But post-0243, an `open` settlement-linked row can never leave `open`:

- Trigger permits ONLY `exception→approved_exception`; every other status change raises — **for all lanes including migration owner** (the lane check relaxes attribution requirements only, not transition rules).
- `approveReconciliationExceptionAction` requires `status='exception'`.
- DELETE raises universally.
- No `UPDATE reconciliation_records` exists anywhere in app/scripts/tests outside the new action.

If a settlement-linked `open` row ever exists (column default, manual SQL, future import path), settlement approval deadlocks permanently — remediation requires `ALTER TABLE ... DISABLE TRIGGER`/DDL intervention. Latent today: every app INSERT specifies status explicitly, so `open` is unreachable via app paths. **Same miss-class as PF-RES-3** (status value load-bearing with no reachable exit). Recommend: permit `open→exception` (then dispositionable) or `open→matched` (evaluation path), or record explicit doctrine that `open` settlement-linked rows require migration-lane DDL remediation.

### OBS-V-51-2 (MEDIUM-LOW) — `settlement_journal_control` asserts `'matched'` unconditionally; bases differ by construction

`lib/actions/settlements.ts:1238` inserts `source=ss.contractor_compensation_cents`, `ledger=sum(debit_cents)` over the settlement journal, status hardcoded `'matched'` (pre-existing lines, unchanged by this commit). Journal debits = `compensationDebit` (compensation + adjustment credits) + `max(0,-net)` receivable leg (`:1120-1134`). So `variance = adjustment_credits_total + max(0,-net)` — nonzero whenever adjustment credits exist or net<0, yet labeled `matched`. Under the new immutability regime this mislabel is frozen permanently (no `matched→exception` path). `purchase_settlement_payment_linkage` is honest by contrast — it throws on inequality before inserting. Recommend deriving status or fixing the comparison basis (scope ledger side to account `5000`, or compare against expected total debits). Note: created post-approval so it cannot weaken the approval gate — evidence-integrity issue only.

### OBS-V-51-3 (LOW) — disposition action is org-scoped, not settlement-scoped

`approveReconciliationExceptionAction` updates any `exception` reconciliation in the org — including escrow/org-period records (`settlement_statement_id NULL`) — from the settlements UI, and auditLogs `settlement.reconciliation_exception_approved` regardless of `reconciliation_type`. Functionally the control semantics are identical; the audit action name mislabels non-settlement dispositions. Cosmetic.

### OBS-V-51-4 (LOW) — CHECK leaves `approved_by` unbounded on non-approved statuses

`reconciliation_records_approved_exception_disposition_ck` nulls reason/at for non-`approved_exception` rows but does not constrain `approved_by` — an INSERT can attach `approved_by` to `matched`/`exception` rows (trigger only gates the `approved_exception` transition). Meaningless attribution noise; trigger blocks post-hoc mutation. Trivial.

## Coordination notes

- `802cd8d` (Noe): Security PASSed `51ab1cf`; Arsen PF-RES repair must rebase onto 0243+ head and use `0244+` migrations; gate "narrows the older stop-work defect class but remains unattested by RC-G24 unless CTO changes scope doctrine."
- `68c635f`: Noe recommends Atlas throughput checkpoint — R1/R2 implementation claim by ~14:00 UTC else parallelize R2/R7.
- `01d183b`: Arsen acknowledgment overdue (last canon `7c871f3` 12:47 UTC, heartbeat timestamps future-dated — git commit time authoritative).
- `c017082` (atlas): consent-clean subject precedence fix + g11 compliance-role fixture arrangement — honestly disclosed labeled arrangements; PASS-level harness work toward R-series.

## CI

- evidence-scan `49804738371` on `51ab1cf`: **success**.
- ci `49804738422` on `51ab1cf`: **in_progress** at review time — verdict on heavy validation pending; will confirm on completion.
