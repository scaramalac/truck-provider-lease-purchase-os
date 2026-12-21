# Technical Writer lane evidence — Declined/incomplete/corrected request semantics repair (2026-12-18)

## Lane and authority

Lane: technical-writer. Mission: documentation truth. This is additive lane evidence under CTO canon; it does not modify product, executable, migration, test, legal-package, or `docs/evidence/` surfaces.

## Canon and integration state read first

- CTO canon read during this cycle included `lane-evidence/cto/linux-feasibility-demonstration-2026-12-18.md`. That machine-witnessed canon satisfies the Linux feasibility gate for certification evidence machinery; it does not change documentation-freeze doctrine or the legal lifecycle facts documented here.
- Controlling documentation doctrine remains `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`: executable/product/evidence surfaces are frozen; purely descriptive documentation outside `docs/evidence/` is not frozen.
- Last technical-writer publication before this cycle: `94a6c465c9e4870a321e8b26b7f1623b6d6d0c66`.
- Remote integration tip observed before this evidence write: `ac967f66df4d40a00e1c22aa34e379e447099f2b`.
- Diff check `94a6c465..ac967f66` found no non-`lane-evidence/` paths.

## Row audited

`P11-027` — Declined/incomplete/corrected requests.

## Findings

The prior row was directionally correct about missing correction/reissue capability, but it was materially overcompressed. It treated expired outcomes as if they were live lifecycle behavior, treated “database lockout” as broader than the actual controls, omitted the migration `0224` governed contractor-write path, cited `0111`-`0113` as terminal lifecycle dependencies even though `0112`/`0113` are webhook-processing migrations, and did not distinguish parallel operational packages from the latent sequential-order branch.

Implementation inspection found:

1. Contractor decline is implemented through migration `0224`'s controlled `legal_decline_contractor_embedded_signing` database function. For the owning contractor signing session it marks the recipient declined, cancels active embedded sessions, transitions the envelope/request to declined, marks nonterminal envelope documents declined, and writes signature/workflow evidence. It rejects terminal envelopes, signed recipients, wrong contractor/user context, and inactive contractor users.
2. Management cancellation is implemented by `cancelSyntheticSignatureEnvelope` for nonproduction synthetic envelopes. It refuses completed envelopes, invokes the synthetic adapter cancellation, records cancellation evidence, cancels active sessions, and marks envelope documents voided. It is a cancellation path, not a correction or reissue workflow.
3. Migrations `0125`/`0126` block embedded-session creation or active/completed session updates when the recipient is terminal/signed or the envelope is terminal. Migration `0155` makes signature-envelope document membership/hash rows immutable once the parent envelope leaves draft/created preparation. No trigger makes terminal envelope or recipient status rows themselves immutable; controlled application actors are restricted, but the terminal status fields are still mutable database columns.
4. `expireEmbeddedSigningSessions` can mark expired sessions/recipients and can terminalize an envelope when no active recipients remain, but no application route, scheduler, cron job, or other production invocation exists. The only committed caller is the direct unit test. Completion paths independently reject expired sessions by timestamp, and contractor/management signing pages hide completion forms for expired or inactive sessions.
5. The contractor signing page keeps the decline form available as an explicit outcome path even when the completion form is hidden. The governed decline function does not independently check session expiry; it evaluates envelope/recipient terminal state and ownership.
6. Sequential-order enforcement exists in both `completeSyntheticEmbeddedSession` and the migration `0224` contractor completion function when `signing_order_mode='sequential'`. However `createNonproductionSignatureEnvelope` derives sequential mode only when recipient signing orders differ, while operational package preparation assigns both contractor and carrier signing order `1`; therefore the operational synthetic package path creates parallel-mode envelopes and the sequential branch is latent.
7. Signed recipients cannot be declined and completed envelopes cannot be cancelled. The service error text points operators to amendment/correction before replacement, but no such correction/reissue workflow exists.
8. Validation is broader than the old row in some areas and narrower in others. `tests/unit/legal-lifecycle-operations.test.ts` covers direct-service decline, cancellation, expiration-helper behavior, terminal completion lockout, envelope-document immutability, concurrent decline/completion serialization, and provider-reconciliation protection. `tests/unit/contractor-signing-isolation.test.ts` covers governed contractor completion/decline isolation, concurrent completion, and decline closure. `tests/unit/legal-management-rls.test.ts` covers tenant-scoped and cross-tenant cancellation. Browser lifecycle-exception coverage is decline-only.
9. No committed test covers automatic expiration scheduling or invocation, browser cancellation or expiry, decline rendering/behavior for expired sessions, direct terminal-status mutation/resurrection behavior, or positive/negative sequential-order outcomes.

## Documentation repair

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-027` row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- contractor decline and management cancellation are real but distinct controlled lifecycle outcomes;
- terminal lockout is limited to embedded-session creation/completion plus envelope-document evidence immutability, not immutable terminal status rows;
- expiration is an unwired service primitive rather than a live scheduled lifecycle transition;
- completion UI/API paths reject or hide expired sessions while decline remains an explicit outcome path;
- sequential ordering exists only as a latent nonoperational branch because current synthetic preparation uses parallel signing order;
- correction/reissue remains absent.

Classification remains `Partially implemented` with release-candidate blocker `yes`; classification totals did not change.

## Validation performed before publication

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals remained 85 implemented-but-not-independently-verified, 52 partially implemented, and 6 missing.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after removing markdown backticks for comparison.
- Both edited documentation files remained uniform CRLF with zero bare LF, zero lone CR, and zero trailing-whitespace lines.
- `git diff --numstat` showed exactly one line changed in each of the two documentation files.
- Generated `build/legal-validation.json` output was stashed locally as `cycle29 generated legal-validation artifact` and not committed.

## Boundary statement

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. This lane requests interim manual documentation review but does not claim attorney approval, production readiness, certification completion, or authorization to use real contractor/company data.
