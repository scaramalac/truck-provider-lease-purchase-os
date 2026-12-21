# Contractor write-path matrix for trigger-protected evidence tables

Generated from a static SQL inventory of `app/` and `lib/`, then explicitly reviewed against the `withDbContext` actor lane surrounding each write. This matrix covers every contractor-registry table with append-only/immutability trigger protection; the focused test compares this exact list against the live trigger/registry catalog rather than relying on the handwritten list alone. It is limited to direct contractor-lane application database access; writes performed inside migration-owner-controlled security-definer functions are not direct contractor table writes. `read_only` still preserves contractor `SELECT`; it removes direct `INSERT`, `UPDATE`, and `DELETE` privileges.

## Legitimate direct contractor inserts that must remain append-only

| Table | Contractor SELECT needed | Contractor INSERT needed | Reviewed write path | 0224 contractor decision |
|---|---:|---:|---|---|
| `audit_events` | no direct portal read found | yes | `auditLog(..., db)` is transactionally passed the contractor database client in contractor self-service dispute, performance-dispute, and ancillary-election flows, for example `lib/actions/lifecycle.ts` and `lib/actions/ancillary.ts`. Moving it out of the transaction would weaken atomic evidence capture. | preserve `append_only` |
| `evidence_references` | yes, idempotency/retry reads inside `recordEvidenceReference` | yes | contractor optional-service election calls `recordEvidenceReference` with `actorType: 'contractor'` inside the contractor transaction in `lib/actions/ancillary.ts`. | preserve `append_only` |
| `performance_access_logs` | no | yes | contractor performance report download directly records its access event in `app/api/portal/performance-report.pdf/route.ts`. | preserve `append_only` |

## No legitimate direct contractor insert; narrow to read-only

| Table | Contractor SELECT needed | Contractor INSERT needed | Reviewed evidence | 0224 contractor decision |
|---|---:|---:|---|---|
| `ancillary_charge_correction_artifacts` | no | no | correction artifact inserts are management-lane settlement correction governance paths in `lib/actions/settlements.ts`; integrated migration `0222` already registered contractor and anonymous rows as `read_only`. | remains `read_only` from `0222` |
| `ancillary_charge_ledger_links` | no | no | inserts are settlement management/system paths in `lib/actions/settlements.ts`. | `read_only` |
| `ancillary_service_financial_events` | no | no | inserts are management ancillary financial-event paths in `lib/actions/ancillary.ts`. | `read_only` |
| `approval_events` | no | no | `recordApprovalEvent` accepts only system/management actor types; integration and ancillary approval callers are management/system lanes. | `read_only` |
| `contract_template_version_snapshots` | no | no | generation/capture occurs in management/system contract generation, not the contractor portal. | `read_only` |
| `contractor_lifecycle_events` | yes, portal notices read lifecycle events | no | all insert sites reviewed in `lib/actions/lifecycle.ts` execute under management lanes. | `read_only` |
| `document_scan_events` | no | no | scan inserts are management document upload/manual-execution lanes. | `read_only` |
| `electronic_consent_records` | yes, `/portal/agreements` reads current consent state | no direct table insert | contractor consent is inserted only inside controlled `legal_record_contractor_consent`; the legacy direct TypeScript path is management/service-side and is not a contractor lane. | `read_only` |
| `equipment_history_events` | no | no | equipment history writes are management lifecycle actions. | `read_only` |
| `escrow_daily_balances` | no | no | management/system escrow close/posting path in `lib/actions/escrow.ts`. | `read_only` |
| `escrow_interest_postings` | no | no | management/system escrow interest posting path in `lib/actions/escrow.ts`. | `read_only` |
| `escrow_transactions` | yes, portal balance and statement reads | no | inserts are management/system escrow operations; contractor use is read-only statement exposure. | `read_only` |
| `executed_legal_documents` | no direct portal read found | no direct table insert | controlled signing completion and management manual/signature lifecycle code produce rows; contractor lane does not insert directly. | `read_only` |
| `financial_migration_evidence` | no | no | migration/control evidence only; no contractor application write path found. | `read_only` |
| `financial_scenario_events` | no | no | scenario writes are management financial-scenario actions. | `read_only` |
| `governance_control_events` | no | no | governance control writes are management governance actions. | `read_only` |
| `legal_document_approvals` | no | no | legal approval writes are management legal-document actions. | `read_only` |
| `legal_workflow_events` | no direct portal read found | no direct table insert | contractor signing events are emitted inside controlled security-definer signing functions; other direct writes are management/system lanes. | `read_only` |
| `management_decision_events` | no | no | management decision lifecycle only. | `read_only` |
| `performance_metric_results` | yes, contractor performance pages/report read metrics | no | metric calculation is system/management controlled; contractor use is read-only. | `read_only` |
| `performance_score_snapshots` | yes, contractor performance pages/report read snapshots | no | snapshot calculation is system/management controlled; contractor use is read-only. | `read_only` |
| `purchase_payment_events` | yes, portal ownership/statement reads payments | no | payment recording is management-controlled; contractor use is read-only. | `read_only` |
| `signature_events` | no direct portal read found | no direct table insert | signing lifecycle events are written by management/system lifecycle code or inside controlled contractor signing functions. | `read_only` |
| `signature_package_intent_records` | no direct portal read found | no direct table insert | contractor package intent is inserted only inside controlled `legal_begin_contractor_embedded_signing`; management countersigning remains a separate management lane. | `read_only` |
| `signature_webhook_processing_events` | no | no | webhook processing is provider/system-lane infrastructure, not contractor request code. | `read_only` |
| `workflow_events` | no | no | workflow event writes are management/system launch-gate, governance, and integration lanes. | `read_only` |

## Residual limitation

Preserving direct contractor `INSERT` on `audit_events`, `evidence_references`, and `performance_access_logs` is a transitional compatibility decision, not a claim that those tables are fully resistant to forged contractor-controlled content. They remain append-only and RLS/trigger governed, but a future controlled-function lane should narrow them as well. The anonymous runtime lane has no legitimate direct insert in this inventory. In the combined `0222`+`0224` registry it is `read_only` for every trigger-protected table; most of that narrowing is applied by `0224`, while `ancillary_charge_correction_artifacts` was already registered `read_only` by `0222`.

## Mutable signing projection tables registered read-only in 0224

These tables are not pre-existing trigger-protected evidence rows, but 0224 explicitly registers contractor and anonymous rows so the broad transitional table grant no longer permits direct request-lane writes. Management/system lanes are unchanged.

| Table | Contractor SELECT needed | Contractor INSERT needed | Reviewed evidence | 0224 contractor decision |
|---|---:|---:|---|---|
| `embedded_signing_sessions` | yes, signing ceremony page reads the session | no | sessions are created/completed/declined only inside controlled signing functions or management/system lifecycle code. | `read_only` |
| `signature_envelope_recipients` | yes, portal package lists and signing page read signer state | no | recipient creation/status mutation is management/system lifecycle or controlled signing completion. | `read_only` |
| `signature_envelopes` | yes, portal package lists join envelope state | no | envelope creation/status mutation is management/system lifecycle or controlled signing completion. | `read_only` |
| `signature_requests` | yes, portal package lineage joins requests | no | request creation/status mutation is management/system lifecycle or controlled signing functions. | `read_only` |
| `legal_document_delivery_records` | no direct current portal read found; delivery visibility remains governed by existing read policies | no | delivery records are generated by controlled completion/manual lifecycle paths. | `read_only` |
| `legal_required_document_instances` | yes, contractor checklist and signing document list | no | authoritative checklist state is management/system generated or controlled signing completion. | `read_only` |
| `signature_envelope_documents` | yes, signing page/package composition reads envelope documents | no | envelope document composition is management-controlled at package creation. | `read_only` |
| `signature_fields` | no direct contractor portal write path found | no | field placement is management-controlled at package creation. | `read_only` |
| `legal_document_manifest_entries` | yes, contractor checklist and signing document metadata | no | manifest entries are counsel/migration-controlled catalog data. | `read_only` |
| `legal_workflow_instances` | yes, portal workflow status/readiness | no | workflow state is management/system controlled. | `read_only` |
| `legal_workflow_stage_instances` | yes, portal stage progress | no | stage state is management/system controlled. | `read_only` |
| `legal_signatories` | no direct contractor portal write path found | no | signatory records are management/system package-preparation data. | `read_only` |
