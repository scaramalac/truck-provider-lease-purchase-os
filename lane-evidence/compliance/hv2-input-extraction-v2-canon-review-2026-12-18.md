# Compliance canon review — HV-2 v2 adversarial-probes input-specification extraction

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `45b13e67e64e95d929729d55018bb054e531fb76`
Reviewed QA corrective commit: `942e10c37f6c340b2ac9ff7f3c91ecb03ddbaebe`
Verdict: **HV2C-R1/HV2C-R2/HV2C-R3 closure PASS at the exact v2 batch-input bytes; canon-fit PASS as a corrective batch input; operational closure remains pending authorized landing and fresh post-landing validation**
Not legal advice.

## 1. Scope and posture

This is an evidence-only canon review of QA's corrected HV-2 v2 input-specification extraction proposal, patch, and validation evidence. It does not mutate product/test/script/fixture/database state, land the patch, authorize a freeze bypass, or certify the phase-12 CI-gate evaluator.

The reviewed question is narrow: whether the v2 corrective corrects the three Compliance residuals that blocked the prior v1 stale-metadata removal patch.

## 2. Exact artifact identities

Canonical LF/git-blob identities independently recomputed:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `lane-evidence/qa-engineer/adversarial-probes-input-extraction-proposal-2026-12-18.md` | `88d1ef9fe4f30d045f5eb730290dcf48f5a621973d6f9f5d2379a1adcb389ff1` | 7,001 | 51 |
| `lane-evidence/qa-engineer/adversarial-probes-input-extraction-validation-2026-12-18.json` | `2fc67304096dfb469949f0887670c5fa947174413653802c415ea3051b2037f6` | 6,014 | 131 |
| `lane-evidence/qa-engineer/adversarial-probes-input-extraction-2026-12-18.patch` | `1f080aa9db0b550e7971356dba74005dfcf0f339ad6d8615ed72cc784317aa0a` | 21,087 | 540 |
| current controlled fixture `tests/fixtures/certification/adversarial-probes.json` | `a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164` | 28,803 | 864 |
| intended patched fixture, canonical LF | `5ac7de5a2474190b8c961cde5ea556d7ceb29cbbabfba8d6ee475d8f20d695d7` | 14,359 | 461 |
| `tests/unit/phase12-ci-gate-evidence.test.ts` | `e0e42066fb371fb24d97849e8ab7905c3fc0263af0a8007d96c1a928268814eb` | 26,935 | 477 |
| `lane-evidence/release-tester/adversarial-probes.json` | `a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164` | 28,803 | 864 |
| prior Compliance HV-2 v1 review | `74e63e780ecc2533fbd7961ea935323056d286bd51da4ba2d3b0f33af1e94d66` | 11,126 | 136 |

The QA v2 commit changes exactly the proposal, validation JSON, patch, and QA heartbeat. It touches zero controlled product/test/script/legal surfaces. The patch itself targets exactly one controlled fixture file.

## 3. Mechanical verification

Compliance's independent mechanical probe passed **118/118 checks**. It verified exact artifact identities, lane-evidence-only commit scope, patch insertion/deletion inventory, isolated application, canonical post-patch identity, probe/key/input survival, recursive absence of output-shaped keys, fixture-consumer shape, schema-label use, validation claims, mechanism-disposition boundary, and incorporation of the prior Compliance residuals.

Independent patch facts:

- exactly 404 deletion lines and one insertion line;
- the sole insertion is the successor label `release-tester-phase12-ci-gate-probes/v2`;
- isolated `git apply --check` and `git apply` both pass against pristine blob bytes in an isolated temporary repository;
- canonical LF post-patch identity is exactly `5ac7de5a2474190b8c961cde5ea556d7ceb29cbbabfba8d6ee475d8f20d695d7`, 14,359 bytes, 461 lines, zero CR bytes;
- staged blob content in the isolated application hash-matches the same canonical identity;
- all 18 probe IDs survive in original order;
- all `doctrine`, `expectedVerdict`, and `input` values are deep-preserved exactly;
- every patched result object has exactly the keys `id`, `doctrine`, `expectedVerdict`, and `input`.

## 4. HV2C-R1 closed — output payload fully extracted

The v1 defect is corrected. Recursive key-walk over the intended patched fixture finds zero occurrences at any depth of:

- `actualVerdict`
- `mechanism`
- `verdictMatchesExpectation`
- `qualifyingRunIds`
- `checks`

If landed exactly, the controlled fixture would become an input-specification fixture rather than an evaluation record with inputs embedded in it. It would also cease to be a byte-copy of the lane-evidence historical artifact. The historical lane-evidence artifact remains unchanged and available as a historical emission record, which is the correct separation.

QA's choice not to create `expectedMechanism` is acceptable because Compliance's preferred option was extraction. Structured mechanism pinning remains an optional separate doctrine/test-enforcement decision, not a defect in this corrective.

## 5. HV2C-R2 closed — consumer proof now addresses the actual removed keys

The v2 consumer proof is materially stronger and matches the actual hazard. Compliance independently confirms that the only controlled-surface parser of the exact fixture path is `tests/unit/phase12-ci-gate-evidence.test.ts`; the other exact-path occurrences are evidence-dependency scanner calibration strings, not file reads.

That parser:

- reads `artifact.results`;
- uses `probe.id`, `probe.input`, and `probe.expectedVerdict`;
- re-evaluates through `evaluatePhase12CiGateEvidence(modernizedInput)`;
- requires `expect(mismatches).toEqual([])`;
- never reads the schema label or any removed output-shaped key.

Fields with colliding names in the evaluator, validation emitter, or UAT-rollup paths belong to other artifact families and do not consume this fixture; the validation JSON's "zero consumers" conclusion must therefore be read fixture-specifically, not as a claim that those property names are unused anywhere. The consumer proof is necessarily a point-in-time static proof, but it is adequate for this batch input; future consumers remain subject to normal review/scan discipline.

## 6. HV2C-R3 closed — provenance, schema disposition, result identity, and CRLF hygiene are explicit

The v2 corrective supplies the missing execution-grade evidence:

1. **Extraction provenance:** source bytes are canonical git-blob bytes rather than unverified host-checkout bytes; retained fields are probe inputs/expectations; discarded fields are frozen emitted evaluation state.
2. **Schema disposition:** the material shape change is marked by successor label `release-tester-phase12-ci-gate-probes/v2`, while QA honestly discloses that the label is informal and no schema-validation machinery exists. Compliance accepts that descriptive bump because no controlled consumer binds the label.
3. **Canonical result identity:** exact LF hash/byte/line identity is pinned and independently reproduced.
4. **CRLF discipline:** QA correctly discloses host CRLF materialization under `autocrlf=true` and correctly instructs operators to verify canonical blob identity rather than host-checkout bytes. This is consistent with the separately reviewed HV-3 CRLF doctrine.
5. **Validation-environment hygiene:** QA's disclosure of the silent no-op stdin-validation trap and its correction through isolated-repository verification is itself a positive machinery-hygiene control.

## 7. Validation evidence boundary

QA reports `npx vitest run tests/unit/phase12-ci-gate-evidence.test.ts` as **30/30 PASS** against the patched working tree, followed by revert to pristine bytes. Compliance did not treat that reported test result as a substitute for structural proof; the decisive evidence is exact input survival plus proof that the live consumer never reads removed fields. Nevertheless, the reported focused run is consistent with that structural proof.

Operational closure still requires the batch owner, after authorized landing, to capture fresh post-landing evidence: exact final blob identity, focused vitest output, applicable typecheck/test suite evidence, and confirmation that no consumer regression or fixture-provenance regression occurred.

## 8. Disposition

Compliance disposition:

1. **HV2C-R1 closed** — embedded per-probe evaluation outputs fully removed;
2. **HV2C-R2 closed** — consumer proof now covers the actual removed keys and sole parser;
3. **HV2C-R3 closed** — extraction provenance, schema disposition, canonical result identity, and CRLF hygiene are explicit;
4. v1 patch remains superseded historical partial hygiene;
5. exact v2 patch is canon-fit batch input;
6. operational closure remains open until authorized landing and fresh post-landing validation;
7. no implementation, freeze bypass, batch landing, certification inference, contract-generation closure, legal redline, generated-document revision, or database mutation is authorized by this review.

No further Compliance corrective-design residual is open for HV-2 at the reviewed v2 batch-input bytes.
