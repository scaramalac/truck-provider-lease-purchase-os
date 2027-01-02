import { randomUUID } from 'node:crypto';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { getSessionTokenHash } from '@/lib/auth/session';
import { StepUpForm } from '@/components/step-up-form';
import { InviteUserForm } from '@/components/forms/invite-user-form';
import { ResetRequestForm } from '@/components/forms/reset-request-form';
import { assignUserRoleAction, revokeUserRoleAction, revokeUserSessionsAction } from '@/lib/actions/admin-users';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

type AdministrationConsoleRoleRow = {
  role_row_id: string;
  role_code: string;
  is_revoked: boolean;
};

type AdministrationConsoleUserRow = {
  user_id: string;
  email: string;
  full_name: string;
  status: string;
  mfa_required: boolean;
  mfa_enabled: boolean;
  membership_status: string;
  role_codes: string | null;
  role_rows: AdministrationConsoleRoleRow[];
};

export default async function AdministrationPage({ searchParams }: { searchParams?: Promise<Record<string, string | undefined>> } = {}) {
  const query = (await searchParams) ?? {};
  const context = await requireManagementContext('users.manage');
  const roles = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ code: string; name: string }>('select code,name from roles order by name'));
  const privilegedAssignable = context.permissions.has('users.assign_privileged');
  const assignableRoles = privilegedAssignable ? roles.rows : roles.rows.filter((role) => !['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor','system_administrator'].includes(role.code));
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');
  const membershipData = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<AdministrationConsoleUserRow>(
    `select * from admin_identity_console_projection($1,$2)`,
    [sessionTokenHash, context.organizationId]
  ));
  const sessionInventory = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ active_session_count: string }>(
    `select * from admin_session_inventory($1,$2)`,
    [sessionTokenHash, context.organizationId]
  ));
  const activeSessionCount = sessionInventory.rows.reduce((sum, row) => sum + Number(row.active_session_count), 0);
  const contractors = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query('select id,legal_name from contractors order by legal_name'));
  const legalEntities = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ legal_name: string; entity_type: string; status: string; independence_evidence_status: string }>('select legal_name,entity_type,status,independence_evidence_status from legal_entities order by legal_name'));
  return <div className="space-y-6">
    <div><Pill tone="blue">Administrative controls</Pill><h1 className="mt-3 text-3xl font-bold">Administration</h1></div>
    {query.error === 'privileged-step-up-required' || query.error === 'step-up-invalid' ? <StepUpForm actionClass="administrative_configuration" returnPath="/administration" /> : null}
    {query.error === 'step-up-enrollment-missing' ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">Multifactor enrollment is required before privileged verification.</p> : null}
    {query.step_up ? <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Multifactor verification recorded. You may now retry the privileged action.</p> : null}
    <Card title="Invite user"><InviteUserForm roles={assignableRoles} contractors={contractors.rows} idempotencyKey={randomUUID()} /></Card>
    <Card title="Management decision register"><p className="text-sm text-muted">Review and resolve business, legal, financial, and technical decision blockers.</p><a className="mt-3 inline-block text-sm font-semibold text-primary" href="/administration/decisions">Open decision register</a></Card>
    <Card title="Organization and legal entities">
      <p className="mb-3 text-sm text-muted">Organization: <strong>{context.organizationName}</strong>. Equipment ownership/independence evidence remains unverified until approved evidence is recorded.</p>
      <DataTable headers={['Legal entity', 'Type', 'Status', 'Independence evidence']} rows={legalEntities.rows.map((row) => [row.legal_name, row.entity_type, row.status, row.independence_evidence_status])} />
    </Card>
    <Card title="Organization users and roles">
      <DataTable headers={['Email', 'Name', 'Status', 'MFA', 'Membership', 'Roles', 'Session control']} rows={membershipData.rows.map((row) => [
        row.email,
        row.full_name,
        row.status,
        row.mfa_enabled ? <Pill key="mfa" tone="green">enabled</Pill> : row.mfa_required ? <Pill key="mfa" tone="amber">required/not enabled</Pill> : 'not required',
        row.membership_status,
        row.role_codes ?? '—',
        <div key={row.user_id} className="space-y-2">
          <form action={revokeUserSessionsAction}><input type="hidden" name="userId" value={row.user_id} /><button className="text-sm text-primary" type="submit">Revoke sessions</button></form>
          <form action={assignUserRoleAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="userId" value={row.user_id} />
            <select name="roleCode" aria-label={`Role for ${row.full_name}`} required>{assignableRoles.filter((role) => role.code !== 'contractor').map((role) => <option key={role.code} value={role.code}>{role.name}</option>)}</select>
            <button className="text-sm text-primary" type="submit">Assign role</button>
          </form>
          {row.role_rows.filter((role) => !role.is_revoked).map((role) => (
            <form key={role.role_row_id} action={revokeUserRoleAction}><input type="hidden" name="userRoleId" value={role.role_row_id} /><button className="text-sm text-primary" type="submit">Revoke {role.role_code}</button></form>
          ))}
        </div>
      ])} />
    </Card>
    <Card title="Password reset"><ResetRequestForm administrative idempotencyKey={randomUUID()} /></Card>
    <Card title="Session status"><p className="text-sm">Active unexpired sessions across the application: <strong>{activeSessionCount}</strong>. Session tokens are stored only as hashes.</p></Card>
  </div>;
}
