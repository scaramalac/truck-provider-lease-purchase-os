# ATLAS Continuous Verification — Phase-12 RC Plan Currency

Date: 2026-12-15  
Verified integration head at start of pass: `eba0105` (Atlas Q5 commit, current local integration tip after push).

## Scope

Post-queue verification of Atlas's specification/docs artifacts against current integration-branch workflow and validation code. This is documentation/verification evidence only, not behavioral approval or production authorization.

## Finding corrected in docs

`docs/phase12-rc-validation-plan.md` had a freshness/consistency defect:

- RC-G18/RC-G19 require request-server environment probe and attestation.
- `.github/workflows/ci.yml` contains `request_server_environment_probe`, `request_server_environment_attestation`, and `request_server_environment_attestation_upload` before the outcome-capture step.
- Section 7 of the plan omitted those steps from the required same-job outcome list.
- `lib/release-workflow-outcomes.ts` also omits them from `requiredCiOutcomeSteps`, so current EVID-002 evaluator behavior cannot detect failure/omission of those request-server controls.
- The release-evidence artifact list did not require the request-server attestation artifact to be included or hash-bound.

The plan has now been amended to:

1. require the three request-server workflow outcomes explicitly;
2. state that evaluator implementation must exactly match the normative list;
3. require request-server attestation evidence in the integrated evidence package;
4. reject documentation-only/heavy-validation-skipped CI runs as RC evidence;
5. add reviewer checklist items for validate-job execution and request-server evidence binding.

## Residual implementation nonconformance

This pass intentionally did **not** edit runtime validation code because Atlas's lane is specification/docs. Current implementation gaps requiring an implementation-lane fix are:

- add the three request-server step ids to `requiredCiOutcomeSteps` in `lib/release-workflow-outcomes.ts`;
- include/copy/hash-bind `.deployment-attestation/request-server-environment.json` in `.release-evidence` or otherwise make its hash part of `artifact-manifest.json`;
- ensure any hard gates not embedded in current CI are nevertheless executed and evidenced before `AUTOMATED_RC_PASS` is claimed.

## Positive verification observations

- The current workflow no longer cancels in-flight push validation; cancellation remains limited to pull-request runs.
- Documentation-only pushes may skip heavy validation through the `changes` gate, which is acceptable for lane-evidence optimization but can never satisfy RC evidence under the amended plan.
- The Gate-C scanner evasion closure in `80dc58c` concerns database-access evidence scanning and does not implement or supersede Atlas's separate confidential-content scrub-inventory scanner specification.

## Boundary

No database was used, no application runtime was started, no validation battery was rerun, and no production/legal/accounting/management approval is implied.
