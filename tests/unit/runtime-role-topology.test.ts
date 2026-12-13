import { describe, expect, it } from 'vitest';
import { evaluateRuntimeRoleTopology, type RuntimeMembershipEdge, type RuntimeRoleAttributes } from '@/deploy/scripts/check-runtime-role-topology';

const roleNames = ['runtime_management', 'runtime_contractor', 'runtime_anonymous', 'runtime_system'];

function attributes(overrides: Partial<RuntimeRoleAttributes> = {}, overrideRoleName?: string): RuntimeRoleAttributes[] {
  return roleNames.map((rolname) => ({
    rolinherit: false,
    rolsuper: false,
    rolbypassrls: false,
    rolcreatedb: false,
    rolcreaterole: false,
    rolreplication: false,
    ...(rolname === overrideRoleName ? overrides : {}),
    rolname
  }));
}

function topology(edgeRows: RuntimeMembershipEdge[] = [], roleAttributes = attributes()) {
  return {
    migrationOwner: 'migration_owner',
    policyRows: [
      { role_name: 'runtime_management', actor_class: 'management', lane: 'request_runtime', enabled: true },
      { role_name: 'runtime_contractor', actor_class: 'contractor', lane: 'request_runtime', enabled: true },
      { role_name: 'runtime_anonymous', actor_class: 'anonymous', lane: 'request_runtime', enabled: true },
      { role_name: 'runtime_system', actor_class: 'system', lane: 'controlled_system', enabled: true },
      { role_name: 'migration_owner', actor_class: 'system', lane: 'migration', enabled: true }
    ],
    roleAttributes,
    membershipEdges: edgeRows
  };
}

describe('runtime role topology validation', () => {
  it('accepts distinct non-inheriting unprivileged runtime roles without authority-transfer memberships', () => {
    expect(evaluateRuntimeRoleTopology(topology())).toEqual([]);
  });

  it('fails closed when the registry has no enabled serving or controlled roles', () => {
    const input = topology();
    input.policyRows = input.policyRows.filter((row) => row.lane === 'migration');
    expect(evaluateRuntimeRoleTopology(input)).toContain('runtime_actor_role_policy has no enabled serving/controlled runtime roles');
  });

  it.each([
    ['rolinherit', 'inheritance'],
    ['rolsuper', 'superuser'],
    ['rolbypassrls', 'bypassrls'],
    ['rolcreatedb', 'createdb'],
    ['rolcreaterole', 'createrole'],
    ['rolreplication', 'replication']
  ] as const)('rejects runtime roles with forbidden %s capability', (attribute, label) => {
    const input = topology([], attributes({ [attribute]: true }, 'runtime_management'));
    expect(evaluateRuntimeRoleTopology(input)).toContain(`registered runtime role runtime_management must not have ${label}`);
  });

  it('rejects a registered role missing from pg_roles', () => {
    const input = topology([], attributes().filter((row) => row.rolname !== 'runtime_system'));
    expect(evaluateRuntimeRoleTopology(input)).toContain('registered runtime role runtime_system does not exist in pg_roles');
  });

  it.each([
    ['runtime_management', 'runtime_system'],
    ['runtime_system', 'runtime_management']
  ])('rejects membership edge %s -> %s between runtime roles', (memberName, parentName) => {
    expect(evaluateRuntimeRoleTopology(topology([{ member_name: memberName, parent_name: parentName }])))
      .toContain(`runtime role membership edge ${memberName} -> ${parentName} can transfer actor authority`);
  });

  it.each([
    ['runtime_management', 'migration_owner', 'runtime role runtime_management is a member of migration owner migration_owner'],
    ['migration_owner', 'runtime_management', 'migration owner migration_owner is a member of runtime role runtime_management']
  ])('rejects membership edge %s -> %s involving the migration owner', (memberName, parentName, message) => {
    expect(evaluateRuntimeRoleTopology(topology([{ member_name: memberName, parent_name: parentName }]))).toContain(message);
  });

  it.each([
    ['runtime_management', 'reporting_role'],
    ['reporting_role', 'runtime_management']
  ])('rejects runtime authority-transfer membership edge %s -> %s through an unregistered role', (memberName, parentName) => {
    expect(evaluateRuntimeRoleTopology(topology([{ member_name: memberName, parent_name: parentName }])))
      .toContain(`runtime role membership edge ${memberName} -> ${parentName} can transfer actor authority`);
  });

  it('ignores membership edges unrelated to runtime roles and the migration owner', () => {
    expect(evaluateRuntimeRoleTopology(topology([{ member_name: 'reporting_role', parent_name: 'readonly_parent' }]))).toEqual([]);
  });
});
