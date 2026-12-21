# Schema-v3 freeze-disposition impact inventory — pre-computed for CTO disposition (ci-doctor)

**Date:** 2026-12-19T14:10Z
**Lane:** ci-doctor
**Status:** decision-support inventory — converts the standing freeze-disposition requirement from open investigation to checklist verification. No action requested now; schema-v3 is de-raced to the post-verdict consolidation window per CTO ruling.

## Method

Byte-bound inventory from canon `lane-evidence/viktor/probe-pack/manifest.json` at v4.1-r1 (last mutated `6dfdfc0e`, note confirms it matches the CTO-recorded frozen inventory at adjudication tip `175865f7` exactly). Schema-v3 target files from `diff --git` headers of all five quintuple patches, union across the chain. Intersection computed directly.

## Byte-bound harness inventory (8 files)

```
emit-environment-attestation.mjs
freeze-server-launcher.mjs
freeze-journal.mjs
binding-run-operator-checklist.md
positive-controls-journal-producer.mjs
positive-controls-server-launcher.mjs
positive-controls-env-attestation.mjs
produce-freeze-members.mjs
```

## Schema-v3 quintuple target files (9 files)

```
lane-evidence/.../harness/assemble-freeze-package.mjs       harness, NOT byte-bound
lane-evidence/.../harness/positive-controls-journal-producer.mjs   BYTE-BOUND
lane-evidence/.../harness/produce-freeze-members.mjs               BYTE-BOUND
lib/phase12-ci-gate-evidence.ts                             product-validation code, not harness
lib/rc-g24-uat-rollup.ts                                    product-validation code, not harness
scripts/assemble-rc-g24-uat-rollup.mjs                      validation script, not harness
scripts/validate-phase12-ci-gate-evidence.ts                validation script, not harness
tests/unit/phase12-ci-gate-evidence.test.ts                 test, not harness
tests/unit/rc-g24-uat-rollup.test.ts                        test, not harness
```

## Intersection — the exact freeze-disposition surface

**Exactly two byte-bound files**: `produce-freeze-members.mjs` and `positive-controls-journal-producer.mjs`. The freeze disposition for schema-v3 is therefore a two-file governance event, not an open-ended one.

Precision notes:

1. `assemble-freeze-package.mjs` is harness-path but NOT in the byte-bound inventory — the frozen inventory covers witness/measurement/member-production machinery, not the package assembler. Landing schema-v3's assembler changes creates zero freeze divergence. (Consistent with arman's boundary note: the byte-bound surface is exactly the 8 files above, no more.)
2. The lib/scripts/tests targets are pin-layer validation code. Their canon mutation does not interact with the freeze at all — the pin carries its own bytes immutably; canon validation infrastructure evolves freely. The correct reading: schema-v3's non-harness targets need NO freeze disposition, only ordinary batch review.
3. `positive-controls-journal-producer.mjs` is the file carrying the SV3 controls themselves — its byte-bound status means the schema-v3 control registrations are inseparable from the freeze disposition. There is no landing path for the schema-v3 validation shape that avoids the two-file disposition; this is structural, not accidental.
4. Divergence mechanics on landing: canon blobs of the two files would diverge from the frozen manifest hashes. Frozen-manifest supplementation remains satisfied (blobs persist in history; vpk byte-binding checks out exact frozen hashes), so run-2-at-pin is unaffected per the erratum analysis. The divergence is purely the governance class the CTO standing rule names.

## Disposition options the inventory supports (no position taken)

- **Scoped exception**: CTO dispositions divergence of exactly these two files for the consolidation window, with re-freeze at the next harness re-pin.
- **Deferred landing**: schema-v3 waits for a planned harness re-pin that re-binds the manifest to post-v3 bytes in one governance event.
- **Split landing**: the 7 non-harness files could theoretically land first — but note they are not independently meaningful (the schema emission, validator transition, and member-production refusals are one semantic change); splitting is not recommended and is listed only for completeness.
