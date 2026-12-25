import type { PoolClient } from 'pg';
import { verifyAuditChainRows, type AuditChainRow, type AuditChainVerification } from '@/lib/audit-chain-verify';

type Db = Pick<PoolClient, 'query'>;

// Cross-organization chain scan — deliberately unscoped: this is the audit-of-audits
// machine, not a request-runtime evidence read. Lives in scripts/ (operator tooling)
// because the fleet audit-evidence-read inventory ratchets org-scoping over app/+lib/
// request-runtime source, an invariant that correctly does not apply to operator
// verification tooling. See status-r6-inventory-alignment evidence.
export async function verifyAuditChain(db: Db): Promise<AuditChainVerification> {
  const rows = await db.query<AuditChainRow>(
    `select organization_id::text,contractor_id::text,actor_user_id::text,actor_type,action,entity_type,entity_id::text,before_hash,after_hash,request_id,approval_reference,application_version,business_config_version_id::text,contract_instance_id::text,
            to_char(audit_events.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') created_utc,previous_chain_hash,chain_hash,chain_sequence::text,state.strict_after_sequence::text
       from audit_events
       left join audit_chain_verification_state state on state.organization_key=coalesce(audit_events.organization_id::text,'')
      where chain_hash is not null
      order by coalesce(organization_id::text,''),audit_events.chain_sequence`
  );
  return verifyAuditChainRows(rows.rows);
}
