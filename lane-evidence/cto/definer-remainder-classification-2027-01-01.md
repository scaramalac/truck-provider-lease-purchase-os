# CTO adjudication — wave-2B definer remainder per-function usage classification (2027-01-01)

Source: mechanical census oracle (prosrc) run against the canon chain post-0301, cross-read
against angel's composition-blindness erratum (delta-737) and arsen's Class A/B census
(delta-735). Binding for tranche sequencing; per-function verification still required at
implementation time.

## Classified conversion-complete (tranches 1/1b/1c/1d)

`settlement_negative_balance_outstanding`, `record_enforcement_flash` (0298);
`audit_insert_scoped` (0299); `step_up_record_attempt_scoped`, `step_up_recent_failure_count_scoped`
(0300); `controlled_export_rate_count_scoped` (0301).

## Injection-dead by composition — NOT conversion targets (angel erratum, verified)

`admin_*` family (assign/revoke/invite/reset/console-projection): census-prosrc shows
zero-validation, but every body is session-token-first via `auth_session_has_permission`
composition — depth-one call-graph required, per the composition-blindness genus. Conversion
would be redundant machinery, not repair. Same texture expected for
`auth_identity_authority_projection` / `auth_identity_user_projection` (session-token-hash
parametric) — verify depth-one before final exclusion.

## Correct-by-design non-targets (no session exists in the lane)

`signature_webhook_*` family: server-to-server provider callback texture. No user session is
or should be present; the correct validation plane is provider secret/signature verification.
Conversion to session binding would break legitimate operation. Excluded by design.

## Conversion candidates — mechanical remainder: NONE LEFT

With 0301 the mechanical org-parametric GUC-only set is exhausted.

## Conversion candidates — careful-shape family (legal signing/consent, 5+1)

`legal_record_contractor_consent`, `legal_withdraw_contractor_consent`,
`legal_begin/complete/decline_contractor_embedded_signing`,
`legal_record_synthetic_reconciliation_confirmation`.

Usage verified session-driven: portal ceremonies behind `requireContractorContext` inside
`withDbContext` carrying session user/org (`lib/actions/legal-workflow.ts`). NOT email-link
unauthenticated texture. Conversion is correct in principle, but the shape differs from
tranche-1..1d: these definers take NO p_organization_id — organization is derived internally
from the envelope recipient / signing session rows. Conversion shape must therefore validate
the DERIVED org against the session binding (`app_validate_org_session_binding(v_resolved_org)`
after resolution) rather than an asserted param, and pin actor attribution where internal
attribution exists. Requires per-function reading of resolution internals before writing —
estimated careful implementation batch, not mechanical replication.

## Tranche-2 territory (grant narrowing, co-equal priority per delta-746)

- `approval_required_permission` and trigger-helper functions carry NULL proacl — default
  PUBLIC execute, never revoked. Anonymous-executable topology oracle (delta-746 registered,
  severity co-equal with auth_sessions narrowing). Repair texture: explicit revoke + registry
  alignment, not definer conversion.
- `auth_sessions` visibility narrowing: the standing honest residual of 0298..0301.
- Statutory disclosure evidence family grant narrowing per the composition adjudication T2.

## Sequencing (binding)

1. Tranche-1e: legal signing/consent careful-shape conversion batch (one PR, per-function
   verification atoms, portal regression measurement).
2. Tranche-2a: null-ACL revocation sweep + registry alignment repair (small, independent).
3. Tranche-2b: statutory disclosure evidence family grant narrowing.
4. Tranche-2c: auth_sessions visibility narrowing (closes the standing residual).
