import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { verifyAuditChainRows, type AuditChainRow } from '@/lib/audit-chain-verify';
import { verifyAuditChain } from '../../scripts/audit-chain-scan';

// R-6 probes — lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md
// Acceptance: verifier re-executes against the live chain on every test run (execution evidence,
// not existence evidence), and a deliberately corrupted intermediate hash makes it fail
// (sensitivity proof). Probe identifier R-6 is stable per the spec.

describe('R-6 audit-chain verifier re-execution (spec item R-6)', () => {
  it('R-6: verifier executes green against the live chain state', async () => {
    const result = await systemDb(async (db) => verifyAuditChain(db));
    expect(result.failures).toEqual([]);
    expect(result.verifiedCount).toBeGreaterThan(0);
  }, 60_000);

  it('R-6 sensitivity: a deliberately corrupted intermediate hash fails verification', async () => {
    // Live-row corruption is impossible by design — insert-time trigger-computed chain hashes,
    // append-only triggers, and force-RLS tripwire policies mean no database session can mutate
    // a chained row. The sensitivity fixture therefore corrupts real chain rows in memory at the
    // verification-input layer: if any corruption ever did reach the verifier (a privileged
    // engine-level path, a restored backup, a replication defect), the verifier must fail loudly.
    const rows = await systemDb(async (db) => db.query<AuditChainRow>(
      `select organization_id::text,contractor_id::text,actor_user_id::text,actor_type,action,entity_type,entity_id::text,before_hash,after_hash,request_id,approval_reference,application_version,business_config_version_id::text,contract_instance_id::text,
              to_char(audit_events.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') created_utc,previous_chain_hash,chain_hash,chain_sequence::text,state.strict_after_sequence::text
         from audit_events
         left join audit_chain_verification_state state on state.organization_key=coalesce(audit_events.organization_id::text,'')
        where chain_hash is not null
        order by coalesce(organization_id::text,''),audit_events.chain_sequence`
    ));
    expect(rows.rows.length).toBeGreaterThan(1);

    const corrupted = rows.rows.map((row, index) =>
      index === 1 ? { ...row, chain_hash: '0'.repeat(64) } : row
    );
    const result = verifyAuditChainRows(corrupted);
    expect(result.failures.length).toBeGreaterThan(0);
    expect(result.failures.join('\n')).toMatch(/chain hash payload mismatch/);

    // negative control: the uncorrupted rows verify green
    const clean = verifyAuditChainRows(rows.rows);
    expect(clean.failures).toEqual([]);
  }, 60_000);
});
