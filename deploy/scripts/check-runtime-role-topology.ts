import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Client } from 'pg';

export type RuntimeRolePolicyRow = {
  role_name: string;
  actor_class: string;
  lane: string;
  enabled: boolean;
};

export type RuntimeRoleAttributes = {
  rolname: string;
  rolinherit: boolean;
  rolsuper: boolean;
  rolbypassrls: boolean;
  rolcreatedb: boolean;
  rolcreaterole: boolean;
  rolreplication: boolean;
};

export type RuntimeMembershipEdge = {
  member_name: string;
  parent_name: string;
};

export type RuntimeRoleTopologyInput = {
  migrationOwner: string;
  policyRows: RuntimeRolePolicyRow[];
  roleAttributes: RuntimeRoleAttributes[];
  membershipEdges: RuntimeMembershipEdge[];
};

const forbiddenAttributeLabels = [
  ['rolinherit', 'inheritance'],
  ['rolsuper', 'superuser'],
  ['rolbypassrls', 'bypassrls'],
  ['rolcreatedb', 'createdb'],
  ['rolcreaterole', 'createrole'],
  ['rolreplication', 'replication']
] as const;

export function evaluateRuntimeRoleTopology(input: RuntimeRoleTopologyInput): string[] {
  const errors: string[] = [];
  if (!input.migrationOwner) {
    errors.push('migration owner identity is missing');
  }

  const servingRows = input.policyRows.filter((row) => row.enabled && ['request_runtime', 'controlled_system'].includes(row.lane));
  if (servingRows.length === 0) {
    errors.push('runtime_actor_role_policy has no enabled serving/controlled runtime roles');
  }

  const runtimeRoleNames = new Set<string>();
  const attributesByName = new Map(input.roleAttributes.map((row) => [row.rolname, row]));
  for (const row of servingRows) {
    if (!row.role_name.trim()) {
      errors.push(`runtime role policy row for ${row.actor_class}/${row.lane} has a blank role name`);
      continue;
    }
    if (runtimeRoleNames.has(row.role_name)) {
      errors.push(`runtime role ${row.role_name} has duplicate enabled serving/controlled policy rows`);
    }
    runtimeRoleNames.add(row.role_name);
    if (row.role_name === input.migrationOwner) {
      errors.push(`migration owner ${row.role_name} cannot also be a serving/controlled runtime role`);
    }
    const attributes = attributesByName.get(row.role_name);
    if (!attributes) {
      errors.push(`registered runtime role ${row.role_name} does not exist in pg_roles`);
      continue;
    }
    for (const [attribute, label] of forbiddenAttributeLabels) {
      if (attributes[attribute]) {
        errors.push(`registered runtime role ${row.role_name} must not have ${label}`);
      }
    }
  }

  for (const edge of input.membershipEdges) {
    const memberIsRuntime = runtimeRoleNames.has(edge.member_name);
    const parentIsRuntime = runtimeRoleNames.has(edge.parent_name);
    if (memberIsRuntime && edge.parent_name === input.migrationOwner) {
      errors.push(`runtime role ${edge.member_name} is a member of migration owner ${edge.parent_name}`);
    } else if (parentIsRuntime && edge.member_name === input.migrationOwner) {
      errors.push(`migration owner ${edge.member_name} is a member of runtime role ${edge.parent_name}`);
    } else if (memberIsRuntime || parentIsRuntime) {
      errors.push(`runtime role membership edge ${edge.member_name} -> ${edge.parent_name} can transfer actor authority`);
    }
  }

  return errors;
}

async function readTopology(client: Client): Promise<RuntimeRoleTopologyInput> {
  const identity = await client.query<{ current_user: string }>('select current_user');
  const migrationOwner = identity.rows[0]?.current_user ?? '';
  const policy = await client.query<RuntimeRolePolicyRow>(
    `select role_name,actor_class,lane,enabled
       from public.runtime_actor_role_policy
      where enabled
        and lane in ('request_runtime','controlled_system')
      order by role_name`
  );
  const roleNames = [...new Set(policy.rows.map((row) => row.role_name))];
  const roleAttributes = roleNames.length
    ? await client.query<RuntimeRoleAttributes>(
        `select rolname,rolinherit,rolsuper,rolbypassrls,rolcreatedb,rolcreaterole,rolreplication
           from pg_roles
          where rolname = any($1::text[])`,
        [roleNames]
      )
    : { rows: [] as RuntimeRoleAttributes[] };
  const membershipEdges = await client.query<RuntimeMembershipEdge>(
    `select member_role.rolname member_name,parent_role.rolname parent_name
       from pg_auth_members membership
       join pg_roles member_role on member_role.oid=membership.member
       join pg_roles parent_role on parent_role.oid=membership.roleid
      where member_role.rolname = any($1::text[])
         or parent_role.rolname = any($1::text[])
         or member_role.rolname=$2
         or parent_role.rolname=$2`,
    [roleNames, migrationOwner]
  );

  return {
    migrationOwner,
    policyRows: policy.rows,
    roleAttributes: roleAttributes.rows,
    membershipEdges: membershipEdges.rows
  };
}

export async function main() {
  const migrationDatabaseUrl = process.env.MIGRATION_DATABASE_URL?.trim();
  if (!migrationDatabaseUrl) {
    throw new Error('MIGRATION_DATABASE_URL is required for runtime role topology validation');
  }
  const client = new Client({ connectionString: migrationDatabaseUrl });
  await client.connect();
  try {
    const topology = await readTopology(client);
    const errors = evaluateRuntimeRoleTopology(topology);
    if (errors.length) {
      throw new Error(`runtime role topology validation failed:\n- ${errors.join('\n- ')}`);
    }
    const count = topology.policyRows.filter((row) => row.enabled && ['request_runtime', 'controlled_system'].includes(row.lane)).length;
    console.log(`runtime role topology validation passed for ${count} registered actor roles; no secret values were printed`);
  } finally {
    await client.end();
  }
}

const entrypoint = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (entrypoint === import.meta.url) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
