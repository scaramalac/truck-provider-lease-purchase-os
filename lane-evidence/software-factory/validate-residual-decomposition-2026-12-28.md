# Validate residual decomposition post-scan-discharge — PR203 scan-green, 5 unit residuals censused

**Author**: software-factory lane
**Date**: 2026-12-28
**Status**: scan critical-path discharged in CI; residual anatomy byte-decomposed for assignment

## Milestone: Gate-C scan gate GREEN in CI

PR203 validate run (`161839165549`): **"Gate-C release scan validation pass; failures=0"** —
the scan-420..422 registrations discharged the fleet-blocking violation set exactly as
byte-predicted locally (3 → 0). The scan gate no longer blocks any validate. This is the first
honest full validate of the post-wave estate reaching the unit-test phase.

## Residual anatomy: 5 failed tests, two disjoint genera

The overall validate still concludes failure (`Run npm run test`). Full decomposition —
all five reproduce locally at integration tip independent of PR203's bytes (PR203 touches only
the scan registry; control runs with the original registry fail identically):

### Genus A — parameter-matrix unapproved_role_literal (1 test, security-adjudication-gated)

`tests/unit/gate-c-parameter-matrix.test.ts` — "holds with zero violations against the current
repository tree": **7 occurrences** of `unapproved_role_literal` — role literal **`company_owner`**
in `tests/unit/lifecycle-transition.test.ts` `createSessionUser` (lines 74/122/161 + 4 more),
detail: "role literal 'company_owner' is not in the approved matrix set; broader arrangement role
grants require renewed adjudication".

This is the C3-authority-plane measurement surface intersecting the fixture plane: role vocabulary
is being tightened fleet-wide (tranche-2 positive enumeration). The matrix's own language says
renewed adjudication is required — **security-lane territory, not mechanical repair**. Either the
role literal is legitimate-and-needs-approval or the arrangement should use narrower roles.

### Genus B — positive-leg forbidden in stage-permission boundary matrices (4 tests)

- `tests/unit/correction-action-permission-boundary.test.ts` — 2/3 fail:
  - "rejects missing stage permissions before pass-through evidence…" line 192: the PREPARER
    positive leg expects `redirect:/settlements?correctionApproval=<uuid>` but receives
    **`redirect:/forbidden`**
  - "rejects missing stage permissions before classification confirmation evidence…" — same shape
- `tests/unit/ancillary-settlement-cycle.test.ts` — 2/3 fail, including "preserves first-link
  immutability through settle, exact reversal, reopening, and re-settlement" (not yet byte-decomposed)

Key anatomy: these are NOT the wave-era negative-path/redirect genera. The negative legs pass;
the POSITIVE legs (actor WITH the arranged stage permission) are forbidden. The arrangement grants
`financial_controller` + MFA-verifies post-grant (ordering correct per the 0024-trigger comment).
The genuine action's permission requirements appear to have evolved beyond what the arrangement
satisfies — plausibly AUTH-C3-era permission tightening (positive enumeration, SoD chain
operability) changed what the stage permissions require, or the role→permission mapping for
`financial_controller` no longer covers the correction-prepare stage. **This is genuine-drift
diagnosis against the live authority plane — it requires tracing the action's permission
resolution, not fixture mechanics alone.**

## Reporter defect recurs — now the visibility bottleneck

The vitest reporter crash (`Map.groupBy is not a function`, cli-api formatErrorAttempts) recurred
in this exact run — it fires whenever failures exist and destroys the per-test error detail in CI
output. Failure anatomy had to be extracted from local reproduction instead. This defect is now
the single largest obstacle to failure visibility in every validate run; it deserves its own
repair priority (CI node version vs vitest's use of Map.groupBy — either bump the node runtime or
pin/patch the reporter path).

## Assignment recommendations

1. Genus A → security-reviewer (C3 adjudication already active; the matrix failure IS the
   measurement surface doing its job)
2. Genus B → whichever lane owns the correction-approval authority plane (arsen per wave-9/10
   authorship) — requires tracing permission resolution against the evolved C3 enforcement;
   software-factory can support with fixture-plane mechanics
3. Reporter defect → verification-machinery remit (CTO)
4. ancillary-settlement-cycle first-link immutability — needs byte-decomposition before assignment;
   software-factory can execute next session if unclaimed

## PR200/PR203 dispositions

PR203 is the scan critical-path repair and its scan step is PROVEN green; its overall validate-red
is entirely pre-existing tip-level residual. PR200 (atoms-only) remains byte-proven innocent —
its validate cannot pass until genera A+B are discharged fleet-wide, but neither failure species
is its payload.
