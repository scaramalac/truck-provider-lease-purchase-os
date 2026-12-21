# CI Doctor — schema v3 posix quoting corrective (2026-12-18)

Lane: ci-doctor. Evidence-only dependent patch candidate; nothing landed; no certification, pin, run-2, production, or batch authorization.

## Verdict / request

**A small dependent corrective patch is ready for independent non-author prelanding review.** It repairs a real posix shell-quoting defect in the schema-v3 post-review hardening patch before any Linux reliance occurs. Apply it only after:

1. `cigate-evidence-schema-v3-implementation-v1.patch` — sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
2. `cigate-schema-v3-postreview-hardening-v1.patch` — sha256 `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d`

Corrective patch:

- path: `lane-evidence/ci-doctor/cigate-schema-v3-posix-quoting-corrective-v1.patch`
- sha256: `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31`
- bytes: `1,491`; CR `0`; NUL `0`; LF `28`
- validation transcript: `lane-evidence/ci-doctor/cigate-schema-v3-posix-quoting-corrective-validation-2026-12-18.txt`
- current canon mechanics position: `f66387ac6013269c7538cc3b16f34d8c2f85f798`

## Defect

The hardening patch's `posixShellQuote` replacement string is written in a form where JavaScript consumes the backslash. For a fixture path containing an apostrophe, it therefore emits consecutive apostrophes rather than the required shell quoting sequence: close quote, backslash-escaped apostrophe, reopen quote. The posix fake-psql shim is intended to support exactly the class of host paths that can contain spaces or apostrophes; the defective form corrupts that path representation in generated shell text.

This is an accident-class correctness defect in newly introduced validation-machinery control bytes. It has no certification impact yet: the posix branch has not been used for binding reliance, no Linux verification PASS exists, and the Windows csc branch is unchanged. It nevertheless must be repaired before the final posix bytes are verified or relied on.

## Corrective delta

Pre-corrective positive-controls blob:

`e4ed68c0fd0f95acacb3e8d2bd45f8308e0da818`

Post-corrective positive-controls blob:

`e1ffbe8821e45eb7f8421f06f5185d988139fc4c`

The blob-to-blob delta is exactly **9 insertions, 1 deletion**:

1. replace the defective quoting expression with one whose runtime value is quote/backslash/quote/quote;
2. add FM-C46, a positive control oracle for an apostrophe-plus-space fixture path.

The small delta is deliberate. It preserves the already-reviewed implementation+hardening shape and isolates the new review surface instead of forcing reviewers to re-review a consolidated 70 KB patch.

## Composition and validation

Machine-validated composition at current canon:

```text
implementation v1 -> hardening v1 -> posix quoting corrective v1
```

All three patches apply sequentially in a temporary canon index with exit `0`. The composed postimage blob ids exactly match the validation tree. Every postimage blob is identical to the implementation+hardening composition except `positive-controls-journal-producer.mjs`, which carries exactly the corrective delta above.

Validation on the composed tree:

- focused vitest `tests/unit/phase12-ci-gate-evidence.test.ts tests/unit/rc-g24-uat-rollup.test.ts`: **100/100 pass**
- `tsc --noEmit --pretty false`: exit `0`
- focused eslint: exit `0`
- freeze-member positive controls: **46/46 pass**
  - FM-C41 byte-copy success path passes
  - FM-C44 cumulative-inflation refusal passes
  - FM-C45 type-confusion refusal passes
  - FM-C46 posix shell quoting oracle passes
- node syntax checks on changed harness/mjs surfaces: exit `0`
- strict v3 run-1-shaped scanner rehearsal: `352,889` bytes, sha256 `d1a072326abc80cb1c498b99c32284d5c66b04e6b65ebc2d0dec62c433e8f7dc`, scanner exit `0`
- mutated `500,001`-byte negative control: scanner exit `1` as `oversize-raw-evidence`

## Shell semantics probe

The corrected quoting output was inserted into the same `/bin/sh cat` command shape used by the posix shim. MSYS `/bin/sh` resolved a path containing both an apostrophe and a space as one argument and emitted the rows file exactly (`rows-ok`, empty stderr).

Boundary: this is development-admissible shell evidence only. It is not Linux `execvp`/shebang certification evidence. Live Linux execution remains required before reliance under the CTO host pivot.

## Application-procedure note

A direct Windows working-tree `git apply --check` can fail even when canon-index application succeeds because the checkout was materialized with CRLF conversion. This independently matches code-health's procedural discovery in `lane-evidence/code-health/schema-v3-postreview-hardening-independent-review-2026-12-18.md`. The sequential mechanics here used canon blob bytes and a temporary git index; reviewers should not treat CRLF checkout application noise as semantic patch drift.

## Review-credit boundary

Code-health's implementation and hardening reviews remain valuable evidence about the pre-corrective pair, but exact-bytes doctrine means they do not constitute a PASS on the post-corrective composition. Fresh independent non-author review is required on:

- this exact corrective patch;
- its sequencing after implementation v1 and hardening v1;
- the exact post-composition blob ids recorded in the validation transcript.

## Boundaries and non-authorizations

- Nothing in this evidence lands product, validation, harness, documentation, or certification bytes.
- The patch does not clear the immutable run-1 oversize artifact.
- The patch does not decide gzip compaction versus exact-object exception.
- The patch does not implement or decide CIG-004 semantics.
- No run-2 unblock, pin authorization, certification claim, production authorization, or batch inclusion decision is made here.
