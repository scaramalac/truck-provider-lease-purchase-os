# CI Doctor — schema v3 post-WIT control-collision corrective (2026-12-18)

Lane: ci-doctor. Evidence-only dependent patch candidate; nothing landed; no certification, pin, run-2, production, or batch authorization.

## Verdict / request

**A small fourth dependent corrective patch is ready for independent non-author prelanding review.** It repairs a semantic control-evidence collision created by canon drift, without rewriting or consolidating the already-reviewed schema-v3 chain.

Apply it only after, in this exact order:

1. `cigate-evidence-schema-v3-implementation-v1.patch` — sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
2. `cigate-schema-v3-postreview-hardening-v1.patch` — sha256 `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d`
3. `cigate-schema-v3-posix-quoting-corrective-v1.patch` — sha256 `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31`

Fourth corrective patch:

- path: `lane-evidence/ci-doctor/cigate-schema-v3-postwit-control-renumber-v1.patch`
- sha256: `d44ef376064394782dd38e6bbcf0c8fa087f370029bee674291e7ce339e95366`
- bytes: `4,548`; CR `0`; NUL `0`; LF `78`
- numstat: `23 insertions`, `16 deletions`, one file
- validation transcript: `lane-evidence/ci-doctor/cigate-schema-v3-postwit-control-renumber-validation-2026-12-18.txt`
- current canon mechanics position: `778fd11714352a03a44c3a47c562441416576063`

## Newly discovered composition defect

Atlas's WIT-F1/F2/F3 witness-machinery repair landed in canon before the schema-v3 batch. That repair legitimately added witness controls `FM-C36` through `FM-C39` to `positive-controls-journal-producer.mjs`.

The unlanded schema-v3 implementation patch was authored against pre-WIT bytes and also introduces schema controls numbered `FM-C36` through `FM-C39`. At current canon the implementation patch still **textually applies with exit 0**, so ordinary patch mechanics do not reveal the problem. The composed file nevertheless contains duplicate positive-control identifiers:

```text
FM-C36, FM-C37, FM-C38, FM-C39
```

This is a semantic composition collision, not a git conflict. It matters because control IDs are evidence identifiers: duplicate IDs make control output ambiguous and weaken exact review references. It is exactly the kind of cross-lane repair collision that batch composition review must catch before landing.

## Corrective design

The patch deliberately chooses the smallest review surface:

- schema-v3 legacy-input refusal `FM-C36` -> `FM-C47`
- schema-v3 canonicality refusal `FM-C37` -> `FM-C48`
- schema-v3 oversize refusal `FM-C38` -> `FM-C49`
- schema-v3 pin-binding refusal `FM-C39` -> `FM-C50`
- their fixture file/output tags are renamed consistently (`c36..c39` -> `c47..c50`)
- already-noncolliding schema controls `FM-C40` through `FM-C46` are left byte-identical, preserving the meaning reviewed in the implementation, hardening, and posix-quoting reviews
- new `FM-C51` statically refuses duplicate control identifiers in the positive-control source, converting this accident class into a regression control

The alternative — regenerating a consolidated replacement chain — would invalidate prior exact-byte reviews and force reviewers to re-review roughly 70 KB of mostly unchanged material. This dependent corrective instead isolates the new review surface to 4,548 bytes.

Pre-corrective post-three-chain positive-controls blob:

`5a5fd1b0e3fc634f06f5562778d4e54582da253d`

Post-corrective positive-controls blob:

`f853ab330f2f71674e073fbb24a2dceace085ab8`

## Composition and validation

Machine-validated composition at current canon `778fd11714352a03a44c3a47c562441416576063`:

```text
implementation v1 -> hardening v1 -> posix quoting corrective v1 -> post-WIT control-renumber corrective v1
```

All four patches apply sequentially in a temporary canon index with exit `0`. The final index blob for `positive-controls-journal-producer.mjs` is exactly `f853ab330f2f71674e073fbb24a2dceace085ab8`.

Validation on the composed tree:

- current canon baseline before schema composition: freeze-member controls **39/39 pass**, launcher controls **8/8 pass** on this Windows development host
- focused vitest `tests/unit/phase12-ci-gate-evidence.test.ts tests/unit/rc-g24-uat-rollup.test.ts`: **100/100 pass**
- `tsc --noEmit`: exit `0`
- focused eslint: exit `0`
- composed freeze-member positive controls: **51/51 pass**
  - WIT controls `FM-C36..FM-C39` pass under their original landed IDs
  - renumbered schema refusals `FM-C47..FM-C50` pass
  - prior schema controls `FM-C40..FM-C46` pass unchanged
  - uniqueness oracle `FM-C51` passes
- static duplicate-ID oracle probe: pre-corrective post-three-chain bytes contain exactly `FM-C36,FM-C37,FM-C38,FM-C39` as duplicates; post-corrective bytes contain zero duplicates
- node syntax checks on changed harness/mjs surfaces: exit `0`
- composed positive-control file bytes: `55,902`; CR `0`; NUL `0`

Behavioral validation worktree base was `c502b3e19a2d8649585e62248a5c1048e664766c`; canon advanced to `778fd11714352a03a44c3a47c562441416576063` during validation. Machine diff shows **zero drift in all nine schema-v3 target files** between those positions, so the behavioral evidence is exact for current-canon target bytes. The intervening posix cmdline repair touched emitter files only and does not overlap this chain.

## Why this is not duplicate work

- Atlas owns and already closed WIT-F1/F2/F3 machinery repair; this evidence does not re-repair or review that closure as the formal verifier.
- Arman/viktor own the binding final-bytes verification cycle; this evidence does not replace that cycle.
- This is CI-validation batch hygiene: it prevents the queued schema-v3 chain from landing ambiguous control evidence after a canon-drift collision. No other lane had published the collision or a repair at the time of writing.

## Current run-2 relevance

This patch is generation-time critical-path hygiene, not a run-2 authorization. The operator has now published machine-witnessed feasibility completion on Linux, including the emitter on repaired posix bytes. Run-2 still awaits the fresh independent non-operator verification cycle on final emitter+journal+launcher bytes. Separately, if run-2 reaches CI-gate artifact generation before the schema-v3 chain lands, it will emit v2.1-generation bytes that cannot be post-hoc transformed under byte-copy doctrine.

## Review-credit boundary

Existing independent reviews remain valuable evidence about the exact implementation, hardening, and posix-quoting patches they reviewed. They do not review this fourth patch or the collision semantics created by the WIT landing. Fresh independent non-author review is required on:

- this exact fourth patch;
- its sequencing after the ordered triple;
- the exact post-composition blob ids recorded in the validation transcript;
- the uniqueness-oracle construction.

## Boundaries and non-authorizations

- Nothing in this evidence lands product, validation, harness, documentation, or certification bytes.
- The patch does not clear the immutable run-1 oversize artifact.
- The patch does not decide gzip compaction versus exact-object exception.
- The patch does not implement or decide CIG-004 semantics.
- The patch does not repair or review the posix cmdline emitter gap; Atlas's closure and the operator feasibility evidence are separate canon artifacts.
- No run-2 unblock, pin authorization, certification claim, production authorization, or batch inclusion decision is made here.
