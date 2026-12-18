import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { prepareSyntheticSigningPackageAction } from '@/lib/actions/legal-workflow';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';
import { firstOrganization } from './helpers';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  requireContractorContext: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission,
  requireContractorContext: mocks.requireContractorContext
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
  notFound: () => {
    throw new Error('not-found');
  }
}));

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

describe('database-backed signing-readiness canonical evidence verification', () => {
  it('fails closed when the stored package manifest financing-election hash was substituted', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string; email: string; full_name: string }>(`select id,email::text,full_name from users order by created_at limit 1`));
    mocks.requirePermission.mockResolvedValue({
      organizationId,
      session: { userId: user.rows[0]!.id, email: user.rows[0]!.email, fullName: user.rows[0]!.full_name }
    });

    const packageAssembly = await systemDb(async (db) => db.query<{ id: string; manifest: Record<string, unknown> }>(
      `select cpa.id,cpa.manifest
         from contract_package_assemblies cpa
         join contract_generated_documents cgd on cgd.package_assembly_id=cpa.id and cgd.organization_id=cpa.organization_id
        where cpa.organization_id=$1 and cgd.id=$2`,
      [organizationId, fixture.generated_document_id]
    ));
    expect(packageAssembly.rows[0]).toBeTruthy();
    const originalHash = packageAssembly.rows[0]!.manifest.financing_election_artifact_sha256;
    expect(originalHash).toMatch(/^[0-9a-f]{64}$/);
    await systemDb(async (db) => db.query(
      `update contract_package_assemblies
          set manifest=jsonb_set(manifest,'{financing_election_artifact_sha256}',to_jsonb($3::text),false)
        where organization_id=$1 and id=$2`,
      [organizationId, packageAssembly.rows[0]!.id, '0'.repeat(64)]
    ));

    await expect(prepareSyntheticSigningPackageAction(form({
      workflowInstanceId: fixture.workflow_instance_id,
      syntheticReadinessAcknowledgment: 'on'
    }))).rejects.toThrow(`redirect:/legal-workflows/${fixture.workflow_instance_id}?signing_error=canonical-artifact-verification-failed`);

    const signatureRows = await systemDb(async (db) => db.query<{ requests: string; envelopes: string }>(
      `select
         (select count(*) from signature_requests sr where sr.organization_id=$1 and sr.workflow_instance_id=$2)::text requests,
         (select count(*) from signature_envelopes se where se.organization_id=$1 and se.workflow_instance_id=$2)::text envelopes`,
      [organizationId, fixture.workflow_instance_id]
    ));
    expect(signatureRows.rows[0]).toEqual({ requests: '0', envelopes: '0' });
  }, 180_000);
});
