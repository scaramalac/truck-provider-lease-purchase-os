# NOE — integrated-validation external candidate binding increment (2026-12-17)

**Scope:** evaluator-side implementation of the external candidate identity requirement previously canonized in the probe matrix. This is validation machinery only; it does not certify any candidate.

## Implemented

`evaluateIntegratedValidationPack` now requires externally supplied `expectedCandidateSha` and `expectedCandidateTreeHash` inputs and fails closed when:

- either external input is absent/malformed;
- pack `candidateSha`/`candidateTreeHash` differs from the external expectation;
- `provenance.externalCandidateInput` is absent or does not exactly match the evaluator inputs;
- `provenance.checkoutState` is absent/malformed;
- `checkoutState.worktreeDirty` is true;
- required checkout fields (`refIdentity`, dirty/clean boolean, shallow/full-history boolean, `fetchProvenance`) are missing;
- optional merge-parent ancestry attestation is present but malformed.

## Validation

- focused integrated-validation suite: **33/33 PASS**, including new negative controls for external SHA mismatch, tree-hash mismatch, missing external-input provenance, dirty checkout, and malformed checkout state;
- `npx tsc --noEmit`: exit 0;
- eslint on changed files: exit 0.

## Remaining gap

This closes the evaluator input-contract portion only. The collector must populate provenance from real git evidence, and the CLI/CI boundary must supply the CTO-designated candidate identity independently. Exact-candidate execution remains required.
