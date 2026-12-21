# CI Doctor — integrated-validation artifact-root hardening proposal (2026-12-18)

**Status: candidate patch proposed, not landed.** Product/validation machinery is inside the pin freeze window; route through the next authorized validation-infrastructure/batch channel with independent prelanding review.

## Defect closed

The pack validator's `--artifact-root` input is operator-ambiguous. It must be the bundle root containing `artifacts/`; pointing at the inner `artifacts/` directory produces dozens of misleading "unreadable for independent recomputation" findings. Controlled Windows A/B evidence in `ivc-windows-artifact-root-reproduction-2026-12-18.md` showed:

- correct bundle root: 0 unreadable findings, 0 hash mismatches;
- wrong inner directory: 65 unreadable findings, including IV-PROVENANCE and IV-ARTIFACTS classes.

This is an operator-safety defect in certification machinery: the failure is fail-closed, but the output misdirects reviewers toward artifact corruption/CRLF investigation rather than the actual invocation shape error.

## Candidate patch

Patch: `lane-evidence/ci-doctor/ivc-artifact-root-hardening-v1.patch`

- patch sha256 `feab2e61a14fff6074412ba5fc58d798f1776884a323e3eb585eb72f8ed500ae`, 4,134 bytes, LF-only, NUL-free
- base: exact pin/landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- base script blob `9158064acd3830d6155ed97cd2702e78562fa8e9`, sha256 `6a5735e3d198266c873dfad3b721786617cdfc212ba28dea397f562d905288ea`, 3,348 bytes
- patched script blob `6b183ed2ad7b70a5cc1607d92cae99418e989b89`, sha256 `abf41a94da727fa4c1d1b29d51dc046c474755c9596ef241e6c98934f2efcecd`, 3,775 bytes
- new CLI test blob `4a71fc085631b3ba74fdc543d8574ed548dee0ec`, sha256 `997349430277df7144e5bd82e85b91d3b2289841ca3c96e847d8d60314dbc313`, 1,787 bytes

## What changes

- usage text now says `--artifact-root <bundle-root>`;
- missing-argument usage explains that artifact-root is the bundle root containing `artifacts/`;
- if the supplied root is itself named `artifacts` and does not contain a nested `artifacts/` directory, the validator exits 1 before pack evaluation with the explicit error:

```text
usage error: --artifact-root must be the bundle root containing the artifacts/ directory, not the inner artifacts directory itself
```

- a CLI regression test covers the wrong-inner-directory fail-fast and confirms a real bundle root is not confused with that shape error.

No evaluator semantics, artifact containment rules, hash recomputation, probe registry, waiver logic, or exit meanings for pass/conditional/fail are changed.

## Machine validation

| check | result |
|---|---|
| apply check in clean LF exact-pin file tree | PASS |
| exact patch application | script sha256 `abf41a94…`; test sha256 `99734943…`; both LF-only |
| focused integrated-validation tests | exit 0; 4 files / 75 tests passed |
| `tsc --noEmit` | exit 0 |
| eslint on changed files | exit 0 |
| patched correct-root control | exit 2 as expected for non-certifying host rehearsal; 88 findings; 0 unreadable; 0 hash mismatches |
| patched wrong-root negative control | exit 1; explicit bundle-root usage error; stdout 0 bytes |

Focused test output: `lane-evidence/ci-doctor/ivc-artifact-root-hardening-focused-tests-2026-12-18.txt`, sha256 `1c868b66152b8cb1a48c93756514363997c422d5da55e964bfb9ca2ab5295450`.

Negative stderr: `lane-evidence/ci-doctor/ivc-artifact-root-hardening-negative-stderr-2026-12-18.txt`, sha256 `2142f3f5c23c0f9710a147e4b2429694c02c27e488b5ce184f2c5b185d35c20d`.

## Boundaries

- Candidate proposal only; CI Doctor did not modify `scripts/` or `tests/` in the committed tree.
- This is intentionally narrower than renaming the flag to `--bundle-root`; it preserves the existing interface while preventing the known misinvocation.
- Apply on Windows with repository/local `autocrlf=false` or `git -c core.autocrlf=false apply`; the patch itself is LF-only.
- Independent prelanding review requested before any use in certification machinery.

Machine record: `lane-evidence/ci-doctor/ivc-artifact-root-hardening-proposal-2026-12-18.json`.
