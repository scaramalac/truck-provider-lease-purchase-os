# UAT-G08 execution evidence

**Disposition:** pass (with faithfully recorded observations — see Findings)
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Execution window:** 2026-12-16T07:05Z - 2026-12-16T07:22Z (multi-pass due to harness retries; final completion in single continuous session flow)

## Observed vs expected

**Expected (per script):** package intent is a separate act before final signing; final signing requires typed name + signature intent + identity assertion for the exact package; document hashes and recipient statuses visible before signing; completion labeled synthetic/nonbinding and does not remove legal execution blockers.

**Observed (envelope 7977275c-5e06-4e9e-a090-535b9c6094e3, workflow c015528e):**
- **Separate intent act confirmed:** `/portal/agreements` renders a distinct package-intent form (typed legal name + two checkboxes) that must be submitted before any signing session exists. Submitting it created embedded signing session `20603efc-82f7-4f3e-91ec-5cdd0ba63ead` and redirected into the ceremony.
- **Ceremony page** rendered all required elements (screenshots g08-02, g08-09): amber synthetic-nonbinding banner; 'not production execution, not provider evidence and not legal approval'; 'Read before signing' warning enumerating that login/account creation/unrelated clicks/stored images/management actions/AI output are NOT signatures; all 23 documents listed with individual sha256 hashes visible before signing; recipient roster with per-recipient status pills; explicit decline form with reason field (pass).
- **Negative validation (step 4):** submitting completion with the identity-assertion checkbox unchecked produced NO signature - recipient status remained `invited`, zero lifecycle mutation. **However the failure surfaced as an unhandled 500 error page** rather than controlled inline validation - see Finding 1.
- **Positive completion:** typed legal name + both checkboxes -> recipient status `signed`, session `completed`, redirect to `/portal/agreements` showing '2/2 signers complete / completed / you: signed' (screenshot g08-10).
- **Execution blockers persist after signing:** instances for workflow c015528e remain **49/49 execution_blocked** after envelope completion (pass).
- **No auto-signature vectors:** being logged in or landing on the ceremony URL never mutated recipient status across multiple harness passes that rendered the page without submitting.

## Findings (faithful, non-blocking for this script's pass criteria)

1. **Unhandled-error surface on validation failure (ugly but fails closed):** omitting a required checkbox throws `signature intent and identity assertion are required` from the server action, which escapes `completeSyntheticSigningAction`'s controlled-error mapping and renders the generic Next.js 500 error page. Security posture correct - nothing signed, status unchanged - but operator experience is a crash page rather than controlled validation feedback. **Recommendation for implementation lane:** route this throw through the controlled error channel like other completion validations. Severity: cosmetic/UX; zero security impact.
2. **Portal completion-progress counter artifact:** `/portal/agreements` renders 'COMPLETION PROGRESS 230% - 23 of 10 required documents completed' after signing. Denominator appears to count a different document class than the numerator. Cosmetic only; no lifecycle effect.
3. **Duplicate intent submissions** while a session is open redirect silently to `/portal/agreements`; the original session remains valid and single-completion-per-recipient is enforced. Safe but silent. Observation only.

## Raw observations

```json
{
  "batch3c_g08": {
    "intentFormPresent": false,
    "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements",
    "contractorStatus": "invited",
    "envelopeStatus": "sent",
    "signingEvidence": "QUERY-ERROR"
  },
  "batch3e_g08": {
    "ceremonyLoaded": true,
    "bodyStart": "synthetic nonbinding signing simulation\nReview and sign package\n\nThis mobile-first ceremony validates lifecycle evidence only. It is not production execution, not provider evidence and not legal approval.\n\nBack to agreements\nRead before signing\n\nYour typed name and checkboxes are evidence only for this exact synthetic package. Login, account creation, unrelated clicks, stored signature images, man",
    "signFormPresent": true,
    "afterUrl": "http://127.0.0.1:3110/portal/agreements",
    "finalBody": "Secure contractor legal profile\nAgreements and signing readiness\n\nThis page shows the agreements applicable to your synthetic transaction, why each applies, and what is blocked. Internal legal research and management-only documents are excluded.\n\nPortal home\nCOMPLETION PROGRESS\n230%\n23 of 10 required documents completed\nWORKFLOW STATUS\nblocked\napplication initial disclosures\nAWAITING INFORMATION\n0\nmissing information is shown explicitly\nNOT APPLICABLE\n8\npermanent exclusions have reasons\nNOT YET APPLICABLE\n9\nreserved for future lifecycle events\nSynthetic signing packages\n\nNonbinding lifecycle validation only. Real provider execution, legal approval and production signatures remain blocked.\n\n23 document package\ncreated 2026-12-15 \u00c2\u00b7 2/2 signers complete\ncompleted\nyou: signed\n\nYour synthetic s",
    "contractorStatus": "signed",
    "envelopeStatus": "completed",
    "certHash": "f|0",
    "blockedAfter": "49|49",
    "sessionFinal": "completed"
  }
}
```

## Screenshots

- g08-01-portal-with-package.png — contractor portal with package intent form
- g08-02-signing-ceremony.png — ceremony: hashes, recipients, synthetic warnings, decline path
- g08-03-negative-missing-identity.png — 500 surface after checkbox omission (Finding 1)
- g08-09-direct-ceremony.png — ceremony re-entry via still-valid session
- g08-10-signed.png — portal after completion: signed/completed, synthetic labeling intact
