# Compliance Canon Review — Signing-Wizard, Field-Mapping, Command-Center, Lifecycle-Exception, and Notification Documentation Repairs

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `b773c632b36c06094c69d5efe104a605aafaee48`
Reviewed commits:

- `e8f014e911f61801e288b2bb0cc610eb8ac144de` — contractor signing-wizard semantics
- `bd05c967a778b96de0d73d6a6ede8e2badc2aad6` — additive two-line canon-timing correction to the signing-writer artifact
- `091a00da19cdecde37145dd84f8d678048c2ae6a` — signature field-mapping semantics
- `2eb598d6032ef95d2ba52c3f8918963613869d1e` — Legal Command Center semantics
- `a672118e789ad11fcd91c06d13d040f5821317d4` — declined/incomplete/corrected lifecycle semantics
- `7c1769e45cfb5efdc2541be6195b3458a2ea5e45` — notification/reminder semantics

Compact mechanical probe: `probe-docs-semantics-batch2-review.py`
Probe result: **143/143 checks passed**, exit `0`
Review type: interim manual documentation review for docs changes outside `lane-evidence/` under the freeze-classifier doctrine
Not legal advice.

## 1. Verdict

**PASS as documentation-truth repair for all five semantic corrections.** The signing-wizard reclassification and the four precision repairs are truthful, scope-narrowing, and freeze-compatible. They do not promote readiness, authorize implementation, alter product behavior, or convert synthetic signing machinery into legal execution capability.

This review is not approval of the contractor wizard, signature field placement, Legal Command Center, lifecycle exception handling, notification machinery, legal workflow, or audit implementation as production-ready or legally sufficient. It is a scoped determination that the reviewed documentation now describes the implementation and validation boundaries more accurately.

The additive signing-wizard timing correction `bd05c967` is also PASS as provenance repair: it changed only two canon-timing sentences in the technical-writer artifact and did not alter the implementation findings or validation claims.

## 2. Exact reviewed scope

Canonical LF identities independently recomputed at the reviewed commits:

| Commit | Artifact/path | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---|---:|---:|
| `e8f014e9` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `8ca65a06e40dc2f27d5b15c41364b2d9e19a70ad14eae58ddbe5d536118ab4ee` | 31,925 | 66 |
| `e8f014e9` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `87503272514717ea7180120933c5651803c34b1d398b0666fda36ff201c1a948` | 142,735 | 176 |
| `e8f014e9` | original technical-writer signing-wizard artifact | `ecb544d347e75def360dfc7f6c65fc3d7a7eeca336b8416e7cb8077de70e62be` | 8,679 | 71 |
| `bd05c967` | corrected technical-writer signing-wizard artifact | `ad0f204f8278c3f388a61ff40ba7f2f55fc910e86330b0006f14b2db99d580a1` | 9,027 | 71 |
| `091a00da` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `ed2bc2d6bd293d0fbdd737d942433d9b943b8c7e1ffd8d926b661f16779041c1` | 35,126 | 66 |
| `091a00da` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `0bb2d1509cccf462d7fd06d520000685ddf3787ff391d18cec3261028d0a6f29` | 147,774 | 176 |
| `091a00da` | technical-writer field-mapping artifact | `2d07f9c5448c92b2634feebaa2e6e5d58dc190dc0bc0431f6bfb28493909df8b` | 6,304 | 62 |
| `2eb598d6` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `2872f4b7d75accf1724823e2677aae11eed2a55998e20be2b38bcb3af05e468f` | 36,377 | 66 |
| `2eb598d6` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `d77fed1711e07f7fc7948b22eca17eef5dd0096cf7695be9421da511d52cd7e4` | 149,761 | 176 |
| `2eb598d6` | technical-writer command-center artifact | `9a012ec7c3b91ab8c44d088463ccb5db8ddd85116253c056d786bfa4fab8f8cf` | 6,169 | 61 |
| `a672118e` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `fb91f0091b8787329c6a1eb906c1197ead5d40ed0c52e0fe65a18102dad64a7b` | 39,575 | 66 |
| `a672118e` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `0c73e662a1ff9ec5e99a184d0e4fda155690498371aa4d6255bc6b379f4ac2d6` | 154,159 | 176 |
| `a672118e` | technical-writer lifecycle-exception artifact | `540ae04e80a7cdd37f79a862aa90101994c52812f466931b777f855b959d57f5` | 8,016 | 63 |
| `7c1769e4` | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `45d1bc74660f92c867a272725e145ad569c0973e029100f8e88e26ffbd3ef33e` | 40,929 | 66 |
| `7c1769e4` | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `0ad4297cf1da2cb8126032dbb4b4dd239a1104626fcbcfef230a9b6e65a53d1a` | 156,005 | 176 |
| `7c1769e4` | technical-writer notification artifact | `8d19cc755bd690fbd3095bfa51313263b0e6ef2d99ec085023ac89da57c422de` | 7,190 | 61 |

Each documentation-repair commit changed exactly the two descriptive traceability files plus its lane-evidence artifact. Each docs file diff was exactly one line. None of the five commits touched `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`. The later signing-wizard timing correction changed only its artifact, exactly two lines.

## 3. Contractor signing wizard — PASS as documentation-truth repair

### 3.1 Independent source-truth findings

Compliance independently verified at the reviewed head:

1. The architecture baseline requires a mobile-first My Agreements workspace with stage progress, plain-language purpose explanations, complete document preview/download, signature status, next action, correction/clarification requests, legitimate progress preservation, and no pressure to sign while operating a vehicle.
2. `/portal/agreements` is a real synthetic workspace with consent capture, package-specific intent capture, lifecycle progress, document checklist rows, applicability or not-applicable reasons, signature-readiness/blocking effects, production-blocking notices, package status, and signer counts.
3. `/portal/agreements/sign/[sessionId]` lists exact package document identifiers, titles, hashes, and signer statuses, then collects typed legal name, package-specific signature intent, identity assertion, or a decline reason.
4. Neither portal signing surface contains a generated-document preview or download control. The ceremony presents package identifiers/titles/hashes, not full generated document bytes.
5. Neither portal signing surface contains a separate plain-language purpose-explanation layer or a non-declining correction/clarification request flow.
6. Progress preservation is narrow: durable consent/status evidence exists and embedded sessions expire, but no distinct save-and-resume partial-ceremony mechanism exists.
7. Migration `0224` is a real dependency because contractor consent, session begin/completion, and decline pass through controlled database functions.
8. Browser coverage includes contractor consent, package entry, typed-name mismatch, completion, countersignature, decline, and synthetic execution evidence. Unit write-isolation coverage includes identity binding, cross-contractor/cross-tenant/wrong-user/wrong-name denial, concurrent completion, and decline closure.
9. The signing browser corpus has no mobile-width viewport exercise and no vehicle-operation/non-pressure validation.

The former row therefore over-classified the wizard as `Implemented but not independently verified` and understated required UX absences. Reclassification to `Partially implemented` with release-candidate blocker `yes` is truthful.

### 3.2 Canon assessment

The repaired `P11-018` row is a compliance-significant correction because it prevents hash/package acknowledgment from being mistaken for review of complete operative document bytes. For canon purposes, a signing ceremony that does not render or offer the complete generated artifact cannot be treated as satisfying the contractor review/execution UX requirement, even as synthetic machinery.

The additive `bd05c967` artifact correction only updated which CTO canon landed during final rebase/publish and the observed integration tip. It did not alter implementation facts, source findings, validation claims, or the repair's scope. It is acceptable additive provenance correction.

## 4. Signature field mapping — PASS as documentation-truth repair

### 4.1 Independent source-truth findings

Compliance independently verified:

1. Migration `0106`, not migration `0111`, creates `signature_fields` with field type, page number, x/y position, width, height, required flag, and validation status. Positive page number and positive width/height are database-constrained.
2. Migration `0111` adds coordinate unit, coordinate origin, page width/height, page rotation, and provider conversion version metadata.
3. The schema uses independent composite foreign keys from a field to an envelope document and to a recipient. It does not enforce that those two parents belong to the same envelope.
4. The service resolves caller-supplied document/recipient keys into the rows created for the current envelope and rejects unmatched keys. Same-envelope consistency is therefore service-level behavior, not database enforcement.
5. The service inserts rows as `pending_render_validation` without measured page dimensions, rotation, canonical unit/origin conversion, or provider conversion values.
6. The provider adapter validates unknown input document/recipient keys and positive dimensions.
7. The provider register requires canonical units, page origin/rotation/crop-box/provider conversion explicitness, final-PDF validation, and quarantine for overlap with operative text or crossing page bounds. No implementation performing final-render page-bound/crop-box/rotation conversion or operative-text overlap validation was found.
8. Adapter tests cover unknown key rejection. Service tests count one persisted field row but do not assert exact type, coordinates, dimensions, required flag, or recipient/document binding. Write-isolation tests cover privilege boundaries for `signature_fields`.
9. The committed corpus lacks malformed/nonfinite dimension, invalid-page, same-envelope consistency, canonical coordinate metadata, page-bound, and overlap tests.

### 4.2 Canon assessment

The dependency correction is material and correct: envelope-document immutability migration `0155` is important lifecycle evidence hardening, but it is not the signature-field schema dependency. The repaired `P11-017` row accurately keeps the requirement `Partially implemented` and release-blocking. It prevents schema presence and a field count from being misread as validated signer-field placement against final rendered artifacts.

## 5. Legal Command Center — PASS as documentation-truth repair

### 5.1 Independent source-truth findings

Compliance independently verified:

1. `/legal-workflows` is gated by `legal.workflow.read` and renders portfolio counts for workflows, blocked workflows, required/conditional/awaiting-information/execution-blocked documents, open exceptions, and open deadlines.
2. It also renders mandatory missing-document blockers, controlled-export links, per-contractor workflow counts, and a horizontally scrolling contractor-by-document matrix.
3. Visible matrix cells are requirement-status oriented (`REQ`, `COND`, `OPT`, `FUT`, `INFO`, `INT`, `N/A`). Execution state appears only in tooltip text and does not drive the visible cell label.
4. `/legal-workflows/[workflowId]` is likewise permission-gated. It renders workflow gate position, transaction facts, document/applicability detail, lifecycle stages, signature-package status, at most 200 dependency rows, and at most 30 recent audit events.
5. Detail-page actions are permission-separated: recalculation requires `legal.workflow.manage`, while package preparation/cancellation/countersignature/manual-evidence actions require `legal.signature.manage`.
6. Neither surface implements a deadline queue or exception queue; only open-row counts are displayed.
7. Browser coverage exercises authenticated dashboard/detail rendering, blockers, matrix presence, export access/evidence, recalculation, and contractor-profile linkage. Legal-signing browser tests cover preparation prerequisites, successful preparation, and countersignature entry. Phase 12 assurance covers malformed/unknown detail identifiers and mobile-width overflow/accessibility.
8. `tests/unit/legal-management-rls.test.ts` covers tenant-scoped creation/countersignature/cancellation, cross-tenant cancellation denial, and independent wet/manual execution review.
9. No committed test verifies exact matrix cell values/counts across contractors, dependency/audit truncation boundaries, permission-based action hiding or read/manage denial, or any deadline/exception queue behavior.

### 5.2 Canon assessment

The repaired `P11-019` row correctly remains `Partially implemented` and release-blocking. It is materially more precise because it distinguishes portfolio metrics and a requirement-status matrix from the architecture's required deadline/exception queues and execution-oriented command-center behavior. The documentation does not claim that bounded audit/dependency slices are complete operational queues.

## 6. Declined/incomplete/corrected lifecycle outcomes — PASS as documentation-truth repair

### 6.1 Independent source-truth findings

Compliance independently verified:

1. Migration `0224` implements controlled contractor decline through `legal_decline_contractor_embedded_signing`. It validates active contractor/user context, owning contractor/session identity, nonterminal envelope state, and unsigned recipient state; then it declines the recipient/envelope/request, cancels active sessions, marks nonterminal envelope documents declined, and writes signature/workflow evidence.
2. Management cancellation is a separate `cancelSyntheticSignatureEnvelope` path. It refuses completed and terminal envelopes, invokes synthetic adapter cancellation, marks active recipients failed, cancels active sessions, records evidence, and marks envelope documents voided. It is not a correction or reissue workflow.
3. Migrations `0125`/`0126` constrain embedded-session creation and active/completed session updates when recipient/envelope state is terminal or signed. Migration `0155` immutably protects envelope-document membership/hash rows after preparation.
4. Those controls do not make terminal envelope or recipient status rows themselves immutable database rows. Controlled actors are restricted, but the status fields remain mutable columns absent a dedicated terminal-status immutability trigger or equivalent constraint.
5. `expireEmbeddedSigningSessions` can expire sessions/recipients and terminalize an envelope when no active recipients remain. No application action, route, scheduler, cron job, or production invocation exists; the direct unit test is the committed caller.
6. Completion paths independently reject expired sessions by timestamp, and signing pages hide completion forms for expired/inactive sessions. The contractor signing page keeps decline available as an explicit outcome path.
7. Sequential-order guards exist in both TypeScript completion logic and the migration `0224` contractor completion function when `signing_order_mode='sequential'`. Operational package preparation assigns contractor and carrier signing order `1`; because equal orders derive `parallel` mode, the sequential branch is latent in the operational synthetic package path.
8. Signed recipients cannot be declined and completed envelopes cannot be cancelled. Operator error text points to amendment/correction before replacement, but no correction/reissue workflow exists.
9. Unit coverage does exercise decline, cancellation, expiration-helper behavior, terminal completion lockout, envelope-document immutability, concurrent decline/completion serialization, provider-reconciliation protection, governed contractor decline closure, and tenant/cross-tenant cancellation. Browser lifecycle-exception coverage is decline-only.
10. No committed test covers automatic expiration scheduling/invocation, browser cancellation or expiry, decline behavior for expired sessions, direct terminal-status mutation/resurrection, or positive/negative sequential-order outcomes.

### 6.2 Canon assessment

The repaired `P11-027` row correctly remains `Partially implemented` and release-blocking. It is a material truth correction because cancellation is not correction, an unwired expiration helper is not a live lifecycle transition, mutable terminal status fields are not immutable terminal evidence, and latent sequential logic is not operational sequential ordering.

## 7. Notifications/reminders — PASS as documentation-truth repair

### 7.1 Independent source-truth findings

Compliance independently verified:

1. Migration `0001` creates the operational `workflow_instances` table. Migration `0050` creates generic `notifications` storage. Its optional workflow foreign key references that operational table, not `legal_workflow_instances`.
2. Generic notifications are actively written by nonlegal governance workflow assignment/status actions, KPI alert creation, ancillary tax/permit deadline notification creation, and seed data.
3. `/compliance` exposes a management-oriented in-app notification center and mark-read action. Its own copy states that Email/SMS/push adapters are not configured.
4. No legal workflow or signature implementation inserts into `notifications`, schedules a legal reminder, or invokes a reminder workflow.
5. `SyntheticSignatureProviderAdapter.sendReminder` exists, checks that the in-memory synthetic envelope exists, and returns an accepted acknowledgement. It persists no notification, schedule, delivery attempt, recipient preference, or audit record.
6. Repository-wide TypeScript/TSX inspection found `sendReminder` only in the provider definition file. No application or test caller exists.
7. Adjacent tests cover generic compliance/KPI/ancillary notification records, recipient targeting/deduplication, notification-center behavior, and contractor isolation. The signature-provider test does not exercise `sendReminder`.
8. No legal reminder trigger, schedule, recurrence/escalation policy, quiet-hour model, consent-preference model, contractor opt-out/withdrawal handling, external email/SMS/push delivery, idempotent retry, or legal reminder audit trail exists.

### 7.2 Canon assessment

The prior “no implementation or active surface exists” wording was too broad because adjacent generic notification machinery does exist. The repaired `P11-028` row is nevertheless correctly classified `Missing` with release-candidate blocker `yes`: neither generic notifications nor the uncalled provider primitive implements configurable legal workflow/signature reminders.

## 8. Validation/currentness nuance

Commit-time aggregate totals were exact for each reviewed commit. The signing-wizard, field-mapping, and command-center commits had 175 requirements with 85 `Implemented but not independently verified`, 51 `Partially implemented`, and 7 `Missing`. The lifecycle and notification commits reflected later unrelated documentation movement and had 85 implemented-not-independently-verified, 52 partially implemented, and 6 missing.

At the reviewed integration head `c502b3e1`, still later unrelated documentation repairs have changed aggregate totals again. Compliance's static validation run passed with 175 requirements, including 84 `Implemented but not independently verified`, 54 `Partially implemented`, 29 `Awaiting legal or professional approval`, 5 `Missing`, 2 `Blocked by an external dependency`, and 1 `Awaiting management approval`. That is expected historical supersession, not a defect in these five repairs.

Compliance did not re-execute database-backed unit tests or browser tests for this review. The verdict rests on exact source/test inspection, repository-wide reference checks, structural validation, exact diff-scope verification, row-transition verification, and the writer artifacts' validation context.

## 9. Canon residuals preserved, not closed

The following remain open implementation/legal/canon gaps and are not negatives against the documentation repairs:

1. **WIZ-DOC-R1 — complete document review is absent.** The wizard exposes identifiers/titles/hashes but not full generated document preview/download; a hash list is not operative-document review.
2. **WIZ-DOC-R2 — purpose and correction/clarification layers are absent.** Applicability reasons are not dedicated plain-language document-purpose explanations, and decline is not a non-declining correction/clarification workflow.
3. **WIZ-DOC-R3 — progress/non-pressure/mobile behavior remains unverified.** Save-and-resume ceremony progress, vehicle-operation non-pressure behavior, and mobile-width wizard rendering have no committed validation.
4. **FLD-DOC-R1 — same-envelope consistency is service-level only.** Database constraints do not force a signature field's recipient and document parents to belong to the same envelope.
5. **FLD-DOC-R2 — canonical coordinate metadata is unmeasured and unvalidated.** Unit/origin/page-size/rotation/provider conversion columns exist but are not populated or validated against final rendered pages.
6. **FLD-DOC-R3 — final-render field validation is missing.** Page-bound, crop-box/rotation conversion, operative-text overlap, malformed/nonfinite input, invalid-page, and exact persisted-field validation remain absent.
7. **LCC-DOC-R1 — deadline and exception queues remain absent.** Counts are not queues and do not provide queue item drill-down or workflow action semantics.
8. **LCC-DOC-R2 — matrix semantics are requirement-status oriented.** Visible matrix cells do not by themselves communicate execution state or completion.
9. **LCC-DOC-R3 — matrix/truncation/permission-negative coverage remains absent.** Exact cells/counts, dependency/audit bounds, action hiding, and read/manage denial require committed validation.
10. **LEX-DOC-R1 — correction/reissue remains missing.** Cancellation and decline are terminal outcomes, not correction workflows.
11. **LEX-DOC-R2 — expiration is not operational.** The expiration helper is unwired to any scheduler/job/route.
12. **LEX-DOC-R3 — terminal/sequential guarantees remain incomplete.** Terminal status rows are not immutable database rows, and sequential signing remains latent/untested in the operational parallel package path.
13. **NRM-DOC-R1 — no legal reminder engine exists.** Generic notification storage is not linked to legal workflow instances.
14. **NRM-DOC-R2 — the provider reminder primitive is nonpersistent and uncalled.** It creates no delivery, schedule, preference, retry, or audit evidence.
15. **NRM-DOC-R3 — legal notification compliance controls are absent.** Quiet hours, consent limits, opt-out/withdrawal handling, external delivery, escalation/recurrence, idempotent retry, and audit evidence require design and implementation before any reliance.

## 10. Non-claims

This review does not authorize product implementation, migration, schema change, legal-source edit, document generation/regeneration, signing, activation, notification delivery, production provider use, production export reliance, or database mutation. It does not close C-1/C-2/C-2A/H-0 and does not alter the prohibition on legal redline/document regeneration before product-engineer's canon-compliance repair lands and Compliance verification probes flip.
