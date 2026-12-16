# UAT-G13 execution evidence

**Disposition:** pass
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review (synthetic/nonproduction)
**Executed:** 2026-12-16T08:02:49.903Z

## Observed vs expected

**Expected (per script):** document status remains readable but write actions blocked with contractor-not-active control; no partial consent/signature event written after the blocked redirect/error.

**Observed (dedicated synthetic contractor1 `d6e8e64f`, no production data exists):**
- contractor transitioned `active` → `suspended` for the test window only (restored after capture; restore verified `active`)
- as the suspended contractor, `/portal/agreements` **remained readable** — workflow/document status content rendered (screenshot g13-01)
- the electronic-consent form was still rendered (read access preserved); on submission the write was **blocked with the exact contractor-not-active control**: redirect to `/portal/agreements?error=contractor-not-active` (screenshot g13-02)
- **zero partial writes**: `electronic_consent_records` count for the contractor was 0 before the attempt and **0 after** — no partial consent row persisted before the gate fired
- control verified in code: `requireWritableContractorStatus` guards consent, package-intent, signing, and decline actions (`lib/actions/legal-workflow.ts` lines 71/159/179/264) with the same blocked redirect — the blocked surface is uniform across all contractor write actions, not only the one exercised
- contractor restored to `active` after capture; post-restore consent submission succeeded (count 0→1), proving the gate is lifecycle-state-driven rather than a hard failure of the consent machinery — the positive control

## Failure-condition check

Inactive/terminated/suspended contractor writing consent or signature evidence: **not observed** — write blocked, zero partial rows. Gate fires before any persistence.

## Raw observations

```json
{
 "consentBefore": "0",
 "statusDuringTest": "suspended",
 "portalReadable": true,
 "consentFormPresent": true,
 "afterWriteUrl": "http://127.0.0.1:3110/portal/agreements?error=contractor-not-active",
 "errorVisible": true,
 "consentAfter": "0",
 "statusRestored": "active"
}
```

## Screenshots

- g13-01-suspended-portal.png — suspended contractor portal remains readable
- g13-02-write-attempt-result.png — blocked write result (contractor-not-active)
