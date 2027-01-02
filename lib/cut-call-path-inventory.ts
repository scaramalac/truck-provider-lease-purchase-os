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
  'auth_login_attempts',
  'auth_login_challenges'
] as const;

export type AuthIdentityTable = typeof authIdentityTables[number];
export type DirectAccessKind = 'anonymous-query' | 'systemdb';
export type AccessLane = 'anonymous' | 'system' | 'management' | 'inherited-caller' | 'none';
export type CutConformanceClass = 'critical-auth-secret' | 'critical-auth-control-plane' | 'external-system-lane' | 'authorization-metadata' | 'nonauth-direct-anonymous';

export type CutDataClassification = 'nonsecret-nonauthority-metadata' | 'identity-metadata' | 'authority-metadata' | 'secret-material';

export type CutCallPathEntry = {
  id: string;
  file: string;
  requestPath: string;
  functions: string[];
  accessClasses: DirectAccessKind[];
  lanes: AccessLane[];
  identityTables: AuthIdentityTable[];
  coveredDirectCalls: Partial<Record<DirectAccessKind, number>>;
  cutoverStatus?: 'pending' | 'governed-cutover-complete' | 'scoped-lane-cutover-complete';
  governedImplementation?: string;
  currentUse: string;
  cutoverRequirement: string;
  conformanceClass: CutConformanceClass;
  dataClassification?: CutDataClassification;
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

const baseCutCallPathInventory: CutCallPathEntry[] = [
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
    dataClassification: 'nonsecret-nonauthority-metadata',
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
    currentUse: 'Reads user, membership, role and MFA status through scoped management SQL; active-session inventory uses admin_session_inventory without direct auth_sessions SQL.',
    cutoverRequirement: 'Move the remaining user/membership/role console projections into governed administration read functions with least-privilege columns and organization scoping.',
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
    requestPath: 'Controlled non-request audit fallback; request-runtime caller-class fallback is governed',
    functions: ['auditLog'],
    accessClasses: ['systemdb'],
    lanes: ['system'],
    identityTables: [],
    coveredDirectCalls: { systemdb: 1 },
    currentUse: 'Management/contractor no-client fallback uses governed audit_insert_scoped. The residual direct systemDb branch remains only for input outside the management/contractor scoped branch when no caller client is supplied; there is no current machine-enumerated request-runtime system/anonymous no-client call, while controlled non-request system-job compatibility is the sole justified exception.',
    cutoverRequirement: 'Keep the residual branch machine-registered in lib/audit-fallback-exception.ts as the narrow audit-log-system-fallback controlled-system exception; ratchet zero request-runtime system/anonymous no-client call sites and no additional systemDb use, or remove/require transaction context in a separately approved cutover.',
    conformanceClass: 'external-system-lane',
    priority: 'high'
  }),
  entry({
    id: 'health-liveness-probe',
    file: 'app/api/health/route.ts',
    requestPath: 'GET /api/health',
    functions: ['GET'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: [],
    coveredDirectCalls: { 'anonymous-query': 1 },
    currentUse: 'Executes a content-free SELECT 1 liveness probe through the anonymous pool for load-balancer health checks; unauthenticated by design, returns only ok/unavailable with no version, schema, tenant or row content, and must never carry request identity or tenant context.',
    cutoverRequirement: 'Keep the probe content-free and single-statement; ratchet zero additional anonymous uses in this file, zero returned payload beyond the liveness status, and no conversion to lane-scoped or identity-reading queries, or move behind a dedicated database-governed liveness function in a separately approved cutover.',
    conformanceClass: 'nonauth-direct-anonymous',
    priority: 'medium'
  }),
  entry({
    id: 'dashboard-migration-probe',
    file: 'app/(authenticated)/dashboard/page.tsx',
    requestPath: 'GET /dashboard',
    functions: ['DashboardPage'],
    accessClasses: ['anonymous-query'],
    lanes: ['anonymous'],
    identityTables: [],
    coveredDirectCalls: { 'anonymous-query': 1 },
    currentUse: 'Reads latest schema migration metadata through direct anonymous SQL.',
    cutoverRequirement: 'Move migration/runtime metadata projection into scoped management context; remove direct anonymous pool use.',
    conformanceClass: 'nonauth-direct-anonymous',
    dataClassification: 'nonsecret-nonauthority-metadata',
    priority: 'medium'
  }),
  entry({
    id: 'dashboard-membership-count-projection',
    file: 'app/(authenticated)/dashboard/page.tsx',
    requestPath: 'GET /dashboard',
    functions: ['DashboardPage'],
    accessClasses: [],
    lanes: ['management'],
    identityTables: ['organization_memberships'],
    coveredDirectCalls: {},
    currentUse: 'Counts organization membership rows for dashboard operational metadata through scoped management SQL.',
    cutoverRequirement: 'Move the inactive-inclusive membership count into a governed redacted identity projection while preserving the exact displayed count semantics.',
    conformanceClass: 'authorization-metadata',
    dataClassification: 'identity-metadata',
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
    functions: ['recordTaxComplianceFilingAction', 'updateTaxComplianceFilingAction'],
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
export const completedScopedLaneImplementations: Record<string, string> = {
  'dashboard-migration-probe': 'Scoped-lane CUT complete: the latest schema migration metadata query executes inside the existing requireManagementContext organization-scoped management withDbContext payload; no direct anonymous pool query remains.',
  'administration-role-catalog-read': 'Scoped-lane CUT complete: the administration page reads the non-identity roles catalog through organization-scoped management context; direct anonymous pool use is removed.'
};

for (const id of Object.keys(completedScopedLaneImplementations)) {
  const item = baseCutCallPathInventory.find((entry) => entry.id === id);
  if (!item || item.dataClassification !== 'nonsecret-nonauthority-metadata') {
    throw new Error(`scoped-lane CUT completion ${id} requires explicit nonsecret-nonauthority metadata classification`);
  }
}

const completedGovernedImplementations: Record<string, string> = {
  'auth-login-credential-verification': 'CUT complete: loginAction invokes auth_begin_password_login; password verification and constrained login projection are database-governed and no password hash crosses the application boundary.',
  'auth-login-throttle-recording': 'CUT complete: auth_begin_password_login enforces throttle/failure writes and auth_complete_password_login writes MFA failures/success atomically.',
  'auth-login-totp-secret-consumption': 'CUT complete: login uses auth_begin_password_login for the opaque confirmed secret package and auth_complete_password_login for monotonic application-asserted step consumption; MFA setup uses auth_mfa_enrollment_read/auth_mfa_confirm. Database-independent TOTP possession proof remains the documented AUTH-A application-tier assurance limitation.',
  'auth-login-context-and-primary-organization': 'CUT complete: auth_complete_password_login resolves default organization/actor hint and auth_session_access_context supplies authorization context.',
  'auth-organization-selection': 'CUT complete: selectOrganizationAction invokes auth_select_session_organization bound to the presented session token hash.',
  'auth-mfa-confirmation': 'CUT complete: confirmMfaAction uses auth_mfa_enrollment_read and auth_mfa_confirm; direct enrollment/user/session writes are removed.',
  'auth-mfa-rotation': 'CUT complete: rotateMfaSecretAction consumes a current OTP through auth_mfa_confirm when already enabled and rotates only through password-verified auth_mfa_enrollment_replace.',
  'session-creation': 'CUT complete: the application generates only the plaintext bearer token, passes its hash to auth_complete_password_login, and sets the cookie only after governed session creation returns a row.',
  'session-resolution-and-touch': 'CUT complete: getSessionUser uses auth_resolve_session with governed throttled touch semantics.',
  'session-revocation-and-mfa-marking': 'CUT complete: logout uses auth_revoke_session and MFA verification uses auth_mfa_confirm.',
  'session-password-reverification': 'CUT complete: MFA rotation password step-up is performed inside auth_mfa_enrollment_replace; standalone anonymous password-hash reads are removed.',
  'session-user-context-resolution': 'CUT complete: getUserContext uses auth_session_access_context for the presented session token hash.',
  'select-organization-membership-listing': 'CUT complete: the organization selection page uses auth_list_session_organizations for the presented session token hash.',
  'mfa-setup-page-enrollment-bootstrap': 'CUT complete: GET /mfa-setup no longer creates enrollment material; it reads only the exact session user\'s opaque package through auth_mfa_enrollment_read for unconfirmed setup rendering, never redisplays confirmed secrets, and setup/rotation POSTs through rotateMfaSecretAction to password-verified auth_mfa_enrollment_replace.',
  'production-authentication-isolation-probe': 'AUTH-A complete: production isolation uses no-parameter governed auth_assert_production_isolation with opaque failure evidence.',
  'administration-identity-console-reads': 'CUT complete: the administration console reads user, membership, MFA status, aggregated unrevoked role codes, and role-row revocation state through admin_identity_console_projection using the real session token hash; active-session inventory remains separately governed by admin_session_inventory.',
  'admin-user-invitation-issuance': 'CUT complete: inviteUserAction invokes admin_invite_user; token hashes, idempotency and audit lineage are enforced inside the governed function.',
  'admin-session-revocation': 'CUT complete: revokeUserSessionsAction invokes admin_revoke_user_sessions with tenant authorization and audit evidence inside the governed function.',
  'invitation-acceptance-system-lane': 'CUT complete: acceptInvitationAction invokes auth_claim_invitation in the anonymous lane; bearer-token claim and activation are atomic inside the governed function.',
  'admin-role-assignment-revocation': 'CUT complete: role administration invokes admin_assign_user_role and admin_revoke_user_role with privilege checks and audit lineage inside governed functions.',
  'password-reset-request-and-issuance': 'CUT complete: requestPasswordResetAction invokes admin_issue_password_reset with target/actor posture, quota, idempotency, revocation and audit lineage inside the governed function.',
  'password-reset-confirmation-systemdb': 'CUT complete: confirmPasswordResetAction invokes auth_claim_password_reset in the anonymous lane; bearer-token claim, password rotation and session revocation are atomic inside the governed function.',
  'password-reset-token-issuance-helper': 'CUT complete: issuePasswordResetToken wraps admin_issue_password_reset and preserves exact-idempotency retry behavior without direct identity-table SQL.',
  'legal-approval-actor-name-projection': 'CUT complete: legal approval actor display names are resolved through session-and-organization-bound auth_identity_user_projection using inactive-inclusive display flags; direct users joins are removed while approval ordering and fallback rendering are preserved.',
  'compliance-owner-identity-projections': 'CUT complete: compliance governance owner labels, workflow owner labels, and workflow owner selection options are resolved through session-and-organization-bound auth_identity_user_projection using inactive-inclusive display flags; direct users/organization_memberships SQL is removed without adding authority filters.',
  'signature-webhook-rate-limit-system-lane': 'CUT complete: the webhook route invokes signature_webhook_consume_rate_limit through the anonymous governed lane with a prehashed rate key before payload bytes are read.',
  'signature-webhook-configuration-system-lane': 'CUT complete: the webhook route invokes signature_webhook_resolve_configuration through the anonymous governed lane with exact organization, provider and endpoint identity.',
  'signature-webhook-ingest-system-lane': 'CUT complete: the webhook route invokes signature_webhook_ingest through the anonymous governed lane; database-reproduced HMAC/freshness proof and atomic ingest/quarantine replace request-path system SQL.',
  'kpi-alert-recipient-resolution': 'CUT complete: KPI alert recipients are resolved through auth_identity_authority_projection for company_owner, executive_management, and compliance roles; active user/membership and unrevoked organization-scoped role predicates are enforced inside the database while notification severity, body, action URL, dedupe, and insertion behavior remain unchanged. Intentional security narrowing excludes inactive users/memberships, revoked roles, and non-organization-scoped roles from recipients.',
  'ancillary-deadline-recipient-resolution': 'CUT complete: ancillary tax/permit deadline recipients are resolved through auth_identity_authority_projection for compliance, financial_controller, and company_owner roles; active user/membership and unrevoked organization-scoped role predicates are enforced inside the database while exact-title dedupe and notification content remain unchanged. Intentional security narrowing excludes inactive users/memberships, revoked roles, and non-organization-scoped roles from recipients.',
  'escrow-posting-user-options': 'CUT complete: the escrow page resolves active organization posting-role candidates through auth_identity_authority_projection with active-user/membership/unrevoked-organization-scoped-role hardening and renders only the necessary user id/full-name fields.',
  'escrow-ledger-actor-authorization': 'CUT complete: postEscrowJournal validates candidate ledger.prepare and ledger.post actors through auth_identity_authority_projection with active-user/membership/unrevoked-organization-scoped-role hardening rather than direct users/membership/role SQL.',
  'equipment-accounting-actor-resolution': 'CUT complete: Equipment Group surrogate ledger actors are resolved through auth_identity_authority_projection with exact permission filters, active-user/membership/unrevoked-organization-scoped-role hardening, deterministic ordering, and separation-of-duties exclusions.',
  'dashboard-membership-count-projection': 'CUT complete: the dashboard membership count uses session-and-organization-bound auth_identity_user_projection with inactive-inclusive flags, preserving the exact all-membership count semantics without direct organization_memberships SQL.'
};

export const cutCallPathInventory: CutCallPathEntry[] = baseCutCallPathInventory.map((item) => {
  const governedImplementation = completedGovernedImplementations[item.id];
  if (governedImplementation) {
    return {
      ...item,
      coveredDirectCalls: {},
      cutoverStatus: 'governed-cutover-complete',
      governedImplementation,
      currentUse: `Pre-cutover baseline: ${item.currentUse}`
    };
  }
  const scopedLaneImplementation = completedScopedLaneImplementations[item.id];
  if (scopedLaneImplementation) {
    return {
      ...item,
      coveredDirectCalls: {},
      cutoverStatus: 'scoped-lane-cutover-complete',
      governedImplementation: scopedLaneImplementation,
      currentUse: `Pre-cutover baseline: ${item.currentUse}`
    };
  }
  return { ...item, cutoverStatus: item.cutoverStatus ?? 'pending' };
});


export type CutCoreFunctionContract = {
  functionName: string;
  sqlSignature: string;
  executionPolicy: 'anonymous-executable';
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
  'Synthetic database tests cover success, wrong secret, inactive/missing principal, replay, cross-user, cross-tenant, and expired/revoked token negatives for the integrated CUT-core implementation.',
  'The machine CUT scan reports zero direct query/systemDb calls and zero auth/identity table SQL references in lib/actions/auth.ts and lib/auth/session.ts after cutover.',
  'Runtime privilege tests prove anonymous, management, and contractor roles cannot directly select, insert, update, or delete underlying auth/identity tables and can only execute intended governed functions.'
];

export const cutCoreFunctionContracts: CutCoreFunctionContract[] = [
  {
    functionName: 'auth_assert_production_isolation',
    sqlSignature: 'auth_assert_production_isolation() returns void',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['production-authentication-isolation-probe'],
    purpose: 'Fail closed when production contains synthetic authentication material without exposing rows or user data.',
    inputs: ['No parameters'],
    outputs: ['void success only; violations raise exactly production authentication isolation check failed'],
    exactCurrentSemantics: ['Runs only in production after the application rejects preview MFA bypass.', 'Checks active users with email ILIKE %@example.invalid or lowercase full_name LIKE synthetic %.', 'Returns no row, count, email, id, or user detail.'],
    transactionality: 'Single no-parameter governed anonymous assertion.',
    acceptanceProof: ['Tests prove zero, one, and multiple violations share one opaque error shape.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_begin_password_login',
    sqlSignature: 'auth_begin_password_login(p_email text,p_password text,p_ip inet) returns table(login_challenge_token text,user_id uuid,email text,mfa_required boolean,mfa_enabled boolean,mfa_secret_package text,expires_at timestamptz)',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['auth-login-credential-verification', 'auth-login-throttle-recording', 'auth-login-totp-secret-consumption'],
    purpose: 'Verify password credentials, enforce throttling, and issue a one-time login challenge without exposing password hashes or failure reasons.',
    inputs: ['p_email text; CUT application preserves current trim+lowercase normalization because the function lowercases but does not trim', 'p_password text never returned', 'p_ip inet nullable'],
    outputs: ['generic empty result for malformed, throttled, missing, inactive, or incorrect credentials', 'success row with login_challenge_token,user_id,email,mfa_required,mfa_enabled,mfa_secret_package,expires_at'],
    exactCurrentSemantics: ['Counts failures in the last 15 minutes after latest success and returns empty at five or more.', 'Database-side bcrypt verification uses the exact $2a$/dummy-hash helper.', 'Invalid credentials append one failed auth_login_attempts row.', 'Success stores only the challenge hash, returns the raw five-minute challenge, and releases the confirmed opaque MFA secret package only after password verification.'],
    transactionality: 'One governed security-definer call containing throttle read, failure append, challenge issue, and constrained projection.',
    acceptanceProof: ['Tests cover threshold boundaries, success reset, generic failure shape, hash-only challenge storage, and no password-hash exposure.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_complete_password_login',
    sqlSignature: 'auth_complete_password_login(p_challenge_token text,p_session_token_hash text,p_app_verified_mfa boolean,p_app_verified_otp_step bigint,p_ip inet,p_user_agent text) returns table(session_id uuid,user_id uuid,email text,full_name text,mfa_required boolean,mfa_enabled boolean,mfa_verified boolean,selected_organization_id uuid,expires_at timestamptz,actor_hint text)',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['auth-login-totp-secret-consumption', 'auth-login-context-and-primary-organization', 'session-creation', 'auth-login-throttle-recording'],
    purpose: 'Consume a login challenge, bind application-tier MFA assertions, create the session, and write login evidence atomically.',
    inputs: ['p_challenge_token text raw one-time challenge', 'p_session_token_hash text exact 64 lowercase hex SHA-256 shape', 'p_app_verified_mfa boolean application-tier assertion', 'p_app_verified_otp_step bigint application-tier assertion', 'p_ip inet nullable', 'p_user_agent text nullable'],
    outputs: ['generic empty result on invalid/consumed/expired challenge or MFA rejection', 'success row with session/user/MFA/selected organization/expiry/actor_hint projection'],
    exactCurrentSemantics: ['Challenge consumption is atomic and later inactive-user or MFA failure does not restore it.', 'MFA-enabled users require a true application assertion and monotonically increasing OTP step; failure appends a failed login attempt.', 'MFA-not-required sessions are verified; MFA-required but not-yet-enabled users receive an unverified setup session.', 'Default organization is first active membership ordered by created_at then organization_id; the session lasts 12 hours.', 'AUTH-A does not database-verify TOTP possession; this assurance limitation must remain explicit.'],
    transactionality: 'One atomic challenge-consume/session-create/login-attempt/audit operation; application sets the cookie only after a success row returns.',
    acceptanceProof: ['Tests cover challenge replay/expiry, wrong MFA, OTP replay, session projection, default organization ordering, and cookie-after-success behavior.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_resolve_session',
    sqlSignature: 'auth_resolve_session(p_session_token_hash text,p_touch boolean) returns table(session_id uuid,user_id uuid,email text,full_name text,status text,mfa_required boolean,mfa_enabled boolean,mfa_verified boolean,selected_organization_id uuid,expires_at timestamptz,last_seen_at timestamptz)',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['session-resolution-and-touch'],
    purpose: 'Resolve only the presented bearer-token hash to a constrained active session/user projection.',
    inputs: ['p_session_token_hash text exact 64 lowercase hex shape', 'p_touch boolean'],
    outputs: ['empty or one constrained session/user row without token or password material'],
    exactCurrentSemantics: ['Requires non-revoked unexpired session plus active user.', 'When touch is true, last_seen_at updates at most once per 60 seconds.'],
    transactionality: 'Atomic governed resolve-and-throttled-touch call.',
    acceptanceProof: ['Tests cover valid, malformed, unknown, expired, revoked, inactive-user, and touch-throttle behavior.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_revoke_session',
    sqlSignature: 'auth_revoke_session(p_session_token_hash text) returns boolean',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['session-revocation-and-mfa-marking'],
    purpose: 'Revoke only the presented bearer session token hash.',
    inputs: ['p_session_token_hash text exact 64 lowercase hex shape'],
    outputs: ['boolean true only when a non-revoked matching row was updated'],
    exactCurrentSemantics: ['Malformed, unknown, and repeat revocations return false without mutation.'],
    transactionality: 'Single governed update.',
    acceptanceProof: ['Tests cover existing, already revoked, unknown, malformed, and cross-session cases.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_list_session_organizations',
    sqlSignature: 'auth_list_session_organizations(p_session_token_hash text) returns table(organization_id uuid,legal_name text,organization_type text)',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['select-organization-membership-listing'],
    purpose: 'List active organizations only for the user resolved from the presented session token.',
    inputs: ['p_session_token_hash text exact 64 lowercase hex shape'],
    outputs: ['organization_id,legal_name,organization_type rows ordered by legal name'],
    exactCurrentSemantics: ['Internally resolves the active session user and excludes inactive memberships.'],
    transactionality: 'Single governed projection.',
    acceptanceProof: ['Tests cover no session, ordering, inactive exclusion, and cross-user isolation.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_select_session_organization',
    sqlSignature: 'auth_select_session_organization(p_session_token_hash text,p_organization_id uuid) returns boolean',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['auth-organization-selection'],
    purpose: 'Validate active membership and bind a tenant onto only the presented session.',
    inputs: ['p_session_token_hash text presented session hash', 'p_organization_id uuid'],
    outputs: ['boolean true only when selection succeeds'],
    exactCurrentSemantics: ['Invalid session/null organization/inactive or missing membership returns false with no mutation.', 'Success updates selected_organization_id, derives the exact tenant-scoped contractor-only actor hint, and writes auth.organization_selected audit.'],
    transactionality: 'Atomic validate-select-audit operation.',
    acceptanceProof: ['Tests cover valid selection, nonmember/inactive tenant, cross-session binding, no-mutation rejection, and audit lineage.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_session_access_context',
    sqlSignature: 'auth_session_access_context(p_session_token_hash text,p_organization_id uuid) returns table(user_id uuid,organization_id uuid,organization_ids uuid[],organization_name text,contractor_ids uuid[],roles text[],permissions text[],management_permissions text[],actor_hint text)',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['session-user-context-resolution', 'auth-login-context-and-primary-organization'],
    purpose: 'Resolve tenant, role, permission, contractor-scope, and actor-hint context for the presented session only.',
    inputs: ['p_session_token_hash text exact 64 lowercase hex shape', 'p_organization_id uuid nullable candidate'],
    outputs: ['empty or one redacted access-context row'],
    exactCurrentSemantics: ['Active memberships are ordered by created_at then organization_id; invalid requested tenants fall back to the first active organization.', 'Roles are unrevoked organization-scoped assignments; permissions and management permissions are distinct, with contractor permissions excluded from management provenance.', 'actor_hint is contractor only when active contractor scope exists in the selected organization and no unrevoked non-contractor role exists there.'],
    transactionality: 'Consistent governed projection with no broad system lane.',
    acceptanceProof: ['Tests cover deterministic fallback, permission provenance, contractor scoping, cross-tenant isolation, and revoked/scoped role exclusion.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_mfa_enrollment_read',
    sqlSignature: 'auth_mfa_enrollment_read(p_session_token_hash text) returns table(secret_package text,confirmed_at timestamptz,disabled_at timestamptz,created_at timestamptz)',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['mfa-setup-page-enrollment-bootstrap'],
    purpose: 'Read only the current session user’s latest non-disabled MFA enrollment package.',
    inputs: ['p_session_token_hash text exact 64 lowercase hex shape'],
    outputs: ['empty or one opaque secret_package/enrollment metadata row'],
    exactCurrentSemantics: ['Resolves the session user internally and returns the latest non-disabled enrollment by created_at descending.'],
    transactionality: 'Single governed projection.',
    acceptanceProof: ['Tests cover disabled exclusion, latest ordering, cross-user isolation, and no direct table access.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_mfa_enrollment_replace',
    sqlSignature: 'auth_mfa_enrollment_replace(p_session_token_hash text,p_password text,p_secret_package text) returns boolean',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['auth-mfa-rotation', 'session-password-reverification'],
    purpose: 'Replace MFA enrollment only after database-side password verification for the presented session user.',
    inputs: ['p_session_token_hash text', 'p_password text never logged', 'p_secret_package text opaque nonblank package'],
    outputs: ['boolean true only on replacement'],
    exactCurrentSemantics: ['Wrong password, blank package, invalid session, or cross-user use returns false.', 'Success upserts an unconfirmed enabled-null enrollment state, resets last_otp_step, and sets users.mfa_enabled=false until confirmation.'],
    transactionality: 'Atomic password-verified enrollment replacement and user MFA reset.',
    acceptanceProof: ['Tests cover wrong password, blank package, replay/state reset, cross-session binding, and no password/hash exposure.', ...sharedCutAcceptanceProof]
  },
  {
    functionName: 'auth_mfa_confirm',
    sqlSignature: 'auth_mfa_confirm(p_session_token_hash text,p_app_verified_otp_step bigint) returns boolean',
    executionPolicy: 'anonymous-executable',
    coversEntryIds: ['auth-mfa-confirmation', 'session-revocation-and-mfa-marking', 'auth-login-totp-secret-consumption'],
    purpose: 'Monotonically consume an application-asserted OTP step and atomically confirm enrollment/user/session MFA state.',
    inputs: ['p_session_token_hash text', 'p_app_verified_otp_step bigint application-tier assertion'],
    outputs: ['boolean true only when monotonic consume and state transition succeed'],
    exactCurrentSemantics: ['Uses the latest non-disabled enrollment for the presented session user.', 'Same/prior steps replay false; success sets enrollment confirmed, users.mfa_enabled=true, and the current session mfa_verified=true.', 'AUTH-A does not independently validate TOTP possession.'],
    transactionality: 'Atomic enrollment/user/session state transition.',
    acceptanceProof: ['Tests cover valid step, replay, concurrent consume, cross-session binding, disabled enrollment, and rollback of partial state.', ...sharedCutAcceptanceProof]
  }
];

export function scanCutCoreResiduals(files = runtimeSourceFiles(), root = process.cwd()) {
  const core = new Set<string>(cutCoreFiles);
  return scanRuntimeCutSurface(files, root).filter((finding) => core.has(finding.file));
}

function sourceFileKind(file: string) {
  return file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
}

function staticSqlText(node: ts.Node | undefined) {
  if (!node) return null;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return null;
}

export const approvedGovernedFunctionNames = [
  // wave-2A: the contractor-visible decision record — lane-invoked governed read mediation
  // (approved outer governed function, same genus as auth_identity_user_projection)
  'contractor_visible_approval_decisions',
  'auth_assert_production_isolation',
  'auth_begin_password_login',
  'auth_complete_password_login',
  'auth_resolve_session',
  'auth_revoke_session',
  'auth_list_session_organizations',
  'auth_select_session_organization',
  'auth_session_access_context',
  'auth_claim_invitation',
  'auth_claim_password_reset',
  'auth_mfa_enrollment_read',
  'auth_mfa_enrollment_replace',
  'auth_mfa_confirm',
  'auth_identity_authority_projection',
  'auth_identity_user_projection',
  'admin_issue_password_reset',
  'admin_invite_user',
  'admin_assign_user_role',
  'admin_revoke_user_role',
  'admin_revoke_user_sessions',
  'admin_session_inventory',
  'admin_identity_console_projection',
  'signature_webhook_consume_rate_limit',
  'signature_webhook_resolve_configuration',
  'signature_webhook_ingest',
  'audit_insert_scoped',
  'controlled_export_rate_count_scoped'
] as const;

export const explainedNonExemptExecutableGovernedFunctions = {
  legal_record_contractor_consent: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
  legal_withdraw_contractor_consent: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
  legal_begin_contractor_embedded_signing: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
  legal_complete_contractor_embedded_signing: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
  legal_decline_contractor_embedded_signing: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
  settlement_floor_deferral_dispute_initiate_scoped: 'contractor-transaction-internal governed initiation mediation invoked through a caller-supplied transaction client inside withDbContext from the protected-floor dispute initiation lane only, not an approved bare outer direct-access exemption',
  user_has_permission: 'enforcement-chain-internal boolean permission oracle invoked inside governed write enforcement chains, never called directly from request lanes',
  approval_actor_has_permission: 'enforcement-chain-internal boolean permission oracle invoked inside approval enforcement triggers, never called directly from request lanes',
  evidence_submission_org_permission: 'enforcement-chain-internal boolean permission oracle invoked inside evidence-reference validating triggers, never called directly from request lanes',
  record_privileged_step_up_ceremony: 'management-transaction-internal governed ceremony function invoked through a caller-supplied transaction client inside withDbContext, not an approved bare outer direct-access exemption',
  legal_record_synthetic_reconciliation_confirmation: 'management-transaction-internal governed ceremony function invoked through a caller-supplied transaction client inside withDbContext, not an approved bare outer direct-access exemption',
  app_session_bound_organization_id: 'enforcement-chain-internal session-binding resolution oracle invoked inside governed definer validation chains, never called directly from request lanes',
  app_session_bound_user_id: 'enforcement-chain-internal session-binding identity resolution oracle invoked inside governed definer validation chains, never called directly from request lanes',
  app_session_bound_contractor_id: 'enforcement-chain-internal session-binding contractor identity resolution oracle invoked inside audit write policy enforcement chains, never called directly from request lanes',
  app_validate_org_session_binding: 'enforcement-chain-internal session-binding validation oracle invoked inside governed definer write and derivation chains, never called directly from request lanes',
  record_enforcement_flash: 'management-transaction-internal governed function invoked through a caller-supplied transaction client inside withDbContext from enforcement-error handling only, not an approved bare outer direct-access exemption',
  settlement_negative_balance_outstanding: 'transaction-internal derivation oracle invoked inside governed settlement posting, sweep-recovery and write-off closure chains through a caller-supplied transaction client, never called directly from request lanes',
  step_up_record_attempt_scoped: 'management-transaction-internal governed ceremony-throttle function invoked through a caller-supplied transaction client inside withDbContext from the step-up verification lane only, not an approved bare outer direct-access exemption',
  step_up_recent_failure_count_scoped: 'management-transaction-internal governed throttle-count oracle invoked through a caller-supplied transaction client inside withDbContext from the step-up verification lane only, not an approved bare outer direct-access exemption',
  enforce_status_transition: 'enforcement-chain-internal SECURITY INVOKER transition guard invoked by database trigger attachments in the invoking lane, never called directly from request lanes'
} as const;

const approvedGovernedFunctions = new Set<string>(approvedGovernedFunctionNames);

function isGovernedFunctionSql(sql: string | null) {
  if (!sql) return false;
  const match = /^\s*select\s+(?:\*\s+from\s+)?(?:public\.)?([a-z][a-z0-9_]*)\s*\(/i.exec(sql);
  return Boolean(match && approvedGovernedFunctions.has(match[1]!.toLowerCase()));
}

export function scanDirectDatabaseAccess(file: string, text: string): CutScanFinding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, sourceFileKind(file));
  const findings: CutScanFinding[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      if (name === 'query' || name === 'systemDb') {
        if (name === 'query' && isGovernedFunctionSql(staticSqlText(node.arguments[0]))) {
          ts.forEachChild(node, visit);
          return;
        }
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
