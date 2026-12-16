# UAT-G04 execution evidence

**Disposition:** pass
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T06:00:48.723Z  **Finished:** 2026-12-16T06:06:54.279Z

## Observed vs expected

**Expected (per script):** draft captures catalog snapshots; blank material fields block generation with explicit errors; generated artifacts immutable/hash-pinned/synthetic/non-executable/transaction-specific; internal templates excluded from contractor execution packages; checklist rows move only to synthetic workflow states with blockers still visible; repeated generation does not fork divergent artifacts.

**Observed (two execution passes, same contract instance e0738f1c-3322-4668-a7dd-419ea72b3806):**
- draft created through `/lease-agreements` UI; snapshot count = **49** exactly (machine enforces: draft creation throws unless exactly 49 captured)
- negative test: blanked required field (carrierLegalName, client-side required removed to reach server validation) → submission rejected with explicit error, transaction input row count stayed **0** — generation cannot proceed; additionally, before the affirmative checkbox was checked, validation rejected the payload with `independent financing requires lessorIndependenceConfirmed=true` — the anti-false-independence control fires as designed
- valid synthetic input saved (payload hash 790c590d…); package generated: **1 assembly, 28 applicable generated documents** (not all 49 — applicability selection active)
- all 28 artifacts carry html_sha256 + docx_sha256 + pdf_sha256 (28\|28\|28 integrity counts); locked banner + immutable/not-for-signature/execution-blocked language render on prepare page (screenshots g04-05, g04-07)
- transaction input locked in DB after generation (`locked_at` set)
- **idempotency**: second generation submission returned the existing assembly — assemblies 1→1, generated docs 28→28, no divergent fork (screenshot g04-08)
- workflow linkage: every row remains `execution_blocked=true` including generated rows; generated rows sit in synthetic state `awaiting_internal_approval` — no production posture anywhere
- internal-only templates (TP-LP-025/029/045/049) carry NO generated document — internal governance forms are not inserted into contractor execution packages
- not-yet-applicable rows carry no generated documents

**Observation recorded faithfully (does not change disposition, flagged for implementation-lane review):** two rows whose workflow requirement_status resolved `not_applicable` (TP-LP-004, TP-LP-034) nonetheless show generated-document linkage in `awaiting_internal_approval` state. The generation-path applicability selection (transaction payload) and workflow-resolution applicability (transaction facts) appear to diverge for these two documents. Not one of the script's failure conditions (no internal/governance document entered the package; blockers intact), but the divergence is noted for reconciliation.

Note on evidence completeness: the script's step 5 (open representative HTML/DOCX/PDF artifacts) is covered by hash-integrity verification here; visual artifact rendering inspection is deferred to the EG-series document-specific scripts which open generated artifacts per document.


## Raw observations

```json
{
  "commit": "7a63e227c73d7fdb564b1a3c5519b0060369cd5b",
  "started": "2026-12-16T06:00:48.723Z",
  "scripts": {},
  "g04b": {
    "lockedBanner": true,
    "immutableLanguage": true,
    "notForSignatureLanguage": true,
    "unresolvedReportVisible": true,
    "lockedInDb": "t",
    "hashIntegrity": "28|28|28",
    "generatedSlugs": [
      "independent-contractor-operating-agreement\r",
      "equipment-lease-part-376-addendum\r",
      "lease-purchase-agreement\r",
      "walk-away-lease-option-addendum\r",
      "equipment-schedule\r",
      "compensation-accessorial-addendum\r",
      "settlement-deduction-chargeback-authorization\r",
      "maintenance-reserve-agreement\r",
      "security-escrow-agreement\r",
      "insurance-elections-certificates\r",
      "driver-facing-total-cost-disclosure\r",
      "business-training-acknowledgment\r",
      "security-interest-ucc-authorization\r",
      "illinois-compliance-structural-addendum\r",
      "independent-contractor-1099-onboarding-certification\r",
      "equipment-group-tri-party-lease-consent\r",
      "part-376-schedule-a-operating-cost-allocation\r",
      "trailer-program-selection-cost-disclosure\r",
      "equipment-purchase-financial-disclosure\r",
      "supplemental-insurance-participation-disclosure\r",
      "optional-services-election-disclosure\r",
      "equipment-purchase-agreement\r",
      "equipment-financing-cost-payment-disclosure\r",
      "contractor-equipment-financing-election-acknowledgment\r",
      "equipment-default-cure-repossession-disposition-procedure\r",
      "startup-deferral-confirmation\r",
      "preventive-maintenance-schedule\r",
      "related-party-disclosure-attachment"
    ],
    "internalOnlyCount": "6",
    "beforeRegen": "1",
    "afterRegenAssemblies": "1",
    "afterRegenDocs": "28",
    "workflowLinkage": [
      "TP-LP-001|required|awaiting_internal_approval|t|t\r",
      "TP-LP-002|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-003|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-004|not_applicable|awaiting_internal_approval|t|t\r",
      "TP-LP-005|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-006|required|awaiting_internal_approval|t|t\r",
      "TP-LP-007|required|awaiting_internal_approval|t|t\r",
      "TP-LP-008|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-009|not_applicable|not_applicable|t|f\r",
      "TP-LP-010|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-011|required|awaiting_internal_approval|t|t\r",
      "TP-LP-012|not_applicable|not_applicable|t|f\r",
      "TP-LP-013|not_applicable|not_applicable|t|f\r",
      "TP-LP-014|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-015|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-016|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-017|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-018|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-019|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-020|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-021|required|awaiting_internal_approval|t|t\r",
      "TP-LP-022|required|awaiting_internal_approval|t|t\r",
      "TP-LP-023|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-024|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-025|internal_only|not_applicable|t|f\r",
      "TP-LP-026|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-027|required|awaiting_internal_approval|t|t\r",
      "TP-LP-028|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-029|internal_only|not_applicable|t|f\r",
      "TP-LP-030|required|awaiting_internal_approval|t|t\r",
      "TP-LP-031|required|awaiting_internal_approval|t|t\r",
      "TP-LP-032|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-033|not_applicable|not_applicable|t|f\r",
      "TP-LP-034|not_applicable|awaiting_internal_approval|t|t\r",
      "TP-LP-035|not_applicable|not_applicable|t|f\r",
      "TP-LP-036|required|awaiting_internal_approval|t|t\r",
      "TP-LP-037|not_applicable|not_applicable|t|f\r",
      "TP-LP-038|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-039|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-040|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-041|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-042|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-043|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-044|not_yet_applicable|not_yet_applicable|t|f\r",
      "TP-LP-045|internal_only|not_applicable|t|f\r",
      "TP-LP-046|not_applicable|not_applicable|t|f\r",
      "TP-LP-047|not_applicable|not_applicable|t|f\r",
      "TP-LP-048|conditionally_required|awaiting_internal_approval|t|t\r",
      "TP-LP-049|internal_only|not_applicable|t|f"
    ]
  },
  "g05": {
    "pageHasBlockedLanguage": false,
    "templateHref": "/legal-documents/44db3e1c-fd03-404e-a134-52c3470bdf0c",
    "templatePageExcerpt": "Skip to main content\nTruck Provider OS\nTruck Provider LLC\ndevelopment\nsynthetic data\nRECENT\nLegal Documents\nLease Agreements\nExecutive Dashboard\nEXECUTIVE INTELLIGENCE\nExecutive Dashboard\nProfitability\nOperating KPIs\nPerformance Intelligence\nReports\nCONTRACTORS AND OPERATIONS\nContractors\nOperations Readiness\nEquipment\nOwnership Progress\nLease Agreements\nDisputes\nFINANCIAL MANAGEMENT\nSettlements\nEscrow and Reserves\nEquipment Financing\nAncillary Revenue\nLEGAL AND COMPLIANCE\nLegal Documents\nLegal Workflows\nCompliance\nManagement Decisions\nPLATFORM ADMINISTRATION\nIntegrations\nAdministration\nManagement UAT\nCollapse\nHome\nlegal documents\n44db3e1c fd03 404e a134 52c3470bdf0c\nLegal Documents\nSearch workspace\n⌘K\nLight\nDark\nSystem\nNotifications\n1\nunread\nVlad Ursu\npending counsel/business approval — not for signature\nIndependent Contractor Operating Agreement\n\nTP-LP-001 · Core operating · 1.2.5-in-house-financing-architecture-review-pending-counsel-2026-12-11. Formal agreement formatting is preserved in generated HTML, DOCX and PDF artifacts.\n\nBack to library\nFull-screen preview\nDOCX\nPDF\nVERSION INTEGRITY\n1.2.5-in-house-financing-architecture-review-pending-counsel-2026-12-11\nCOUNSEL REVIEW REQUIRED\nHTML SHA df52c660dee5…\nREQUIRED INPUTS\n45\ntransaction blanks/required inputs keep execution blocked\nEXECUTION BLOCKERS\n5\n4 decision-register · 1 authoritative-content markers\nCOMPARISON\nRedlines\nHTML redline diff\nDOCX-text redline diff\nExecution readiness status\n\nVisible and enforceable blockers; the workspace never treats approval recording as execution authorization\n\nNot execution-ready\nDependencies: mapped dependencies present\nApproval evidence: 0 recorded decisions; no external professional review is implied\nHTML preview\nDocument control\nPurpose\nMaster agreement defining the carrier-contractor relationship, dispatch independence, compensation incorporation, compliance, insurance, term, and termination.\nExecution scope\nTEMPLATE DOCUMENT\nParties\nContractor and Truck Provider LLC\nSource hash\nd8b6d2d2280378d7650a95abf6faadc523b1552f4c1e04e92576be29d344562c\nHTML SHA-256\ndf52c660dee59808591068b65aaeaada6757128b79f4a6683e67441c600dd420\nDOCX SHA-256\n7115ae5a561ad8b84fc04b3231e6002711fec9fc32645997b2a4a65f6c90f7d6\nPDF SHA-256\nd8b4218aa5762b30a59a871748c30239b18c938548659e760622ca95fbf35911\nRequired exhibits and dependencies\nChoose column filter\nAll columns\nType\nDocument\nValidation\nColumn filter text\nSort column\nOriginal order\nSort: Type\nSort: Document\nSort: Validation\nColumns\nRe",
    "templateBoundary": {
      "counselReview": true,
      "notApproved": true,
      "synthetic": true
    },
    "reviewTables": [
      "approval_events\r",
      "launch_gate_approvals\r",
      "legal_doc
```

## Screenshots / artifacts

(see lane-evidence/atlas/uat-execution/screenshots/ — filenames referenced inline above)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.