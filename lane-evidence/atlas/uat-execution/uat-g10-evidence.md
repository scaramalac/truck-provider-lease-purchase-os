# UAT-G10 execution evidence

**Disposition:** pass (with one faithfully recorded UX finding, same class as G08 Finding 1)
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review (synthetic/nonproduction)
**Executed:** 2026-12-16T08:40Z – 2026-12-16T09:05Z (multi-pass; chain required fresh pipeline — see context)

## Context — fresh-package requirement

The script requires a fresh synthetic package. Terminal envelopes cannot be re-prepared by design (`prior signature envelope is terminal; use the amendment/correction workflow rather than creating a replacement` — itself positive evidence of terminal-state enforcement). A fresh pipeline was therefore executed for dedicated synthetic contractor1: draft contract `5ab4b738` created through the UI, transaction inputs saved, 28 documents generated (workflow `8cc5c1a2`), consent recorded, package prepared → envelope `19b38cb4` (23 documents, recipients contractor+carrier).

## Observed vs expected

**Negative validation (step 1):** decline submitted with a 3-character reason (`bad`, client-side constraints removed) — server-side validation rejected it: ZodError `too_small minimum 5 path declineReason`; envelope remained `sent`, zero lifecycle mutation, no decline event. **However the rejection surfaced as an unhandled 500 error page** rather than controlled inline feedback — same defect class as G08 Finding 1 (validation throws escape the controlled error channel). Fails closed correctly; operator experience is a crash page. Recorded faithfully. Severity: cosmetic/UX.

**Valid decline (step 2):** full-length synthetic decline reason submitted through the ceremony decline form → terminal transition verified in the database:
- envelope `19b38cb4`: status **`declined`**
- contractor recipient: **`declined`**; carrier recipient remains `created` (never acted)
- embedded signing session: **`cancelled`** — the signing path is terminally closed
- redirect landed back on the portal; the ceremony no longer offers signing for the declined package

**Terminal-state semantics:** the decline is explicit, hash/evidence-traceable lifecycle outcome; the session cancellation makes subsequent signing completion impossible through the ceremony — there is no remaining write surface for the package. Management must use the amendment/correction path for any replacement (enforced at the service layer, quoted above).

**Boundary invariant:** all **49/49** workflow rows remain `execution_blocked` after the decline lifecycle — decline neither corrects nor waives required documents (matches the decline form's own operator-facing text, screenshot g10-05).

## Failure-condition check

Per script: decline without adequate reason succeeding (not observed — rejected), terminal states mutable or signing still possible after decline (not observed — session cancelled, no write surface), decline represented as correction/waiver (not observed — blockers intact 49/49).

## Raw observations

```json
{
 "valid_decline": {
  "envelopeFinal": "declined",
  "recipients": [
   "carrier|created\r",
   "contractor|declined"
  ],
  "events": [
   "signature_envelope_declined\r",
   "signature_package_intent_recorded\r",
   "nonproduction_signature_envelope_created\r",
   "synthetic_signature_readiness_acknowledged\r",
   "manual_checklist_recalculation_requested\r",
   "electronic_consent_recorded"
  ],
  "sessionFinal": "cancelled",
  "blockedAfter": "49|49",
  "afterUrl": "http://127.0.0.1:3110/portal/agreements"
 },
 "negative": {
  "shortDeclineRejected": true,
  "envelopeAfterShort": "sent"
 }
}
```

## Screenshots

- g10-01-portal-with-package.png — portal with fresh package intent form
- g10-02-ceremony.png — signing ceremony with decline form
- g10-03-short-decline-result.png — negative validation outcome (500 surface — Finding)
- g10-05-ceremony-fresh.png — ceremony before valid decline
- g10-06-after-valid-decline.png — post-decline state
