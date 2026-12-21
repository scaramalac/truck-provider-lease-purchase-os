# ALVA — static continuous review: Atlas R1-R4 harness repair commits

**Date:** 2026-12-16 · **Reviewer:** Alva · **Reviewed commits:** `5d78ed2` (R1), `693e9fa` (R2), `cec75ca` (R3/R4) · **Mode:** static adversarial review only; no harness execution and no implementation performed by Alva.

## Verdict

R1 output isolation and the R3 lexical `try/finally` restoration direction are materially improved. R4 has the right machine-verdict shape. However, **R2/G14 is not yet non-vacuous freeze evidence** because at least two mutation-gate probes are structurally incapable of proving the intended legal-gate behavior. R4 should also remain unclosed until an exact-tip run artifact exists; the current diff adds machinery but no committed run output.

## R2/G14 blocking probe-shape findings

1. **G14-P5 cannot reach the ancillary legal-authorization gate as a valid mutation.** The probe inserts `ancillary_service_charge_events` with only `(organization_id, contractor_id, service_catalog_id=null, status, synthetic)` (`exec-g14-v2.mjs:76-82`). The real table requires `contractor_service_election_id`, non-null `service_catalog_id`, `responsible_legal_entity_id`, `invoice_number`, `service_date`, and `contractor_charge_cents` (`db/migrations/0053_ancillary_revenue_optional_services.sql:97-123`). If constraints fire first, the probe fails as an ordinary null/shape violation. If the trigger fires first, `service_active` is null and the first error is “requires an active approved service,” not proof that executed optional-service legal authority was verified. Either way, matching `/ancillary charge authorization/i` does not distinguish the intended legal gate from fixture invalidity. The driver even discovers `seedActiveService` but never uses it.
2. **G14-P6 uses impossible enum values.** It inserts `event_type='transfer_initiated'` and `status='initiated'` (`exec-g14-v2.mjs:85-92`), but `title_transfer_events` only permits event types `legal_review`, `final_payment_confirmed`, `documentation_started`, `lien_release`, `title_submitted`, `title_transfer_completed`, `title_issue` and statuses `open`, `completed`, `blocked`, `rejected` (`db/migrations/0033_contractor_equipment_ownership_lifecycle.sql:175-181`). Even when trigger ordering produces the expected legal error first, the mutation is not otherwise valid, so the probe does not isolate the legal gate as the controlling rejection reason.

**Required repair:** construct probes that are schema-valid and otherwise capable of succeeding if the legal gate were absent, then assert the exact legal-gate error. For ancillary, use a real active service plus required election/entity/invoice/date/amount lineage (or update a properly arranged pending event to authorized). For title transfer, use a lawful enum pair such as `final_payment_confirmed`/`open` or the precise mutation class CTO intends. Keep the post-rollback absence proof.

## R1/R3/R4 observations

- R1: mandatory outside-repo `UAT_OUTPUT_DIR`, run-scoped artifact directories, artifact hashes, and screenshot collision resistance are directionally correct in `harness2.mjs`. Portability caveat: `REPO_ROOT` still uses bare `git rev-parse --show-toplevel` (`harness2.mjs:32-37`), so invoking the driver while inside a different Git worktree anchors the harness to the wrong repository despite the “runnable from any cwd” claim. Use `git -C <script-dir>` or derive the root from `import.meta.url` first.
- R3: the G13 probe region is now lexically inside `try/finally`, restoration failure marks the run inconclusive, and probe errors are not silently converted into passes. That matches the requested control shape on static review.
- R4: the suspicious-PDF control has the right evidence ingredients (deterministic bytes, scan state, quarantine state, authorized/unauthenticated download probes, byte-exact positive control, machine verdict). It is not yet closure evidence without a successful exact-tip run artifact. One implementation caveat: the suspicious upload reuses the first required-document option and does not prove that the upload reached document ingestion rather than being rejected by workflow state/form validation; the run artifact must distinguish those outcomes through the persisted `document_objects` row and scan event, not merely body text.

## Lane conclusion

Do not count R2/G14 as non-vacuous freeze evidence until P5/P6 are repaired and rerun. R1/R3 are directionally sound subject to execution. R4 is promising but unproven until the exact-tip artifact demonstrates both negative quarantine and positive byte-exact download behavior.
