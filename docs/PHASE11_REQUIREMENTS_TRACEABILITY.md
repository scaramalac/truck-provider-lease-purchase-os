# Phase 11 Requirements Traceability Matrix

Status: discovery baseline. “Planned” does not mean implemented or legally approved. This matrix will be updated as each layer lands.

| Requirement area | Primary control / artifact | Validation evidence | Current status |
|---|---|---|---|
| Complete legal document inventory | `legal-package/document-inventory.json`; `legal-package/phase11-legal-document-manifest.json` | manifest unit test verifies exactly 41/41 coverage, no omissions or duplicates | discovery foundation implemented |
| Machine-readable manifest | deterministic generator `scripts/generate-phase11-legal-manifest.ts` | metadata, lifecycle stage, applicability, signatories, blockers, dependencies and hash provenance validated | discovery foundation implemented |
| Missing document gaps | manifest `missingWorkflowDocumentTypes` | explicit application/privacy/e-communication/e-sign/screening authorization gaps tested as blocking | discovery foundation implemented |
| Legal/regulatory research matrix | `docs/PHASE11_LEGAL_RESEARCH_REGISTER.md` plus future counsel-reviewed decision register | official-source citations distinguish verified text, engineering controls and unresolved counsel decisions | initial engineering research implemented; no legal conclusion claimed |
| Applicability rules engine | `lib/legal-workflow/rules-engine.ts` and relational persistence service | exact checklist outcomes, not-applicable reasons, missing-fact blockers and deterministic hash tests passing | foundation implemented; operational action layer planned |
| Four compensation structures | program-code applicability in manifest/rules engine | tests for A_OWNER, B_STANDARD, C_NEWER, D_INCLUSIVE and no rejected structures passing | implemented in deterministic rules foundation |
| Document dependency matrix | manifest dependencies plus `legal_document_dependency_rules` | every inventory cross-reference resolved; relational dependency persistence test passing | relational foundation implemented; UI/exports planned |
| Workflow state machine | `0106_legal_workflow_foundation.sql` versioned definitions/instances/stages/document states | schema migration, deterministic persistence, idempotency and append-only audit tests passing | schema/persistence foundation implemented; transition service planned |
| Hard operational gates | server/database enforcement connected to contract, financing, equipment, settlement, services and title workflows | direct API/database bypass tests; nonwaivable payment/refund carve-outs | planned |
| Provider-neutral e-signature architecture | adapter interface, provider capability matrix, isolated webhook/event model | contract tests plus actual sandbox evidence only when authorized credentials exist | architecture defined; implementation planned |
| Provider research and cost model | independent verified comparison for DocuSign/Dropbox Sign/Adobe Sign/PandaDoc/SignNow/other providers | sourced pricing/capability table and 5/10/25/50/100 contractor scenarios | pending research; no vendor selected |
| Real sandbox adapter | one complete provider adapter after selection/authorization | actual sandbox create/send/sign/complete/webhook/certificate evidence; mock tests never represented as real validation | blocked pending provider credentials/authorization |
| Embedded/remote/mobile signing | contractor My Agreements wizard and management sending workflows | desktop/mobile browser tests and actual provider sandbox evidence where applicable | planned |
| E-SIGN consent and intent | versioned consent/withdrawal records and separate affirmative intent | tests prove login/account creation/unrelated clicks/stored images never execute documents | planned |
| Identity assurance | configurable standard/enhanced/high assurance evidence | authentication-method audit tests; no unnecessary sensitive identity retention | planned |
| Transaction-specific generation | existing immutable transaction inputs/template snapshots/generated documents | cross-document consistency and unresolved-placeholder tests | existing foundation present; Phase 11 integration planned |
| Signature field mapping | document/version-specific signer-bound fields rendered against PDFs | placement validation, required-field completion, no obscured operative text | planned |
| Contractor signing wizard | portal `/portal/agreements` workspace | mobile/desktop rendered validation, internal-only isolation, explicit blocked-signing state; pause/resume/correction/decline and signing actions planned | initial read-only readiness portal implemented; signing workflow planned |
| Management Legal Command Center | `/legal-workflows` dashboard, workflow detail, contractor-by-document matrix and recalculation action | rendered UI tests, permission tests and drill-down evidence passing; deadline queues/exports planned | initial command center implemented; operational queues/exports planned |
| Contractor legal profile | contractor profile `Legal lifecycle` tab plus portal quick action | stage/document visibility and access isolation browser tests passing | initial profile integration implemented |
| Signature status synchronization | provider polling/webhook reconciliation and manual evidence separation | idempotent webhook/reconciliation tests, mismatch quarantine | planned |
| Executed document integrity | immutable hash-chained artifacts, completion certificates and verification | tamper detection tests and hash-chain audit | planned |
| Audit trail | append-only legal/signature/provider/workflow events | actor, timestamp, IP/user-agent where lawful, before/after and correlation tests | planned |
| Executed-copy delivery | secure delivery records for every required recipient | delivery success/failure/retry tests and access logs | planned |
| Wet signatures/notarization/government forms | separate manual execution and notarization records | never represented as electronic completion; state/title restrictions pending | planned; legal restrictions unresolved |
| Amendments/version control | superseding versions and amendment linkage | material-change invalidation/regeneration tests | planned |
| Declined/incomplete/corrected requests | explicit lifecycle outcomes and correction workflow | tests for decline, expiry, voiding, correction and reissue | planned |
| Notifications/reminders | configurable reminder engine with quiet hours/consent limits | schedule, idempotency, opt-out/withdrawal and audit tests | planned |
| Performance scorecard integration | factual legal workflow events only; no hidden legal penalty | scorecard cannot mutate legal rights or trigger automatic adverse action | boundary defined; implementation planned |
| Financial/accounting integration | executed-authorization-gated deductions and final accounting evidence | tests prove unauthorized deductions blocked while nonwaivable payments/refunds remain unobstructed | planned |
| Legal deadline engine | effective-dated deadlines, escalation and evidence | deadline calculation/timezone/expiration tests | planned |
| Security/RLS/RBAC | organization/contractor/entity isolation, expiring links, MFA, private storage, rate limits; `0108` contractor non-internal manifest visibility | direct database/API bypass, cross-tenant and contractor isolation tests; browser evidence that internal-only legal records are hidden | existing foundation present; legal-specific hardening partially implemented |
| Completeness audits | continuous per-contractor and fleet-wide audit jobs | missing/wrong-version/wrong-signer/conflict/expiration/retention test corpus | planned |
| Synthetic demonstration transactions | seed-generated workflows across four programs, ownership paths, services and event triggers | 8 contractor checklist workflows seed idempotently | initial checklist demonstrations implemented; full signing lifecycle planned |
| Production approval gates | counsel/management/provider/security approvals | activation remains disabled until every external approval artifact exists | enforced by design; approval artifacts pending |
| Reports/exports | inventory, applicability, dependency, readiness, evidence, deadline and audit exports in CSV/XLSX/PDF | permission, access-log, content and reconciliation tests | planned |
| Final restrictions | no real contracts/signatures/data/purchases/deployment without authorization | repository secret scan, feature-gate tests and production isolation tests | active restriction |

## Immediate unresolved legal decisions

1. Final approval of every template, effective date, party structure and execution method by licensed counsel.
2. Exact application/privacy/electronic-consent/screening authorization forms and jurisdictional content.
3. Illinois versus Indiana effective-dated applicability and relocation consequences.
4. UCC, title, lien, notarization, repossession and government-form execution requirements.
5. Whether each administrative form requires signature, acknowledgment, witness, notarization or no execution act.
6. Approved retention schedule and legal-hold procedure.
7. Provider selection, commercial terms, data-processing terms and production API approval.
