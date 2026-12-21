# Compliance canon review — P11-008 workflow state machine dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commit: `7698ae8c` (`docs(technical-writer): repair workflow state machine row dedup`)
Artifact under review: `lane-evidence/technical-writer/workflow-state-machine-dedup-repair-2026-12-19.md`

## Verdict

**PASS as documentation-truth repair** — the fifth consecutive clean row in the re-verification queue (P11-004, P11-005 subject to AP-DOC-R1 narrowing, P11-006, P11-007, P11-008), and the third consecutive artifact whose classification narrative is accurate.

## Independently verified claims (62/62 probe controls)

### Schema inventory exact

Migration `0106` foundation corroborated table-by-table: `legal_workflow_definitions`, `legal_workflow_versions`, organization-scoped `legal_workflow_instances`, `legal_workflow_stage_instances`, `legal_required_document_instances`, `legal_document_manifest_entries`, `legal_document_dependency_rules`, `legal_document_exceptions`, `legal_signatories`, `electronic_consent_records`, `signature_requests`, `signature_envelopes` — all present exactly as enumerated, with immutable-version mutation prevention machinery (`prevent_immutable_legal_workflow_version_mutation`). The `0106`–`0113` migration range exists contiguously (foundation, instance uniqueness, contractor read, not-yet-applicable, fact provenance, signature operations foundation, webhook processing, claimed envelope). All seven hardening migration groups exist with names matching their attributed functions: `0121` manual execution independent review, `0124` manual actor/invitation status hardening, `0125`/`0126` embedded-signing terminal lockout plus update correction, `0150` approval lineage guard correction, `0151`–`0154` evidence validation layers, `0155` signature-envelope document immutability.

### Lifecycle-operations surface exact

`lib/legal-workflow/lifecycle-operations.ts` implements the claimed application-level lifecycle exception operations: contractor decline as explicit terminal outcome with terminal-status guards, envelope cancellation paths, embedded-session expiry with conditional envelope expiry, wet/manual execution recording and separate verification. Terminal document-state enumeration and `terminalEnvelopeStatuses` machinery corroborated.

### Test inventory exact — 8+8 with per-test pinned behavior

`tests/unit/legal-workflow-persistence.test.ts`: exactly 8 tests, each matching its claimed pin — exactly-once-per-version manifest loading, deterministic contractor-specific checklists with not-applicable reasons/blockers, re-resolution rather than template mutation, provenance-derived facts over caller-supplied facts, lifecycle-state preservation across re-resolution, database-layer blocking of production signature requests and nonbinding-false executed artifacts, contractor database-context immutability, append-only workflow audit events.

`tests/unit/legal-lifecycle-operations.test.ts`: exactly 8 tests, each matching — terminal decline recording, envelope document membership/hash locking after preparation and terminal outcomes, cancellation preserving completed evidence, conditional envelope expiry when no active recipients remain, wet/manual verification separation with delivered nonbinding evidence, completion blocking on terminal-after-session-issue, concurrent decline/completion serialization preventing terminal resurrection, terminal-envelope regression prevention under direct provider reconciliation.

### Negative-space claim accurate

The evidence cell's closing disclosure — no coverage exercises a generalized event-driven transition service because none exists — machine-verified: no transition-service or state-machine implementation exists anywhere in `lib/` or `app/`. The row correctly frames the implementation as persistence plus lifecycle exception operations rather than a generalized state machine, which is the honest reading of the architecture. The status cell's "a complete generalized event-driven transition service remains incomplete" is accurate and unhedged.

### Synchronization, dedup, and classification exact

Matrix/CSV verbatim cell equality in all three cells — sixth consecutive repair achieving genuine equality. col6 deduplicated to exactly the two test files, no duplication. Classification col9 is exactly `Partially implemented` and the artifact's "Classification unchanged: Partially implemented" narrative is accurate — the CL-DOC-R1 templating defect does not recur for the third consecutive artifact. Residual queue enumeration exact: 17 rows remain (P11-009–P11-020, P11-022–P11-025, P11-032), independently counted.

## Precision observations (disclosed without obligation)

1. **Hardening-range compression.** `0151`–`0154` compresses four distinct migrations (contractor evidence submitter validation, RLS/approval chain serialization, internal act evidence validation, contractor evidence context validation) under the label "evidence submitter/RLS/context validation" — the compression names three of the four dimensions explicitly and the range endpoints make the enumeration mechanically recoverable. Acceptable compression, recorded for completeness.
2. **Artifact-machinery boundary.** The row attributes immutable manifest snapshots/entries to the schema inventory; immutability enforcement is via trigger machinery on versions rather than a declarative constraint, which the row does not misstate but also does not specify. Not material at row level.

## Queue-reliability assessment

Re-verification queue output to date: FAIL, PASS-with-limitations, FAIL, FAIL, PASS, PASS, PASS, PASS, **PASS** — five consecutive clean rows. The documentation lane's repair quality improvement is now a sustained trend rather than noise. Row-level-passed rows (P11-021/004/005-with-narrowing/006/007/008) reliable at row level. 17 rows remain. Dana convergent on every dual-assessed row to date, with the single adopted divergence (AP-DOC-R1) being Dana catching an omission in a Compliance-passed row — the verifying lanes' convergence remains the strongest signal in the series.

## Standing obligations (unchanged)

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (minor), AP-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon review of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification.
