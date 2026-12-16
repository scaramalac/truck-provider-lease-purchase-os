import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import {
  authCutFunctionContracts,
  authCutRequiredFunctionNames,
  contractFor,
  forbiddenAuthOutputKeys
} from '../contracts/auth-cut-contract';

const expectedFunctionNames = [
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
  'auth_mfa_confirm'
] as const;

const expectedArguments: Record<(typeof expectedFunctionNames)[number], string[]> = {
  auth_begin_password_login: ['p_email:text', 'p_password:text', 'p_ip:inet'],
  auth_complete_password_login: ['p_challenge_token:text', 'p_session_token_hash:text', 'p_app_verified_mfa:boolean', 'p_app_verified_otp_step:bigint', 'p_ip:inet', 'p_user_agent:text'],
  auth_resolve_session: ['p_session_token_hash:text', 'p_touch:boolean'],
  auth_revoke_session: ['p_session_token_hash:text'],
  auth_list_session_organizations: ['p_session_token_hash:text'],
  auth_select_session_organization: ['p_session_token_hash:text', 'p_organization_id:uuid'],
  auth_session_access_context: ['p_session_token_hash:text', 'p_organization_id:uuid'],
  auth_claim_invitation: ['p_invitation_token_hash:text', 'p_password_hash:text'],
  auth_claim_password_reset: ['p_reset_token_hash:text', 'p_password_hash:text'],
  auth_mfa_enrollment_read: ['p_session_token_hash:text'],
  auth_mfa_enrollment_replace: ['p_session_token_hash:text', 'p_password:text', 'p_secret_package:text'],
  auth_mfa_confirm: ['p_session_token_hash:text', 'p_app_verified_otp_step:bigint']
};

const expectedResultKeys: Record<(typeof expectedFunctionNames)[number], string[]> = {
  auth_begin_password_login: ['login_challenge_token', 'user_id', 'email', 'mfa_required', 'mfa_enabled', 'mfa_secret_package', 'expires_at'],
  auth_complete_password_login: ['session_id', 'user_id', 'email', 'full_name', 'mfa_required', 'mfa_enabled', 'mfa_verified', 'selected_organization_id', 'expires_at', 'actor_hint'],
  auth_resolve_session: ['session_id', 'user_id', 'email', 'full_name', 'status', 'mfa_required', 'mfa_enabled', 'mfa_verified', 'selected_organization_id', 'expires_at', 'last_seen_at'],
  auth_revoke_session: ['auth_revoke_session'],
  auth_list_session_organizations: ['organization_id', 'legal_name', 'organization_type'],
  auth_select_session_organization: ['auth_select_session_organization'],
  auth_session_access_context: ['user_id', 'organization_id', 'organization_ids', 'organization_name', 'contractor_ids', 'roles', 'permissions', 'management_permissions', 'actor_hint'],
  auth_claim_invitation: ['user_id', 'organization_id'],
  auth_claim_password_reset: ['user_id'],
  auth_mfa_enrollment_read: ['secret_package', 'confirmed_at', 'disabled_at', 'created_at'],
  auth_mfa_enrollment_replace: ['auth_mfa_enrollment_replace'],
  auth_mfa_confirm: ['auth_mfa_confirm']
};

describe('AUTH CUT contract-first consumer inventory', () => {
  it('covers exactly the prioritized governed auth function consumers in approved order', () => {
    expect(authCutRequiredFunctionNames).toEqual([...expectedFunctionNames]);
    expect(new Set(authCutRequiredFunctionNames).size).toBe(expectedFunctionNames.length);
  }, 120_000);

  it('preserves exact frozen argument names/types/order and anonymous execution class', () => {
    for (const contract of authCutFunctionContracts) {
      expect(contract.executeClass).toBe('anonymous');
      expect(contract.arguments.map((argument) => `${argument.name}:${argument.sqlType}`)).toEqual(expectedArguments[contract.name as keyof typeof expectedArguments]);
      expect([...contract.resultKeys]).toEqual(expectedResultKeys[contract.name as keyof typeof expectedResultKeys]);
      expect(new Set(contract.arguments.map((argument) => argument.name)).size).toBe(contract.arguments.length);
      expect(contract.consumerSurfaces.length).toBeGreaterThan(0);
      expect(contract.behavior.length).toBeGreaterThan(0);
    }
  });

  it('keeps secret and bearer-token material out of consumer result contracts', () => {
    expect([...forbiddenAuthOutputKeys]).toEqual([
      'password_hash',
      'session_token_hash',
      'challenge_token_hash',
      'token_hash',
      'reset_token_hash',
      'invitation_token_hash',
      'secret_ciphertext'
    ]);
    for (const contract of authCutFunctionContracts) {
      for (const key of contract.resultKeys) {
        expect(forbiddenAuthOutputKeys).not.toContain(key);
        expect(key).not.toMatch(/password_hash|token_hash|secret_ciphertext/);
      }
      expect(contract.resultKeys).not.toContain('totp_verified');
    }
  });

  it('uses explicit application-tier MFA assertion names and opaque secret-package interfaces', () => {
    expect(contractFor('auth_complete_password_login').arguments.map((argument) => argument.name)).toContain('p_app_verified_mfa');
    expect(contractFor('auth_complete_password_login').arguments.map((argument) => argument.name)).toContain('p_app_verified_otp_step');
    expect(contractFor('auth_mfa_confirm').arguments.map((argument) => argument.name)).toEqual(['p_session_token_hash', 'p_app_verified_otp_step']);
    expect(contractFor('auth_mfa_enrollment_replace').arguments.map((argument) => argument.name)).toContain('p_secret_package');
    expect(contractFor('auth_mfa_enrollment_read').resultKeys).toContain('secret_package');
    expect(contractFor('auth_mfa_enrollment_read').resultKeys).not.toContain('secret_ciphertext');
    for (const contract of authCutFunctionContracts.filter((candidate) => candidate.name.includes('mfa') || candidate.name === 'auth_complete_password_login')) {
      expect(contract.behavior.join(' ')).toMatch(/application-tier|opaque|database-verified/);
    }
  });

  it('maps every priority consumer surface needed by CUT without implementing cutover now', () => {
    const surfaces = authCutFunctionContracts.flatMap((contract) => contract.consumerSurfaces);
    for (const required of [
      'lib/actions/auth.ts loginAction',
      'lib/auth/session.ts getSessionUser',
      'lib/auth/session.ts revokeCurrentSession',
      'app/select-organization/page.tsx',
      'lib/actions/admin-users.ts acceptInvitationAction',
      'lib/actions/admin-users.ts confirmPasswordResetAction',
      'app/mfa-setup/page.tsx',
      'lib/actions/auth.ts rotateMfaSecretAction',
      'lib/actions/auth.ts confirmMfaAction'
    ]) {
      expect(surfaces).toContain(required);
    }
  });

  it('wires the executable harness through a sanitized evidence-producing runner for every contract function', () => {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { scripts?: Record<string, string> };
    expect(packageJson.scripts?.['test:cut-auth']).toBe('tsx scripts/run-cut-auth-suite.ts');
    const config = fs.readFileSync('vitest.cut.config.mts', 'utf8');
    expect(config).toContain('tests/contracts/**/*.test.ts');
    expect(fs.readFileSync('vitest.config.mts', 'utf8')).not.toContain('tests/contracts/**/*.test.ts');
    const suite = fs.readFileSync('tests/contracts/auth-cut-conformance.test.ts', 'utf8');
    for (const name of expectedFunctionNames) expect(suite).toContain(`public.${name}(`);
    expect(suite).toContain('forbiddenAuthOutputKeys');
    expect(suite).toContain('expectNoSecretOutput');
  });
});
