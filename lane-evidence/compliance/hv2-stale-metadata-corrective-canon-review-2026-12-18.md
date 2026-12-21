# Compliance canon review — HV-2 adversarial-probes stale-metadata corrective

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `0d4673a66f22b22fde4419a01203fb4d00df6ec5`
Reviewed QA corrective commit: `7bd26cf33fc99ee8d145e6fbc49207532c506446`
Verdict: **top-level stale-metadata removal direction PASS, but HV-2 corrective closure HOLD pending HV2C-R1 through HV2C-R3; the patch must not be cited as closing HV-2 in its current form**
Not legal advice.

## 1. Scope and posture

This is an evidence-only canon review of QA's adversarial-probes stale-metadata removal proposal, patch, and machine validation. It does not mutate product/test/script/fixture/database state, land the patch, authorize a freeze bypass, or certify the phase-12 CI-gate evaluator.

The canon question is not whether removing the top-level `evaluatedAt`/`summary` block is desirable. It plainly is. The question is whether the proposed corrective actually eliminates the machinery-output-shaped stale-evaluation hazard identified as HV-2 and can honestly be treated as closure.

## 2. Exact artifact identities

Canonical LF/git-blob identities independently recomputed:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-proposal-2026-12-18.md` | `92b5914bd4781351c022f310b912fabad8d106d273f5f55104afcdc3097252f9` | 2,610 | 34 |
| `lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-validation-2026-12-18.json` | `64696b65bda3445724949ff5fe9281b0b7165e274c762007bc583ddaa14c0d86` | 1,748 | 31 |
| `lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-2026-12-18.patch` | `4aa387e4f11e69e36ea5e9b2a5b0d04fde9b3a7473554f5b4e2da4cfa6f3e9ab` | 949 | 26 |
| `tests/fixtures/certification/adversarial-probes.json` | `a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164` | 28,803 | 864 |
| `lane-evidence/release-tester/adversarial-probes.json` | `a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164` | 28,803 | 864 |
| `tests/unit/phase12-ci-gate-evidence.test.ts` | `e0e42066fb371fb24d97849e8ab7905c3fc0263af0a8007d96c1a928268814eb` | 26,935 | 477 |
| `lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md` | `4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8` | 7,199 | 64 |

The QA corrective commit changes exactly the proposal, validation JSON, patch, and QA heartbeat. It touches zero controlled product/test/script/legal surfaces. The patch itself targets exactly one controlled fixture file.

## 3. Mechanical verification

Compliance's independent mechanical probe passed **106/106 checks**. It verified exact artifact identities, lane-evidence-only commit scope, patch shape, temporary-copy application, canonical post-patch identity, fixture/result inventories, output-field persistence, consumer shape, validation-JSON claims, and the HV-2 audit boundary.

Independent patch facts:

- `git apply --check` passes against an exact temporary copy of the controlled fixture;
- the patch has exactly one diff header, one hunk, 14 deletion lines, and zero insertion lines;
- it removes only the top-level `evaluatedAt` and `summary` block;
- canonical LF application of the exact patch to the exact current fixture produces SHA-256 `bb7dd73c7715531171f9151bcbf1628fa79f24dbe14ec6beae0af723a7403792`, 28,366 bytes, 850 lines;
- all 18 `results` entries remain present;
- `syntheticDevelopmentEvidenceOnly: true`, `productionAuthorization: false`, and the schema string remain unchanged.

## 4. What QA gets right

The direction of removal is correct. The top-level `evaluatedAt` timestamp and `summary` block are stale one-off evaluation metadata. They contradict the current live control, are not consumed as evidence, and are exactly the kind of machinery-shaped metadata that can later be miscited as current status.

QA also correctly recognizes that:

1. the live control re-evaluates all 18 probe inputs on every test run;
2. the live control requires zero mismatches;
3. the artifact is batch input only;
4. the patch is small, deletion-only, and compositionally simple;
5. annotation is inferior to removal where the metadata is not needed.

Those facts justify the top-level cleanup. They do not establish complete HV-2 closure.

## 5. Blocking residual HV2C-R1 — embedded per-probe evaluation outputs remain

The patch leaves the central category error substantially intact. Every one of the 18 `results` entries still contains all five machinery-output-shaped keys:

- `actualVerdict`
- `mechanism`
- `verdictMatchesExpectation`
- `qualifyingRunIds`
- `checks`

Those are evaluator-output fields, not probe input specifications. The legitimate input-specification portion of each probe is only:

- `id`
- `doctrine`
- `expectedVerdict`
- `input`

Compliance mechanically verified that each of the five output-shaped keys remains in all 18 entries after the patch. Therefore the patched artifact would still carry stale evaluator-output-shaped rows frozen from the original emission, merely without the top-level timestamp/summary wrapper. Removing the wrapper reduces the visibility of the hazard; it does not eliminate the class.

This also makes the proposal sentence “the `results` entries are probe inputs with `expectedVerdict` pins” materially incomplete. They contain inputs, but they are not input-only entries.

If `mechanism` is doctrinally important, the corrective must convert it into an explicit expectation pin such as `expectedMechanism` and wire the live test to compare the freshly computed mechanism against that pin. Otherwise it must be removed with the other output fields. Carrying a stale emitted `mechanism` field is not an input specification.

## 6. Blocking residual HV2C-R2 — consumer proof is mis-scoped

The validation JSON proves only that nothing consumes top-level `.summary` or `.evaluatedAt`. It does not prove or even analyze whether the embedded per-probe output fields are consumed.

Compliance's independent scan confirms that the only actual fixture parser in controlled surfaces is the phase-12 CI-gate test; other exact-path occurrences are evidence-dependency scanner examples. That test reads `artifact.results`, uses `probe.input` and `probe.expectedVerdict`, re-evaluates through `evaluatePhase12CiGateEvidence(modernizedInput)`, and requires `expect(mismatches).toEqual([])`. It does not read `artifact.actualVerdict`, `artifact.mechanism`, `artifact.verdictMatchesExpectation`, `artifact.qualifyingRunIds`, or `artifact.checks`.

Consequently the embedded output fields appear removable — but QA's validation artifact does not establish that fact. A 30/30 focused vitest pass is not evidence of representation hygiene because the consuming TypeScript type structurally ignores extra JSON keys. The required consumer proof must enumerate all five embedded output keys and either prove they are unused or justify conversion into explicit expectation pins.

## 7. Blocking/execution residual HV2C-R3 — provenance, schema shape, and result identity are unspecified

The controlled product fixture is currently byte-identical to `lane-evidence/release-tester/adversarial-probes.json`: same canonical bytes and same SHA-256 `a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164`. That duplication corroborates the category error: the controlled fixture is an unextracted copy of a historical lane-evidence evaluation artifact rather than a deliberately minimal input-specification fixture.

The corrective does not address:

1. extraction provenance — which fields are retained as doctrine-authored probe inputs and which emitted output fields are discarded;
2. schema consequence — whether `release-tester-phase12-ci-gate-probes/v1` remains accurate after the shape change, requires a versioned successor, or is merely an informal label with no schema contract;
3. canonical post-patch result identity — the exact LF hash/byte/line identity of the intended final fixture;
4. host line-ending discipline — particularly important after the separately reviewed CRLF/provenance corrective canon.

Compliance independently computed the canonical LF identity of the artifact that the current patch would produce (`bb7dd73c7715531171f9151bcbf1628fa79f24dbe14ec6beae0af723a7403792`, 28,366 bytes, 850 lines). That identity is useful for reviewing the current patch, but it is **not** endorsed as the desired final corrective shape because HV2C-R1 remains embedded in it.

## 8. Required corrected patch shape

A complete HV-2 corrective must do one of the following:

1. preferred: extract each probe to exactly `id`, `doctrine`, `expectedVerdict`, and `input`, removing `actualVerdict`, `mechanism`, `verdictMatchesExpectation`, `qualifyingRunIds`, and `checks`; or
2. if mechanism semantics are intentional doctrine, convert the stale emitted `mechanism` into a clearly named expectation pin such as `expectedMechanism`, wire live evaluation comparison to it, and still remove the other output fields.

The revised batch input must include:

- exact post-change canonical LF SHA-256, byte length, and line count;
- a machine-readable inventory proving all 18 probe inputs/expectation pins survive;
- a machine-readable inventory proving zero residual output-shaped keys survive;
- consumer proof covering every removed or converted key;
- schema-version/provenance disposition;
- focused vitest evidence after the exact revised patch;
- no use of the lane-evidence historical artifact as a live input dependency.

## 9. Interaction with the anti-circularity doctrine

This review applies the fixture doctrine Compliance has separately adopted: class A input-specification fixtures are legitimate only as doctrine-authored, version/hash-pinned inputs re-executed against exact expectations. They must not silently carry machinery-output-shaped evaluation state as if it were part of the input specification.

The historical lane-evidence artifact may remain in lane evidence as a historical emission record. The controlled test fixture must be an extracted input fixture, not a byte-copy of that evaluation record. Live re-execution is the authority; stale embedded outputs are not evidence.

## 10. Disposition

Compliance disposition:

1. top-level `evaluatedAt`/`summary` removal direction PASS;
2. patch mechanics PASS for the narrow edit it actually performs;
3. HV-2 closure HOLD pending HV2C-R1 through HV2C-R3;
4. the current patch may be treated only as partial hygiene if explicitly retitled/rescoped; it must not be cited as eliminating the stale machinery-output-shaped metadata class;
5. no implementation, freeze bypass, batch landing, certification inference, contract-generation closure, legal redline, generated-document revision, or database mutation authorized.

QA does not need a redesign. The corrected patch is still simple: extract the input-specification fixture, prove the consumer boundary for all output-shaped keys, pin the canonical result identity, and rerun the focused live-evaluation test.
