// Contract-first consumer inventory for the approved blocker-24/25 boundary.
// It pins exact frozen CUT interfaces only; schema implementation remains AUTH-A scope.
// Input/output shapes mirror db/migrations/0225_auth_control_plane_foundation.sql at frozen AUTH-A head b6dd355.
export type AuthCutActorClass = 'anonymous' | 'management' | 'contractor' | 'system';

export type AuthCutArgument = {
  name: string;
  sqlType: string;
};

export type AuthCutFunctionContract = {
  name: string;
  executeClass: AuthCutActorClass;
  arguments: readonly AuthCutArgument[];
  consumerSurfaces: readonly string[];
  // Exact output column/scalar-key order mirrored from the governed migration interface, not merely consumer minimums.
  resultKeys: readonly string[];
  behavior: readonly string[];
};

export const forbiddenAuthOutputKeys = [
  'password_hash',
  'session_token_hash',
  'challenge_token_hash',
  'token_hash',
  'reset_token_hash',
  'invitation_token_hash',
  'secret_ciphertext'
] as const;

const anonymousOnly = 'anonymous' as const;

export const authCutFunctionContracts = [
  {
    name: 'auth_begin_password_login',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_email', sqlType: 'text' },
      { name: 'p_password', sqlType: 'text' },
      { name: 'p_ip', sqlType: 'inet' }
    ],
    consumerSurfaces: ['lib/actions/auth.ts loginAction', '/login'],
    resultKeys: ['login_challenge_token', 'user_id', 'email', 'mfa_required', 'mfa_enabled', 'mfa_secret_package', 'expires_at'],
    behavior: [
      'constant-shape throttling and generic empty-row failure for missing user, null or malformed hash, wrong password, inactive user, and malformed input',
      'validates exact bcrypt $2a$ shape and substitutes a constant dummy hash when no usable stored hash exists',
      'returns a one-time login challenge while never returning users.password_hash or token hashes',
      'returns opaque MFA secret package only after password verification succeeds and only for the authenticated user'
    ]
  },
  {
    name: 'auth_complete_password_login',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_challenge_token', sqlType: 'text' },
      { name: 'p_session_token_hash', sqlType: 'text' },
      { name: 'p_app_verified_mfa', sqlType: 'boolean' },
      { name: 'p_app_verified_otp_step', sqlType: 'bigint' },
      { name: 'p_ip', sqlType: 'inet' },
      { name: 'p_user_agent', sqlType: 'text' }
    ],
    consumerSurfaces: ['lib/actions/auth.ts loginAction', 'lib/auth/session.ts createSession', '/login'],
    resultKeys: ['session_id', 'user_id', 'email', 'full_name', 'mfa_required', 'mfa_enabled', 'mfa_verified', 'selected_organization_id', 'expires_at', 'actor_hint'],
    behavior: [
      'consumes an unexpired challenge exactly once and invalid challenges cannot create sessions',
      'creates auth_sessions internally while never returning session_token_hash, challenge_token_hash, password_hash, or MFA ciphertext for another user',
      'preserves current global active-contractor-scope actor classification for post-login audit evidence while organization-scoped access context governs credential handoff',
      'treats app_verified_mfa and app_verified_otp_step as application-tier assertions rather than database-verified TOTP proof',
      'does not create an enabled-MFA session without a positive assertion and unconsumed asserted step',
      'binds/consumes asserted OTP steps monotonically without weakening the named app-tier-bound MFA production blocker'
    ]
  },
  {
    name: 'auth_resolve_session',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_session_token_hash', sqlType: 'text' },
      { name: 'p_touch', sqlType: 'boolean' }
    ],
    consumerSurfaces: ['lib/auth/session.ts getSessionUser', 'lib/auth/guard.ts', 'app/(authenticated)/layout.tsx'],
    resultKeys: ['session_id', 'user_id', 'email', 'full_name', 'status', 'mfa_required', 'mfa_enabled', 'mfa_verified', 'selected_organization_id', 'expires_at', 'last_seen_at'],
    behavior: [
      'returns non-secret session/user fields only for an active unexpired unrevoked session belonging to an active user',
      'touch=true updates last_seen_at at most once per bounded sixty-second review window',
      'touch=false and reads inside the bounded window perform no write amplification',
      'returns no row for malformed, expired, revoked, or another-session token input'
    ]
  },
  {
    name: 'auth_revoke_session',
    executeClass: anonymousOnly,
    arguments: [{ name: 'p_session_token_hash', sqlType: 'text' }],
    consumerSurfaces: ['lib/auth/session.ts revokeCurrentSession', 'lib/actions/auth.ts logoutAction'],
    resultKeys: ['auth_revoke_session'],
    behavior: [
      'revokes only the presented session',
      'subsequent auth_resolve_session calls for the same hash return no row',
      'does not expose token hashes or another user/session metadata in any result row'
    ]
  },
  {
    name: 'auth_list_session_organizations',
    executeClass: anonymousOnly,
    arguments: [{ name: 'p_session_token_hash', sqlType: 'text' }],
    consumerSurfaces: ['app/select-organization/page.tsx'],
    resultKeys: ['organization_id', 'legal_name', 'organization_type'],
    behavior: [
      'returns active organizations for exactly the authenticated session user',
      'does not return organizations where the session user has no active membership',
      'does not expose auth token, password, MFA secret, or membership-mutation fields'
    ]
  },
  {
    name: 'auth_select_session_organization',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_session_token_hash', sqlType: 'text' },
      { name: 'p_organization_id', sqlType: 'uuid' }
    ],
    consumerSurfaces: ['lib/actions/auth.ts selectOrganizationAction', 'app/select-organization/page.tsx'],
    resultKeys: ['auth_select_session_organization'],
    behavior: [
      'verifies active membership before updating selected_organization_id',
      'writes audit evidence internally',
      'does not permit selection of another user\'s or inactive membership organization'
    ]
  },
  {
    name: 'auth_session_access_context',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_session_token_hash', sqlType: 'text' },
      { name: 'p_organization_id', sqlType: 'uuid' }
    ],
    consumerSurfaces: ['lib/auth/session.ts getUserContext', 'lib/auth/guard.ts', 'app/(authenticated)/layout.tsx'],
    resultKeys: ['user_id', 'organization_id', 'organization_ids', 'organization_name', 'contractor_ids', 'roles', 'permissions', 'management_permissions', 'actor_hint'],
    behavior: [
      'returns roles, permissions, organization ids/name, contractor ids, and actor hint for exactly the authenticated user/membership',
      'preserves current fallback to the first active membership for null, nonmember, or inactive organization input without exposing that unaffiliated organization',
      'denies malformed-token and revoked-session context access',
      'returns no auth secrets, bearer token hashes, password hashes, or MFA ciphertext'
    ]
  },
  {
    name: 'auth_claim_invitation',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_invitation_token_hash', sqlType: 'text' },
      { name: 'p_password_hash', sqlType: 'text' }
    ],
    consumerSurfaces: ['lib/actions/admin-users.ts acceptInvitationAction', '/accept-invite'],
    resultKeys: ['user_id', 'organization_id'],
    behavior: [
      'atomically validates and expends a live invitation exactly once',
      'activates only an invited user and activates membership/role/contractor mapping in the same transaction',
      'revokes sibling invitations and writes audit evidence internally',
      'returns no invitation token hash or password hash and rejects replay, expiry, revocation, and active-account misuse'
    ]
  },
  {
    name: 'auth_claim_password_reset',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_reset_token_hash', sqlType: 'text' },
      { name: 'p_password_hash', sqlType: 'text' }
    ],
    consumerSurfaces: ['lib/actions/admin-users.ts confirmPasswordResetAction', '/reset-password'],
    resultKeys: ['user_id'],
    behavior: [
      'atomically validates and expends a live reset token exactly once',
      'updates password and revokes existing sessions in the same transaction',
      'writes audit evidence internally',
      'returns no reset token hash or password hash and rejects replay, expiry, revocation, and malformed input'
    ]
  },
  {
    name: 'auth_mfa_enrollment_read',
    executeClass: anonymousOnly,
    arguments: [{ name: 'p_session_token_hash', sqlType: 'text' }],
    consumerSurfaces: ['app/mfa-setup/page.tsx', 'lib/actions/auth.ts confirmMfaAction'],
    resultKeys: ['secret_package', 'confirmed_at', 'disabled_at', 'created_at'],
    behavior: [
      'returns opaque encrypted enrollment package/state for exactly the session user',
      'never returns another user\'s ciphertext or a secret_ciphertext implementation-column name',
      'does not claim database-verified TOTP possession'
    ]
  },
  {
    name: 'auth_mfa_enrollment_replace',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_session_token_hash', sqlType: 'text' },
      { name: 'p_password', sqlType: 'text' },
      { name: 'p_secret_package', sqlType: 'text' }
    ],
    consumerSurfaces: ['lib/actions/auth.ts rotateMfaSecretAction', 'app/mfa-setup/page.tsx'],
    resultKeys: ['auth_mfa_enrollment_replace'],
    behavior: [
      'verifies password inside the function before replacing enrollment material',
      'treats secret_package as opaque and versionable so encryption internals can change without route redesign',
      'does not return plaintext password, password hash, or another user\'s MFA material'
    ]
  },
  {
    name: 'auth_mfa_confirm',
    executeClass: anonymousOnly,
    arguments: [
      { name: 'p_session_token_hash', sqlType: 'text' },
      { name: 'p_app_verified_otp_step', sqlType: 'bigint' }
    ],
    consumerSurfaces: ['lib/actions/auth.ts confirmMfaAction', 'lib/auth/session.ts markSessionMfaVerified', '/mfa-setup'],
    resultKeys: ['auth_mfa_confirm'],
    behavior: [
      'confirms enrollment, enables MFA, and marks only the presented session verified after application-tier TOTP verification',
      'monotonically consumes the asserted OTP step so replayed steps fail',
      'does not represent the application-tier assertion as database-verified TOTP proof'
    ]
  }
] as const satisfies readonly AuthCutFunctionContract[];

export const authCutRequiredFunctionNames = authCutFunctionContracts.map((contract) => contract.name);

export function contractFor(name: string) {
  const contract = authCutFunctionContracts.find((candidate) => candidate.name === name);
  if (!contract) throw new Error(`Unknown AUTH CUT function contract ${name}`);
  return contract;
}
