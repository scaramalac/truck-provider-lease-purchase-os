# Code Reaper — residual dead-local semantic triage (2026-12-18)

Lane: `code-reaper`  
Base inventory: diagnostic baseline `raw/tsc-no-unused-locals.txt` at source base `ca62e137308f77c625a00182858d94fcb5d0054c`  
Status: read-only semantic triage. No product/test/script mutation is proposed by this file alone. No validation PASS is claimed.

## Why this file exists

CR-DC-001..005 removed the compiler-proven `app/`/`lib/` dead bindings that were mechanically safe; CR-DC-007 removed four zero-runtime-graph-risk test bindings; CR-DC-008 is prepared but validation-incomplete. The remaining TS6133 diagnostics are **not** a uniform dead-code class. Several are semantic defect signals or arrangement preconditions. This triage prevents indiscriminate reaping.

## Residual triage after hypothetical application of CR-DC-001..008

### Do not reap without domain adjudication — probable missing behavior or validation gap

| location | symbol | triage |
|---|---|---|
| `app/(authenticated)/performance/analytics/page.tsx:62` | `averageScore` | Pure unused calculation, but likely missing analytics surfacing rather than accidental residue. Route to performance owner. |
| `app/(authenticated)/performance/operations/page.tsx:11` | `percent` | Unused formatting helper; likely incomplete operational UI. Route to performance owner. |
| `lib/finance/equipment-group.ts:657` | `terminalOutstandingPrincipal` | Financial reconciliation semantics: computed terminal principal unused while related receivables/portfolio values are used. Possible defect signal; finance owner must adjudicate. |
| `lib/legal-workflow/signature-provider.ts:117` | `envelopes` | Instance store unused while module-level store is used. Possible isolation/design defect; signature owner must adjudicate. |
| `scripts/validate-legal-package.ts:53` | `docxText` | Do not blind-reap. DOCX text is extracted but never consumed while banned-pattern scanning occurs only over authoritative source text. This may be an incomplete legal-package validation control, not dead code. Route to legal-validation owner. |
| `tests/unit/rob-validation-guards-2.test.ts:49` | `controlId` | Assigned from `governance_controls` but later payload uses literal `not-a-uuid`; either the variable is dead or a test arrangement was intended to use a real control id. Governance-test owner must adjudicate. |

### Arrangement preconditions or side effects — do not remove the call; at most drop assignment after owner review

| location | symbol | triage |
|---|---|---|
| `tests/unit/signature-webhook-control-plane.test.ts:483` | `sourceConfiguration` | The result is unused, but `approvedConfiguration(sourceOrganizationId)` mutates approval state. Never remove the call. Dropping only the assignment is cosmetic and low value. |
| `tests/unit/database-foundation.test.ts` multiple sites | `contractorId`, `userId` | `firstContractor`/`firstUser` throw when expected seed rows are missing. Even where results are unused, the calls act as fixture precondition assertions and may be intentionally conservative. Do not mechanically remove. |
| `tests/unit/signature-webhook-hardening.test.ts:78` | `configuration` | Initial `getSignatureWebhookConfiguration` is a pure select and result is unused. This is a genuine dead read candidate, but it sits in security webhook hardening tests; stage only as a separate low-priority patch with explicit security-test review. |

### Mechanically dead but low-value / validation-infrastructure-adjacent

| location | symbol | triage |
|---|---|---|
| `scripts/release-candidate-audit.ts:477` | `populatedTables` | Pure computed list never read. Removal is mechanically safe, but the variable may indicate intended detail output. Low priority; validation-owner review preferred. |
| `scripts/seed.ts:870` | `legalEntityId` | Dead assignment from a pure select; because there is no existence assertion, the query itself is also behaviorally dead. Still seed infrastructure — seed owner should confirm this was not intended as a precondition. |
| `tests/unit/database-foundation.test.ts:392` | `tag` | `suffix()` result unused in the counsel/launch-gate test. Random generation has no required side effect, so this is mechanically dead; low value. |

## Consequence for Code Reaper queue

No additional residual-local removal patch is currently staged beyond CR-DC-008. The only plausible next low-risk candidates are narrow test/script hygiene removals (`configuration` dead read, `populatedTables`, `tag`), each as an independent patch and only after full detached validation. Anything touching financial semantics, signature isolation, legal-package validation, governance controls, or fixture preconditions remains deferred to domain owners.

This triage is consistent with the honesty doctrine: compiler non-use is mechanical evidence, but it is not sufficient proof of semantic removability.
