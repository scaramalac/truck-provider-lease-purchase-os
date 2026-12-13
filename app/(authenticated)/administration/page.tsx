import { randomUUID } from 'node:crypto';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { getSessionTokenHash } from '@/lib/auth/session';
import { InviteUserForm } from '@/components/forms/invite-user-form';
import { ResetRequestForm } from '@/components/forms/reset-request-form';
import { assignUserRoleAction, revokeUserRoleAction, revokeUserSessionsAction } from '@/lib/actions/admin-users';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function AdministrationPage() {
  const context = await requireManagementContext('users.manage');
  const roles = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ code: string; name: string }>('select code,name from roles order by name'));
  const privilegedAssignable = context.permissions.has('users.assign_privileged');
  const assignableRoles = privilegedAssignable ? roles.rows : roles.rows.filter((role) => !['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor','system_administrator'].includes(role.code));
  const membershipData = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const usersResult = await db.query<{ id: string; email: string; full_name: string; status: string; mfa_required: boolean; mfa_enabled: boolean; membership_status: string; roles: string | null }>(`select u.id,u.email,u.full_name,u.status,u.mfa_required,u.mfa_enabled,om.membership_status,string_agg(ur.role_code,', ') roles from organization_memberships om join users u on u.id=om.user_id left join user_roles ur on ur.user_id=u.id and ur.organization_id=om.organization_id and ur.revoked_at is null group by u.id,u.email,u.full_name,u.status,u.mfa_required,u.mfa_enabled,om.membership_status order by u.email`);
    const userRolesResult = await db.query<{ id: string; user_id: string; role_code: string; revoked_at: Date | null }>(`select id,user_id,role_code,revoked_at from user_roles where organization_id=$1 and scope_type='organization' order by granted_at desc`, [context.organizationId]);
    return { users: usersResult.rows, userRoles: userRolesResult.rows };
  });
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');
  const sessionInventory = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ active_session_count: string }>(
    `select * from admin_session_inventory($1,$2)`,
    [sessionTokenHash, context.organizationId]
  ));
  const activeSessionCount = sessionInventory.rows.reduce((sum, row) => sum + Number(row.active_session_count), 0);
  const contractors = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query('select id,legal_name from contractors order by legal_name'));
  const legalEntities = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ legal_name: string; entity_type: string; status: string; independence_evidence_status: string }>('select legal_name,entity_type,status,independence_evidence_status from legal_entities order by legal_name'));
  return <div className="space-y-6">
    <div><Pill tone="blue">Administrative controls</Pill><h1 className="mt-3 text-3xl font-bold">Administration</h1></div>
    <Card title="Invite user"><InviteUserForm roles={assignableRoles} contractors={contractors.rows} idempotencyKey={randomUUID()} /></Card>
    <Card title="Management decision register"><p className="text-sm text-muted">Review and resolve business, legal, financial, and technical decision blockers.</p><a className="mt-3 inline-block text-sm font-semibold text-primary" href="/administration/decisions">Open decision register</a></Card>
    <Card title="Organization and legal entities">
      <p className="mb-3 text-sm text-muted">Organization: <strong>{context.organizationName}</strong>. Equipment ownership/independence evidence remains unverified until approved evidence is recorded.</p>
      <DataTable headers={['Legal entity', 'Type', 'Status', 'Independence evidence']} rows={legalEntities.rows.map((row) => [row.legal_name, row.entity_type, row.status, row.independence_evidence_status])} />
    </Card>
    <Card title="Organization users and roles">
      <DataTable headers={['Email', 'Name', 'Status', 'MFA', 'Membership', 'Roles', 'Session control']} rows={membershipData.users.map((row) => [
        row.email,
        row.full_name,
        row.status,
        row.mfa_enabled ? <Pill key="mfa" tone="green">enabled</Pill> : row.mfa_required ? <Pill key="mfa" tone="amber">required/not enabled</Pill> : 'not required',
        row.membership_status,
        row.roles ?? '—',
        <div key={row.id} className="space-y-2">
          <form action={revokeUserSessionsAction}><input type="hidden" name="userId" value={row.id} /><button className="text-sm text-primary" type="submit">Revoke sessions</button></form>
          <form action={assignUserRoleAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="userId" value={row.id} />
            <select name="roleCode" required>{assignableRoles.filter((role) => role.code !== 'contractor').map((role) => <option key={role.code} value={role.code}>{role.name}</option>)}</select>
            <button className="text-sm text-primary" type="submit">Assign role</button>
          </form>
          {membershipData.userRoles.filter((role) => role.user_id === row.id && !role.revoked_at).map((role) => (
            <form key={role.id} action={revokeUserRoleAction}><input type="hidden" name="userRoleId" value={role.id} /><button className="text-sm text-primary" type="submit">Revoke {role.role_code}</button></form>
          ))}
        </div>
      ])} />
    </Card>
    <Card title="Password reset"><ResetRequestForm administrative idempotencyKey={randomUUID()} /></Card>
    <Card title="Session status"><p className="text-sm">Active unexpired sessions across the application: <strong>{activeSessionCount}</strong>. Session tokens are stored only as hashes.</p></Card>
  </div>;
}
