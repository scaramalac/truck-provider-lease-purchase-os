# DANA — CO20 synthetic-demonstration traceability delta verification (2026-12-18)

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Evidence HEAD:** `42992c00e2c72b377ed15fabb52e5f1232cefd84`  
**Canon/remote refresh:** local evidence began at `25bcd20fb2b0d7130fb9ff43443e1006aacb90a8`; Dana fetched/rebased through `42992c00e2c72b377ed15fabb52e5f1232cefd84`. The advance contained lane evidence only, no non-lane/product changes, and no newer CTO artifact. Latest relevant CTO canon remains `control-id-collision-disposition-2026-12-18.md` plus the binding Linux-pivot/posix-evidence-semantics rulings.  
**Evidence posture:** additive lane evidence only; no product files modified or committed by Dana  
**Result:** expanded P11-034 is **partially corroborated but not accurate as written**. Its central partially-implemented/missing-end-to-end boundary is corroborated in bounded static scope, but the shared row materially overstates the browser signing evidence by calling it a **single-document envelope**. This is a traceability precision defect requiring correction; it is **not an implementation pass** and causes **no CO01–CO20 matrix upgrade**. CO20 remains **blocked / canon incomplete**.  
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is non-certifying under the CTO Linux pivot.

## 1. Purpose and scope

This tranche verifies the expanded `Synthetic demonstration transactions` traceability row that landed after the P11-033 completeness-audit delta. It does not re-execute the whole CO20 assurance tranche, does not certify legal enforceability, and does not execute a production lifecycle. The object of verification is whether the expanded row's implementation, validation, caveat, missing-scenario, and adjacent-demonstration-boundary text accurately describe the repository surface.

The exact verified rows at evidence HEAD were:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` synthetic-demonstration row: 3,309 canonical-LF bytes, row SHA-256 `91116590d7bd708bd1299124632722769280e81730920d44afe483d106411c9d`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` row `P11-034`: 5,043 canonical-LF bytes, row SHA-256 `3511ca693e719cce7008c07d4d6d93e15b603de890eb92e6800d17e792c734f2`

## 2. Canon and evidence-semantics controls applied

Relevant canon applied:

- Posix/evidence-semantics ruling: artifact labels must exactly match measured scope.
- Linux-pivot and CRLF canon: Windows evidence is non-certifying; canonical-LF hashes are used.
- Post-escalation repair/authority and control-ID rulings: no direct change to Dana's traceability-delta scope.

Accordingly:

- **Static probe PASS** means only exact enumerated source/test-content controls passed.
- **Zero-hit absence scan** means zero hits under enumerated exact needles across the declared corpus; it is bounded evidence, not mathematical proof of absence under every synonym.
- **Pure Vitest PASS** means pure/static/mock scope only.
- **DB environment failure** is **INCONCLUSIVE**, not a product failure, because tests failed before assertions for missing local environment.
- **Traceability corroboration** is not implementation certification. Here the row is only partially corroborated because one material wording claim is false.

## 3. Executed evidence

| Evidence item | Result | Scope boundary |
|---|---|---|
| Corrected positive/static probe `probe-co20-synthetic-demonstration-delta-positive.mjs` | **FAIL FOR ROW PRECISION — 3/5 groups passed, 44/46 boolean controls passed** | Static/pure development evidence. The failure is intentional and isolates the false browser single-document-envelope wording; seed/checklist, representative-rendering/adjacent-operations, and missing-end-to-end groups passed. |
| Envelope-selection static analysis | **Analysis executed successfully — 29 generated documents selected; 24 satisfy browser preparation filters under representative B_STANDARD accelerated fixture facts** | Static reproduction using document selection, manifest rules, and representative fixture facts. It does not execute a browser or database, but is sufficient to refute a single-document characterization of the browser preparation path. |
| Pure Vitest: legal workflow rules, contract rendering, Phase 11 legal manifest, Phase 12 traceability | **PASS — 4/4 files, 53/53 tests** | Pure/static validation only. |
| TypeScript typecheck | **PASS**, rc=0 | Compile/type surface only. |
| `validate:migration-list` | **PASS**, 244 migrations synchronized | Migration-list synchronization only. |
| `validate:phase12` | **PASS structurally** — 175 requirements | Structural validation only; does not certify implementation truth. |
| DB-backed fact-derivation/contract-generation/signature-lifecycle/lifecycle-operations attempt | **INCONCLUSIVE — 17 failed / 4 passed across 4 files** | The 17 failures occurred before assertions because local `MIGRATION_DATABASE_URL`, `DATABASE_URL`, and/or `AUTH_SECRET` are absent. The 4 passes do not establish DB-backed signing/package behavior. |
| Browser E2E | **Not executed** | Requires a database/application estate unavailable on this host. |

Harness honesty note: Dana initially produced a 43/43-control probe PASS that incorrectly treated direct unit-test single-document envelope inputs as sufficient corroboration of the browser path. Self-review detected that `prepareSyntheticSigningPackageAction` selects a broader generated-document set. The initial run is preserved as a superseded artifact; the corrected final probe intentionally fails the row-precision controls. No product files were changed.

## 4. Material precision defect: browser path is not single-document

The row states that `tests/unit/legal-signature-fixture.ts` generates one B_STANDARD accelerated package and marks only TP-LP-001 ready, and that “browser and unit lifecycle tests execute that single-document envelope.”

The accurate distinction is narrower:

1. **Direct unit-test envelope inputs are single-document.** `tests/unit/legal-signature-fixture.ts`, `tests/unit/signature-lifecycle.test.ts`, and `tests/unit/legal-lifecycle-operations.test.ts` explicitly pass `documentInstanceIds: [fixture.required_document_instance_id]` for the fixture's TP-LP-001 row.
2. **The browser path does not use that direct single-document input.** The browser tests click `Prepare synthetic signing package`, which invokes `prepareSyntheticSigningPackageAction` in `lib/actions/legal-workflow.ts`.
3. That action selects every generated legal checklist document satisfying the signature/eligibility requirements whose state is one of `awaiting_internal_approval`, `approved_for_presentation`, or `ready_for_signature`. It has no TP-LP-001 restriction.
4. `generatePopulatedContractPackage` links generated documents into the legal workflow as `awaiting_internal_approval`; the fixture then marks TP-LP-001 ready but does not prevent the other generated eligible documents from matching the browser preparation query.
5. Dana's static reproduction of the representative B_STANDARD accelerated fixture selected **29 generated documents**; **24** of those satisfy the browser preparation filters under the representative facts. Even allowing for derivation differences, the action's query shape and the generated-document linkage refute the claim that the browser envelope is inherently single-document.
6. The browser assertion of one executed record and two delivered copies is filtered to the TP-LP-001 `required_document_instance_id`. It does not prove that the envelope contained only one document.

Required correction, for the owning documentation lane rather than Dana under the freeze: distinguish the direct unit single-document envelope from the browser preparation path. A more accurate formulation would say that unit lifecycle tests execute a single-document TP-LP-001 envelope, while browser tests prepare the generated eligible-document package and assert TP-LP-001 completion/delivery evidence within it. If a single-document browser path is intended, the preparation action or browser fixture must be changed and then independently verified.

Secondary precision note: cancellation, embedded-session expiry, and terminal-concurrency serialization are present in the unit lifecycle-operations inventory; the inspected browser spec does not contain cancellation/expiry/concurrency journeys. The row should avoid implying that every listed operation is browser-covered.

## 5. Claim-by-claim verification matrix

| Expanded P11-034 claim cluster | Dana verification result | Evidence and boundary |
|---|---|---|
| `scripts/seed.ts` creates up to eight contractor checklist workflows spanning all four program codes with varied facts | **Statically corroborated** | Probe exact-matched selection of up to eight synthetic performance contractors, modulo rotation across `A_OWNER/B_STANDARD/C_NEWER/D_INCLUSIVE`, varied entity/driver/equipment/optional-service facts, and workflow counter. Seed execution against a database was not run locally. |
| Rows carry `contractInstanceId: null` and exercise deterministic checklist applicability resolution | **Statically corroborated** | Seed passes `contractInstanceId: null` and invokes `syncLegalWorkflowChecklist` with explicit synthetic facts. This demonstrates deterministic checklist resolution, not authoritative lifecycle execution. |
| Trigger facts make TP-LP-017/018/019 applicable in the checklist | **Corroborated in pure/static scope** | Seed injects the enumerated trigger facts; fact derivation normalizes canonical trigger events; the manifest maps TP-LP-017/018/019 to voluntary/walk-away exit, equipment return, and final settlement; pure legal-workflow rules tests passed. |
| Seed produces no generated documents, envelopes, or executed event scenarios | **Corroborated under bounded source scan** | `scripts/seed.ts` contains no `generatePopulatedContractPackage`, `createNonproductionSignatureEnvelope`, `signature_envelopes`, or `contract_generated_documents` surface. This does not prove what a future edited seed might do. |
| Fixture generates one B_STANDARD accelerated package and marks only TP-LP-001 ready | **Literally corroborated as initial fixture state** | Static probe exact-matched B_STANDARD/accelerated payload, TP-LP-001 lookup, and explicit ready-state update. Other generated documents are nevertheless present as `awaiting_internal_approval`, which matters for the browser preparation path. |
| Browser and unit lifecycle tests execute that single-document envelope | **NOT CORROBORATED for browser; corroborated only for direct unit inputs** | Unit tests explicitly pass one document instance. Browser tests use the broader preparation action, which lacks a TP-LP-001 restriction and includes awaiting-internal-approval generated eligible documents. This is the material row defect. |
| Contractor embedded signing and carrier countersignature to completion with delivered-copy evidence | **Surface corroborated; runtime INCONCLUSIVE** | Browser and unit tests contain the completion, countersignature, executed record, and delivered-copy assertions. DB/browser execution could not run locally. |
| Decline, cancellation, expiry, terminal-concurrency serialization | **Surface corroborated primarily in unit inventory; runtime INCONCLUSIVE** | Unit lifecycle-operations tests contain these exact scenarios. Browser decline exists; cancellation/expiry/concurrency were not found in the browser spec. |
| Independent manual wet-signature verification with delivered-copy evidence | **Surface corroborated; runtime INCONCLUSIVE** | Browser and unit tests contain wet-signature submission, independent review, immutable/validated evidence, and delivered-copy assertions. No notarization-pending execution fixture exists. |
| Contract-generation tests render representative packages for all four programs and walk-away financing structure | **Static surface corroborated; DB runtime INCONCLUSIVE** | Test inventory exact-matches all four programs and walk-away case. Pure rendering tests passed, but the DB-backed generation test file failed before assertions locally for missing environment. |
| Adjacent operational demonstrations are separate financial/operational fixtures decoupled from legal workflow execution | **Statically corroborated** | Probe exact-matched settlement/escrow, lifecycle/purchase-payment/dispute, ancillary-election, and title-retention gate surfaces and found no legal signature execution machinery in those adjacent files. They were not browser-executed here. |
| No committed end-to-end legal lifecycle demonstrations for completion/payoff/title, walkaway closeout, optional-services legal execution, equipment-financing legal completion, dispute/correction legal workflows, restricted/notarization-pending documents, or termination closeout with final-settlement evidence | **Corroborated under bounded exact-source scan** | Zero co-occurrence hits for enumerated execution machinery plus lifecycle-event needles across 198 test files; zero notarized execution-fixture hits. Bounded scan only, but the row itself also discloses the absence. |
| Status `Partially implemented` and blocking | **Directionally corroborated, but text requires correction** | The central partial/missing-boundary is accurate. However the row is not fully accurate as written because of the browser single-document claim. |

## 6. Positive corroboration that materially strengthens the row

Despite the precision defect, the row is not merely aspirational:

1. The seed checklist demonstration is real in static source: eight synthetic contractor rows, all four program rotations, varied facts, and event-trigger injection.
2. The deterministic event-driven checklist machinery is real in pure scope: canonical lifecycle event normalization and TP-LP-017/018/019 applicability rules are pinned and tested.
3. Direct unit signing fixtures are real single-document TP-LP-001 envelope inputs, with multi-party signing, exact typed-name/package-intent controls, terminal-state handling, and wet-signature fallback surfaces.
4. Browser signing tests do exist and contain substantial synthetic/nonproduction completion, decline, wet-signature, consent, and evidence assertions; the defect is the envelope cardinality wording, not absence of browser test inventory.
5. Representative rendering coverage for all four programs and walk-away structure exists in the test inventory, and pure rendering/rules tests passed locally.
6. Adjacent settlement/escrow, ownership/payment/dispute, ancillary-election, and lifecycle-gate demonstrations exist as separate operational fragments and are accurately described as decoupled from legal workflow execution.
7. The row's most important boundary — that no end-to-end legal lifecycle scenario demonstration exists — is corroborated under the bounded scan.

## 7. Remaining gaps and non-upgrades

The expanded row does **not** close CO20 or satisfy the synthetic-demonstration requirement:

- No committed test demonstrates full lease-purchase completion through payoff/title transfer with generated closeout legal documents and executed legal evidence under the bounded scan.
- No committed test demonstrates walk-away return execution through closeout with generated legal documents and executed legal evidence under the bounded scan.
- No committed test ties optional-services execution, equipment-financing completion, dispute/correction workflows, or termination closeout/final settlement to legal workflow execution under the bounded scan.
- No synthetic execution fixture demonstrates a restricted/notarization-pending path; `executionMethod: 'notarized'` support exists in lifecycle operations, but no test fixture uses it.
- Browser behavior, DB-backed signing, generated-package assembly, fact derivation, lifecycle operations, and adjacent operational journeys remain locally inconclusive because this host lacks the required DB/auth estate.
- The browser single-document-envelope wording must be corrected or the implementation/test behavior changed and reverified.
- Independent Linux/heavy-validation evidence remains required for certification.

## 8. Impact on the CO01–CO20 final matrix

**No matrix impact.**

The final consolidated classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01–CO04, CO06–CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11–CO20

CO20 remains **blocked / canon incomplete**. This delta adds useful verification of synthetic-demonstration surfaces and exposes a documentation precision defect. It does not implement the missing end-to-end legal lifecycle scenarios, certify browser/DB behavior, or upgrade any control objective.

## 9. Canonical-LF artifact index

Hashes below are SHA-256 over artifact bytes after CRLF-to-LF normalization. They are content hashes, not claims of certification. The report itself is not included in this table to avoid self-reference; its post-push canonical hash is recorded in Dana heartbeat evidence.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/probe-co20-synthetic-demonstration-delta-positive.mjs` | `490c403f0e356e30cefba02de6ea3ca8db37505fd4a1cf90ac067681ad8851e6` | 18012 |
| `lane-evidence/dana/probe-co20-synthetic-demonstration-delta-positive-output.json` | `1e4121162733458767a54c5953846f6014b9cc4242a460645f230c6a04bba28c` | 4495 |
| `lane-evidence/dana/probe-co20-synthetic-demonstration-delta-positive-run.txt` | `47d4ac86a33dbcf9176f85116c37bcf92613ba87bcc3599efeace3200081e3f3` | 1030 |
| `lane-evidence/dana/probe-co20-synthetic-demonstration-delta-positive-superseded-initial-run.txt` | `cffee31097592449ad2436a40754d5706a213231062bfe32e438a9579681fadb` | 759 |
| `lane-evidence/dana/synthetic-demonstration-envelope-selection-analysis.ts` | `9433de8f22563d5d229832efcc322adf33c7ed48296808ea645da7b867c956fc` | 3240 |
| `lane-evidence/dana/synthetic-demonstration-envelope-selection-analysis-output.txt` | `175a9b7550ceeb9ba2d44396c26bd400bee50e7d76508064f6e09a452cb4a290` | 6913 |
| `lane-evidence/dana/vitest-synthetic-demonstration-pure-output.txt` | `e5886bd414805e3d9d8cacf8c288a452e6c396908a14d4eca20835b400b812ca` | 233 |
| `lane-evidence/dana/vitest-synthetic-demonstration-db-attempt-output.txt` | `9446f40f50d5d1c59879330307d50c490b23a4cace60400b2523952b69c651d1` | 21070 |
| `lane-evidence/dana/validate-synthetic-demonstration-output.txt` | `ab7da6d983bc0d2a4da904f15afddaa1627f0dfe114f9434262af7411d84b99d` | 512 |
| `lane-evidence/dana/synthetic-demonstration-delta-evidence-summary.txt` | `10a7f870a55efb66825c289d5252005ceb3e4da77af7e90a479c351f93ef5d69` | 2346 |
| `lane-evidence/dana/synthetic-demonstration-delta-artifact-hashes-canonical-lf.json` | `6eb3a3819aefb4ceb339443fc99c66c939a3b7132fd8f076bd0a04d128bb1562` | 4230 |

## 10. Final verdict

**P11-034 expanded traceability row: PARTIALLY CORROBORATED — MATERIAL PRECISION DEFECT.**

Dana records:

- **seed/checklist and trigger-applicability traceability:** PASS in narrow static/pure scope;
- **direct unit single-document signing evidence:** surface PASS, runtime INCONCLUSIVE;
- **browser single-document-envelope claim:** FAIL / not corroborated;
- **browser signing evidence existence:** surface present, runtime INCONCLUSIVE;
- **representative rendering and adjacent operational demonstrations:** surface PASS/pure PASS where executable, DB/browser runtime INCONCLUSIVE;
- **end-to-end legal lifecycle demonstrations:** FAIL/ABSENT under bounded scan;
- **row accuracy as written:** FAIL until corrected;
- **CO20 matrix classification:** unchanged — **blocked**.
