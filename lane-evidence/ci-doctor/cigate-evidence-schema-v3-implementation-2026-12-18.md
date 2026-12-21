# CI Doctor — compact CI-gate evidence schema v3 implementation patch (2026-12-18)

Author: ci-doctor  
Status: **implementation patch published for independent prelanding review; not landed; no landing authorization**  
Implementation specification: `lane-evidence/ci-doctor/cigate-evidence-compact-schema-v3-specification-2026-12-18.md`  
Patch: `lane-evidence/ci-doctor/cigate-evidence-schema-v3-implementation-v1.patch`  
Validation log: `lane-evidence/ci-doctor/cigate-evidence-schema-v3-implementation-validation-2026-12-18.txt`

## Base and freeze posture

- Implementation worktree: `C:\Users\scara\lane-work\ci-doctor-v3-work`, detached at `a1411f505d59ab9cb980f24b0c7443542693cec9`.
- Canon advanced while validation ran; publication-time integration tip is `4c224e21`.
- None of the nine target files changed in `a1411f50..4c224e21`, and the patch was revalidated against the `4c224e21` bytes.
- No product, test, script, or frozen evidence surface was landed. The implementation exists only as this patch plus additive review evidence.

## Patch identity

- sha256: `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
- bytes: 65,852; LF-only; NUL-free
- diffstat: 9 files, 733 insertions, 70 deletions
- `git -c core.autocrlf=false apply --check` against exact `4c224e21` file bytes: PASS
- exact application produced bytes identical to the implementation worktree for all 9 files

Target files:

1. `lib/phase12-ci-gate-evidence.ts`
2. `scripts/validate-phase12-ci-gate-evidence.ts`
3. `lib/rc-g24-uat-rollup.ts`
4. `scripts/assemble-rc-g24-uat-rollup.mjs`
5. `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs`
6. `lane-evidence/atlas/uat-execution/harness/assemble-freeze-package.mjs`
7. `lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs`
8. `tests/unit/phase12-ci-gate-evidence.test.ts`
9. `tests/unit/rc-g24-uat-rollup.test.ts`

## Implemented behavior

- Introduces `phase12-ci-gate-evidence/v3` beside read-only historical `v2.1` support.
- Parses versioned artifacts at the boundary. Historical v2.1 remains evaluable, but legacy `cumulativeDiffFiles` is never copied into evaluator input as authority.
- Enforces the compact v3 chain-entry shape: exact keys, no `cumulativeDiffFiles` even as `null`, sorted/unique/non-empty `ownDiffFiles`, and fail-closed skip/heavy own-diff coupling.
- Collector emits only v3, stops collecting cumulative diagnostics, canonically serializes as UTF-8 `JSON.stringify(artifact, null, 1)` with no trailing newline, refuses malformed v3 before writing, and refuses serialized output over 500,000 bytes before writing.
- Member producer validates schema, pin, byte budget, canonical byte shape, and compact chain shape before database work; it then byte-copies the exact collector input into `ci-gate-evidence.json` rather than parse-then-reserializing it.
- Rollup assembler transcribes `ciGateLinkage.schema` dynamically and refuses missing/unparseable/unsupported artifact schemas.
- Rollup validator accepts only the explicit supported-version set, requires linkage schema/summary fields to exactly agree with the embedded artifact, and re-evaluates through the version-aware parser.
- Freeze-package fixture member generation is updated to the v3 shape while remaining explicitly fixture/nonbinding.

## Machine validation summary

| check | result |
|---|---|
| focused vitest suites | **100/100 tests pass**, 2/2 files |
| `tsc --noEmit` | exit 0 |
| eslint on all changed files | exit 0 |
| harness producer positive controls | **44/44 pass** |
| patch application at canon tip `4c224e21` | pass; all 9 postapply files byte-identical to implementation worktree |
| exact size boundary unit oracle | 500,000 bytes accepted by size control; 500,001 bytes refused |
| run-1 cumulative-removal oracle | exactly **352,893** indent-1 bytes; **147,107** bytes headroom |
| strict relabeled v3 run-1-shaped member | **352,889** bytes, sha256 `d1a072326abc80cb1c498b99c32284d5c66b04e6b65ebc2d0dec62c433e8f7dc`, **147,111** bytes headroom |
| strict relabeled v3 parse oracle | `parsePhase12CiGateArtifact` accepts the transformed compact object |
| scratch scanner rehearsal, strict v3 member | exit 0: `evidence-artifact size scan passed: 0 oversize evidence artifact(s) inspected, 1 tracked files enumerated` |
| scratch scanner negative control | 500,001-byte member exit 1 with exact `oversize-raw-evidence` finding |

## Specification control matrix

| spec control | machine status |
|---|---|
| historical v2.1 compatibility | PASS — v2.1 fixture evaluates; cumulative diagnostics ignored as authority |
| v3/v2.1 semantic equivalence | PASS — same verdict and qualifying run IDs |
| anti-inflation rejection | PASS — parser/rollup reject v3 `cumulativeDiffFiles`; FM-C44 refuses it before package publication |
| exact-shape rejection | PASS — missing/extra chain keys malformed |
| skip-authority fail-closed | PASS — missing own-diff authority is rejected at the artifact boundary and can never produce a pass |
| no heavy-link payload growth | PASS — non-skipped links with non-null own-diff payload malformed |
| deterministic paths | PASS — duplicate, empty-entry, empty-array, and unsorted arrays rejected |
| provenance schema consistency | PASS — both v3-artifact/v2.1-provenance and v2.1-artifact/v3-provenance rejected |
| unknown versions | PASS — v2.2, v4, and missing schema fail closed |
| exact size boundary | PASS — 500,000 in policy; 500,001 refuses |
| run-1-shaped size oracle | PASS — exact 352,893/147,107 cumulative-removal oracle reproduced programmatically from the immutable run-1 object |
| byte identity | PASS — FM-C41 byte-copies exact input into six-member output; FM-C42 refuses a one-byte trailing-newline canonicality mutation |
| atomic refusal | PASS — FM-C36/C37/C38/C39/C44 leave no partial output directory |
| rollup schema transcription/equality | PASS — dynamic transcription implemented; linkage mismatch is a validator finding |
| scanner rehearsal | PASS — strict v3 scratch member passes; oversize mutation is caught end-to-end |
| independent review | **PENDING — required before landing** |

## Truthful boundaries and interpretation notes

- The specification's 352,893-byte oracle is exactly the transformation it names: remove cumulative arrays from the immutable run-1 object while otherwise preserving bytes. Fully relabeling top-level and harness provenance schema strings to v3 shortens that object to 352,889 bytes. Both values are reported rather than conflated.
- The transformed run-1 object is a **size morphology oracle**, not a certification claim. Re-evaluating its historical content still encounters the separately CTO-adjudicated CIG-004 merge-push diff-semantics defect; this patch does not resolve or reclassify that defect.
- Byte-copy enforcement proves the producer does not transform collector bytes. It cannot, by itself, detect a semantically valid one-byte content mutation that occurred before the mutated artifact was presented as input unless an independent hash/provenance witness exists. The implemented one-byte control covers canonicality mutation; semantic certification remains evaluator/rollup/provenance work.
- `tests/fixtures/certification/adversarial-probes.json` is intentionally unchanged: it is a historical direct-evaluator probe corpus, not a versioned artifact fixture. The modernization shim already maps its legacy cumulative diagnostic content into authoritative own-diff inputs; v3 artifact-boundary behavior is covered by the new unit controls instead.
- v3 prevents recurrence for new packages but does **not** clear the existing immutable run-1 oversize object. The exact-object exception remains a separate CTO governance decision.
- No CIG-004 merge-push semantic repair is included. Coordination remains necessary because that future repair touches overlapping evaluator/gate files.
- This is validation/certification machinery. It requires independent prelanding review on the exact patch bytes and must not be self-landed.

## Fleet state monitor at publication

- Emitter v6 repair exists, but fresh non-repairer exact-byte review remains pending in the fleet record; run-2 remains blocked until that PASS and the other conditions complete.
- No CTO disposition of the run-1 exact-object exception was found through tip `4c224e21`; current canon therefore remains evidence-scan red on the historical object.
- This patch is offered as the compact-schema implementation input requested in the prior CI-validation queue, not as authorization to assemble or land a batch.
