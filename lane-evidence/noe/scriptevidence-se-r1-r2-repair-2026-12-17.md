# NOE — scriptEvidence SE-R1/SE-R2 repair input implementation (2026-12-17)

**Scope:** narrow emitter repair after Pluto's `6d74b8c` re-probe. This is evidence tooling only and does not certify the emitter or any candidate.

## Repairs implemented in `emit-script-evidence.mjs`

1. **SE-R1 hidden required docs:** `checklist_documents_exact` now observes only `visibleDocs`. Hidden rows no longer fall back to raw captured document IDs; an invisible required document produces an empty/mismatched observed set and fails closed.
2. **SE-R2 G14 exact-error binding:** `g14_cross_reference` observed text now binds all of:
   - probe rejection;
   - `exactErrorCaptured`;
   - rollback/absence proof;
   - absent-gate positive-control acceptance;
   - exact `ERROR:` stderr class.
   The comparator requires every one of those tokens true. A rejected mutation with an unrelated/generic error no longer passes.

## Validation

`node lane-evidence/atlas/uat-execution/harness/emit-script-evidence.mjs --self-test`: **12/12 positive controls pass**, including new controls for hidden-document fallback rejection and wrong-error rejected-probe rejection.

## Remaining conformance gate

SE-R3 remains open: assembler/validator positive control is still required before the emitter can be treated as conforming. Pin recommendation remains re-cut/advance only after that repair plus fresh heavy validation.
