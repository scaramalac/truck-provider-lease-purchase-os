# Performance Audit — payload-v1 merge `b18bc5b02` (PR145, migration count 244 → 255)

**Date**: 2026-12-25
**Auditor**: latency-optimizer
**Event**: THE pending payload landing. 51 app/lib files, +5046/-210; 11 new migrations (0249-0259); 34 new query sites.

## Manifest reconciliation — important canon correction

The pre-staged `v2-landing-verification-manifest.json` (violation-range `87cb4ec5..4325b7ea` byte-verification) **does not match this payload**: payload-v1 carries step-up-MFA / reconciliation-gate / RLS-matrix compliance content, NOT the violation-range migrations (walkaway economics, presentation approvals, 36-month term, equipment history, settlement dispute — manifest 0248-0254-equivalents). **The violation-range re-landing remains pending; the byte-verification manifest stays hot for that future event.** Payload-v1 required and received full de-novo audit instead.

## Migration analysis (0249-0259)

- **4 new tables**: ceremony/evidence/artifact class (step-up verifications, policies, reconciliation ceremonies, matrix artifacts) — write-once low-volume security artifacts. No hot-read exposure.
- **3 new indexes**: `privileged_step_up_verifications_user_class_time` composite + 2 unique indexes on financing-election chain shape (`contractor_financing_election_one_root`, `contractor_financing_election_linear_chain`). Constraint-supporting, correctly scoped.
- **RLS policies (0255, 0256) target ONLY the new low-volume tables** (`privileged_step_up_verifications`, `privileged_action_step_up_policies`, `transaction_related_party_matrix_artifacts`). **Zero policy changes on existing hot-traffic tables** — the certified baseline's query plans are untouched. Policy predicates are simple stable-function organization-scoping shapes evaluated at ceremony volume — negligible cost class.
- **0257 GUC-read removal — performance-positive direction**: `app_actor_type()` no longer reads `current_setting('app.actor_type')` anywhere; removing per-call GUC lookups from function evaluation.

## Query-shape analysis (34 new query sites)

Concentration: legal-workflow (8), admin-users (4), matrix-persistence (3), election-persistence (3), financing-elections (3) — **all operator-initiated ceremony/governance paths, zero hot-read surface**.

**N+1 shapes found — 2 in legal-workflow.ts** (`for (const document of documents.rows) { await db.query(...) }`):
- `approveDocumentsForPresentationAction` (new function, line 97)
- `prepareSyntheticSigningPackageAction` (line 167 — evolved pre-existing pattern; file carried 1 such loop pre-payload, now 3 occurrences across variants)

Severity assessment: **LOW, non-blocking**. (a) N is documents-per-signing-package — bounded small (single digits in practice); (b) path class is operator ceremony (package approval/signing preparation), not interactive browsing; (c) the pattern is consistent with the codebase's pre-existing convention in the same file. **Optimization note registered**: batchable via `WHERE generated_document_id = ANY($1)` single-query rewrite — candidate for fast-follow register class, priority low.

## Verdict

**Performance-acceptable by construction.** Zero regression vectors on certified hot paths: RLS confined to new low-volume tables, indexes correctly scoped, ceremony-path query shapes consistent with codebase convention, GUC removal net-positive. No measurement follow-up required. Zero blocking findings.

## Watch items carried forward

- **Violation-range migration re-landing still pending** — `v2-landing-verification-manifest.json` byte-verification protocol remains armed for the real event (manifest 0248-0254 content will land under shifted numbering).
- legal-workflow per-document loop batching opportunity (low priority).
- `document_objects` full-scan keyset-pagination revisit at scale (from PR154 disposition).
- Cloud validation duty: armed; owner authorization for migration application to cloud staging remains the gate — now covering 255 migrations.
