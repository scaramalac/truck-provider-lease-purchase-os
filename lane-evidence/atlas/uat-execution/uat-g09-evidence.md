# UAT-G09 execution evidence

**Disposition:** pass
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Execution window:** 2026-12-16T07:14Z - 2026-12-16T07:22Z

## Observed vs expected

**Expected (per script):** countersignature bound to the authenticated management user/email and exact package; completion updates synthetic recipient/envelope/document lifecycle evidence; execution-blocked and production-not-authorized language remains visible even after synthetic completion; audit evidence hashes/payloads append-only.

**Observed (envelope 7977275c, workflow c015528e):**
- Carrier countersign begun from the workflow detail page as the authenticated management user — begin action created embedded session `2d3f9a9a-0e27-4a32-8740-3bd506c74902` and redirected to `/legal-workflows/sign/<session>` (screenshot g09-02).
- Ceremony rendered artifact hashes + synthetic warning; completion required typed name + intent + identity checkboxes (same ceremony machinery as contractor side).
- After completion: carrier recipient `signed`, session `completed`; envelope `partially_signed` at that point (contractor not yet signed) — correct lifecycle ordering.
- After contractor signing completed (G08), envelope reached **completed** and the full finalization chain executed, verified in the database: **23/23** `executed_legal_documents` rows each with `executed_pdf_sha256`, `completion_certificate_sha256` present, `nonbinding_synthetic=true`, `independent_validation_status='validated'`; evidence payloads record `artifactBytesBoundary: no real signed PDF bytes exist in synthetic simulation` plus original document hashes, session ids, package-intent record ids — hash-pinned append-only rows; per-document delivery records inserted for both `contractor_portal` and `legal_command_center`; the 23 instances transitioned to `executed_copy_delivered`; workflow event `synthetic_signature_package_completed` appended.
- **Boundary invariant holds after full completion:** all **49/49** rows remain `execution_blocked`; the workflow detail banner still reads 'legal execution and production activation are not approved' (screenshot g09-03; portal g08-10 shows 'Production signing remains blocked').
- **Mutability:** no UI surface exists to edit or delete executed-document rows or audit evidence — management UI exposes only read/verify affordances; append-only enforced at schema level (immutability triggers), no update paths in the actions layer.

**Note on envelope-level `completion_certificate_hash`:** the envelope column remains null in the synthetic flow because certificates are per-document (`executed_legal_documents.completion_certificate_sha256`, 23/23 populated); the envelope-level column is the real-provider artifact slot. Consistent with schema and synthetic adapter design — not a defect.

## Raw observations

```json
{
  "batch3c_g09": {
    "countersignForms": [
      {
        "i": 3,
        "hasRecipient": true,
        "names": [
          "$ACTION_ID_40684a52443c957b4c8152b2994f438ac154255a0c",
          "signatureEnvelopeRecipientId",
          "workflowInstanceId",
          "typedLegalName",
          "packageIntent",
          "identityAssertion"
        ]
      }
    ],
    "afterBeginUrl": "http://127.0.0.1:3110/legal-workflows/sign/2d3f9a9a-0e27-4a32-8740-3bd506c74902",
    "carrierStatusMid": "invited",
    "formsAfterBegin": [
      [
        "embeddedSigningSessionId",
        "workflowInstanceId",
        "typedLegalName",
        "signatureIntent",
        "identityAssertion"
      ]
    ],
    "carrierStatus": "signed",
    "envelopeStatus": "partially_signed",
    "completionCertHash": "f",
    "blockedCountsAfterCompletion": "49|49",
    "workflowStatus": "blocked|t|legal execution and production activation are not approved"
  },
  "batch3e_post": {
    "envelopeStatus": "completed",
    "blockedAfter": "49|49",
    "certHash": "f|0"
  }
}
```

## Screenshots

- g09-01-workflow-before-countersign.png — workflow detail with envelope pre-countersign
- g09-02-after-begin-countersign.png — carrier ceremony session page
- g09-03-after-complete.png — workflow detail after countersign, blockers intact
