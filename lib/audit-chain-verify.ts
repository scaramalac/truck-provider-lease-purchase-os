import crypto from 'node:crypto';

export type AuditChainRow = {
  organization_id: string | null;
  contractor_id: string | null;
  actor_user_id: string | null;
  actor_type: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  before_hash: string | null;
  after_hash: string | null;
  request_id: string | null;
  approval_reference: string | null;
  application_version: string | null;
  business_config_version_id: string | null;
  contract_instance_id: string | null;
  created_utc: string;
  previous_chain_hash: string | null;
  chain_hash: string;
  chain_sequence: string;
  strict_after_sequence: string | null;
};

function value(value: string | null) {
  return value ?? '';
}

function canonical(row: AuditChainRow) {
  return [
    row.previous_chain_hash ?? 'genesis',
    value(row.organization_id),
    value(row.contractor_id),
    value(row.actor_user_id),
    row.actor_type,
    row.action,
    row.entity_type,
    value(row.entity_id),
    value(row.before_hash),
    value(row.after_hash),
    value(row.request_id),
    value(row.approval_reference),
    value(row.application_version),
    value(row.business_config_version_id),
    value(row.contract_instance_id),
    row.created_utc
  ].join('|');
}

export type AuditChainVerification = {
  failures: string[];
  verifiedCount: number;
  organizationCount: number;
};

// Pure verification core — row source injectable so sensitivity fixtures can present
// deliberately corrupted chains. (Live-row corruption is impossible by design: insert-time
// trigger-computed hashes, append-only triggers, and force-RLS tripwire policies.)
export function verifyAuditChainRows(rowList: AuditChainRow[]): AuditChainVerification {
  const rows = { rows: rowList };
  const failures: string[] = [];
  const rowsByOrganization = new Map<string, AuditChainRow[]>();
  for (const row of rows.rows) {
    const key = row.organization_id ?? '';
    rowsByOrganization.set(key, [...(rowsByOrganization.get(key) ?? []), row]);
  }
  let verifiedCount = 0;
  for (const [organizationKey, organizationRows] of rowsByOrganization) {
    const byHash = new Map<string, AuditChainRow>();
    const children = new Map<string, AuditChainRow[]>();
    for (const row of organizationRows) {
      if (byHash.has(row.chain_hash)) failures.push(`${organizationKey}/${row.chain_sequence}: duplicate chain hash`);
      byHash.set(row.chain_hash, row);
    }
    for (const row of organizationRows) {
      const key = row.previous_chain_hash ?? 'genesis';
      children.set(key, [...(children.get(key) ?? []), row]);
    }
    const starts = organizationRows.filter((row) => !row.previous_chain_hash || !byHash.has(row.previous_chain_hash));
    if (!starts.length) failures.push(`${organizationKey}: no chain start found`);
    const strictAfterSequence = Number(organizationRows[0]?.strict_after_sequence ?? 1);
    const hasPreStrictRows = organizationRows.some((row) => Number(row.chain_sequence) < strictAfterSequence);
    const strictGenesisRows = organizationRows.filter((row) => !row.previous_chain_hash && Number(row.chain_sequence) >= strictAfterSequence);
    if ((hasPreStrictRows && strictGenesisRows.length > 0) || (!hasPreStrictRows && strictGenesisRows.length > 1)) failures.push(`${organizationKey}: ${strictGenesisRows.length} strict genesis roots indicate a chain fork`);
    const visited = new Set<string>();
    const visit = (start: AuditChainRow) => {
      const stack: AuditChainRow[] = [start];
      while (stack.length) {
        const row = stack.pop()!;
        if (visited.has(row.chain_hash)) {
          failures.push(`${organizationKey}/${row.chain_sequence}: chain cycle or duplicate traversal`);
          continue;
        }
        visited.add(row.chain_hash);
        verifiedCount += 1;
        const expectedHash = crypto.createHash('sha256').update(canonical(row)).digest('hex');
        if (expectedHash !== row.chain_hash) failures.push(`${organizationKey}/${row.chain_sequence}: chain hash payload mismatch`);
        const nextRows = children.get(row.chain_hash) ?? [];
        if (nextRows.length > 1 && Number(row.chain_sequence) >= Number(row.strict_after_sequence ?? 1)) failures.push(`${organizationKey}/${row.chain_sequence}: chain forks into ${nextRows.length} successors`);
        for (const next of nextRows) {
          if (Number(next.chain_sequence) <= Number(row.chain_sequence) && Number(next.chain_sequence) >= Number(next.strict_after_sequence ?? 1)) failures.push(`${organizationKey}/${next.chain_sequence}: chain sequence is not monotonic`);
          stack.push(next);
        }
      }
    };
    for (const row of starts) {
      if (row.previous_chain_hash && !byHash.has(row.previous_chain_hash)) failures.push(`${organizationKey}/${row.chain_sequence}: previous chain hash is missing`);
      visit(row);
    }
    const unvisited = organizationRows.filter((row) => !visited.has(row.chain_hash));
    for (const row of unvisited) failures.push(`${organizationKey}/${row.chain_sequence}: chain row is unreachable from a valid start`);
  }
  return { failures, verifiedCount, organizationCount: rowsByOrganization.size };
}
