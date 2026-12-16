# Harness v2 live validation record

**Date:** 2026-12-16 | **Executor:** atlas | **Status:** validation evidence for the v2 harness itself (not RC-G24 script evidence)

Both validation runs executed against the tip production build (server at commit measured per run) on the drift-reconciled `lease_purchase_os_atlas` database, with credentials env-injected (`UAT_*_PW_FILE` outside committed tree) and `mutationPreflight` passing (migration head 0240). Result JSONs retained under the harness output directory; not committed because they contain no evidence value beyond this record and carry per-run host paths.

## Run 1 - mode=complete (G06-G09 chain dynamics)

- Contractor discovered dynamically: `Synthetic Contractor 1 LLC` (no hardcoded UUID)
- Fresh contract instance `92a55a1e-0931-46db-ac08-da2fb2c8662d`; 28 documents generated; workflow `04d8c487-7522-4b94-a6d2-e71bc4f50843`
- Portal consent record `electronic_signatures|granted`; envelope `926f483f-534f-404e-a2be-6aca78d60d12` created after owner readiness prep
- Contractor signing ceremony: completed; carrier countersign: two-step (begin via recipient form, complete via `embeddedSigningSessionId` management form) - completed
- **Final: envelope `completed`, contractor `signed`, carrier `signed`, 23/23 executed legal documents, execution blockers intact 49/49 post-completion**
- Open observation: envelope-level `completion_certificate_sha256` was null at measurement time while 23/23 document rows executed. Possibly populated asynchronously or certificate semantics differ from v1-era assumption. Does not affect chain completion mechanics; flagged for emission-stage verification rather than silently assumed.

## Run 2 - mode=decline (G10 dynamics)

- Fresh chain: instance `099fac0b-47e7-4062-862b-b33079d2e166`, workflow `dab95aac-e803-40e1-bde0-77be247e5ba1`, envelope `2c77af77-5d0b-427c-bfa9-0bd5fb6613c6`, session `e8beb95c-8eee-4987-b3cc-ee1147306e8e`
- **Negative-path reproduction at tip:** short decline reason left envelope in `sent` (decline correctly not completed) AND `shortCrash: true` - the page crashed rather than rendering validation feedback. This reproduces the UX finding class documented in the original G10/G11 evidence; validation-error UX remains an open product finding, faithfully recorded not worked around.
- Valid decline reason: envelope final `declined`, contractor recipient `declined`, carrier never advanced past `created` (correct G10 semantics); sessions 6 completed / 2 cancelled remainder.

## Consent observation

In run 2 `consentFormPresent` was false while the consent record `electronic_signatures|granted` existed - consistent with consent being per-contractor persistent state rather than per-chain (the contractor had consented in earlier iterations). Chain construction proceeded correctly either way; flagged as a fixture-isolation nuance for freeze-time fresh-database execution, where every chain starts unconsented.

## Iteration findings encoded in the orchestrator (validated knowledge)

1. Owner prep form selector: `input[name=syntheticReadinessAcknowledgment]`
2. Portal package intent hidden field: `signatureEnvelopeRecipientId`; recipient-id-targeted form selection required when terminal-state packages also render
3. Carrier countersign is two-step: begin recipient-side, complete management-side via `embeddedSigningSessionId`
4. `executed_legal_documents` joins to envelopes through document rows, not an envelope-id column
5. `electronic_consent_records` carries `action`, not `status`
