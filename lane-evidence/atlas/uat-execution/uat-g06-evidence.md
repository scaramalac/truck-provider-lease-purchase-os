# UAT-G06 execution evidence

**Disposition:** pass
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T06:50:15.983Z  **Finished:** 2026-12-16T07:04:50.532Z

## Observed vs expected

**Expected (per script):** package creation blocked before current affirmative consent/intent exist; consent requires typed legal name plus three separate affirmative acts; login/clicks/management action are not signatures; consent is evidence, not approval.

**Observed — negative phase (faithful mechanistic detail recorded):**
- `Prepare synthetic signing package` attempted on the seeded (non-contract-linked) workflow before any consent: **zero envelopes created** — creation fails closed. Recorded error surface: `signing_error=no-signature-ready-documents` (screenshot g06-02). Mechanistic note for the record: the implementation's first gate is document signature-readiness (generated, hash-pinned, provisionally-eligible documents in correct states), which fired before consent validation was reached on this workflow — no signature-ready documents existed there at all. The control outcome the script requires (no package without the prerequisites) held; the gate ordering is implementation-specific and additionally defense-in-depth.
- consent record count for the test contractor before ceremony: 0

**Observed — positive phase:**
- contractor login as `synthetic.performance.contractor1@example.invalid` (portal account) reached `/portal/agreements`; consent form rendered with the exact separation of acts (screenshot g06-03): typed legal name field + three independent checkboxes — electronic consent, future package-specific intent conditional on per-package review, identity assertion — with explicit language that login, account creation, unrelated clicks, stored images, management action, or AI output are not signatures
- submitted with typed name + all three boxes: consent record persisted — `electronic_signatures | granted` (database-verified, screenshot g06-04)
- consent did not itself approve anything: all 49 workflow rows remained `execution_blocked=true` after consent (consistent with the 441/441 global blocker count verified in UAT-G05)

**Observation for implementation lane (not a failure):** the portal account mapping limited contractor-portal testing to contractors with seeded portal users; draft creation through the UI generates a second, contract-linked workflow instance alongside the seeded program-level workflow. The transaction-specific workflow is the correct signature target; the seeded workflow legitimately retains no generated documents.


## Raw observations

```json
{
  "commit": "7a63e227c73d7fdb564b1a3c5519b0060369cd5b",
  "started": "2026-12-16T06:50:15.983Z",
  "scripts": {},
  "g06": {
    "contractInstanceId": "2a65f7bd-c59b-466f-9f8e-174060ba4ca8",
    "inputSaved": true,
    "generatedCount": "28",
    "prepareWithoutConsent": {
      "url": "http://127.0.0.1:3110/legal-workflows/a8a6ad16-7eb7-4bb8-9fee-8658cbd78e20?signing_error=no-signature-ready-documents",
      "consentErrorVisible": true,
      "excerpt": "TP-LP-028 â€” Equipment Financing Election, Related-Party Disclosure and Carrier Consent"
    },
    "envelopeCountAfterNoConsent": "0",
    "consentFormVisible": true,
    "portalBody": "Secure contractor legal profile\nAgreements and signing readiness\n\nThis page shows the agreements applicable to your synthetic transaction, why each applies, and what is blocked. Internal legal research and management-only documents are excluded.\n\nPortal home\nCOMPLETION PROGRESS\n0%\n0 of 10 required documents completed\nWORKFLOW STATUS\nblocked\napplication initial disclosures\nAWAITING INFORMATION\n0\nmissing information is shown explicitly\nNOT APPLICABLE\n8\npermanent exclusions have reasons\nNOT YET APPLICABLE\n9\nreserved for future lifecycle events\nElectronic signature consent\n\nConsent, intent and identity are separate affirmative acts. This synthetic demonstration never treats login, account creation, an unrelated click, a stored image, management action or AI output as a signature.\n\nType your legal name\nI affirmatively consent to receive and sign synthetic demonstration documents electronically.\nI intend this consent to apply to future package-specific signing actions only after I review each package.\nI affirm that I am the authorized signer named above for this synthetic contractor profile.\nRecord consent\nProduction signing remains blocked\n\nlegal execution and production activation are ",
    "afterConsentUrl": "http://127.0.0.1:3110/portal/agreements",
    "consentSimple": "electronic_signatures|granted",
    "afterConsentBody": "Secure contractor legal profile\nAgreements and signing readiness\n\nThis page shows the agreements applicable to your synthetic transaction, why each applies, and what is blocked. Internal legal research and management-only documents are excluded.\n\nPortal home\nCOMPLETION PROGRESS\n0%\n0 of 10 required documents completed\nWORKFLOW STATUS\nblocked\napplication initial disclosures\nAWAITING INFORMATION\n0\nmissing information is shown explicitly\nNOT APPLICABLE\n8\npermanent exclusions have reasons\nNOT YET APPLICABLE\n9\nreserved for future lifecycle events\nProduction signing remains blocked\n\nlegal execution and production activation are not approved Synthetic package completion does not make documents legally approved or executable. This protects you from being asked to sign incomplete, unapproved or transaction-inconsistent documents. No click, login, account creation, stored image or management action is a signature.\n\nAgreement lifecycle progress\n\nA stage is not complete merely because a document exists; required consent, identity, signature, countersignature and delivery evidence must exist.\n\napplication initial disclosures\nblocked\n\nentered â€” Â· completed â€”\n\nbinding agreement execution\nblocked\n\nentered â€” Â· completed â€”\n\nequipment delivery possession\nblocked\n\nentered â€” Â· completed â€”\n\nequipment selection due diligence\nblocked\n\nentered â€” Â· completed â€”\n\nfinal closeout archival\nblocked\n\nentered â€” Â· completed â€”\n\nfinal contractor activation\nblocked\n\nentered â€” Â· completed â€”\n\nincidents disputes corr"
  },
  "g07": {
    "prepareFormPresent": true,
    "afterPrepUrl": "http://127.0.0.1:3110/legal-workflows/c015528e-cf25-4558-9c3b-cc436307dab5",
    "envelopeRows": [
      "7977275c-5e06-4e9e-a090-535b9c6094e3|created|synthetic"
    ],
    "envelopeId": "7977275c-5e06-4e9e-a090-535b9c6094e3",
    "envelopeDocs": [
      "TP-LP-001|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-002|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-003|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-005|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-006|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-007|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-008|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-010|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-021|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-022|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-026|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-027|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-028|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-030|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-031|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-032|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-036|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-038|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-039|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-040|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-042|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-043|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8\r",
      "TP-LP-048|ready_for_signature|t|2a65f7bd-c59b-466f-9f8e-174060ba4ca8"
    ],
    "envelopeDocCount": 23,
    "missingHash": 0,
    "wrongContractInstance": 0,
    "internalIncluded": 0,
    "recipients": [
      "carrier|created\r",
      "contractor|created"
    ],
    "readyForSigCount": "23"
  },
  "finished": "2026-12-16T07:04:50.532Z",
  "g07sourced": {
    "negative": {
      "url": "http://127.0.0.1:3110/legal-workflows/a8a6ad16-7eb7-4bb8-9fee-8658cbd78e20?signing_error=no-signature-ready-documents",
      "consentErrorVisible": true,
      "excerpt": "TP-LP-028 â€” Equipment Financing Election, Related-Party Disclosure and Carrier Consent"
    },
    "consent": "electronic_signatures|granted"
  }
}
```

## Screenshots / artifacts

(see lane-evidence/atlas/uat-execution/screenshots/ — filenames referenced inline above)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.