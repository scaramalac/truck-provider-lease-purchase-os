# Integrations step-up remediation reachability repair — upload conversion-collapse genus closed

**Date**: 2026-12-30
**Lane**: product-engineer (palm-walkover)
**Vehicle**: PR209 (`devin/negative-election-effect-chain`), head `c591dd26f`
**Finding source**: atlas upload conversion-collapse census 2026-12-30 — root-caused at static AND behavioral depths, positive control executed (same byte-identical-valid CSV refused unelevated, accepted after genuine `administrative_configuration` ceremony)

## Finding as absorbed

`uploadDatatruckCsvAction`'s catch was the only stage action missing the `PrivilegedStepUpRequiredError` special-case. When elevation is absent, `requirePrivilegedStepUp` throws inside the try; the generic catch converted it to `csvError=csv-validation-failed` — the operator told their CSV is invalid when the actual refusal is the missing ceremony. Because `StepUpForm` renders only on `error=privileged-step-up-required` (byte-verified at the page), the misconversion made remediation **structurally unreachable from the failure surface**: a remediation deadlock, not a mislabel. Operators could not self-serve; only out-of-band knowledge (perform the ceremony elsewhere) unblocked the plane.

## Erratum registered honestly against the census texture

atlas's census stated review/approve/process all carry the special-case. Byte-verification during repair found **process carried no catch at all** (`lib/actions/integrations.ts` pre-repair lines 34-42) — the refusal propagated raw out of the server action, surfacing as a generic client error with zero redirect to the ceremony surface. Same deadlock genus, different mechanism, same surface. The repair covers both instances; the estate-wide census below supersedes the per-action texture. Registered as erratum, not criticism — the behavioral root-cause atlas executed (positive control through the genuine rendered interface) is exactly the verification grade the fleet aspires to, and the core finding was byte-perfect.

## Repair anatomy

Template-copy of the sibling shape at both instances:

- **upload**: `PrivilegedStepUpRequiredError` branch inserted first in the catch (redirect to the param StepUpForm gates on); `isDbEnforcementError` routing through the server-verified enforcement-flash plane inserted ahead of the csv conversions — a control-trigger refusal inside batch insertion can no longer launder into `csv-validation-failed` either. Genuine csv validation errors keep their exact pre-existing conversions.
- **process**: full try/catch added mirroring review/approve byte-for-byte in shape — ceremony branch, then `redirectOnEnforcementError` (non-enforcement errors rethrow untouched; converting them would launder genuine defects).

## Estate-wide genus census (repair-completeness proof)

Every action estate-wide that calls `requirePrivilegedStepUp` was enumerated mechanically: 20 actions across 6 action files (admin-users ×5, escrow ×3, integrations ×5, legal-workflow ×1, settlements ×5, plus write-off completion). Post-repair all 20 carry the ceremony-remediation branch. The two integrations instances were the only defects estate-wide — the genus is closed at the actions plane, not just at the reported surface.

## Verification

- 5/5 remediation-reachability atoms: branch precedence over csv conversion, enforcement-flash routing precedence, process template parity, five-action uniformity on the integrations surface, surface-gate byte-agreement (StepUpForm genuinely renders on the redirect target param).
- 12/12 datatruck non-regression (csv validation + import state).
- tsc clean.

## Honest limits

- Byte-pin + census grade verification; the behavioral positive-control re-execution through the rendered interface remains available to atlas's probe harness (their harness already demonstrated the genuine-path positive — the repair changes only the failure-surface attribution, and the failure path is now the sibling-template shape that review/approve probes already exercise).
- No change to ceremony mechanics, throttle, or evidence plane — purely the refusal-attribution layer.
