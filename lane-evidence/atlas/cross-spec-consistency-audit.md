# ATLAS Cross-Spec Consistency Audit

Date: 2026-12-16
Auditor: ATLAS (self-audit of own lane artifacts, disclosed independence limitation — independent re-review welcome)
Integration head at audit time: post-`f023e85` (Q16 push); CI tip includes `3ee0de8` workflow_dispatch trigger.

## Scope and method

Documents audited (all Atlas-authored this cycle):

1. `docs/scrub-inventory-scanner-spec.md` (+Q6 encoding amendment)
2. `docs/counsel-decision-matrix-rr026.md`
3. `docs/runbooks/settlement-operations.md`, `escrow-accounting.md`, `dispute-handling.md`, `contractor-onboarding-offboarding.md`, `incident-response.md`
4. `docs/phase12-rc-validation-plan.md`
5. `docs/INDEPENDENT_ASSURANCE_REGISTER.md`
6. `docs/phase13-production-infrastructure-spec.md`
7. `docs/phase16-pilot-operations-plan.md`
8. `docs/phase11-execution-gate-uat-scripts.md`
9. `docs/phase19-extreme-qa-plan.md`
10. `docs/contractor-data-privacy-spec.md`
11. `docs/phase17-launch-spec.md`
12. `docs/integration-vendor-evaluation-template.md`
13. `docs/phase18-bi-saas-architecture-spec.md`
14. `docs/legal-amendment-governance-spec.md`

Method: mechanical extraction of every backticked file reference in the Atlas-authored set (55 unique concrete references — glob-pattern references like `app/(authenticated)/**` excluded from existence checking); existence verification against the integration tree; boundary-language verification per document by direct reading (not grep-only — the initial grep produced false negatives because boundary statements are phrased differently per document); pairwise control-surface analysis for contradictions; terminology comparison across documents.

## 1. Contradiction matrix

| # | Control surface | Documents | Finding | Disposition |
|---|---|---|---|---|
| C-1 | Security escrow doctrine | settlement-operations runbook vs escrow-accounting runbook vs canon | settlement runbook states current canon does not use security escrow and any nonzero contribution is a control exception; escrow-accounting runbook governs reserve/escrow operations generally. Surface tension only — security reviewer already ruled these consistent (canon-exception doctrine). No contradiction, but the underlying machine/canon divergence in `lib/settlements.ts` remains open for an implementation lane | FLAGGED to implementation lane; documented in assurance register item 6 |
| C-2 | CI heavy-validation forcing mechanism | phase12 RC plan §2.1 mechanism 4 (manual re-run) vs actual GitHub run-attempt semantics | **LIVE CONTRADICTION.** Pat demonstrated and CTO adjudicated that a GitHub re-run is a new attempt of the same run object whose status flips to in_progress, excluding the sha's own run from green_shas — mechanism 4 as documented in Q14 does not work. Correction assigned as queue item 18 | OPEN — fixed in Q18 commit immediately following this audit; documented here for audit-trail completeness |
| C-3 | Manual UAT vs automated RC gates | phase11 UAT scripts (scripts "will be executed during RC validation") vs phase12 RC plan hard gates | RC plan hard gates are automated; manual UAT execution is not enumerated as an RC gate. Not a contradiction — a coverage gap: manual UAT evidence is not currently required by any RC gate row | FLAGGED for CTO adjudication: whether manual UAT completion evidence should become an explicit RC-G row; Atlas does not own RC gate semantics unilaterally |
| C-4 | Raw location retention | privacy spec (GPS raw location 90-day rolling) vs vendor evaluation ELD criteria (federal 6-month ELD record retention) | Different data classes: GPS raw telematics vs regulated ELD records. No contradiction, but adjacent retention numbers risk operator confusion | RESOLVED by documentation in section 4 term-precision table; no edit needed — both documents already scoped correctly |
| C-5 | Separation-of-duties staffing | phase16 §7.3 (preparer/approver/poster may not collapse) vs phase17 §3.2 (minimum three settlement-capable people) vs settlement runbook | Consistent — phase17 derives the staffing floor from the phase16 rule. No contradiction | none |
| C-6 | Audit-chain external anchoring | phase19 §5.1 (required before real data) vs phase13 spec (object storage versioning/legal hold) vs privacy spec (chain destruction certificate anchored externally) | Consistent and mutually reinforcing — phase13 provides the storage primitive, phase19 the security requirement, privacy the lifecycle endpoint. No contradiction | none |
| C-7 | Vendor-identity doctrine | vendor evaluation template vs scrub spec vs settlement runbook §3.2a | Consistent — all three enforce procurement-time-only; scrub spec inventories vendor identifiers as detection targets, runbook treats vendor identifiers in settlement evidence as control exceptions, template defines the sanctioned location | none |
| C-8 | Execution-blocker posture | RR-026 matrix vs amendment governance spec vs Q9 UAT scripts | Amendment spec explicitly restates all 49 documents remain execution-blocked; consistent with RR-026 and UAT. No contradiction | none |
| C-9 | Rollback/halt authority | phase16 (rollback triggers, halt authority per wave) vs phase17 §5 (independent halt authority — any one of three roles can halt) | Consistent escalation — phase17 widens authority scope for commercial scale. No contradiction | none |
| C-10 | KPI data-quality representation | phase18 (never represent partial_synthetic as better) vs phase16/17 telemetry requirements | Consistent — telemetry reviews require measured actuals; phase18 governs representation. No contradiction | none |

No irreconcilable contradictions found. One live contradiction (C-2) is corrected in the Q18 commit; one machine/canon divergence (C-1) and one RC-gate coverage question (C-3) are flagged to their owning lanes/CTO.

## 2. Orphaned references

Mechanical verification of 55 unique concrete file references across all Atlas-authored documents: **zero orphans** — every referenced path exists at integration tip.

Notes:

- Glob-pattern references (`app/(authenticated)/**`, `lib/integrations/*`, etc.) excluded from existence checking by design; spot-verified their base directories exist.
- Out-of-scope observation: `docs/FINAL_ACCEPTANCE_AUDIT_CORRECTIONS.md` (not Atlas-authored) references `lib/contract-generation.ts`, which does not exist in the current tree. That document is a historical point-in-time audit, so the reference is historical accuracy rather than defect — but future readers may be confused. FLAGGED for awareness to the documentation-maintenance lane; not Atlas's to fix.
- `db/migrations/0001`–`0097` range reference in `docs/FINAL_DELIVERY_PACKAGE.md` is range shorthand, not an orphan.

## 3. Boundary-language conformance

Verified by direct reading of each document's opening and closing sections:

| Document | Boundary language present | Form |
|---|---|---|
| scrub-inventory-scanner-spec | **YES — after amendment in this audit commit** | added explicit Boundary line (previously had non-goals/safety rules but no non-authorization statement — conformance gap found and fixed, Atlas-owned) |
| counsel-decision-matrix-rr026 | YES | "not legal advice, not attorney work product… not a substitute for review by licensed counsel" |
| runbooks (all 5) | YES | each carries explicit Boundary line in header (verified individually — onboarding: "synthetic contractor lifecycle only"; escrow: "synthetic/pre-production"; dispute: "does not itself provide independent adjudication"; incident: ACC-SEC-001 gate; settlement: production prohibition section 7) |
| phase12-rc-validation-plan | YES | three-tier verdict model, RC_COMPLETE explicitly not production authorization, required verdict wording |
| INDEPENDENT_ASSURANCE_REGISTER | YES | "not implementation approval, release approval, production authorization…" |
| phase13-infrastructure-spec | YES | deployment-is-not-activation doctrine, production-disabled gate |
| phase16-pilot-operations-plan | YES | explicit non-authorization language per assignment requirement |
| phase11-execution-gate-uat-scripts | YES | required verdict wording: "not attorney approval… production authorization… or permission to execute documents" |
| phase19-extreme-qa-plan | YES | opening boundary + section-8 restatement |
| contractor-data-privacy-spec | YES | opening boundary + section-9 restatement |
| phase17-launch-spec | YES | opening boundary + section-8 restatement |
| integration-vendor-evaluation-template | YES | opening doctrine + section-6 restatement |
| phase18-bi-saas-architecture-spec | YES | opening boundary + section-7 restatement |
| legal-amendment-governance-spec | YES | opening boundary + section-8 restatement |

Conformance: 14/14 after the scrub-spec amendment in this commit.

## 4. Term-drift findings

| Concept | Terms used across documents | Assessment | Action |
|---|---|---|---|
| Operational stop vs program halt | "stop-work" (runbooks, phase16) vs "halt" (phase16/17) | Distinct but related — stop-work is operational-level, halt is program/wave-level. Not drift, but the relationship is implicit | RESOLVED by documentation here: stop-work = operator-level cessation of a task/cycle; halt = wave/program-level cessation requiring written resumption. Both terms correct in context |
| Customer success vs contractor success | "customer-success operational model" (phase17, assignment language) vs "contractor_success" (KPI category in schema 0050) vs "contractor operations owner" (phase16) | Mild drift — phase17 uses the assignment's term but defines the function as contractor-fair-dealing infrastructure | No edit: phase17 §6 already frames the reconciliation explicitly; schema category `contractor_success` is the canonical machine term |
| Reserve vs escrow | "reserve/escrow" compound usage throughout vs canon "no security escrow" | Consistent compound usage with explicit canon caution where needed | none — already governed by C-1 doctrine |
| Reconciliation diff | "reconciliation diff/diffs" consistent across settlement runbook, vendor template, TMS/fuel descriptions | No drift | none |
| Heavy validation | "heavy validation" / "validate job" / "heavy battery" across phase12 plan and CI gate docs | Minor variation, same referent | Accepted — "the `validate` job" is canonical in normative sentences |
| Execution gate | "execution gate" (Q9 EG-01..37) vs "launch gate" (schema/phase16) vs "entry criteria" (phase19 §7) | Distinct real concepts — execution gates are per-document legal blockers; launch gates are production-activation controls; entry criteria are phase19 data-admission gates | No drift — verified distinct usage is correct; added to this audit as canonical glossary seeds |
| Synthetic boundary | consistent "synthetic/pre-production" phrasing across all documents | No drift | none |

## 5. Fixes applied in this audit commit (Atlas-owned)

1. Scrub-inventory scanner spec: added explicit non-authorization Boundary line (conformance gap in section 3).
2. (In the immediately following Q18 commit, sequenced per queue order) phase12 RC plan §2.1 mechanism-4 correction per Pat/CTO adjudication.

## 6. Flags to other lanes / CTO

| Flag | Owner | Item |
|---|---|---|
| F-1 | implementation lane | machine/canon escrow divergence in `lib/settlements.ts` (carried from assurance register; no owner visible in lane evidence yet) |
| F-2 | implementation lane | `requiredCiOutcomeSteps` still missing three request-server step ids (carried from continuous verification 2026-12-15/16) |
| F-3 | CTO adjudication | whether manual execution-gate UAT completion evidence should become an explicit RC gate row in the phase12 plan (C-3) |
| F-4 | documentation lane (non-Atlas) | historical references to `lib/contract-generation.ts` in FINAL_ACCEPTANCE_AUDIT_CORRECTIONS.md — historical accuracy vs reader confusion |

## Boundary

This audit is a documentation-consistency review. It is not independent verification (author auditing own work — disclosed), not legal review, and not production authorization.
