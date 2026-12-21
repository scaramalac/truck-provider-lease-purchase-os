# Compliance Canon Review — Synthetic Demonstration Transactions Documentation Precision Repair

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `db606a350959892e6cd26c7733011185775a4413`
Reviewed commit: `9cb36d7440e9cb0937c4105e2aaf7853ac942976` — `docs(technical-writer): correct synthetic demonstration precision semantics`
Parent commit: `1a4944f24c8073f6897758096c5f29aa8bf5a2ba`
Requirement row: `P11-034` — Synthetic demonstration transactions
Compact mechanical probe: `probe-synthetic-demonstrations-docs-review.py`
Probe result: **66/66 checks passed**, exit `0`
Review type: interim manual documentation review for docs changes outside `lane-evidence/` under the freeze-classifier doctrine
Not legal advice; not synthetic-demonstration implementation approval.

## 1. Verdict

**HOLD as documentation-truth repair.** The repair direction is substantially correct, and several central boundaries are now more accurate: checklist applicability is correctly distinguished from document execution; adjacent operational demonstrations are correctly treated as decoupled; and the absence of end-to-end legal lifecycle demonstrations is correctly preserved as release-blocking. Those portions are corroborated.

The row nevertheless remains materially inaccurate as written because it characterizes the browser/unit signing evidence as execution of “that single-document envelope.” That claim is true only for direct unit-test envelope inputs. It is false for the browser preparation path. `prepareSyntheticSigningPackageAction` selects every generated eligible checklist document in `awaiting_internal_approval`, `approved_for_presentation`, or `ready_for_signature` state, has no TP-LP-001 restriction, and passes the full selected `documentIds` array into envelope creation. The browser test's final one-executed/two-delivered assertion is filtered to the TP-LP-001 fixture row and therefore does not prove envelope cardinality.

Accordingly, the corrected row cannot be canonically accepted as accurate documentation until the owning documentation lane corrects the browser-envelope wording or the implementation is deliberately changed and independently verified. This review does not authorize the latter.

Two narrower evidence-notation defects also require correction discipline: the technical-writer repair note uses incorrect `_event`-suffixed trigger labels in one audit sentence, and its “both files uniform CRLF” validation sentence is not accurate as a committed-blob statement. Neither is the primary HOLD reason; the browser-envelope cardinality defect is.

This verdict is narrow. It does **not** approve production execution, legal sufficiency, document generation correctness, signature readiness, lifecycle completeness, or release-candidate closure.

## 2. Exact reviewed scope

Canonical LF identities independently recomputed at the reviewed commit:

| Path | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `67a11d726682a5a5b44c3b1e15af8b369c056f9f1c9c87db4b9e8754b36a1652` | 58,197 | 66 |
| `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `b90de52ab018a494934dc39dcbafe4e21faf0e9b6318104033d6b6f4a917b313` | 180,127 | 176 |
| `lane-evidence/technical-writer/synthetic-demonstrations-precision-repair-2026-12-18.md` | `80b0ed0af5b39e91b64163ec26227aeafeb86969235801048ac7aa90723a74d1` | 6,393 | 47 |

The commit changed exactly those two documentation files plus its lane-evidence artifact. It touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`. The numstat is exactly one deletion plus one insertion in each matrix file.

The `P11-034` row is unchanged at reviewed head `db606a350959892e6cd26c7733011185775a4413`. There is zero controlled implementation drift between the reviewed commit and that head in `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`. Later technical-writer `P11-035` and legal-reports/exports documentation repairs changed other matrix rows only; neither altered `P11-034`.

Aggregate classification totals remained exact at both parent and commit: 175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`.

Dana's CO20 synthetic-demonstration delta verification landed while this review was in progress and independently reached the same material defect conclusion. Compliance did not adopt that conclusion on Dana's authority alone: the direct action/query/generation/fixture/browser evidence below was independently inspected, the compact probe checks the exact source shape, and Compliance executed the published static reproduction on this host with the same 29-generated/24-preparation-candidate result.

## 3. Independent implementation findings

### 3.1 Seed legal-demo contractors exercise checklist applicability only — corroborated

`scripts/seed.ts` selects up to eight `Synthetic Performance Contractor %` rows in legal-name order. The loop rotates program codes `A_OWNER`, `B_STANDARD`, `C_NEWER`, `D_INCLUSIVE` by zero-based index modulo four, varies entity type, driver structure, jurisdiction, equipment ownership, financing, ownership path, reserve requirements, and optional-service slugs, and passes `contractInstanceId: null` to `syncLegalWorkflowChecklist`.

The trigger facts are exactly index-conditional:

- index 4: `cargo_or_property_damage_claim`;
- index 5: `voluntary_or_walkaway_exit` and `equipment_return`;
- index 6: `equipment_delivery`;
- index 7: `payoff_or_title_transfer` and `final_settlement`.

The seed loop calls only the checklist synchronization path. It does not prepare a signature envelope, generate executable documents, or execute legal lifecycle events. `lib/legal-workflow/persistence.ts` corroborates the narrower truth: checklist synchronization resolves applicability from the manifest and facts, persists required-document instance rows, writes blocking state, and records a `checklist_resolved` event keyed by resolution hash. It contains no envelope-preparation path. Thus the row's credit for deterministic applicability resolution, and its simultaneous denial of generated/enveloped/executed scenarios for those seed rows, is accurate.

### 3.2 Canonical trigger facts and manifest applicability mapping — corroborated, with a repair-note labeling caveat

`lib/legal-workflow/fact-derivation.ts` normalizes lifecycle event names into the canonical unsuffixed vocabulary: `equipment_delivery`, `cargo_or_property_damage_claim`, `voluntary_or_walkaway_exit`, `equipment_return`, `final_settlement`, `payoff_or_title_transfer`, `settlement_dispute`, and `launch_review`. Examples include `equipment_delivered` → `equipment_delivery`, `walkaway_exit`/`voluntary_exit` → `voluntary_or_walkaway_exit`, `equipment_returned`/`return_completed` → `equipment_return`, and `settlement_dispute_submitted` → `settlement_dispute`.

The committed 49-document manifest confirms exact trigger mappings:

| Document | Slug | Exact trigger |
|---|---|---|
| TP-LP-017 | `walk-away-voluntary-termination-notice` | `voluntary_or_walkaway_exit` |
| TP-LP-018 | `equipment-return-checklist` | `equipment_return` |
| TP-LP-019 | `final-settlement-statement` | `final_settlement` |
| TP-LP-023 | `settlement-dispute-form` | `settlement_dispute` |
| TP-LP-046 | `trailer-inspection-report` | `equipment_delivery` |

The documentation row speaks in accurate plain-language event names and does not use incorrect machine keys. The lane-evidence repair note, however, says TP-LP-017/018/019/023 map from `voluntary_or_walkaway_exit_event`, `equipment_return_event`, `final_settlement_event`, and `settlement_dispute_event`. Those `_event`-suffixed strings are not the committed canonical trigger values. The document-to-trigger associations are correct; the exact key spelling in that one sentence is wrong. Downstream consumers must use the manifest/fact-derivation values, not the repair note's suffixed labels.

### 3.3 Browser single-document-envelope claim — refuted

The fixture and direct unit tests must be distinguished from the browser preparation path.

`tests/unit/legal-signature-fixture.ts` creates a B_STANDARD accelerated lease-purchase package, generates populated contract documents, looks up TP-LP-001, sets that row's `generated_document_id`, and updates only that required-document row to `ready_for_signature`. The narrow readiness update is real. Direct unit-test envelope construction is also genuinely single-document: the unit suite passes `documentInstanceIds: [fixture.required_document_instance_id]` explicitly.

The browser path is different. `tests/e2e/legal-signing.spec.ts` clicks `Prepare synthetic signing package`. That invokes `prepareSyntheticSigningPackageAction` in `lib/actions/legal-workflow.ts`, whose document query selects required-document rows where all of the following hold:

1. `generated_document_id is not null`;
2. requirement status is `required`, `conditionally_required`, or `optional`;
3. manifest signature requirement is `required` or `conditional`;
4. electronic-signature eligibility begins `provisional_eligible`; and
5. document state is `awaiting_internal_approval`, `approved_for_presentation`, or `ready_for_signature`.

The action then passes the entire selected `documentIds` array to `createNonproductionSignatureEnvelope`. The isolated action body contains no TP-LP-001 restriction.

This matters because `generatePopulatedContractPackage` links generated package documents into the legal checklist with state `awaiting_internal_approval`. The fixture's later TP-LP-001-only readiness update does not remove the other generated eligible documents from `awaiting_internal_approval`. Therefore the browser preparation query is not inherently single-document.

Compliance executed the published static reproduction of the representative B_STANDARD accelerated fixture facts. Result: 29 generated documents selected, of which 24 satisfy the browser preparation filters. Even apart from that exact count, the action query shape plus generated-document linkage refutes the row's claim that browser tests execute “that single-document envelope.”

The browser test's final database assertion does not cure the defect. It queries evidence `where rdi.id=$1` with `[fixture.required_document_instance_id]`; in other words, it filters to the TP-LP-001 row. One executed record and two delivered copies for that filtered row do not establish that the envelope contained only one document.

The accurate distinction is therefore:

- direct unit lifecycle envelopes are single-document TP-LP-001 inputs;
- the browser preparation path selects the generated eligible-document set and is not single-document by construction;
- browser completion evidence proves TP-LP-001 completion/delivery within that broader preparation path, not envelope cardinality.

If a single-document browser path is intended, the product implementation or browser fixture must be changed by the owning product lane and independently verified. This Compliance review authorizes no such change.

### 3.4 Signing, lifecycle exceptions, and wet-signature fallback — real but must be correctly allocated

The browser signing test does demonstrate contractor embedded portal signing and carrier countersignature to completion for the prepared synthetic package, with visible synthetic/nonproduction boundary text and TP-LP-001-scoped completion/delivery assertions. Browser decline coverage also exists.

`tests/unit/legal-lifecycle-operations.test.ts` covers contractor decline as an explicit terminal lifecycle outcome, management cancellation of an incomplete package without touching completed evidence, embedded-session expiry with envelope expiry only when no active recipients remain, concurrent decline/completion serialization so terminal state cannot be resurrected, and reconciliation protection for terminal state. Cancellation, expiry, and terminal-concurrency serialization are primarily unit-inventory evidence; the inspected browser spec does not contain distinct cancellation/expiry/concurrency journeys.

The same operations test independently covers wet/manual execution separately from electronic completion. It records wet-signature manual execution, rejects self-review as requiring independent review, verifies the manual execution through an independent reviewer, and reaches `executed_copy_delivered` with `execution_method` `wet_signature`, validated status, immutable evidence, and two delivered copies.

Thus lifecycle exception and wet-signature evidence is real, but row wording must not imply that every listed operation is browser-covered or that all such tests share the same single-document envelope shape.

### 3.5 Contract generation/rendering coverage is adjacent evidence, not lifecycle execution — corroborated

`tests/unit/contract-generation.test.ts` contains an exact representative-package test for all four program codes and the walk-away financing structure. It expects the program population to equal `A_OWNER`, `B_STANDARD`, `C_NEWER`, `D_INCLUSIVE`, constructs accelerated lease-purchase and walk-away cases, and checks walk-away addendum/equipment-purchase presence boundaries. `tests/unit/contract-rendering.test.ts` supplies rendering-level coverage. These are package/render correctness tests; they are not executed legal workflow lifecycle demonstrations.

### 3.6 Adjacent operational demonstrations are real but decoupled — corroborated

The repaired row accurately treats the following as adjacent operational evidence rather than legal lifecycle completion:

- `tests/e2e/settlement-escrow.spec.ts` — settlement posting/reversal and escrow termination-refund closure;
- `tests/e2e/lifecycle.spec.ts` — ownership-progress payment recording and portal dispute submission;
- `tests/e2e/ancillary-services.spec.ts` — ancillary optional-service elections;
- `tests/unit/lifecycle.test.ts` and `tests/unit/rob-management-lifecycle-gates.test.ts` — voluntary-termination and title-retention/transition gates.

Compliance verified the cited surfaces exist and contain the claimed operational fragments. They do not execute the legal workflow scenarios end-to-end.

### 3.7 Required architecture scenarios remain missing or decoupled — corroborated

`docs/PHASE11_ARCHITECTURE.md` line 135 requires synthetic demonstrations covering successful lease-purchase completion, walk-away return, optional services, equipment financing, disputes/corrections, multi-party countersignature, wet-signature fallback, notarization-pending documents, and termination closeout, while requiring synthetic signatures to remain visibly nonbinding.

The repaired row accurately credits only a narrower demonstrated subset at the level of scenario coverage: deterministic trigger-driven checklist applicability, limited synthetic signing completion evidence, decline/cancel/expire handling, and wet-signature fallback. It correctly preserves as missing or decoupled the end-to-end legal lifecycle demonstrations for full lease-purchase completion through payoff/title transfer, walk-away return execution through closeout, optional-services execution tied to legal workflows, equipment-financing completion tied to legal execution, dispute/correction legal workflows, restricted/notarization-pending documents, and termination closeout with final-settlement legal evidence.

That central missing-scenario boundary remains correct even though the envelope-cardinality sentence requires correction.

## 4. Encoding and newline-provenance findings

The em-dash concern is resolved: the committed documentation blobs are valid UTF-8 and contain real UTF-8 em dashes, not CP1252 bytes or U+FFFD replacement characters. Compliance found zero `0x97` bytes and zero replacement characters in the reviewed Phase 11 matrix, Phase 12 CSV, and technical-writer artifact. Apparent mojibake in terminal output is a display-encoding artifact, not committed-byte corruption.

The newline claim requires the same precision now canonized in the CTO probe-file canonical-LF identity adjudication. At committed-blob bytes:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` is LF-only: zero CR bytes and 66 LF lines;
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` is uniform CRLF: 176 CRLF sequences;
- the technical-writer lane-evidence artifact is LF-only.

The working tree on this Windows host may present LF-index files as CRLF because `core.autocrlf=true`; `git ls-files --eol` distinguishes index and worktree state. Therefore the repair note's sentence “both files uniform CRLF” is at best a host-local working-copy observation and is wrong if read as a committed-blob claim. Future evidence must label raw working-tree bytes, committed raw bytes, and canonical LF bytes distinctly.

## 5. Validation performed for this review

Compliance produced and ran `lane-evidence/compliance/probe-synthetic-demonstrations-docs-review.py`. The compact probe independently checked exact commit identity, changed-path scope, canonical artifact identities, aggregate classification counts, row persistence, zero controlled implementation drift, one-row diff shape, row semantic needles, seed population/program/trigger facts, checklist-only synchronization, persistence boundaries, canonical fact-derivation vocabulary, exact manifest trigger mappings, repair-note trigger-label defect, fixture readiness scope, browser preparation action query shape, absence of a TP-LP-001 restriction in that action, generated-document linkage as `awaiting_internal_approval`, direct-unit single-document inputs, browser TP-LP-001-filtered evidence query, signing completion assertions, lifecycle exception/wet-signature coverage, representative rendering coverage, adjacent operational demonstrations, architecture line 135, missing end-to-end scenario preservation, encoding integrity, newline provenance, static envelope-selection output, and independent static validation capture.

Result: **66/66 checks passed**, exit code `0`.

Compliance independently reran static validation at the reviewed-head working tree:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 31/31 tests passed, exit `0`;
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements, with 84 `Implemented but not independently verified`, 54 `Partially implemented`, 5 `Missing`, 29 `Awaiting legal or professional approval`, 2 `Blocked by an external dependency`, and 1 `Awaiting management approval`, exit `0`;
- `node scripts/sync-migration-list.mjs --check` — conformant, 244 migrations, manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`, exit `0`.

Compliance also executed the published static envelope-selection reproduction. It exited `0` and reported 29 selected generated documents, 24 preparation candidates, and the conclusion that the browser preparation action is not accurately described as a single-document envelope path.

Compliance did not rerun database-backed unit tests or browser tests for this documentation review. Those tests are cited as committed evidence, not re-executed evidence. Compliance also did not rerun `npm run validate:legal` because the static row-truth question was answerable from the committed sources and the non-mutating validations above.

## 6. Canon assessment

The correction is canonically important because it prevents most of the dangerous overreadings that motivated it:

1. checklist applicability rows are not generated or executed legal documents;
2. trigger facts are evidence inputs to deterministic resolution, not lifecycle completion events;
3. operational settlement, payment, dispute, ancillary, and title-transition tests are adjacent evidence unless coupled to legal workflow execution; and
4. synthetic signatures remain visibly nonbinding test artifacts and cannot be represented as genuine human execution.

But the row introduces or preserves a different overreading: filtered TP-LP-001 completion evidence is treated as proof of a single-document browser envelope. Canon cannot accept that substitution. Exact envelope cardinality matters because multi-document execution scope, field coverage, signatory completeness, and audit meaning differ materially.

The row's `Partially implemented` classification and release-blocking posture remain directionally correct, but the text requires correction before it can be treated as accurate canonical documentation.

## 7. Required correction and residual canon requirements

### 7.1 Blocking documentation/evidence corrections

1. **SD-DOC-R1 — browser-envelope cardinality correction required.** The owning documentation lane must correct the row/repair note to distinguish direct unit single-document TP-LP-001 envelopes from the broader browser preparation path, or the owning product lane must deliberately change the browser preparation behavior and independently verify it. No implementation change is authorized by this review.
2. **SD-DOC-R2 — exact trigger-key citation discipline.** Future evidence must use canonical unsuffixed trigger keys (`voluntary_or_walkaway_exit`, `equipment_return`, `final_settlement`, `settlement_dispute`, `equipment_delivery`) and must not cite the repair note's `_event`-suffixed labels as machine authority.
3. **SD-DOC-R3 — byte-provenance discipline.** Future evidence must distinguish raw working-tree bytes, committed raw bytes, and canonical LF bytes, especially on Windows hosts with autocrlf conversion.

### 7.2 Correctly documented implementation/evidence gaps

4. **SD-DOC-R4 — full completion lifecycle absent.** No committed test executes full lease-purchase completion through payoff/title transfer as a legal workflow.
5. **SD-DOC-R5 — walk-away closeout absent.** No committed test executes walk-away return through equipment return, final settlement, and closeout as a legal workflow.
6. **SD-DOC-R6 — optional-services legal coupling absent.** Optional-service elections are demonstrated only in adjacent operational fixtures, not tied to legal workflow execution.
7. **SD-DOC-R7 — equipment-financing legal completion absent.** Equipment-financing completion is not demonstrated through legal execution and title/payoff evidence.
8. **SD-DOC-R8 — dispute/correction legal workflow absent.** Portal disputes and settlement reversals are not coupled to legal dispute/correction workflow execution.
9. **SD-DOC-R9 — restricted/notarization-pending demonstration absent.** No committed test demonstrates restricted or notarization-pending document handling as a legal workflow scenario.
10. **SD-DOC-R10 — termination closeout evidence absent.** No committed test demonstrates termination closeout with final-settlement legal evidence.
11. **SD-DOC-R11 — independent verification pending.** The synthetic demonstrations remain release-candidate-blocking pending independent verification and any required professional review.

## 8. Boundary

This review is additive Compliance evidence. It modifies no product code, migration, schema, test, script, legal source, generated legal document, database state, production configuration, or controlled evidence input. It does not authorize implementation, migration, synthetic-demo expansion, production signing, production export reliance, database mutation, legal redlining, generated-document revision, or legal sufficiency. It does not close C-1/C-2/C-2A/H-0, any contract-generation re-landing blocker, any release-candidate blocker, or any counsel/security-review requirement.
