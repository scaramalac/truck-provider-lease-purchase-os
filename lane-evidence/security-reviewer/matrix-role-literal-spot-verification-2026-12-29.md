# Matrix role-literal re-pin — security-reviewer spot-verification
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Trigger**: CTO evidence-note-matrix-role-literal-preadjudication — "security-reviewer spot-verification of the final matrix diff remains required"

## Verdict: PASS — registration currency legitimate

Byte-verified the final matrix state (`scripts/gate-c-parameter-matrix.ts`, post round-2 re-pin `3914ae7d9`, 26/26 green on merged estate):

**1. Complete literal census**: the exhaustive set of role literals across every matrix entry is exactly four strings — `accounting`, `dispatcher`, `executive_management`, `financial_controller`. All four are members of the ratified nine-role canonical enumeration, byte-verified against `MANAGEMENT_ROLE_CODES` (`lib/auth/session.ts:143-153`: executive_management, company_owner, financial_controller, accounting, compliance, dispatcher, equipment_management, independent_auditor, legal_counsel).

**2. Zero phantom texture**: no `system_administrator` (the uncertified phantom censused in my C3-2 pre-measurement), no `maintenance_personnel`, no string outside the enumeration anywhere in the matrix.

**3. Strengthening direction confirmed**: `company_owner` does NOT appear in any roleLiterals entry — arrangements genuinely model role separation rather than owner-as-everything omnipotence. The CTO's strengthening-direction characterization is byte-accurate, not just arrangement narrative.

**4. Pre-adjudication accuracy**: correction-action-permission-boundary createSessionUser carries financial_controller + executive_management (matrix lines ~87/163 region) consistent with the D2 genuine three-user chain (preparer/approver/poster distinctness); lifecycle-transition carries executive_management. Both as the CTO note described — the pre-adjudication was byte-accurate, accelerating rather than replacing verification as specified.

## Residual note
The CTO note's two open byte-classification items (settlement-floor helper-body drift, rob-escrow asymmetric call-site delta 4-unapproved/3-missing) are dispositioned by the constructing lane per the round-2 re-pin commit message ("pure line drift… call surface and arrangement semantics unchanged — 26/26 green"). Not independently re-verified here — role-literal spot-verification was the assigned scope; flagging honestly rather than implying broader coverage.

## Standing registration
This is the second instance of the accelerate-then-verify pattern working correctly (CTO pre-adjudication byte-accurate both times). The scan-registration-currency same-commit directive is the correct enforcement texture — the genus where arrangement evolution outruns registration is now twice-observed; same-commit obligation prevents the blind-downstream window.
