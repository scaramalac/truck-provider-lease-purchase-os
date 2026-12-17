# Compliance Canon Review — Signature-Envelope Immutability and Legal Audit Export Index

**Lane:** Compliance / legal-canon steward  
**Prepared:** 2026-12-17  
**Integration head reviewed:** `7835cdfaae3b792c1a56b007c5e0ac3ab5e2624b`  
**Review type:** evidence-only static canon review. No product implementation, no migration execution, no legal-source modification, no regeneration, no database mutation.  
**Confidentiality:** no V4/V5 host-local confidential content is reproduced here.

## 1. Why this review exists

The two assigned Compliance tracks remain complete and current: the contract-generation remediation specification and the Illinois/V5 legal-revision analysis/proposal package. The controlled contract-generation and controlled legal-package scopes remain unchanged at this head, so product-engineer's C-1/C-2/C-2A/H-0 repair has not landed and redline regeneration remains prohibited.

While re-synchronizing, Compliance reviewed newly landed legal-signature machinery because it affects the canonical integrity of execution evidence even though it does not close the contract-generation content defects:

- `db/migrations/0136_legal_audit_export_event_index.sql`
- `db/migrations/0155_signature_envelope_document_immutability.sql`
- `tests/unit/legal-lifecycle-operations.test.ts`

This is a canon-fit review, not a migration-stewardship re-adjudication and not heavy validation. The newer CTO re-pin/freeze ruling (`lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`) opens a product-code freeze window while leaving lane-evidence commits unrestricted; the hardening items below are therefore queued recommendations, not permission to implement during the freeze window. Pluto has urgently challenged the freshness of the re-pin precondition and requested clarity for certification-machinery repairs, but no newer CTO ruling changes the Compliance mission or the SEM findings.

## 2. Positive controls verified in source

1. **Document membership/hash mutation is fail-closed after preparation.** Migration `0155` explicitly frames envelope-document membership and content hashes as evidence of what was presented for signature (`db/migrations/0155_signature_envelope_document_immutability.sql:1-5`). Its trigger locks the parent envelope row `for update` before allowing insert/update/delete (`:23-27`) and rejects every document-row mutation unless the parent status is still `draft` or `created` (`:33-35`). The trigger covers insert, update, and delete (`:44-47`).

2. **Normal assembly happens before send.** The application creates the envelope in provider status `created` (`lib/legal-workflow/signature-service.ts:186-190`), inserts document rows with hashes before recipients/fields (`:192-199`), and only later transitions the envelope to `sent` when an embedded signing session is exposed (`:333-335`). That ordering matches the migration's draft/created preparation boundary.

3. **The landed negative test is non-vacuous for the narrow document-row scope.** The lifecycle test drives an envelope to `sent` (`tests/unit/legal-lifecycle-operations.test.ts:97-107`) and proves direct insert, hash update, and delete are rejected (`:110-123`). It also proves cancellation does not permit later insertion and that the original single document/hash rows remain preserved (`:125-131`).

4. **The audit-export index exactly matches the export ordering shape.** Migration `0136` indexes `(organization_id, created_at desc, id desc)` (`db/migrations/0136_legal_audit_export_event_index.sql:1-2`). The audit report query filters `e.organization_id=$1` and orders by `e.created_at desc,e.id desc` (`lib/legal-workflow/reports.ts:114-122`). This is a correct narrow performance/index fit.

5. **Underlying generated legal artifacts are independently immutable.** The generated document table carries required SHA-256 fields (`db/migrations/0072_transaction_specific_contract_generation.sql:87-105`), and migration `0140` states the binding doctrine that legal generation evidence is immutable and naturally retry-safe (`db/migrations/0140_legal_generation_immutability.sql:1-5`).

## 3. Residual canon-fit findings

### SEM-R1 — Envelope-document hash binding is application-only, not database-enforced

`signature_envelope_documents.generated_document_id` is nullable, while `document_hash` is constrained only to hexadecimal shape (`db/migrations/0106_legal_workflow_foundation.sql:290-301`). The application happens to copy `row.rendered_hash` into the envelope-document row (`lib/legal-workflow/signature-service.ts:192-197`), but no migration trigger or constraint mechanically requires:

- `generated_document_id` to be present for generated signature-ready artifacts;
- `document_hash` to equal the referenced immutable generated artifact's `pdf_sha256`;
- the document instance, generated document, workflow, and contract instance to remain congruent at the database layer.

The underlying generated artifact hash is immutable, but a mislabeled envelope-document hash can still be inserted during draft/creation by any authorized management/system path or future bug. After send, `0155` preserves the mislabeled hash perfectly. Immutability strengthens whatever was written; it does not prove the written hash was correct.

**Required acceptance probe:** `SIGENV-HASH-BIND` — attempts to attach a signature envelope document with a syntactically valid but mismatched `document_hash`, or without the generated-artifact linkage required for generated signature-ready artifacts, must fail closed at the database layer. A correct matching row must pass. Any manual/wet-ink exception must be explicitly typed rather than represented as a generated-artifact hash.

### SEM-R2 — Recipient identity and field geometry remain mutable after send, breaking package-evidence congruence

The idempotency key incorporates recipient email/role/signing order/authentication level and exact field type/page/coordinates/dimensions/required flag (`lib/legal-workflow/signature-service.ts:128-132`). Those same recipient and field rows are persisted as package structure (`:203-217`). The recipient table stores identity and ordering fields (`db/migrations/0106_legal_workflow_foundation.sql:306-323`), and the field table stores type, page, coordinates, dimensions, requiredness, and validation state (`:326-343`).

Migration `0155` protects only `signature_envelope_documents`. It does not protect recipient identity fields or signature-field geometry after the envelope leaves preparation. Contractor and anonymous request actors are read-only for these projection tables (`db/migrations/0224_contractor_signature_write_isolation.sql:1139-1157`), and request-actor direct writes are trigger-rejected (`:1039-1062`), but management/system paths can still mutate rows. Status transitions must remain mutable; identity, ordering, authentication, provider-recipient binding, field placement, field type, dimensions, and requiredness should not silently mutate after send.

This also creates an idempotency-congruence hazard: a repeat of the original creation input returns the existing active envelope solely because the original idempotency key matches (`lib/legal-workflow/signature-service.ts:138-153`), even if mutable recipient/field rows no longer reflect the input that produced that key. The synthetic provider raw payload preserves only recipient key/role/order and `fieldCount`, not full field geometry (`lib/legal-workflow/signature-provider.ts:126-135`), so it does not independently repair this evidence gap.

**Required acceptance probes:**

- `SIGENV-RECIPIENT-IDENTITY-IMMUTABLE` — after send, updates to recipient role, full name, email, signing order, authentication level, signatory binding, or provider-recipient binding must fail closed; status transitions through controlled lifecycle paths must still pass.
- `SIGENV-FIELD-GEOMETRY-IMMUTABLE` — after send, inserts/deletes of fields and updates to field type, page, coordinates, dimensions, requiredness, recipient binding, or document binding must fail closed; pre-send validation-status transitions may remain allowed only until the send boundary.
- `SIGENV-IDEMPOTENCY-CONGRUENCE` — when an active envelope is returned by idempotency key, the persisted recipient/field/document projection must be recomputed or otherwise proven congruent with the input projection represented by that key.

### SEM-R3 — Existing negative test coverage is necessary but incomplete

The landed test proves the narrow document-row immutability behavior (`tests/unit/legal-lifecycle-operations.test.ts:79-131`). It does not test mismatched hash binding, recipient-identity mutation, field-geometry mutation, idempotency congruence after attempted mutation, or concurrent send/attach ordering. Heavy validation green is useful execution evidence, and Viktor wave-2 independently verified the narrow `0155` guard boundary as PASS. Compliance concurs with that narrow verdict. Neither result closes probes that do not exist for SEM-R1/SEM-R2.

**Required acceptance probe:** `SIGENV-IMMUTABILITY-COVERAGE` — the verification pack must enumerate the SEM-R1/R2 negative controls above plus a concurrency probe or a reasoned machine-verified proof that parent-row locking serializes send/attach ordering.

## 4. Compliance disposition

The `0155` migration is a real net-strengthening control for envelope-document membership/hash immutability and should not be reverted. The `0136` index is a correct narrow performance fit. Compliance nevertheless does **not** treat signature-envelope evidence immutability as canon-complete because SEM-R1 through SEM-R3 remain open.

These residuals do not alter the contract-generation remediation track. They do not authorize legal-source regeneration. They should be routed to product-engineer/migration ownership as additive evidence-integrity hardening, independent of the already-launch-blocking C-1/C-2/C-2A/H-0 contract-content repair. Arsen has separately escalated a migration-numbering/monotonic-rail interaction for the `0155` renumber; that stewardship question may change the migration filename or convergence handling, but it does not change the semantic SEM-R1/SEM-R2 evidence-integrity requirements. Acceptance probes should bind to the parent-locking trigger semantics and package-evidence congruence rather than to the numeric migration filename.

## 5. Current mission status at this head

1. Contract-generation remediation specification: complete and current; controlled contract-generation diff remains empty.
2. Illinois/V5 legal analysis and proposal-only redlines: complete and current; controlled legal-package diff remains empty.
3. Product-engineer C-1/C-2/C-2A/H-0 implementation: not observed in the controlled scope.
4. Legal redline regeneration: still prohibited.
5. Golden-fixture canon review: already published; Gino's later addendum corroborates Compliance's arithmetic review and concurs with runner-level integer-cent hardening. It does not create a new Compliance assignment.
