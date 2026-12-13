import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export const authIdentityTables = [
  'users',
  'organization_memberships',
  'user_roles',
  'auth_sessions',
  'auth_invitations',
  'password_reset_tokens',
  'mfa_enrollments',
  'contractor_users',
  'auth_login_attempts'
] as const;

export type AuthIdentityTable = typeof authIdentityTables[number];
export type DirectAccessKind = 'anonymous-query' | 'systemdb';
export type AccessLane = 'anonymous' | 'system' | 'management' | 'inherited-caller' | 'none';
export type CutConformanceClass = 'critical-auth-secret' | 'critical-auth-control-plane' | 'external-system-lane' | 'authorization-metadata' | 'nonauth-direct-anonymous';

export type CutCallPathEntry = {
  id: string;
  file: string;
  requestPath: string;
  functions: string[];
  accessClasses: DirectAccessKind[];
  lanes: AccessLane[];
  identityTables: AuthIdentityTable[];
  coveredDirectCalls: Partial<Record<DirectAccessKind, number>>;
  currentUse: string;
  cutoverRequirement: string;
  conformanceClass: CutConformanceClass;
  priority: 'critical' | 'high' | 'medium';
};

export type CutScanFinding = {
  file: string;
  kind: DirectAccessKind | 'identity-table-sql';
  table?: AuthIdentityTable;
  line: number;
};

function entry(input: CutCallPathEntry): CutCallPathEntry {
  return input;
}

export const cutCallPathInventory: CutCallPathEntry[] = [
  entry({
    id: 'auth-login-credential-verification',
    file: 'lib/actions/auth.ts',
    requestPath: 'POST /login through loginAction',
    functions: ['loginAction'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['users'],
    coveredDirectCalls: { 'anonymous-query': 1 },
    currentUse: 'Reads users.password_hash, status and MFA flags through the anonymous pool and compares the bcrypt secret in application memory.',
    cutoverRequirement: 'Move credential verification behind a database-governed verifier that exposes only a constrained authentication result and never returns password_hash.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'auth-login-throttle-recording',
    file: 'lib/actions/auth.ts',
    requestPath: 'POST /login through loginAction',
    functions: ['loginThrottleExceeded', 'recordLoginAttempt'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['auth_login_attempts'],
    coveredDirectCalls: { 'anonymous-query': 2 },
    currentUse: 'Counts and appends login throttling evidence through direct anonymous SQL.',
    cutoverRequirement: 'Move throttle consumption/recording into an atomic governed login-attempt function with deterministic timing and no broad table privilege.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'auth-login-totp-secret-consumption',
    file: 'lib/actions/auth.ts',
    requestPath: 'POST /login through loginAction and MFA confirmation flows',
    functions: ['consumeTotpCode', 'loginAction'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['mfa_enrollments'],
    coveredDirectCalls: { 'anonymous-query': 3 },
    currentUse: 'Reads TOTP secret ciphertext, decrypts and verifies it application-side, then monotonically updates last_otp_step; login also performs an enrollment existence read.',
    cutoverRequirement: 'Move TOTP verification/consume semantics into a database-governed function whose key custody does not expose bearer-equivalent secrets to anonymous application SQL.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'auth-login-context-and-primary-organization',
    file: 'lib/actions/auth.ts',
    requestPath: 'POST /login through loginAction',
    functions: ['primaryOrganizationId', 'loginAction'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: ['organization_memberships', 'contractor_users'],
    coveredDirectCalls: { systemdb: 2 },
    currentUse: 'Uses broad system-lane SQL to resolve the primary organization and determine whether the authenticated user has contractor portal scope for audit/landing behavior.',
    cutoverRequirement: 'Move post-login principal context resolution into a governed principal-context function with tenant-scoped, redacted outputs.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'auth-organization-selection',
    file: 'lib/actions/auth.ts',
    requestPath: 'POST /select-organization through selectOrganizationAction',
    functions: ['selectOrganizationAction'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: ['organization_memberships', 'auth_sessions'],
    coveredDirectCalls: { systemdb: 2 },
    currentUse: 'Validates active membership and updates auth_sessions.selected_organization_id through broad system-lane SQL.',
    cutoverRequirement: 'Move membership assertion and session tenant selection into one governed organization-selection function with immutable evidence and no direct session-table write privilege.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'auth-mfa-confirmation',
    file: 'lib/actions/auth.ts',
    requestPath: 'POST /mfa-setup through confirmMfaAction',
    functions: ['confirmMfaAction'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['mfa_enrollments', 'users'],
    coveredDirectCalls: { 'anonymous-query': 3 },
    currentUse: 'Reads enrollment state, marks enrollment confirmed and sets users.mfa_enabled through direct anonymous SQL after application-side TOTP verification.',
    cutoverRequirement: 'Move enrollment confirmation and user MFA state transition into a governed MFA enrollment function after database-side verification.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'auth-mfa-rotation',
    file: 'lib/actions/auth.ts',
    requestPath: 'POST /mfa-setup through rotateMfaSecretAction',
    functions: ['rotateMfaSecretAction'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['mfa_enrollments', 'users'],
    coveredDirectCalls: { 'anonymous-query': 3 },
    currentUse: 'Reads current enrollment, replaces secret ciphertext and resets users.mfa_enabled through direct anonymous SQL after application-side password/TOTP checks.',
    cutoverRequirement: 'Move rotation into a governed MFA rotation function with database-side verification, anti-replay and secret custody controls.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'session-creation',
    file: 'lib/auth/session.ts',
    requestPath: 'POST /login through createSession',
    functions: ['createSession'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['organization_memberships', 'auth_sessions'],
    coveredDirectCalls: { 'anonymous-query': 2 },
    currentUse: 'Reads the default organization and inserts auth_sessions through direct anonymous SQL before setting the cookie.',
    cutoverRequirement: 'Move session minting into a governed session-issuance function that binds principal, tenant default, MFA state, expiry and token hash atomically.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'session-resolution-and-touch',
    file: 'lib/auth/session.ts',
    requestPath: 'Every authenticated request through getSessionUser',
    functions: ['getSessionUser'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['auth_sessions', 'users'],
    coveredDirectCalls: { 'anonymous-query': 2 },
    currentUse: 'Reads session/user identity by bearer-token hash and updates last_seen_at through direct anonymous SQL.',
    cutoverRequirement: 'Move session resolution/touch into a governed session introspection function returning a constrained principal projection without exposing users or session table access.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'session-revocation-and-mfa-marking',
    file: 'lib/auth/session.ts',
    requestPath: 'Logout and MFA confirmation request paths',
    functions: ['revokeCurrentSession', 'markSessionMfaVerified'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['auth_sessions'],
    coveredDirectCalls: { 'anonymous-query': 2 },
    currentUse: 'Revokes the current session and marks MFA verified through direct anonymous session-table writes.',
    cutoverRequirement: 'Move session revocation and MFA verification state transitions into governed session lifecycle functions.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'session-password-reverification',
    file: 'lib/auth/session.ts',
    requestPath: 'MFA rotation and future step-up authentication through verifyPassword',
    functions: ['verifyPassword'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['users'],
    coveredDirectCalls: { 'anonymous-query': 1 },
    currentUse: 'Reads users.password_hash anonymously and compares it application-side for step-up verification.',
    cutoverRequirement: 'Move step-up password verification to the same database-governed credential verifier required for login.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'session-user-context-resolution',
    file: 'lib/auth/session.ts',
    requestPath: 'Authenticated layout/guard request paths through getUserContext',
    functions: ['getUserContext'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: ['organization_memberships', 'user_roles', 'contractor_users'],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Uses broad system-lane SQL to resolve memberships, roles, permissions and contractor scopes for every guarded request.',
    cutoverRequirement: 'Move principal authorization context resolution into a governed, tenant-scoped projection function aligned with role-derived database actor identity.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'mfa-setup-page-enrollment-bootstrap',
    file: 'app/mfa-setup/page.tsx',
    requestPath: 'GET /mfa-setup',
    functions: ['MfaSetupPage'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['mfa_enrollments'],
    coveredDirectCalls: { 'anonymous-query': 2 },
    currentUse: 'Reads and bootstraps MFA secret ciphertext directly in the page render path through anonymous SQL.',
    cutoverRequirement: 'Move setup enrollment read/bootstrap into a governed MFA enrollment projection/rotation function; the page must not touch secret storage.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'production-authentication-isolation-probe',
    file: 'lib/auth/production-isolation.ts',
    requestPath: 'Login/session guard paths in production mode',
    functions: ['assertProductionAuthenticationIsolation'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['users'],
    coveredDirectCalls: { 'anonymous-query': 1 },
    currentUse: 'Queries users anonymously to detect synthetic production credentials.',
    cutoverRequirement: 'Move the production isolation assertion into a governed boolean/health function that does not require direct users-table access.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'high'
  }),
  entry({
    id: 'select-organization-membership-listing',
    file: 'app/select-organization/page.tsx',
    requestPath: 'GET /select-organization',
    functions: ['SelectOrganizationPage'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: ['organization_memberships'],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Lists active memberships through broad system-lane SQL during page render.',
    cutoverRequirement: 'Move membership listing into the governed principal-context or organization-selection projection.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'administration-role-catalog-read',
    file: 'app/(authenticated)/administration/page.tsx',
    requestPath: 'GET /administration',
    functions: ['AdministrationPage'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: [],
    coveredDirectCalls: { 'anonymous-query': 1 },
    currentUse: 'Reads the roles catalog through direct anonymous SQL even though the page is otherwise management-scoped.',
    cutoverRequirement: 'Move role catalog projection into a governed authorization-metadata function or scoped management context; do not leave direct anonymous pool use.',
    conformanceClass: 'nonauth-direct-anonymous',
    priority: 'high'
  }),
  entry({
    id: 'administration-identity-console-reads',
    file: 'app/(authenticated)/administration/page.tsx',
    requestPath: 'GET /administration',
    functions: ['AdministrationPage'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['users', 'organization_memberships', 'user_roles', 'auth_sessions'],
    coveredDirectCalls: {},
    currentUse: 'Reads user, membership, role, MFA status and active-session identity control-plane data for the administration console.',
    cutoverRequirement: 'Move identity console projections into governed administration read functions with least-privilege columns and organization scoping.',
    conformanceClass: 'authorization-metadata',
    priority: 'high'
  }),
  entry({
    id: 'admin-user-invitation-issuance',
    file: 'lib/actions/admin-users.ts',
    requestPath: 'POST /administration inviteUserAction',
    functions: ['inviteUserAction'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['users', 'organization_memberships', 'auth_invitations'],
    coveredDirectCalls: {},
    currentUse: 'Creates/updates invited users, memberships and invitation bearer-token rows through management-lane SQL.',
    cutoverRequirement: 'Move invitation issuance/replay handling into governed identity lifecycle functions with token-hash-only writes, idempotency and audit lineage.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'admin-session-revocation',
    file: 'lib/actions/admin-users.ts',
    requestPath: 'POST /administration revokeUserSessionsAction',
    functions: ['revokeUserSessionsAction'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['auth_sessions', 'organization_memberships'],
    coveredDirectCalls: {},
    currentUse: 'Revokes user sessions through management-lane SQL keyed by organization membership.',
    cutoverRequirement: 'Move administrative session revocation into a governed session administration function with authorization and evidence built in.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'high'
  }),
  entry({
    id: 'invitation-acceptance-system-lane',
    file: 'lib/actions/admin-users.ts',
    requestPath: 'POST /accept-invite through acceptInvitationAction',
    functions: ['acceptInvitationAction'],
    accessClasses: [],
    lanes: ['system'],
    identityTables: ['auth_invitations', 'users', 'organization_memberships', 'user_roles', 'contractor_users'],
    coveredDirectCalls: {},
    currentUse: 'Claims invitation bearer tokens and activates user/membership/role/contractor access in a broad system transaction.',
    cutoverRequirement: 'Move bearer-token claim and activation into atomic governed anonymous claim functions that bind tenant context internally and expose no table writes.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'admin-role-assignment-revocation',
    file: 'lib/actions/admin-users.ts',
    requestPath: 'POST /administration assign/revoke role actions',
    functions: ['assignUserRoleAction', 'revokeUserRoleAction'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['organization_memberships', 'user_roles'],
    coveredDirectCalls: {},
    currentUse: 'Validates membership and writes organization role grants/revocations through management-lane SQL.',
    cutoverRequirement: 'Move role assignment/revocation into governed authorization administration functions with privilege checks and immutable lineage.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'high'
  }),
  entry({
    id: 'password-reset-request-and-issuance',
    file: 'lib/actions/admin-users.ts',
    requestPath: 'POST /administration requestPasswordResetAction',
    functions: ['requestPasswordResetAction'],
    accessClasses: [],
    lanes: ['management', 'inherited-caller'],
    identityTables: ['users', 'organization_memberships', 'user_roles', 'password_reset_tokens'],
    coveredDirectCalls: {},
    currentUse: 'Validates the target/actor role posture and issues/revokes password reset bearer-token rows through management-scoped SQL.',
    cutoverRequirement: 'Move reset authorization and token issuance into governed account-recovery functions with quota, idempotency, revocation and audit lineage enforced internally.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'password-reset-confirmation-systemdb',
    file: 'lib/actions/admin-users.ts',
    requestPath: 'POST /reset-password through confirmPasswordResetAction',
    functions: ['confirmPasswordResetAction'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: ['password_reset_tokens', 'users', 'auth_sessions', 'organization_memberships'],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Claims a reset bearer token, writes the new password hash, revokes sessions and resolves audit tenant context in broad system-lane SQL.',
    cutoverRequirement: 'Move reset claim/password rotation/session revocation into one atomic governed anonymous account-recovery function.',
    conformanceClass: 'critical-auth-secret',
    priority: 'critical'
  }),
  entry({
    id: 'password-reset-token-issuance-helper',
    file: 'lib/auth/token-issuance.ts',
    requestPath: 'Inherited caller lane for administrative reset issuance',
    functions: ['issuePasswordResetToken'],
    accessClasses: [],
    lanes: ['inherited-caller'],
    identityTables: ['users', 'password_reset_tokens'],
    coveredDirectCalls: {},
    currentUse: 'Looks up active users, enforces reset quotas, revokes prior tokens and inserts token hashes through caller-supplied SQL access.',
    cutoverRequirement: 'Move the helper behind a database governed token issuance function rather than depending on caller lane breadth.',
    conformanceClass: 'critical-auth-control-plane',
    priority: 'critical'
  }),
  entry({
    id: 'signature-webhook-rate-limit-system-lane',
    file: 'app/api/webhooks/signature/[provider]/[organizationId]/route.ts',
    requestPath: 'POST /api/webhooks/signature/:provider/:organizationId',
    functions: ['POST'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: [],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Consumes webhook rate-limit state through broad system-lane SQL before authentication of the webhook payload.',
    cutoverRequirement: 'Move webhook rate-limit consumption into a narrow governed webhook security function.',
    conformanceClass: 'external-system-lane',
    priority: 'high'
  }),
  entry({
    id: 'signature-webhook-configuration-system-lane',
    file: 'app/api/webhooks/signature/[provider]/[organizationId]/route.ts',
    requestPath: 'POST /api/webhooks/signature/:provider/:organizationId',
    functions: ['POST'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: [],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Reads webhook endpoint configuration through broad system-lane SQL before payload verification.',
    cutoverRequirement: 'Move endpoint configuration resolution into a narrow governed webhook configuration projection.',
    conformanceClass: 'external-system-lane',
    priority: 'high'
  }),
  entry({
    id: 'signature-webhook-ingest-system-lane',
    file: 'app/api/webhooks/signature/[provider]/[organizationId]/route.ts',
    requestPath: 'POST /api/webhooks/signature/:provider/:organizationId',
    functions: ['POST'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: [],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Ingests provider webhook claims through broad system-lane SQL.',
    cutoverRequirement: 'Move webhook ingestion/quarantine into governed webhook claim functions keyed by provider, organization and endpoint identity.',
    conformanceClass: 'external-system-lane',
    priority: 'high'
  }),
  entry({
    id: 'audit-log-system-fallback',
    file: 'lib/audit.ts',
    requestPath: 'Any request path that calls auditLog without an existing transaction client',
    functions: ['auditLog'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: [],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Falls back to broad system-lane SQL for audit event insertion outside the caller transaction.',
    cutoverRequirement: 'Move audit fallback insertion into a narrow governed append-only audit function or require caller transaction context explicitly.',
    conformanceClass: 'external-system-lane',
    priority: 'high'
  }),
  entry({
    id: 'dashboard-migration-probe',
    file: 'app/(authenticated)/dashboard/page.tsx',
    requestPath: 'GET /dashboard',
    functions: ['DashboardPage'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: ['organization_memberships'],
    coveredDirectCalls: { 'anonymous-query': 1 },
    currentUse: 'Reads latest schema migration metadata through direct anonymous SQL; the dashboard also counts organization_memberships inside management-scoped SQL.',
    cutoverRequirement: 'Move migration/runtime metadata projection and membership counts into governed scoped read functions; remove direct anonymous pool use.',
    conformanceClass: 'nonauth-direct-anonymous',
    priority: 'medium'
  }),
  entry({
    id: 'escrow-posting-user-options',
    file: 'app/(authenticated)/escrow-reserves/page.tsx',
    requestPath: 'GET /escrow-reserves',
    functions: ['EscrowReservesPage'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['users', 'organization_memberships', 'user_roles'],
    coveredDirectCalls: {},
    currentUse: 'Reads active users/memberships/roles to populate posting-user choices.',
    cutoverRequirement: 'Move eligible-actor projection into a governed authorization-metadata function returning only necessary identity fields.',
    conformanceClass: 'authorization-metadata',
    priority: 'medium'
  }),
  entry({
    id: 'legal-approval-actor-name-projection',
    file: 'app/(authenticated)/legal-documents/[templateId]/page.tsx',
    requestPath: 'GET /legal-documents/:templateId',
    functions: ['LegalDocumentTemplatePage'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['users'],
    coveredDirectCalls: {},
    currentUse: 'Joins users only to display approval actor names.',
    cutoverRequirement: 'Move approval actor display projection into a governed redacted identity-metadata function.',
    conformanceClass: 'authorization-metadata',
    priority: 'medium'
  }),
  entry({
    id: 'compliance-owner-identity-projections',
    file: 'app/(authenticated)/compliance/page.tsx',
    requestPath: 'GET /compliance',
    functions: ['CompliancePage'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['users', 'organization_memberships'],
    coveredDirectCalls: {},
    currentUse: 'Reads user names and organization members for governance ownership display and workflow owner selection.',
    cutoverRequirement: 'Move owner/member selection projection into a governed redacted authorization-metadata function.',
    conformanceClass: 'authorization-metadata',
    priority: 'medium'
  }),
  entry({
    id: 'kpi-alert-recipient-resolution',
    file: 'lib/kpi.ts',
    requestPath: 'KPI evaluation request/job paths',
    functions: ['computeAndStoreKpis'],
    accessClasses: [],
    lanes: ['inherited-caller'],
    identityTables: ['user_roles'],
    coveredDirectCalls: {},
    currentUse: 'Reads active role assignments to choose in-app alert recipients.',
    cutoverRequirement: 'Move recipient resolution into a governed authorization-metadata projection rather than direct role-table access.',
    conformanceClass: 'authorization-metadata',
    priority: 'medium'
  }),
  entry({
    id: 'escrow-ledger-actor-authorization',
    file: 'lib/actions/escrow.ts',
    requestPath: 'POST /escrow-reserves ledger lifecycle actions',
    functions: ['postEscrowJournal'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['users', 'organization_memberships', 'user_roles'],
    coveredDirectCalls: {},
    currentUse: 'Reads users/memberships/roles/permissions to validate preparer and poster separation-of-duties actors.',
    cutoverRequirement: 'Move actor permission resolution into a governed authorization function instead of repeating identity-table SQL in business logic.',
    conformanceClass: 'authorization-metadata',
    priority: 'high'
  }),
  entry({
    id: 'ancillary-deadline-recipient-resolution',
    file: 'lib/actions/ancillary.ts',
    requestPath: 'Ancillary filing lifecycle actions',
    functions: ['createTaxDeadlineNotification', 'recordTaxComplianceFilingAction', 'updateTaxComplianceFilingAction'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['user_roles'],
    coveredDirectCalls: {},
    currentUse: 'Joins user_roles to generate compliance deadline notifications for role recipients.',
    cutoverRequirement: 'Move role-recipient resolution into a governed authorization-metadata projection.',
    conformanceClass: 'authorization-metadata',
    priority: 'medium'
  }),
  entry({
    id: 'equipment-accounting-actor-resolution',
    file: 'lib/finance/equipment-group-accounting.ts',
    requestPath: 'Equipment Group accounting posting paths',
    functions: ['postEquipmentGroupJournal'],
    accessClasses: [],
    lanes: ['inherited-caller'],
    identityTables: ['users', 'organization_memberships', 'user_roles'],
    coveredDirectCalls: {},
    currentUse: 'Reads active users, memberships, roles and permissions to choose synthetic ledger preparer/poster actors.',
    cutoverRequirement: 'Move eligible ledger actor resolution into a governed authorization function with separation-of-duties semantics.',
    conformanceClass: 'authorization-metadata',
    priority: 'high'
  })
];


export type CutCoreFunctionContract = {
  functionName: string;
  coversEntryIds: string[];
  purpose: string;
  inputs: string[];
  outputs: string[];
  exactCurrentSemantics: string[];
  transactionality: string;
  acceptanceProof: string[];
};

export const cutCoreFiles = ['lib/actions/auth.ts', 'lib/auth/session.ts'] as const;

const sharedCutAcceptanceProof = [
  'Synthetic database tests cover success, wrong secret, inactive/missing principal, replay, cross-user, cross-tenant, and expired/revoked token negatives before request-path cutover.',
  'The machine CUT scan reports zero direct query/systemDb calls and zero auth/identity table SQL references in lib/actions/auth.ts and lib/auth/session.ts after cutover.',
  'Runtime privilege tests prove anonymous, management, and contractor roles cannot directly select, insert, update, or delete underlying auth/identity tables and can only execute intended governed functions.'
];

export const cutCoreFunctionContracts: CutCoreFunctionContract[] = [
  {
    functionName: 'auth_login_throttle_state',
    coversEntryIds: ['auth-login-throttle-recording'],
    purpose: 'Expose only the login throttle decision needed before password verification.',
    inputs: ['email text normalized by the caller exactly as today: trim + lowercase'],
    outputs: ['throttled boolean; optionally failure_count integer for observability, with no attempt metadata rows exposed'],
    exactCurrentSemantics: [
      'Count auth_login_attempts rows for the email where success=false and created_at is within the last 15 minutes.',
      'Only count failures after the latest successful attempt for that email; if no success exists, count since -infinity.',
      'Return throttled when the count is greater than or equal to 5.'
    ],
    transactionality: 'Read-only consistent snapshot inside the login transaction or a single governed statement; must not expose table access.',
    acceptanceProof: ['Threshold boundary tests cover 4/5 attempts, success reset, mixed success ordering, and 15-minute expiry.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_record_login_attempt',
    coversEntryIds: ['auth-login-throttle-recording'],
    purpose: 'Append login success/failure throttle evidence without direct anonymous inserts.',
    inputs: ['email text normalized lowercase', 'success boolean'],
    outputs: ['attempt id or void; no attempt row content'],
    exactCurrentSemantics: ['Insert exactly one auth_login_attempts row with email and success for each completed credential/MFA failure or successful login evaluation.'],
    transactionality: 'Append-only single statement; safe to retry as evidence because current behavior also appends potentially duplicate attempts.',
    acceptanceProof: ['Append-only privilege test proves callers cannot update/delete prior attempts.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_verify_login_password',
    coversEntryIds: ['auth-login-credential-verification'],
    purpose: 'Verify a login password inside the database/security boundary without returning password hashes.',
    inputs: ['email text normalized lowercase', 'password text supplied only for verification and never logged'],
    outputs: ['user_id uuid or null', 'account_active boolean', 'password_valid boolean', 'mfa_required boolean', 'mfa_enabled boolean'],
    exactCurrentSemantics: [
      'Lookup at most one users row by email and read id,password_hash,status,mfa_required,mfa_enabled.',
      'Compare the supplied password against the stored bcrypt hash; use the existing cost-12 dummy bcrypt hash when no user/hash exists so the timing shape remains close.',
      'Treat the credential as invalid when there is no hash, the user status is not active, or bcrypt does not match.',
      'Current application behavior returns no user identity details on invalid credentials beyond the generic login failure redirect.'
    ],
    transactionality: 'Single governed verification call; no password hash or secret material crosses the application boundary.',
    acceptanceProof: ['Tests cover valid/invalid password, missing user timing shape, inactive user, malformed/unsupported hash shape, and no password_hash column exposure.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_verify_and_consume_totp',
    coversEntryIds: ['auth-login-totp-secret-consumption'],
    purpose: 'Verify and consume a TOTP step atomically without exposing enrollment secrets.',
    inputs: ['user_id uuid', 'otp text', 'enrollment_id uuid nullable'],
    outputs: ['consumed boolean', 'enrollment_id uuid nullable', 'consumed_step numeric/text nullable only when needed for diagnostics'],
    exactCurrentSemantics: [
      'When enrollment_id is supplied, select that non-disabled enrollment for the user; otherwise select the confirmed non-disabled enrollment.',
      'Verify the current/relevant RFC6238 step using the stored secret and reject non-matching codes.',
      'Update last_otp_step only when it is null or lower than the verified step; success requires the update to return a row, preventing replay/concurrent reuse.',
      'Login first requires the existence of a confirmed non-disabled enrollment before consuming the submitted code.'
    ],
    transactionality: 'Atomic verify-and-consume inside one governed function; secret custody/encryption design remains dependent on AUTH-A allocation.',
    acceptanceProof: ['Tests cover valid step, prior step replay, same-step concurrent consumption, wrong enrollment/user, disabled enrollment, and no secret ciphertext output.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_confirm_mfa_enrollment',
    coversEntryIds: ['auth-mfa-confirmation', 'session-revocation-and-mfa-marking'],
    purpose: 'Atomically mark an enrollment confirmed, enable user MFA, and mark the current session MFA-verified after successful TOTP consumption.',
    inputs: ['user_id uuid', 'enrollment_id uuid', 'session_id uuid'],
    outputs: ['confirmed boolean'],
    exactCurrentSemantics: [
      'Set mfa_enrollments.confirmed_at=coalesce(confirmed_at,now()) for the enrollment.',
      'Set users.mfa_enabled=true for the user.',
      'Set auth_sessions.mfa_verified=true for the current session.',
      'Current behavior performs these as separate statements after application-side TOTP verification; the replacement must make the state transition atomic without changing redirect behavior.'
    ],
    transactionality: 'One atomic governed state transition; all three writes succeed or fail together.',
    acceptanceProof: ['Tests prove partial confirmation cannot persist after a forced failure and session MFA state is bound to the same user/session.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_rotate_mfa_enrollment',
    coversEntryIds: ['auth-mfa-rotation'],
    purpose: 'Replace MFA enrollment secret state only after step-up verification succeeds.',
    inputs: ['user_id uuid', 'protected new enrollment secret material whose exact custody/encryption representation is fixed by AUTH-A', 'optional confirmed enrollment id for current-code validation'],
    outputs: ['rotated boolean', 'new enrollment setup projection that never re-exposes a confirmed secret'],
    exactCurrentSemantics: [
      'Require password reverification before rotation and, when users.mfa_enabled is already true, require a valid current TOTP consume.',
      'Insert or update the user enrollment with unconfirmed state, null disabled_at and null last_otp_step.',
      'Set users.mfa_enabled=false until the replacement secret is confirmed.',
      'Current setup material is AES-GCM ciphertext produced application-side; final database-side custody is explicitly unresolved until AUTH-A.'
    ],
    transactionality: 'Verification, rotation and user MFA reset must be atomic; no partial enabled/disabled state may be visible.',
    acceptanceProof: ['Tests cover wrong password, wrong current OTP, replayed OTP, first-time rotation, replacement invalidating the prior secret, and no plaintext/ciphertext secret exposure.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_create_session',
    coversEntryIds: ['session-creation'],
    purpose: 'Mint a server-side session row using only the bearer token hash.',
    inputs: ['user_id uuid', 'session_token_hash text', 'mfa_verified boolean', 'ip_address text nullable', 'user_agent text nullable', 'expires_at timestamptz or governed duration'],
    outputs: ['session_id uuid', 'selected/default organization_id uuid nullable', 'expires_at timestamptz'],
    exactCurrentSemantics: [
      'Choose default organization as the first active organization_memberships row for the user ordered by created_at ascending then organization_id ascending.',
      'Insert auth_sessions with user_id,token hash,mfa_verified,ip,user_agent,12-hour expiry and that default organization.',
      'Return the inserted session id; the raw random bearer token remains application-only and is never stored.'
    ],
    transactionality: 'Single governed insert with default organization resolution in the same statement/transaction.',
    acceptanceProof: ['Tests cover deterministic organization ordering, no membership null default, expiry/mfa propagation, and raw token absence.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_resolve_touch_session',
    coversEntryIds: ['session-resolution-and-touch'],
    purpose: 'Resolve a bearer-token hash to the constrained session principal projection and touch last_seen atomically.',
    inputs: ['session_token_hash text'],
    outputs: ['null or projection: user_id,email,full_name,status,mfa_required,mfa_enabled,session_id,session_mfa_verified,selected_organization_id'],
    exactCurrentSemantics: [
      'Join auth_sessions to users on session user id.',
      'Match exactly the supplied token hash, revoked_at is null, expires_at greater than now(), and users.status active.',
      'Return at most one row.',
      'Update auth_sessions.last_seen_at=now() for the resolved session before returning it.'
    ],
    transactionality: 'Atomic resolve-and-touch governed function; no direct session/user table access.',
    acceptanceProof: ['Tests cover valid session, unknown hash, revoked session, expired session, inactive user, last_seen monotonicity, and no token hash output.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_revoke_session',
    coversEntryIds: ['session-revocation-and-mfa-marking'],
    purpose: 'Revoke the current bearer session without direct session-table writes.',
    inputs: ['session_token_hash text'],
    outputs: ['revoked_count integer or boolean'],
    exactCurrentSemantics: ['Set auth_sessions.revoked_at=now() where session_token_hash matches; current behavior does not require a row to exist.'],
    transactionality: 'Single governed update; idempotent for repeated logout.',
    acceptanceProof: ['Tests cover existing/already revoked/unknown hashes and no cross-session revocation.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_verify_stepup_password',
    coversEntryIds: ['session-password-reverification'],
    purpose: 'Verify a known user password for step-up operations without exposing password hashes.',
    inputs: ['user_id uuid', 'password text never logged'],
    outputs: ['password_valid boolean'],
    exactCurrentSemantics: ['Read users.password_hash for the user id and return true only when a hash exists and bcrypt comparison succeeds.'],
    transactionality: 'Single governed verification call; shares hash-shape and timing controls with login verification.',
    acceptanceProof: ['Tests cover valid/invalid/missing hash and verify no password hash can be returned or inferred through error shape.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_resolve_user_context',
    coversEntryIds: ['session-user-context-resolution'],
    purpose: 'Resolve organization, role, permission and contractor-scope authorization context for guarded requests.',
    inputs: ['user_id uuid', 'selected_organization_id uuid nullable'],
    outputs: ['organization_id uuid nullable', 'organization_ids uuid[]', 'organization_name text nullable', 'roles text[]', 'permissions text[]', 'management_permissions text[]', 'contractor_ids uuid[]'],
    exactCurrentSemantics: [
      'List active memberships joined to organizations ordered by membership created_at ascending then organization_id ascending.',
      'Use selected_organization_id only when it is in the active membership list; otherwise fall back to the first active organization or null.',
      'Read unrevoked organization-scoped user_roles where scope_type=organization and scope_id is null or the organization id.',
      'Read distinct role_permissions for all roles and separately for non-contractor roles.',
      'Read active contractor_users contractor ids scoped to the selected organization/user.'
    ],
    transactionality: 'Consistent governed projection in one transaction or statement set; no broad system lane or mutable actor GUC trust.',
    acceptanceProof: ['Tests cover no membership, multiple memberships deterministic ordering, invalid selected tenant fallback, revoked/scoped role exclusion, contractor/noncontractor permission separation, and cross-tenant isolation.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_select_organization',
    coversEntryIds: ['auth-organization-selection'],
    purpose: 'Validate active membership and bind the selected tenant onto the current session atomically.',
    inputs: ['session_id uuid', 'user_id uuid', 'organization_id uuid'],
    outputs: ['selected boolean or constrained updated session projection'],
    exactCurrentSemantics: [
      'Require an active organization_memberships row matching both user_id and organization_id.',
      'If absent, current behavior redirects to /select-organization?error=unauthorized and does not mutate the session.',
      'If present, update auth_sessions.selected_organization_id for the current session id.'
    ],
    transactionality: 'Atomic validate-and-select governed function; session/user binding must be enforced inside the database function.',
    acceptanceProof: ['Tests cover active tenant selection, inactive/nonmember tenant rejection, cross-session binding rejection, and exact no-mutation behavior on rejection.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_assert_production_isolation',
    coversEntryIds: ['production-authentication-isolation-probe'],
    purpose: 'Fail closed when production contains synthetic authentication material, without exposing user data or control-plane rows.',
    inputs: ['No parameters; anonymous-executable governed function'],
    outputs: ['void success only; any violation raises one opaque production-isolation error with no user, count, email, or row detail'],
    exactCurrentSemantics: [
      'Current application code runs the assertion only when APP_ENV=production and first rejects production when ALLOW_PREVIEW_DEMO_MFA_BYPASS=true.',
      'Current database probe checks active users whose email matches %@example.invalid or whose lowercase full_name matches the SQL pattern \"synthetic %\".',
      'The adjudicated CUT interface is no-parameter auth_assert_production_isolation(); the application invokes it only in production with preview bypass disabled.',
      'Violation evidence must use one opaque error shape and must not enumerate matching users, counts, emails, names, ids, or other row data.'
    ],
    transactionality: 'Single no-parameter governed assertion executed inside the anonymous lane; internally reads only what is necessary and externally returns void/error only.',
    acceptanceProof: ['Tests prove zero, one, and multiple synthetic-user violations produce the same opaque error class/message with no row detail or user enumeration.', 'Tests prove legitimate production-shaped data returns void success and preview-bypass rejection remains application-side before invocation.', 'Runtime privilege tests prove anonymous can execute the function but cannot select users directly.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_resolve_post_login_context',
    coversEntryIds: ['auth-login-context-and-primary-organization'],
    purpose: 'Resolve the small post-login audit/landing projection currently split across system-lane queries.',
    inputs: ['user_id uuid'],
    outputs: ['primary_organization_id uuid nullable', 'has_active_contractor_scope boolean'],
    exactCurrentSemantics: [
      'Resolve primary organization as the first active membership ordered by created_at ascending.',
      'Count active contractor_users rows for the user regardless of organization and treat count greater than zero as contractor scope for the login audit actor type.'
    ],
    transactionality: 'Single governed projection; output is redacted and does not expose membership rows.',
    acceptanceProof: ['Tests cover no membership, deterministic first membership, active/inactive contractor scope, and no row-level control-plane data exposure.', ...sharedCutAcceptanceProof]
  }
];

export function scanCutCoreResiduals(files = runtimeSourceFiles(), root = process.cwd()) {
  const core = new Set<string>(cutCoreFiles);
  return scanRuntimeCutSurface(files, root).filter((finding) => core.has(finding.file));
}

function sourceFileKind(file: string) {
  return file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
}

export function scanDirectDatabaseAccess(file: string, text: string): CutScanFinding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, sourceFileKind(file));
  const findings: CutScanFinding[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      if (name === 'query' || name === 'systemDb') {
        const position = source.getLineAndCharacterOfPosition(node.getStart(source));
        findings.push({ file, kind: name === 'query' ? 'anonymous-query' : 'systemdb', line: position.line + 1 });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return findings;
}

export function scanIdentityTableSql(file: string, text: string): CutScanFinding[] {
  const pattern = new RegExp(`\\b(?:from|join|into|update)\\s+(${authIdentityTables.join('|')})\\b`, 'gi');
  const findings: CutScanFinding[] = [];
  for (const match of text.matchAll(pattern)) {
    const line = text.slice(0, match.index).split('\n').length;
    findings.push({ file, kind: 'identity-table-sql', table: match[1]!.toLowerCase() as AuthIdentityTable, line });
  }
  return findings;
}

export function runtimeSourceFiles(root = process.cwd()) {
  const files: string[] = [];
  for (const base of ['app', 'lib']) {
    const walk = (directory: string) => {
      for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, item.name);
        if (item.isDirectory()) walk(fullPath);
        else if (/\.tsx?$/.test(item.name)) files.push(path.relative(root, fullPath).replace(/\\/g, '/'));
      }
    };
    walk(path.join(root, base));
  }
  return files.filter((file) => file !== 'lib/db.ts' && file !== 'lib/cut-call-path-inventory.ts').sort();
}

export function scanRuntimeCutSurface(files = runtimeSourceFiles(), root = process.cwd()) {
  return files.flatMap((file) => {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    return [...scanDirectDatabaseAccess(file, text), ...scanIdentityTableSql(file, text)];
  });
}
