import { redirect } from 'next/navigation';
import type { PoolClient } from 'pg';

// Terminated and suspended contractors retain read-only portal access to their own records
// (statements, disputes history, agreement evidence) but must not take mutating portal
// actions (elections, disputes, signing, consent). Onboarding contractors keep write access
// because embedded signing is how they execute their contract. Called as the first step
// inside a mutating action's withDbContext so the read is covered by the transaction.
export async function requireWritableContractorStatus(db: PoolClient, organizationId: string, contractorId: string, redirectPath: string) {
  const contractor = await db.query<{ status: string }>(`select status from contractors where organization_id=$1 and id=$2`, [organizationId, contractorId]);
  const status = contractor.rows[0]?.status;
  if (status === undefined || status === 'terminated' || status === 'suspended') redirect(redirectPath);
}
