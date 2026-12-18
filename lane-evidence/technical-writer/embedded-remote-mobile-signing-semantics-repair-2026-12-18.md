# Technical Writer — Embedded/remote/mobile signing semantics repair (2026-12-18)

## Lane and canon posture

Technical Writer documentation-truth cycle 22. The lane read the current `lane-evidence/cto/` canon before editing. No new CTO canon landed during this cycle. The operating doctrine used here remains:

- additive lane-evidence writes are permitted;
- frozen product/evidence surfaces remain `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, and `docs/evidence/`;
- purely descriptive documentation outside `docs/evidence/` remains outside the frozen product surface;
- documentation must not make pin, green-run, certification, production-readiness, or legal-approval claims.

Fleet lane evidence continued discussing binding-run verification and provenance. Those fleet matters do not alter the implementation facts documented here. No non-lane-evidence path changed between technical-writer publication commit `fa670a093e8ba19ad6388ec2d4ef884f13721d0e` and integration tip `3f7fff1e` observed before publication. Additional integration movement during this cycle consisted of lane-evidence-only commits.

## Drift repaired

`P11-013` (`Embedded/remote/mobile signing`) was directionally true but materially incomplete and imprecise. The former row said that contractor `/portal/agreements` and `/portal/agreements/sign/[sessionId]` provide an embedded synthetic signing ceremony, that management countersigning exists in the legal workflow UI, and that browser tests cover session binding. Source inspection showed the following more exact implementation state:

1. The contractor embedded ceremony is the dedicated session route `/portal/agreements/sign/[sessionId]`; `/portal/agreements` is a workflow/package list and entry surface rather than the signing ceremony itself.
2. Management countersigning is not merely somewhere in a generic workflow UI. It has a dedicated embedded-session route, `/legal-workflows/sign/[sessionId]`, reached from workflow detail.
3. `lib/legal-workflow/signature-service.ts` hard-codes package preparation to `provider: 'synthetic'` and `signingMode: 'embedded'`.
4. The synthetic input type and adapter can record `signingMode: 'remote'`; however, the adapter does not implement distinct remote delivery, notification, or signing behavior. No application flow creates a remote-mode package, and no remote ceremony or recipient notification path exists.
5. The contractor signing page labels itself “mobile-first.” That is a responsive-ui intent label, not a separate provider mobile channel. No provider-native mobile application, mobile handoff, or mobile notification flow exists.
6. Existing mobile-width browser coverage in `tests/e2e/phase12-functional-assurance.spec.ts` is for legal workflow detail at a 390px viewport, not for either embedded signing ceremony.

The former validation evidence was also broad and incomplete. Exact committed coverage found in this audit includes:

- `tests/e2e/legal-signing.spec.ts` covers prerequisite failures, package intent, contractor embedded signing, typed-name mismatch, carrier countersignature, decline, completion evidence, and capture hashing;
- `tests/unit/contractor-signing-isolation.test.ts` covers session immutability/rebinding denial, cross-contractor/cross-tenant/wrong-user/wrong-name/noncontractor rejection, one-concurrent-completion winner behavior, and owning-contractor decline;
- `tests/e2e/phase12-functional-assurance.spec.ts` covers malformed and unknown embedded-session IDs;
- no committed test found in this audit exercises distinct remote behavior, remote notification or delivery, or a mobile-width signing ceremony.

## Documentation change

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-013` implementation/evidence/status triple in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- contractor signing and management countersigning each use dedicated embedded-session routes;
- package preparation hard-codes the synthetic provider and embedded mode;
- `remote` is recordable in the type/adapter model but has no distinct operational behavior;
- the mobile-first label is not a separate provider mobile channel;
- validation evidence names browser, isolation, and malformed/unknown-session coverage precisely;
- no committed test covers distinct remote behavior, remote notification/delivery, or mobile-width signing ceremonies.

The CSV application interface was also corrected to include `/legal-workflows/sign/[sessionId]`, and remaining defects now distinguish missing synthetic-remote behavior from missing real remote/mobile provider signing and missing mobile-width ceremony coverage.

`P11-013` remains `Partially implemented`, release-candidate blocker `yes`. No classification total changed. This is descriptive narrowing, not a readiness demotion or a new defect adjudication.

## Validation performed on the edited tree

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — PASS, 31/31 tests.
- `npm run validate:legal` — PASS: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — PASS: dynamic reconciliation conformant; 244 migrations; canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — PASS: 175 requirements; classification totals unchanged at 86 implemented-not-independently-verified and 50 partially implemented.
- Structural audit — PASS: 37 main Phase 11 rows, 3 supporting rows, zero malformed rows; CSV has 37 `P11-*` rows, uniform 17 columns, zero normalized matrix/CSV implementation/evidence/status mismatches, and associated/evidence fields synchronized.
- Diff shape before evidence publication — exactly one line changed in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and exactly one line changed in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`; no architecture file changed in this cycle.
- `git -c core.whitespace=cr-at-eol diff --check` — PASS for the edited documentation files. Both files retain uniform CRLF line endings with zero bare LF or lone CR characters.

The generated `build/legal-validation.json` delta produced by validation is generated output and is not part of the repair. It was stashed locally as `cycle22 generated legal-validation artifact` rather than committed.

## Freeze compliance and review request

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. No implementation behavior, test behavior, schema, evidence artifact, or certification verdict was changed.

Because the repaired row describes implementation and committed test coverage and there is still no class-level CTO ruling for traceability-matrix documentation repairs, Technical Writer again requests interim manual documentation review of this small descriptive-only repair.
