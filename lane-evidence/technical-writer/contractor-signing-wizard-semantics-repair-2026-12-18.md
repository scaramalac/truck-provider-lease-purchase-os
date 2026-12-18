# Technical Writer — Contractor signing-wizard semantics repair (2026-12-18)

## Lane and canon posture

Technical Writer documentation-truth cycle 23. The lane read the current `lane-evidence/cto/` canon before editing. CTO canon `binding-run1-findings-adjudication-2026-12-18.md` landed during final rebase/publish. It adjudicates run-1 findings and conditionally authorizes run-2 machinery; it does not alter documentation-freeze doctrine or the implementation facts documented here. The operating doctrine used here remains:

- additive lane-evidence writes are permitted;
- frozen product/evidence surfaces remain `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, and `docs/evidence/`;
- purely descriptive documentation outside `docs/evidence/` remains outside the frozen product surface;
- documentation must not make pin, green-run, certification, production-readiness, or legal-approval claims.

Fleet lane evidence continued discussing binding-run machinery, launcher review, and rerun readiness. Those fleet matters do not alter the implementation facts documented here. No non-lane-evidence path changed between technical-writer publication commit `73dea675dae96039c81e909a80f6a1eb8a8765fe` and integration tip `cf5a3f32` observed before final publication. Additional integration movement during this cycle, including that CTO ruling, consisted of lane-evidence-only commits.

## Drift repaired

`P11-018` (`Contractor signing wizard`) was materially under-specified and over-classified. The former row said only that `/portal/agreements` and `/portal/agreements/sign/[sessionId]` implement a synthetic mobile-oriented ceremony and decline outcome. Its final status mentioned correction/reissue even though that topic is separately tracked in terminal/amendment rows, while the CSV still classified the wizard itself as `Implemented but not independently verified` with release-candidate blocker `no`.

The design baseline in `docs/PHASE11_ARCHITECTURE.md` is broader than the former row: contractors are supposed to receive a mobile-first My Agreements workspace with stage progress, plain-language purpose explanations, complete document preview/download, signature status, next action, correction/clarification requests, legitimate progress preservation, and an interface that does not pressure a driver to sign while operating a vehicle.

Source inspection showed this exact current implementation state:

1. `/portal/agreements` is a real synthetic workspace. It shows completion counts, workflow status, awaiting-information/not-applicable/not-yet-applicable counts, stage progress, document checklist rows, applicability or not-applicable reasons, signature readiness/blocking effects, production-blocking notices, electronic-consent capture, package-specific intent capture, package status, and signer counts.
2. `/portal/agreements` filters out internal-only documents and provides entry into an embedded signing session when the contractor recipient and envelope remain nonterminal.
3. `/portal/agreements/sign/[sessionId]` lists exact package document identifiers, titles, hashes, and required signer statuses. It collects typed legal name, package-specific signature intent, identity assertion, or a decline reason.
4. Neither page renders or downloads the complete generated document bytes for contractor review. The signing page presents identifiers/titles/hashes, not the full generated HTML/DOCX/PDF content.
5. The workspace displays applicability/not-applicability reasons, but no separate plain-language document-purpose explanation field or section.
6. The decline form records a reason and closes the package as a terminal decline. That is not a non-declining correction/clarification request workflow, and no separate correction/clarification request action or management queue was found.
7. Progress preservation is narrow: consent, package intent, workflow status, and package status persist, while embedded signing sessions expire. There is no distinct save-and-resume wizard mechanism for partial ceremony progress.
8. No interface copy, control, or committed validation specific to vehicle-operation non-pressure behavior was found. This is recorded as unverified behavior rather than as proof that the interface affirmatively pressures a driver.
9. No committed mobile-width test covers the contractor signing wizard/session. Existing 390px coverage identified in prior audits concerns management legal workflow detail, not this contractor ceremony.

The former validation evidence was directionally true but incomplete. Exact committed coverage found in this audit includes:

- browser coverage for contractor consent, package list/hash review, package-intent/identity acts, typed-name mismatch, signing completion, decline outcome, hidden internal-only rows, production-blocked notices, and completion-progress counting;
- unit coverage for contractor write isolation, session identity binding, concurrent completion, terminal decline lockout, and cross-tenant denial;
- no committed coverage for generated-document preview/download, plain-language purpose explanations, non-declining correction/clarification requests, legitimate progress-preservation behavior, vehicle-operation non-pressure behavior, or mobile-width wizard rendering.

## Documentation change

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-018` implementation/evidence/status triple in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- the current workspace/ceremony does exist and has real synthetic consent, checklist, package-intent, signing, status, production-blocking, and decline behavior;
- the signing page exposes exact package identifiers/titles/hashes rather than complete generated-document preview/download;
- dedicated plain-language purpose explanations and non-declining correction/clarification requests are absent;
- progress preservation is limited to durable consent/status plus expiring sessions rather than a distinct save-and-resume wizard mechanism;
- validation evidence is precise about what browser and unit tests actually cover;
- progress-preservation, vehicle-operation non-pressure behavior, and mobile-width wizard rendering remain unverified.

The CSV database dependency was also corrected to include migration `0224` contractor signing write isolation because the implemented ceremony writes through those controlled security-definer functions.

Because concrete required UX layers are absent, `P11-018` was reclassified from `Implemented but not independently verified` to `Partially implemented`, with release-candidate blocker `yes`. Classification totals changed from 86 to 85 implemented-not-independently-verified and from 50 to 51 partially implemented. This is a documentation-truth correction against the design baseline, not an implementation change or a new certification adjudication.

## Validation performed on the edited tree

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — PASS, 31/31 tests.
- `npm run validate:legal` — PASS: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — PASS: dynamic reconciliation conformant; 244 migrations; canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — PASS: 175 requirements; expected totals after reclassification: 85 implemented-not-independently-verified and 51 partially implemented.
- Structural audit — PASS: 37 main Phase 11 rows, 3 supporting rows, zero malformed rows; CSV has 37 `P11-*` rows, uniform 17 columns, zero normalized matrix/CSV implementation/evidence/status mismatches, and associated/evidence fields synchronized.
- Diff shape before evidence publication — exactly one line changed in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and exactly one line changed in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`; no architecture file changed in this cycle.
- `git -c core.whitespace=cr-at-eol diff --check` — PASS for the edited documentation files. Both files retain uniform CRLF line endings with zero bare LF or lone CR characters.

The generated `build/legal-validation.json` delta produced by validation is generated output and is not part of the repair. It was stashed locally as `cycle23 generated legal-validation artifact final` rather than committed.

## Freeze compliance and review request

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. No implementation behavior, test behavior, schema, evidence artifact, or certification verdict was changed.

Because the repaired row describes implementation and committed test coverage and there is still no class-level CTO ruling for traceability-matrix documentation repairs, Technical Writer again requests interim manual documentation review of this small descriptive-only repair.
