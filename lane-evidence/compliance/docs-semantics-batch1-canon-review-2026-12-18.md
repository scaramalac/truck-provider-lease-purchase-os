# Compliance Canon Review — Signature-Status, Contractor-Profile, and Controlled-Export Documentation Repairs

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `bcb4b77a4f5076f12909036bc28e8b95c6b1357f`
Reviewed commits:

- `7bf7d086c3ea5a6ad6c6f5033fdf7691af05ac5a` — signature status synchronization semantics
- `54ca24addb55577fd7d0bbde625d8764f77ce9ed` — contractor legal-profile semantics
- `fa670a093e8ba19ad6388ec2d4ef884f13721d0e` — controlled legal-export boundary semantics

Compact mechanical probe: `probe-docs-semantics-batch1-review.py`
Probe result: **87/87 checks passed**, exit `0`
Review type: interim manual documentation review for docs changes outside `lane-evidence/` under the freeze-classifier doctrine
Not legal advice.

## 1. Verdict

**PASS as documentation-truth repair for all three commits.** Each commit narrows or precise-limits implementation and validation claims without promoting readiness, changing classification totals, modifying frozen product surfaces, or adding certification/pin/green-run claims to `docs/`.

This review is not approval of the webhook, contractor-portal, export-control, legal-reporting, signature, or audit implementation as production-ready or legally sufficient. It is a scoped determination that the three documentation repairs are truthful, scope-narrowing, and freeze-compatible.

## 2. Exact reviewed scope

Canonical LF identities independently recomputed at the reviewed commits:

| Commit | Artifact/path | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---|---:|---:|
| `7bf7d086` | `docs/ARCHITECTURE-CURRENT-STATE.md` | `0a20032e859d110298faed1af06da47f4a539b091a1cfad3500a4a2a57facd62` | 29,091 | 319 |
| `7bf7d086` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `2cd03a449a90ad6c0a3b34124d7bb6e0c96b087a797b70b1b30167fd06eefdf5` | 27,822 | 66 |
| `7bf7d086` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `d69534b64e57d2d01c1c75bb56d2d49c4dfd1f5edd134eacb45ba456c84bd1df` | 136,287 | 176 |
| `7bf7d086` | technical-writer signature-status artifact | `9a51457e1604443a234b4fd1734c932e99db8721429d213ad365986aba79eb33` | 8,564 | 87 |
| `54ca24ad` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `adfbaaa53a924b0d07aba14bc4601d92e253e1b48521e0a45d60d01b885a8418` | 28,610 | 66 |
| `54ca24ad` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `a7346f65a90d804c7ce2a786a233ddc763544496cc1c350cc1a2b9acb9236f1e` | 137,384 | 176 |
| `54ca24ad` | technical-writer contractor-profile artifact | `fc30a4b6cfc950c9d3b963790baa5fed2de46990b64feb51edb807265153caca` | 7,467 | 66 |
| `fa670a09` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `cd42bbd37c9813fdf841a4757282ca2210f5e72040cff8f1e6366e22c51747a1` | 29,704 | 66 |
| `fa670a09` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `39112e0497defd0ddd7ab3e689e1f2879b91e67ca76af464a164b178f0cdb9ed` | 139,128 | 176 |
| `fa670a09` | technical-writer controlled-export artifact | `6ed9198599ffb31928e8cb505b73b6cfc95a8908e60f02d9e0898ed898d59dff` | 7,308 | 66 |

Each commit changed exactly its documented descriptive-doc files plus its lane-evidence artifact. Each docs file diff was exactly one line. None of the three commits touched `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`.

## 3. Signature status synchronization — PASS as documentation-truth repair

### 3.1 Independent source-truth findings

Compliance independently verified the central implementation facts at the reviewed head:

1. The webhook route enforces an approved endpoint configuration and invokes the governed database control-plane function `public.signature_webhook_ingest`.
2. Migration `0227` persists full parsed payload JSON only when the webhook is verified and matches an envelope. Quarantined/unmatched/invalid events persist metadata-only redacted evidence with raw-body hash/byte-count evidence.
3. Headers are redacted in the persistence paths inspected.
4. Webhook-applied status transitions implement stale-event, terminal-state, watermark, and nonprogressing-event protections.
5. Both webhook-confirmation reconciliation rows and processing-event evidence carry `requiresDirectProviderReconciliation: true`; the route response also exposes that marker.
6. The parallel TypeScript service shape carries the same full-payload-versus-redacted-metadata and direct-reconciliation boundary.
7. Control-plane tests verify full payload retention, redacted headers, event/status/reconciliation/intake evidence, cross-tenant denial, and stale/terminal watermark behavior.
8. Hardening tests verify quarantined metadata-only redaction and accepted full-payload retention through the governed route.

The former documentation claim that tests covered “no execution before reconciliation” was unsupported. The corrected row now says exactly the narrower truth: tests observe `requiresDirectProviderReconciliation` evidence, but do not test any legal-execution gate tied to direct provider reconciliation.

### 3.2 Canon assessment

The corrected `P11-021` row is truthful and scope-narrowing because it:

- distinguishes redacted headers from payload retention;
- distinguishes verified matching-envelope full payload JSON from metadata-only quarantined evidence;
- identifies accepted webhook status as provisional pending direct provider reconciliation;
- adds the omitted migration `0227` dependency;
- keeps the row `Partially implemented` with release-candidate blocker `yes`;
- does not claim real vendor validation or production reconciliation.

The writer's environmental note is also appropriately bounded: the attempted focused webhook suite failed at missing local `DATABASE_URL`/`AUTH_SECRET` initialization before exercising product behavior. That is environmental non-evidence, neither a pass nor a product defect signal. Compliance did not re-execute those database-backed tests.

## 4. Contractor legal profile — PASS as documentation-truth repair

### 4.1 Independent source-truth findings

Compliance independently verified:

1. Management `/contractors/[id]` requires management access and separately checks `legal.workflow.read` before querying legal workflow rows.
2. The management legal tab summarizes up to ten workflows with status/stage, required-count, awaiting-information-count, execution-blocked-count, updated time, and workflow-detail links.
3. `/portal` exposes the Agreements quick action only inside the contractor-data branch, which exists only when the user is linked to exactly one contractor identity.
4. That Agreements quick action is a navigation link; it does not itself carry stage or document state.
5. `/portal/agreements` orders the contractor's workflows by `updated_at desc` and uses the first row for workflow metrics, lifecycle stages, and document checklist state.
6. The signing-package query is contractor-scoped across that contractor's workflows rather than limited to the first workflow.
7. Internal-only rows are excluded from the contractor-facing document query.
8. Browser evidence covers internal-only hiding, blocked-signing visibility, progress counting, the Agreements link, and authorized management legal-profile linkage.
9. RLS evidence covers workflow/document isolation, internal-only hiding, and direct contractor write denial.
10. Compliance's scan found no committed test naming or covering multiple simultaneous workflows, first-row workflow-selection semantics, or management denial of the legal tab when `legal.workflow.read` is absent.

The repaired row accurately states those boundaries and keeps `P11-020` as `Implemented but not independently verified` with independent verification pending. It does not treat the multi-workflow presentation semantics as proven appropriate.

### 4.2 Canon assessment

This is a corrective documentation narrowing, not a readiness promotion. Compliance does not adjudicate whether first-row presentation is the correct product semantics. The documentation now correctly prevents the prior broad “appropriate stage/document state” wording from being read as proof of multi-workflow correctness.

## 5. Controlled legal exports — PASS as documentation-truth repair

### 5.1 Independent source-truth findings

Compliance independently verified:

1. The export route permits exactly four report types — `inventory`, `dependency_matrix`, `readiness`, `audit` — and exactly three formats — `csv`, `xlsx`, `pdf`.
2. The route requires both `legal.evidence.read` and `reports.export_scoped` management permissions.
3. Controlled-export governance runs before byte generation, and rejection returns before evidence recording.
4. Successful exports record purpose, row count, byte length, and content-fingerprint evidence.
5. `lib/export-governance.ts` implements role/grain scope caps and rate limits while expressly documenting that simultaneous requests can both pass the guard before either records evidence.
6. Audit export is limited to `legal_workflow_events`, newest 5,000 rows, with each payload representation truncated to 1,000 characters.
7. PDF output renders at most the first 32 rows and first 7 fields and directs users to CSV/XLSX for complete query rows.
8. CSV/XLSX serializers carry the rows returned by their queries, subject to the query bounds.
9. Legal-report tests verify exact inventory count, dependency rows greater than 40, nonempty readiness/audit rows, blocked/not-yet-applicable readiness states, CSV formula neutralization, and XLSX/PDF signatures.
10. Export-governance tests cover exact rate/scope/grain boundaries and content fingerprints; wiring tests statically pin guard-before-evidence, guard-before-generation, route inventory, and governed definer wiring.
11. No committed test identified in this review proves route-level unauthenticated or permission-denied behavior, complete audit-export coverage across evidence sources, PDF completeness, or simultaneous-request rate-count behavior.

The former broad “row completeness” validation wording was overbroad. The repaired row replaces it with exact positive coverage and exact negative-coverage boundaries.

### 5.2 Canon assessment

The corrected `P11-036` row remains `Partially implemented` with release-candidate blocker `yes`. It is materially more truthful because it prevents a bounded legal-workflow-event excerpt and row/field-truncated PDF summary from being misread as complete audit evidence.

## 6. Validation/currentness nuance

Each writer artifact's commit-time classification totals were exact for its own commit: 175 requirements, including 86 `Implemented but not independently verified`, 50 `Partially implemented`, and 7 `Missing`, with no classification-total change caused by these repairs.

At the reviewed integration head, later unrelated documentation repairs have further changed aggregate totals. Compliance's static validation run passed with 175 requirements, including 85 `Implemented but not independently verified`, 53 `Partially implemented`, 29 `Awaiting legal or professional approval`, 5 `Missing`, 2 `Blocked by an external dependency`, and 1 `Awaiting management approval`. That difference is expected historical supersession by later documentation-truth repairs, not a defect in these three commits.

Compliance did not re-execute database-backed unit tests or browser tests for this review. The verdict rests on exact source/test inspection, structural validation, exact diff-scope verification, and the writer's reported validation context.

## 7. Canon residuals preserved, not closed

The following remain open implementation/legal/canon gaps and are not negatives against the documentation repairs:

1. **SIG-DOC-R1 — direct provider reconciliation is not an execution gate.** Webhook-applied status is provisional evidence; no committed implementation or test proves a legal-execution consequence tied to direct provider reconciliation.
2. **SIG-DOC-R2 — full-payload retention requires production privacy/security review.** Verified matching-envelope parsed payload retention may be useful nonproduction audit evidence, but production retention minimization, payload contents, access control, retention period, and vendor-specific sensitivity require counsel/security adjudication.
3. **SIG-DOC-R3 — real provider reconciliation remains missing.** Automated polling/reconciliation, managed secret ownership, edge/WAF controls, and real vendor validation remain outside the synthetic foundation.
4. **CLP-DOC-R1 — multi-workflow presentation semantics remain unadjudicated.** The portal uses the most recently updated workflow for stage/document state while listing signing packages across all workflows. Whether that is appropriate product behavior requires explicit product/legal design and database-backed multi-workflow tests.
5. **CLP-DOC-R2 — management legal-tab denial coverage remains absent.** Permission gating exists in source, but no committed test proves denial when `legal.workflow.read` is absent.
6. **EXP-DOC-R1 — audit export is not complete audit evidence.** It is a bounded legal-workflow-event excerpt and omits other audit/evidence sources. Complete audit-export scope requires separate design and validation.
7. **EXP-DOC-R2 — pre-generation rate counting is not race-proof.** The documented simultaneous-request limitation is acceptable as disclosed synthetic-control truth, but production-grade enforcement would require serialized/atomic rate accounting or another adjudicated control.
8. **EXP-DOC-R3 — route-level authorization negative coverage remains absent.** Static permission wiring and governance tests do not substitute for unauthenticated/permission-denied route tests.

## 8. Non-claims

This review does not authorize product implementation, migration, schema change, legal-source edit, document generation/regeneration, signing, activation, production webhook/provider use, production export reliance, or database mutation. It does not close C-1/C-2/C-2A/H-0 and does not alter the prohibition on legal redline/document regeneration before product-engineer's canon-compliance repair lands and Compliance verification probes flip.
