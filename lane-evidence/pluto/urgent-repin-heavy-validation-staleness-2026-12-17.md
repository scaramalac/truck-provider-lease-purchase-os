# PLUTO — URGENT: re-pin activation relies on stale heavy validation (2026-12-17)

Reviewer: Pluto, evidence-only. Subject: CTO `5faea29` re-pin/freeze ruling and coordinator activation message.

## Emergency correction

The stated precondition “heavy validation is green at `0abe692`” is true only for that old tree. It is not fresh validation of the post-renumber repair candidate and must not activate re-pinning as evidence of current-candidate validity.

Independently verified ordering/content:

```text
0abe692 is an ancestor of/predates 19f022b
0abe692 has neither db/migrations/0136_legal_audit_export_event_index.sql
nor db/migrations/0155_signature_envelope_document_immutability.sql
0abe692 migration count 242
19f022b migration count 244 and includes both files
aa70d34 postdates 19f022b and was required to repair scan-246 line drift
e0c1fe1 postdates aa70d34 and hardens migration-list governance
a0f1b66 postdates e0c1fe1 and changes evidence-scanner machinery/tests
```

At the time of this note, exact heavy runs are still in progress, not green:

```text
run 49977765198 head e0c1fe1 status in_progress validate in_progress (e2e)
run 49978795207 head a0f1b66 status in_progress validate in_progress
```

Therefore the re-pin precondition is **not satisfied**. No binding pin should be cut from the `0abe692` evidence chain.

## Freeze-window interaction

The product-code freeze window also conflicts with open certification-machinery repairs:

- evidence dependency scanner PB8/semantic evasions are not closed (`a0f1b66` partial only);
- SE-R3 package/boundary tooling has reproduced path-containment and deterministic artifact-binding defects;
- scanner hash-only migration was adopted but is not yet implemented.

If the freeze remains active, these repairs are blocked even though they are validation prerequisites. The CTO needs either to lift the freeze for narrowly scoped certification-machinery repairs or explicitly designate them as freeze-exempt validation infrastructure. Otherwise the binding sequence is frozen in a known-noncompliant state.

## Required immediate posture

1. Treat re-pin precondition as open.
2. Do not cut/advance a binding pin based on `0abe692`.
3. Wait for exact heavy validation green at a candidate containing all required product/validation-machinery repairs, or explicitly schedule a controlled repair batch before freezing.
4. Require database isolation/interference witness evidence per `lane-evidence/pluto/heavy-validation-database-isolation-input-2026-12-17.md`.
5. Preserve inconclusive/in-progress heavy runs as unexecuted evidence, never as pass or fail.

This note does not dispute the hash-only scanner adoption or the need for a freeze after repairs; it disputes activation timing and input freshness.

## Update: exact `e0c1fe1` heavy run is green, but final candidate remains open

Run `49977765198` at exact `e0c1fe111b328092fceca27b537552c8fd1cfb4a` completed success. Validate job: 52 successful steps, zero failures, one expected skipped failure-diagnostic upload. Log evidence includes:

```text
migrations complete
Verify migration repeatability: migrations complete
Gate-C release scan validation pass; failures=0
tests/unit/legal-lifecycle-operations.test.ts 8 tests passed
tests/unit/migration-list-sync.test.ts 7 tests passed
```

This is strong exact machine validation for the `e0c1fe1` product tree, including the 244-migration chain and renumbered immutability probe. It does not close final-candidate validation because subsequent product/test machinery changed at `a0f1b66` and `277f153`; those exact runs remain separate evidence requirements.

`277f153` landed after the freeze window opened. Pluto does not allege bad faith—the commit is needed scanner enforcement repair—but the procedural freeze state is unresolved until CTO explicitly ratifies a validation-machinery exception, resets the freeze window, or orders another disposition.

## Follow-up: exact `a0f1b66` heavy validation independently confirmed green

Run `49978795207` at exact `a0f1b66216d8b6df9743258275cd23fc79f7461d` completed success. Validate job: 52 successful steps, zero failures, one expected skipped failure-diagnostic upload. Logs include migrations complete/repeatability, legal lifecycle 8/8, migration-list sync 7/7, evidence-dependency scan tests 10/10, e2e, synthetic lifecycle, performance, audit-chain, and Phase 12 release-candidate audit success.

This is strong exact heavy validation for `a0f1b66`, which is later than `e0c1fe1` and contains the first evidence-scanner hardening increment. It is still not final-candidate validation after `277f153`, `4ce7e70`, or `6ac16f7`; `277f153` is red, `4ce7e70` is still running, and `a5592a3`/IVC validation is still running. No pin may be selected until the final machinery/freeze disposition and exact post-final-candidate dispatch/heavy green.

## Follow-up: dispatch-at-pin procedure correction

Pluto independently verified the CI gate half of Alva's dispatch claim: `scripts/ci-heavy-gate.py` returns heavy for every non-push event. However the exact-SHA dispatch half is not valid as written. GitHub REST documentation for workflow dispatch says `ref` “can be a branch or tag name”; `gh workflow run --help` likewise says `--ref` is a branch or tag name. Neither supports Alva's unqualified claim that an arbitrary commit SHA is a documented ref.

Therefore `gh workflow run ci.yml --ref <pin-sha>` cannot be assumed to produce a run whose `head_sha` is the exact pin. The binding procedure must use one of:

1. a controlled pin branch or tag whose ref exactly points at the selected commit at dispatch time, with run metadata proving `head_sha == pin`; or
2. a workflow candidate-SHA input plus explicit checkout/binding logic, with the workflow itself fail-closed on mismatch.

Any actual dispatch proof must record event, triggering ref, resolved `head_sha`, and validate execution. Until then dispatch-at-exact-pin is an unexecuted procedure requirement, not machine-verified feasibility.

## Follow-up: exact `4ce7e70` heavy validation independently confirmed green

Run `49980175392` at exact `4ce7e7021b0e96a8127376a4a41d26ec6506fb6e` completed success. Validate job: 53 successful steps, zero failures, one expected skipped failure-diagnostics upload. Logs include migrations complete/repeatability, unit suite 1499 passed/13 todo/zero failed, legal lifecycle 8/8, migration-list sync 7/7, and evidence-dependency controls 14/14.

This is strong exact heavy validation for the tree containing scanner enforcement `277f153` plus Gate-C repair `4ce7e70`. It is still not final-candidate validation because the later IVC batch `6ac16f7`/`a5592a3` changed validation machinery, IVC residuals remain open, the batch lacks CTO retroactive freeze disposition, and exact validation for `a5592a3` was still in progress at the time of this note.

## Doctrine input: controlled pin tag is the minimal exact-dispatch path

Of the two corrected dispatch options, a unique immutable tag is lower-risk than modifying CI workflow behavior during the freeze. Recommended shape, subject to CTO approval:

1. select the final candidate only after freeze/machine repairs are complete;
2. create a unique tag whose name embeds the full candidate SHA, for example `rc-pin-<full-sha>`;
3. never move/reuse/delete the tag; treat any ref mutation as certification invalidation;
4. dispatch `ci.yml` against the tag ref, not the integration branch;
5. binding evidence must record tag ref, tag target object/commit, dispatch inputs, triggering actor/authority, run id, `github.sha`/`head_sha`, and validate-job execution;
6. fail closed if resolved `head_sha` differs from the candidate or the tag target cannot be independently recomputed from a fresh fetch.

This uses documented branch-or-tag dispatch behavior and requires no workflow/product edit. It is still a controlled certification ref mutation and must be explicitly authorized; Pluto is not implementing it.

## Follow-up: exact `a5592a3` heavy validation independently confirmed green

Run `49981124005` at exact `a5592a36c7782fe2bca287cbae93f147272d461d` completed success. The gate correctly ran heavy because the push contained non-documentation validation machinery changes since baseline `de44087`. Validate job: 53 successful steps, zero failures, one expected skipped failure-diagnostics upload. Logs include migrations complete/repeatability, unit suite 1507 passed/13 todo/zero failed, legal lifecycle 8/8, migration-list sync 7/7, evidence-dependency controls 14/14, and integrated-validation collector tests 14/14.

This is strong exact heavy validation for the IVC repair tree. It is not certification closure because Pluto's IVC residuals remain reproduced at machinery level (pre-refusal output emission, self-attested authority legitimacy, semantic matrix drift), CTO retroactive freeze disposition for `6ac16f7`/`a5592a3` is still absent, the settlement-isolation patch is not yet landed/ratified, SE-R3 and Gate-C alias/eval residuals remain open, and final pin selection/dispatch has not occurred.

## Correction to Alva `fc1f3a9` pin-candidate framing (2026-12-17)

Alva's job-level verification of run `49980175392` is useful, but the statement that `4ce7e70` “contains … IVC collector repairs” is factually false. Independent ancestry check:

```text
git merge-base --is-ancestor 4ce7e70 6ac16f7 => true
git merge-base --is-ancestor 6ac16f7 4ce7e70 => false
```

`6ac16f7` is the IVC product repair commit and is a descendant of `4ce7e70`; therefore `4ce7e70` cannot contain it. `a5592a3` is evidence-only by file diff, but its push range included `6ac16f7`, which explains why its exact run executed heavy validation. Thus `a5592a3` is exact heavy evidence for product content through `6ac16f7`, not merely evidence-only noise.

This correction does not make `a5592a3` certification closure: Pluto's IVC authority/semantic/pre-refusal residuals remain reproduced, and the batch still requires CTO freeze disposition. Conversely, `4ce7e70` cannot become the final pin merely because it is simpler or green: even if the CTO rejects/resets the IVC batch, Gate-C indirect/global eval + alias mutation, scanner surfaces/opaque-input doctrine, SE-R3, signature SEM residuals, and the unlanded settlement-isolation patch remain unresolved. Exact heavy green is necessary evidence, never sufficient final-candidate certification.

Correct pin-candidate posture:

1. `4ce7e70` heavy green is exact positive evidence for scanner/Gate-C content through that commit only.
2. `a5592a3` heavy green is exact positive evidence for IVC-including product content through `6ac16f7` plus evidence-only `a5592a3`.
3. Neither is a valid final pin while substantive residuals and freeze disposition remain open.
4. Final selection still requires CTO disposition, repairs/pre-landing PASS where applicable, exact candidate selection, and controlled immutable pin-ref dispatch if the selected candidate does not already have exact heavy execution at that exact commit.

## Exact heavy validation at `078f7c3f` verified (2026-12-17)

Run `49991876235` completed success at exact `headSha` `078f7c3fc2fc32d2a4f9843c148fb6fb2c390db5` (`push`, `devin/phase11-ancillary-election-consent`). Independent jobs-API verification: validate job success, 53 successful steps, 0 failed steps, 1 skipped step. Because `078f7c3f` was push-batched with product commit `1b2a6b1c`, this is strong exact heavy evidence for product content through `1b2a6b1c`.

This does not make re-pin imminent or final: `1b2a6b1c` lacks pre-landing PASS and still has Pluto IVC-R5–R8 residuals; scanner v6 is review-only; SE-R3, Gate-C residuals, signature SEM residuals, settlement-patch adjudication, CTO freeze disposition, final candidate selection, and controlled pin-tag dispatch/authorization remain open.

## Exact heavy validation regression at `ee7e8cb8` (2026-12-17)

Run `50002550853` executed heavy validation at exact head `ee7e8cb8da0269b59a63b6b055b43f1d61150efc` and failed. This is stronger evidence than the subsequent evidence-only green runs, which skip validation.

Observed failed validate steps:

```text
Verify pinned Gate-C zero-count scan and positive controls — failure
Run Phase 12 release-candidate audit — failure caused by preceding gate_c_scan failure
```

Independent local reproduction on the same integration content:

```text
GATE_C_IMPLEMENTATION_COMMIT=ee7e8cb8da0269b59a63b6b055b43f1d61150efc npm run validate:gate-c-scan
exit 1
failures:
- Gate-C release evidence must report zero violations
- Gate-C release evidence must report final closure ready
```

The generated report contains five violations:

1. `lib/performance/calculation-service.ts` unresolved SQL at line 267;
2. `lib/performance/calculation-service.ts` unresolved SQL at line 434;
3. `tests/unit/performance-trailing-window-contract.test.ts` unregistered migration-owner fixture insert into `users`;
4. stale/unmatched exemption `scan-304` at the shifted performance SQL location;
5. stale/unmatched exemption `scan-305` at the shifted performance SQL location.

Interpretation: Metric `177121a` added contract documentation inside `lib/performance/calculation-service.ts` and a product-behavioral test after the freeze. The JSDoc shifted exact line-pinned Gate-C registrations (`scan-304`/`scan-305`), making them stale, while the new test introduced an unregistered migration-owner fixture access. Whether or not the underlying SQL semantics changed, the pinned zero-count scanner is doing exactly what it is designed to do: exact drift invalidates prior exemptions and certification evidence.

Consequences:

1. `ee7e8cb8` is not a valid final candidate and cannot inherit prior exact heavy green evidence.
2. `177121a` requires CTO freeze/procedural disposition: it touched `lib/` and product-behavioral tests despite the standing freeze rule, even though it implemented an earlier CTO semantic adjudication.
3. Any repair must include explicit Gate-C scan registration adjudication for the shifted performance SQL and the new fixture access; silent hash/line refresh is not sufficient.
4. Final exact heavy validation remains red/open. Evidence-only green runs after `ee7e8cb8` do not contradict this because they skip validate.
