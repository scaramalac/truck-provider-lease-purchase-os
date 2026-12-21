# Phase 13 administration identity-console projection

`0229_auth_admin_identity_console_projection.sql` adds exactly one governed projection function for the remaining administration-console identity read surface:

```sql
admin_identity_console_projection(
  p_session_token_hash text,
  p_organization_id uuid
)
returns table(
  user_id uuid,
  email text,
  full_name text,
  status text,
  mfa_required boolean,
  mfa_enabled boolean,
  membership_status text,
  role_codes text,
  role_rows jsonb
)
```

The function is additive extraction plus the sole administration-console cutover. It does not replace `admin_session_inventory`, narrow table privileges, or alter unrelated lanes.

## Authorization boundary

Execution is registered for the management runtime role only. Anonymous, contractor, and controlled-system execution are not granted. Inside the migration-owned `SECURITY DEFINER` function, every invocation fails closed with an empty result unless all of these are true:

- the caller is the authenticated management runtime role;
- the session token hash is exactly shaped, unexpired, unrevoked, and belongs to an active user;
- MFA verification is present when the user requires or has enabled MFA;
- the caller has active membership in `p_organization_id`;
- the caller has an active unrevoked organization-scoped non-contractor role in that same organization carrying `users.manage`.

The function returns no error oracle when permission, session, tenant, or MFA posture is absent.

## Output boundary

Rows are hard-scoped to `p_organization_id`. Output is limited to the administration console's required non-secret fields: user id/email/full name/status, MFA booleans, membership status, aggregated unrevoked organization-scoped role codes, and organization-scoped role row metadata as JSON objects containing only `role_row_id`, `role_code`, and `is_revoked`.

No password hash, session token hash, reset/invitation token hash, MFA secret/ciphertext, or other credential material is selected or returned.

## Application cutover

`app/(authenticated)/administration/page.tsx` propagates the real session token through `getSessionTokenHash()` and reads the console projection through `admin_identity_console_projection`. The separate active-session count still uses the previously governed `admin_session_inventory` function. The non-secret roles reference catalog remains a scoped management read under the existing inventory classification.

## Evidence

`tests/unit/admin-identity-console-projection.test.ts` proves exact output column keys, management-only registry/execution, organization hard scoping, active/revoked role-row separation, absence of secret material, and fail-closed empty results for missing permission, invalid/cross-tenant/MFA-unverified/revoked sessions. `tests/unit/admin-users-cut-conformance.test.ts` proves the application render path uses real session-token propagation and contains no direct identity-table SQL.
