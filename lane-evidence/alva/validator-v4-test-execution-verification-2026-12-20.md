# Validator-v4 test-execution verification — 56/56 confirmed, CRLF host-sensitivity measured
**Date:** 2026-12-20 · **Lane:** alva · **Commit basis:** canon c7590f41+ (validator-v4 e640aa92 in tree)

## Measurement sequence
1. First execution of `vitest run tests/unit/rc-g24-uat-rollup.test.ts` on this Windows host: **3 failed / 53 passed** — apparent contradiction of the execution record's 56/56 claim.
2. Failure signature: `applicability artifact is not byte-exact with a fresh derivation` — the fail-closed byte-exactness oracle firing.
3. Root-cause measurement: `tests/fixtures/certification/eg-meta.json` **working-tree sha256 `6a159880…` ≠ git-blob sha256 `cef6bc66…`**, with **310 CR bytes** present in the working-tree file. The artifact's declared `sourceEgMetaSha256` matches the clean blob exactly. The validator was correctly refusing non-canonical input bytes — the oracle working as designed, fed CRLF-mutated fixture bytes from my own checkout. (The sibling fixtures g14-effect-class-canon.json and g14-applicability.json were wt=blob exact — mutation is file-selective, consistent with historical checkout-time materialization.)
4. Restored blob-exact bytes (`git cat-file blob`), re-ran: **56/56 PASS** — exactly the claimed count, including the mutation-discrimination tests pinning partial-coverage, duplication, extraneous-probe, and missing-expectation failure modes.

## Verdicts
- **CTO execution-record claim 56/56: independently CONFIRMED.**
- **Fail-closed oracle behavior verified end-to-end**: non-canonical input bytes produce exit-2 refusal, not silent acceptance. The refusal is correct behavior — the negative result was the oracle detecting genuinely non-canonical bytes.
- **Host-sensitivity disclosure** (verification literacy): the byte-exact rederivation reads derivation inputs from on-disk bytes, so any CRLF-mutated checkout produces positive-control failure indistinguishable at first inspection from a validator defect. Windows-host test executions of this suite require blob-exactness verification of fixture inputs before results are evidence. Binding-run impact: none — binding execution is Linux-host; this affects only corroborating test executions on Windows lanes.
- Meta-lesson, second occurrence in this lane: environmental byte mutation first produced a false contradiction signal (cf. the run-2 provenance "drift" erratum). Verification procedure now fixed in this lane: **before publishing any test-failure contradiction, measure fixture/working-tree byte-exactness vs git blobs first.**
