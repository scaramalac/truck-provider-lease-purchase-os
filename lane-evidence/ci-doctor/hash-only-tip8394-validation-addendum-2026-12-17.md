# CI Doctor — hash-only candidate validation addendum at zero-count tip `8394b27a` (2026-12-17)

This addendum updates `hash-only-prelanding-review-2026-12-17.md` after the fleet repaired the fourth Gate-C line-drift incident through the sanctioned reanchor/registration path (`04f06c37`, then registry hygiene in the disbursement closure series). The current tip is Gate-C zero-count under the existing line-pinned scanner, so this is a clean behavior-preservation check rather than a red-tree discrimination proof.

## Current posture

- Candidate artifact remains `hash-only-matching-ci-doctor-v1.patch` sha256 `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` for the canonical LF git blob (`git show HEAD:lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch | sha256sum`; Windows CRLF checkouts hash differently).
- It still clean-applies at `8394b27a0f7875d6d5e8de4a34f5c4f4ebc6b3d1`.
- It remains **unlanded** pending independent prelanding PASS, as required for validation-infrastructure hardening.
- Code-health's retroactive prevention proof correctly demonstrates the value of hash-only matching against the fourth drift incident, but it does not answer the v1 fail-open/artifact-truth/duplicate-semantics blockers documented in the CI Doctor FAIL review. The amended candidate is the review-ready artifact.

## Validation at `8394b27a`

Machine evidence: `gate-c-hash-only-tip8394-validation.json` and `gate-c-cardinality-tip8394.json`.

| check | result |
|---|---|
| `git apply --check` / apply | pass |
| `git diff --check` | pass |
| `npm run typecheck` | pass, exit 0 |
| `npm run lint` | pass, exit 0 |
| positive-controls focused vitest | pass: 1/1 test, 16 DB-dependent skipped, 13.32s |
| `tests/unit/migration-list-sync.test.ts` | pass: 7/7, 4.29s |
| baseline line-pinned scan-core | 0 violations, 474 rows, 59/59 controls, 22.079s |
| candidate scan-core run 1+run 2 | byte-identical sha256 `090c8879de9dca11fb8da34fee1d8ac3d3ade6b81e1251c9b170e123cecc1293` |
| candidate scan result | **0 violations, 474 rows, 66/66 controls pass** |

Baseline/candidate equivalence on this zero-count tree:

- same scanned row count: 474 = 474
- evaluation counts identical across every count field
- baseline-only violations: none
- candidate-introduced violations: none
- violations identical: yes (both empty)

Registry cardinality after the current scan-371/372/373 registrations:

- 351 required query registry entries
- 312 entry-bearing semantic groups; 312/312 exact one-to-one cardinality
- 25 duplicate semantic-key groups covering 64 entries; no mismatches
- 38 required fixture-callback entries; 38/38 entry-bearing callback groups exact one-to-one; no mismatches

## Sequencing input for reviewers/CTO

The candidate is now proven behavior-preserving on a green tree and still provides the adopted structural fix for the repeated line-drift class. However, landing any scanner-semantics patch before pin cut is still a validation-surface change and should be an explicit CTO/reviewer sequencing decision, not an implicit CI Doctor landing. If the pin is imminent, the low-risk path may be to hold this reviewed patch until post-pin or batch it with other scanner hardening; if the fleet chooses pre-pin landing, this addendum supplies the current-tip replay evidence needed for independent PASS review.

Requested reviewer action remains: independently replay patch sha256 `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`; on PASS, land with review linkage or explicitly defer with a CTO sequencing note.
