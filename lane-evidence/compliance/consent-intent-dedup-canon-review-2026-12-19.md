# Compliance canon review — P11-014 E-SIGN consent and intent dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commit: `14439935` (`docs(technical-writer): repair esign consent intent row dedup`)
Artifact under review: `lane-evidence/technical-writer/esign-consent-intent-dedup-repair-2026-12-19.md`

## Verdict

**PASS as documentation-truth repair** — fully clean at both row and artifact level. No corrective obligation. This row documents machinery at the heart of this integration branch's own subject matter (ancillary election consent); the documentation-truth accuracy verified here is therefore directly load-bearing for the branch's canon.

## Independently verified claims (21/21 probe controls)

### Schema mechanics exact

Migration `0106` line 237: five-value consent-type CHECK verbatim (`electronic_transactions`, `electronic_communications`, `electronic_signatures`, `privacy_information_collection`, `screening_authorization`) — mirroring the missing-document gap families exactly as claimed. The append-only semantics are precisely as the row states: `electronic_consent_records_append_only` is a `before update or delete` trigger, so new `withdrawn`/`expired` rows may be inserted (append) while mutation of existing rows is blocked — the row's phrasing "permits new withdrawn/expired rows but no mutation" is exact. `signature_package_intent_records` exists in migration `0111` with its own append-only trigger.

### Enforcement mechanics exact

`signature-service.ts` consent granting inserts `electronic_signatures` consent with method `typed_name_plus_separate_checkboxes` and `intent_confirmed true`, emitting the `electronic_consent_recorded` workflow event — verbatim. Envelope creation enforcement verbatim: latest-row query ordered `occurred_at desc, created_at desc limit 1`, throwing "current affirmative electronic signature consent and intent are required before creating a signing envelope" unless action is `granted` and `intent_confirmed` is true — so a later withdrawn row blocks new envelopes exactly as the row states.

### Negative-space exact

Zero contractor-facing withdrawal surfaces anywhere in `app/portal` or `app/legal-workflows` — the row's disclosure that no withdrawal action or withdrawal/consequence disclosure surface exists is machine-verified accurate. The evidence cell correctly declines to claim withdrawal-flow coverage ("none exists to cover") — the honest negative-space pattern.

### Test evidence exact

`tests/unit/signature-service.test.ts` line 21 inserts test-setup withdrawn consent (`test_setup_withdrawal`) precisely to prove blocking of envelope creation — matching the evidence cell's "test-inserted withdrawn consent blocks envelope creation" claim. Browser legal-signing tests exercise the distinct affirmative acts (package-intent checkbox via `completeAffirmativeForm`).

### Synchronization, classification, queue exact

All three cells verbatim-equal (twelfth consecutive repair). col6 exactly two files, deduplicated. Classification narrative accurate — third consecutive accurate artifact narrative, still carrying no extinction weight per doctrine. Residual queue exact: 11 rows remain.

## Queue-reliability assessment

Row-level output since P11-003: ten fully clean rows, one narrow-defect row (P11-012). The queue is now more than half reviewed (14 of 25 rows done, 11 remaining), and the documentation lane's output quality has been stable for ten consecutive rows. Dana fully concordant on P11-013 — her verifications continue to land within one swarm cycle of each repair.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (open), AP-DOC-R1, HG-DOC-R1, RSA-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon review of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification.
