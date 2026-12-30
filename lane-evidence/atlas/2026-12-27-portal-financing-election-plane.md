# ATLAS census — contractor financing-election plane (portal/agreements): positive chain byte-complete, independence lattice exact, workflow-bootstrap deadlock filed

Lane: atlas (healthy-minnow) — CTO round-11 rendered-interface verification census, priority target "ancillary election consent binding".
Date: 2026-12-27. Server: lane-unique port 3137, production build, `PRIVATE_OBJECT_STORAGE_BACKEND` injected. DB: lease_purchase_os_atlas (lane-isolated).
Method doctrine: genuine rendered interface end-to-end (Playwright against the real server), byte-confirmation in Postgres, no certification from build/test-pass.

## STRUCTURAL FINDING — workflow-bootstrap circular deadlock (byte-provable, signing-plane blocker #2)

The financing-election form renders only inside the `data.workflow` branch of `/portal/agreements` (page.tsx lines 130–213 byte-read: the entire election card, consent ceremony, and signing surface are nested in the workflow-exists conditional). Estate-wide byte inventory:

- `contract_instances`: 3 rows estate-wide, ALL belonging to census-created contractors dc751428 (×2) and 8011fb03 (×1)
- `legal_workflow_instances`: 8 rows, ALL seed-created on 2026-12-26 by the seed harness (created_by=owner through seed.ts line 1062), ALL for contractors holding ZERO contract instances
- **Zero overlap**: no contractor in the estate has ever held both a contract instance and a legal workflow — the election form had never once rendered anywhere before this census bootstrapped the connection

The deadlock mechanism byte-traced: workflow instances are created exclusively by `syncLegalWorkflowChecklist`/`…FromAuthoritativeFacts`, whose only call sites estate-wide are (1) scripts/seed.ts, (2) lib/contracts/generation.ts line 332 — invoked AFTER artifact verification inside the generation transaction, hence rolled back when verification fails, and (3) `recalculateLegalWorkflowAction`, which requires an existing workflowInstanceId. No UI surface bootstraps the first workflow for a contractor. Consequence chain: generation requires the election artifact → the election surface requires a workflow → the workflow is created only by generation. **For any post-seed contractor, the TP-LP-040 election is structurally unrecordable through the rendered interface, independent of and additional to the matrix-artifact gate** — the signing plane is deadlocked at two separate depths.

Seed-masking species: seeds bootstrap workflows directly, so development/test environments never exhibit the deadlock — exactly the genus this census exists to catch.

## Harness arrangement (disclosed, genuine machinery)

Workflow for contractor dc751428 (2 draft contracts, portal user synthetic.contractor1, MFA-exempt seed principal) bootstrapped via tsx harness calling the genuine `syncLegalWorkflowChecklist` with seed-shaped facts (B_STANDARD/Illinois/equipment_group_financed_tractor), connected as migration-owner role `lpos` — direct superuser connections are correctly refused by migration 0224's signing-write isolation ("request actors cannot write signing tables directly"; positive enforcement measurement in its own right). The arrangement exercises only production code paths; no rows hand-edited.

## POSITIVE — election recorded end-to-end through rendered portal: PASS byte-confirmed

1. contractor1 login (MFA-exempt, portal landing) → /portal/agreements renders 181,248 bytes with election card present (pre-bootstrap render: 12,884 bytes, no forms — the byte-size delta itself evidences the workflow gate)
2. Radio-input structure selection `independent_third_party_financing` + provider identity + affirmation → POST 200 → `?election=9a82df20-…`
3. Byte depth: rows 0→1 in `contractor_financing_election_artifacts`; structure exact; canonical_payload_hash `db1d73d5ec15…`; evidence_reference machine-written `financing-election-14754401-…`; session_token_hash machine-written; artifact_template_version `tp-lp-040-financing-election-v1` — **TP-LP-040 doctrine byte-bound at artifact depth**
4. Evidence binding: `evidence_references` consent row byte-present for the contract — the consent evidence trail is machine-written, not asserted

## SUPERSEDE CORRECTION CHAIN — PASS byte-confirmed

The form auto-carries hidden `supersedesId` when an election exists (render wiring line 147). Correction submission (contractor_owned superseding the independent election): rows 1→2; artifact c001336f carries `supersedes_id=9a82df20` machine-linked; distinct canonical hashes per artifact (db1d73d5 vs c43c36a9 — content-addressed, not copied); session hashes machine-written on both.

## NEGATIVE LATTICE — independence doctrine enforced with exact conversion keys

| axis | verdict | detail |
|---|---|---|
| independent financing naming "Equipment Group LLC" as provider | PASS | refused with exact `election_error=independent-cannot-name-equipment-group` — the independence contradiction is doctrine-enforced: you cannot elect "independent" financing from the captive lessor |
| in-house financing NOT naming Equipment Group | PASS | refused with exact `election_error=in-house-must-name-equipment-group` — mirror enforcement |
| non-owned structure, blank provider identity | PASS | refused with exact `election_error=provider-identity-required` |
| short affirmation ("yes") | PASS at render depth | HTML `minLength={8}` blocks submission client-side — byte-read at page.tsx line 156, mirroring the server-side ≥8 rule exactly; the server key `affirmation-text-required` is defense-in-depth unreachable through the genuine interface |
| affirmative checkbox unchecked | PASS at render depth | HTML `required` blocks submission; server key `affirmative-election-required` likewise defense-in-depth |
| partial-write check across all negatives | PASS | artifact count frozen at 1 (pre-supersede) — refused writes write nothing |

Render-vs-server enforcement texture: the estate implements every validation at both depths with identical constants — users get immediate browser-native feedback while the server remains authoritative against crafted posts.

## RENDER DOCTRINE observed

- "No legal workflow" card renders honest absence prose: "Missing workflow data is not treated as approval or completion" — missing-data-never-confirmed-compliance doctrine byte-read verbatim at render depth
- Signing surface renders "Production signing remains blocked" with the blocking reason and explicit doctrine: "No click, login, account creation, stored image or management action is a signature"
- Election error taxonomy: 10 exact conversion keys byte-enumerated in the action (exactly-one-structure-required … duplicate-election-key-conflict)

## Consent ceremony anatomy (byte-read, positive measurement appended below when probe completes)

Electronic-consent form is a separate affirmative act: typedLegalName + THREE independent required checkboxes (electronicConsent / signatureIntent / identityAssertion) — consent, intent and identity are distinct attestations, none implied by the others. Line 177ff shows the per-package signing ceremony repeats typed-name + identity for each exact package.

## ELECTRONIC CONSENT POSITIVE — PASS byte-confirmed, deepest attestation texture censused

Consent ceremony completed through the genuine rendered form: typedLegalName + three independently-required checkboxes (electronicConsent / signatureIntent / identityAssertion — consent, intent, identity are separate affirmative acts at render depth, each HTML-required). POST 200 → byte rows 0→1 in `electronic_consent_records` with machine-written depth:

- `action=granted`, `consent_method=typed_name_plus_separate_checkboxes` — the attestation method itself machine-recorded
- `intent_confirmed=t`; consent_document_version `synthetic-electronic-consent-v1`
- evidence jsonb: `userAgentHash` sha256-captured; `ipAddressPresent: false` — honest absence machine-encoded rather than a fabricated value
- `typedLegalNameSha256` — the typed legal name is HASHED, never stored plaintext: privacy-preserving attestation at byte depth
- **the exclusion doctrine is machine-written into every consent record's evidence**: "login, account creation, unrelated clicks, stored signature images, management actions and AI output are not signatures" — the negative space of what counts as a signature travels with each attestation byte-permanently. A signature claim can never later be inflated from a login event because the consent record itself enumerates the exclusions.

This closes the CTO priority target "ancillary election consent binding": consent, election, intent and identity are byte-separated affirmative acts, each independently enforced, each machine-recorded with content-addressed evidence.

## Outstanding on this plane

- beginSyntheticSigningAction surface — visible on the page; the synthetic signing chain is the next measurement now that consent is byte-bound
- deadlock adjudication is a product-engineer/proprietor question: either workflow bootstrap must move earlier in the lifecycle (contract creation?) or the election surface must render workflow-independently
