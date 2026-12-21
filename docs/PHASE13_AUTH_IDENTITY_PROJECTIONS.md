# AUTH Identity Projection Extraction (Migration 0228)

`0228_auth_identity_projections.sql` is an additive database-extraction lane only. It does not cut over application call sites, narrow current transitional table privileges, or implement AUTH-B. Its purpose is to consolidate residual non-auth `users`/authorization reads into exactly two governed projection interfaces before the later CUT and enforcement lanes.

## Inventory-derived coverage

| Inventory entry | Residual need | 0228 interface |
| --- | --- | --- |
| `legal-approval-actor-name-projection` | Display names for approval actor user IDs, including historical actors whose current user/membership state may no longer be active | `auth_identity_user_projection` with explicit inactive-inclusive display flags |
| `compliance-owner-identity-projections` | Select organization workflow owners by `id`/`full_name` | `auth_identity_user_projection` with default active-only flags |
| `escrow-posting-user-options` | Display/select active organization users eligible for ledger posting roles | `auth_identity_authority_projection` with `p_role_codes` |
| `escrow-ledger-actor-authorization` | Validate one candidate preparer/poster for `ledger.prepare` or `ledger.post` | `auth_identity_authority_projection` with `p_user_ids` and `p_permission_code` |
| `equipment-accounting-actor-resolution` | Resolve deterministic active surrogate actors while excluding the initiating actor and prior preparer | `auth_identity_authority_projection` with `p_permission_code` and `p_excluded_user_ids`; callers order by returned `created_at` |
| `kpi-alert-recipient-resolution` | Resolve active users with recipient roles such as `company_owner`, `executive_management`, `compliance` | `auth_identity_authority_projection` with `p_role_codes` |
| `ancillary-deadline-recipient-resolution` | Resolve active users with recipient roles such as `compliance`, `financial_controller`, `company_owner` | `auth_identity_authority_projection` with `p_role_codes` |

The auth core CUT entries are already governed by `0225` interfaces. Administration lifecycle/session mutation entries remain owned by their separate CUT lane. This migration does not add per-use functions.

## Exact interfaces

### `auth_identity_user_projection`

```sql
auth_identity_user_projection(
  p_session_token_hash text,
  p_organization_id uuid,
  p_user_ids uuid[] default null,
  p_active_members_only boolean default true,
  p_active_users_only boolean default true
)
returns table(user_id uuid, email text, full_name text, status text)
```

Semantics:

- Organization membership in `p_organization_id` is mandatory even when inactive-inclusive display flags are used.
- Default flags return only active members and active users for selection use cases.
- Both flags may be independently disabled only for non-authority display of historical actor identity.
- Output is exactly `user_id`, `email`, `full_name`, `status`; no password hash, MFA ciphertext, token hash, session hash, reset hash, invitation hash, or secret material is selected or returned.
- Rows are deterministically ordered by case-insensitive `full_name` and `user_id`.

### `auth_identity_authority_projection`

```sql
auth_identity_authority_projection(
  p_session_token_hash text,
  p_organization_id uuid,
  p_user_ids uuid[] default null,
  p_permission_code text default null,
  p_role_codes text[] default null,
  p_excluded_user_ids uuid[] default null
)
returns table(user_id uuid, email text, full_name text, status text, created_at timestamptz)
```

Semantics:

- Target users must be active users with active memberships in exactly `p_organization_id`.
- Authority roles must be unrevoked organization-scoped roles in the same organization; cross-organization roles never count.
- `p_user_ids`, when supplied, restricts candidates and an empty array correctly returns no rows.
- `p_permission_code`, when supplied, requires a matching `role_permissions` permission through an eligible role.
- `p_role_codes`, when supplied, requires at least one matching eligible role.
- If both role and permission filters are supplied, they are conjunctive; neither can be used to bypass the other.
- `p_excluded_user_ids` supports separation-of-duties exclusion.
- Output is exactly `user_id`, `email`, `full_name`, `status`, `created_at`; no role arrays are needed by the inventoried call sites and no credential/secret column is selected or returned.
- Rows are deterministically ordered by `created_at` and `user_id`; callers may impose their own ordering/limit semantics from the returned metadata.

## Caller boundary

Both functions are `SECURITY DEFINER`, `stable`, migration-owned, and registered in `runtime_security_definer_function_policy` with management and controlled-system execution only. Anonymous and contractor execution are denied.

Management request-runtime execution additionally requires:

1. a syntactically valid, unexpired, unrevoked session token hash;
2. an active session user;
3. MFA verification when the user requires or has enabled MFA;
4. active caller membership in the requested organization; and
5. an unrevoked organization-scoped non-contractor role in that organization.

Controlled-system execution requires the transaction organization GUC to exactly match `p_organization_id`. This preserves controlled-job usability while preventing cross-tenant projection through a differently scoped controlled transaction.

## Reference-data boundary

Security's management/reference end-state rule is unchanged: `roles`, `permissions`, and `role_permissions` are non-secret reference data and may remain organization-scoped `read_only` in AUTH-B when database-enforced and inventory-registered. `users` cannot remain table-readable because table-level read exposure includes `password_hash`; only column-limited or function-projected nonsecret identity data may cross the boundary.

## Direct database evidence

`tests/unit/auth-identity-projections.test.ts` proves:

- exactly two migration-owned projection functions exist for this lane;
- exact registry execution flags and anonymous/contractor execute denial;
- exact output keys and absence of password/session/challenge/token/MFA secret material;
- active-user and active-membership defaults;
- explicit inactive-inclusive display behavior remains organization-scoped;
- invalid tokens, contractor-only sessions through the management lane, MFA-unverified management sessions, and cross-tenant management requests return no rows;
- controlled-system cross-tenant requests return no rows;
- inactive users, inactive memberships, revoked roles, cross-organization roles, and roles lacking the requested permission cannot satisfy authority reads;
- exclusion and conjunctive role+permission filtering cannot be bypassed.
