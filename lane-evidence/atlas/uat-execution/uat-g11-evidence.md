# UAT-G11 execution evidence

**Disposition:** pass
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review (synthetic/nonproduction)
**Executed:** 2026-12-16T09:05Z – 2026-12-16T09:35Z

## Observed vs expected

**Upload (steps 1-2):** as the owner (management), a clearly synthetic minimal PDF (`synthetic-evidence.pdf` — content literally reads 'SYNTHETIC UAT EVIDENCE - NOT A REAL DOCUMENT') was submitted through the manual-execution form on workflow `8cc5c1a2` for a non-terminal document, method `wet_signature`. Results verified in the database:
- manual execution record `d48f3625` created with verification_status **`pending_review`** — upload does NOT create instant execution (pass)
- document object hash-pinned (sha256 present), `malware_scan_status=clean` from `local_heuristic_development_scanner`, not quarantined, scan event row recorded with evidence reference (scan status/document object id/record id all captured per step 2)
- workflow events appended: `manual_execution_received_pending_review`, `manual_checklist_recalculation_requested` — pending, not executed

**Self-verification negative test (step 3):** the same user (owner/submitter) submitted the verify form — server rejected it: verification_status remained `pending_review`, reviewer null. Error surfaced visibly. The enforcement is explicit in the service layer: `manual execution requires independent review by a different user`. Pass.

**Independent verification (step 4):** a distinct user (`synthetic.controller@example.invalid`) was granted the `compliance` role as documented test setup (the role carries `legal.signature.manage`; initial attempt without it correctly rendered 'Access not permitted' — positive evidence the surface is permission-controlled, see note). Controller verification with notes succeeded: status **`verified`**, reviewer_user_id present and **distinct from submitter** (verified `reviewer<>submitter` in SQL).

**Post-verification state (step 5):**
- exactly **1** `executed_legal_documents` row for the workflow: `nonbinding_synthetic=true`, `execution_method` non-electronic — explicitly synthetic/manual/non-electronic by construction
- document instance advanced (manual path) while **all 49/49 rows remain execution_blocked** — the synthetic document state advance does not lift execution blockers, exactly per script requirement
- no evidence mutation affordances exist in the UI; executed rows are insert-only with immutability enforced at schema level

**Fixture-gap note (faithful):** the canonical seed ships exactly one legal-signature-authorized user (company_owner). `legal_counsel` does NOT carry `legal.signature.manage` (only approval/evidence permissions); `compliance`/`executive_management` do. Independent review therefore requires either a second owner or a compliance/executive user — worth a product decision on whether manual-execution verification should be separable for legal_counsel. Recorded for the implementation/product lane; test setup grant documented and remaining in place for reproducibility (synthetic users only).

## Failure-condition check

Self-verification succeeding: **not observed** (hard-fails). Scan/quarantine bypass: not observed — scan pipeline rows created for every upload. Mutable execution evidence: no mutation surface. Manual verification represented as real legal execution: not observed — rows carry nonbinding_synthetic/manual method and blockers persist 49/49.

## Raw observations

```json
{
 "upload": {
  "manualRow": "d48f3625-05a2-41c6-853f-d7ac49079086|pending_review|wet_signature",
  "scan": "clean|local_heuristic_development_scanner",
  "docObject": "t|clean|t",
  "events": [
   "manual_execution_received_pending_review\r",
   "manual_checklist_recalculation_requested"
  ]
 },
 "selfVerify": {
  "formPresent": true,
  "url": "http://127.0.0.1:3110/legal-workflows/8cc5c1a2-7253-439b-aa12-dd9f309c30cf",
  "errorVisible": true,
  "statusAfter": "pending_review"
 },
 "independentVerify": {
  "statusAfter": "verified|t|t",
  "executedRows": "1|1|1",
  "blocked": "49|49"
 }
}
```

## Screenshots

- g11-01-workflow-before.png / g11-02-after-upload.png — upload flow
- g11-03-self-verify-result.png — self-verify rejection
- g11-04-controller-view.png — permission denial before role grant (positive permission evidence)
- g11-06-controller-workflow.png / g11-07-after-verify.png — independent verification
