# Technical Writer — E-SIGN Consent Withdrawal Semantics Traceability Repair

Date: 2026-12-18
Lane: technical-writer
Branch: `devin/phase11-ancillary-election-consent`

## Scope

This cycle continues documentation-truth repair for `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`, synchronized `P11-*` rows in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`, and the legal/electronic-signature capability boundary in `docs/ARCHITECTURE-CURRENT-STATE.md`.

No application, library, migration, test, script, or `docs/evidence/` file was modified.

## Canon check

Latest CTO canon was rechecked before publication. The replacement staging review is active, but no newer CTO ruling changes documentation doctrine. CTO `lane-evidence-additivity-clarification-2026-12-18.md` confirms additive lane-evidence writes do not invalidate staging. Frozen product surfaces remain `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`; purely descriptive documentation outside `docs/evidence/` remains outside the frozen product surface unless it asserts certification status, pin claims, validation results, evidence hashes, or green-run claims.

This repair is purely descriptive implementation/test-coverage truth. It makes no certification, pin, hash-of-evidence, production-readiness, or green-run claim. Interim manual documentation review is still requested because no class-level traceability-matrix ruling has appeared.

## Drift found

`P11-014` (“E-SIGN consent and intent”) previously said:

- implementation: append-only electronic-consent records, package-intent records, contractor consent, and package-specific intent forms require separate affirmative acts;
- validation: signature service and browser tests prove missing consent blocks envelopes and that consent, package intent, signature intent, and identity assertion are distinct;
- status: nonproduction consent/intent capture implemented; production legal approval pending;
- Phase 12 classification: `Implemented but not independently verified`, with no release-candidate blocker.

That wording omitted a material implementation boundary and misstated one schema dependency:

1. The design architecture describes `electronic_consent_records` as covering versioned consent, withdrawal, method, and evidence.
2. The schema permits `granted`, `withdrawn`, and `expired` consent actions, and signing enforcement requires the latest consent row to be granted with intent confirmed.
3. The implemented contractor and service paths only record affirmative grants. The controlled contractor function always inserts `action='granted'`; repository inspection found no contractor-facing withdrawal action, service function, or withdrawal/consequence disclosure flow.
4. Withdrawn-consent coverage in committed tests is created by direct test-fixture inserts, not by exercising an implemented withdrawal flow.
5. `electronic_consent_records` is created in migration `0106`; the prior CSV dependency text attributed the consent/intent/signature schema only to `0111`-`0113`.
6. Because a consent-withdrawal implementation/disclosure layer is absent, classifying the row as fully implemented pending only independent verification was semantically inconsistent with the row's evidence and with the design intent.

## Repair made

`P11-014` now states the narrower implementation and validation truth:

- implementation: append-only electronic-consent records, package-intent records, contractor consent grants, and package-specific intent forms require separate affirmative acts; schema permits withdrawn/expired rows and signing enforcement requires the latest consent row to be granted, but no contractor-facing withdrawal action or withdrawal/consequence disclosure is implemented;
- validation: signature service and browser tests prove missing or test-inserted withdrawn consent blocks envelopes and that consent, package intent, signature intent, and identity assertion are distinct; no test exercises an implemented contractor withdrawal flow;
- status: nonproduction consent/intent capture implemented; withdrawal flow/disclosure and production legal approval pending;
- CSV dependency: `0106` consent schema plus `0111`-`0113` intent/signature schema and later lifecycle hardening.

`docs/ARCHITECTURE-CURRENT-STATE.md` now includes contractor-facing E-SIGN consent withdrawal flow/disclosure in the missing/incomplete legal-capability boundary.

## Source inspection anchors

- `db/migrations/0106_legal_workflow_foundation.sql`: `electronic_consent_records` defines the consent types at line 237, permits `granted`/`withdrawn`/`expired` actions at line 239, and installs the append-only trigger at line 250.
- `db/migrations/0224_contractor_signature_write_isolation.sql`: the controlled `legal_record_contractor_consent` function begins at line 112 and inserts only `'granted'` consent at line 202; its embedded-signing consent check rejects non-granted/latest-unconfirmed consent at line 353.
- `lib/actions/legal-workflow.ts`: the only contractor-facing consent action is `grantElectronicConsentAction` at line 66; it calls `recordContractorElectronicConsent` and audits `legal.electronic_consent_granted` at line 82.
- `lib/legal-workflow/signature-service.ts`: envelope creation and package-intent paths select the latest `electronic_signatures` consent row at lines 120 and 231 and require `action='granted'` plus confirmed intent at lines 123 and 234.
- `tests/unit/signature-service.test.ts` line 21 and `tests/e2e/legal-signing.spec.ts` lines 94/147 create withdrawn consent through direct test setup inserts; they do not exercise a product withdrawal flow.
- `docs/PHASE11_ARCHITECTURE.md` line 43 describes versioned consent, withdrawal, method, and evidence; `docs/contractor-data-privacy-spec.md` line 106 identifies contractor-facing withdrawal operational consequences as counsel-required language.

## Validation performed

Before publication:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 29/29 tests passed.
- `npm run validate:legal` — passed with execution blockers: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant, 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements; classification totals after this repair:
  - Implemented but not independently verified: 86
  - Partially implemented: 50
  - Awaiting legal or professional approval: 29
  - Missing: 7
  - Blocked by an external dependency: 2
  - Awaiting management approval: 1
- Structural audit — 37 main Phase 11 rows plus 3 supporting rows, zero malformed rows, zero normalized matrix/CSV implementation-evidence-status mismatches, CSV parses with 37 `P11-*` rows and uniform 17-column rows.
- `git diff --numstat` for the repaired docs files — one line changed in each of the three documentation files.
- `git -c core.whitespace=cr-at-eol diff --check` — passed for the repaired documentation files.

## Freeze/manual-review note

This is a descriptive implementation/test-coverage correction. It does not add certification verdicts, pin claims, evidence hashes, production-readiness assertions, or green-run claims to `docs/`. It does not modify frozen product surfaces and does not mutate any hash-bound batch input artifact.

Because the interim doctrine still lacks a class-level CTO ruling for traceability-matrix documentation repairs, this evidence entry explicitly requests interim manual documentation review for the accompanying commit.

## Classification impact

One Phase 12 classification changed: `P11-014` moved from `Implemented but not independently verified` to `Partially implemented`, and its release-candidate blocker is now `yes`. This is a documentation-truth downgrade caused by the absence of a contractor-facing withdrawal flow/disclosure; it is not scope inflation, a readiness promotion, or a claim that independent verification occurred.
