// Shared fixture helper: creates the canonical H-0 artifacts (contractor financing election
// + transaction-scoped TP-LP-048 matrix) that generation now requires. Rows are complete and
// counsel-approved so the matrix is non-blocking; tests that need blocking states construct
// their own rows instead of using this helper.

import type { PoolClient } from 'pg';
import { persistFinancingElection } from '@/lib/contracts/election-persistence';
import { persistMatrixArtifact } from '@/lib/contracts/matrix-persistence';
import type { FinancingStructure } from '@/lib/contracts/financing-election';
import type { MatrixRow } from '@/lib/contracts/related-party-matrix';

export function canonicalMatrixRows(providerLegalName: string): MatrixRow[] {
  const base = {
    ownershipPercentType: [] as MatrixRow['ownershipPercentType'],
    officerDirectorManagerOverlap: false,
    financingSupport: false,
    guaranteesGivenOrReceived: false,
    familyProxyNomineeRelationship: false,
    decisionIndependenceFacts: 'Leasing, pricing, credit, and disposition decisions are directed by the carrier; documented in synthetic governance minutes.',
    evidenceSource: 'synthetic governance minutes and operating agreements',
    evidenceDate: '2026-12-01',
    evidenceReference: 'GOV-MIN-SYNTH-1',
    counselReviewStatus: 'approved_with_controls' as const
  };
  return [
    {
      ...base,
      legalName: 'Truck Provider LLC',
      role: 'carrier',
      ownershipPercentType: []
    },
    {
      ...base,
      legalName: 'Equipment Group LLC',
      role: 'equipment financing provider',
      officerDirectorManagerOverlap: true,
      financingSupport: true,
      ownershipPercentType: [{ entityLegalName: 'Equipment Group LLC', ownershipPercentBasisPoints: 10000, ownershipType: 'membership interest' }],
      decisionIndependenceFacts: 'Equipment Group shares common ownership with the carrier in the synthetic fixture; independence is never asserted. Leasing decisions documented as carrier-directed.'
    },
    {
      ...base,
      legalName: providerLegalName,
      role: 'equipment lessor or financing provider',
      ownershipPercentType: []
    }
  ];
}

export async function createCanonicalFinancingArtifacts(
  db: PoolClient,
  input: {
    organizationId: string;
    contractInstanceId: string;
    contractorId: string;
    actorUserId: string;
    structure: FinancingStructure;
    providerLegalName: string;
    providerAddress?: string;
    providerEmail?: string;
  }
) {
  const election = await persistFinancingElection(db, {
    organizationId: input.organizationId,
    content: {
      artifactType: 'tp_lp_040_financing_election',
      artifactTemplateVersion: 'tp-lp-040-financing-election-v1',
      contractInstanceId: input.contractInstanceId,
      contractorId: input.contractorId,
      tractorEquipmentUnitId: null,
      trailerEquipmentUnitId: null,
      structure: input.structure,
      providerLegalName: input.structure === 'contractor_owned' ? null : input.providerLegalName,
      providerAddress: input.structure === 'contractor_owned' ? null : (input.providerAddress ?? '100 Synthetic Lane, Indianapolis IN'),
      providerEmail: input.structure === 'contractor_owned' ? null : (input.providerEmail ?? 'lessor@example.invalid'),
      affirmationText: `I affirmatively elect ${input.structure} for this equipment transaction.`,
      affirmedAt: new Date().toISOString(),
      evidenceReference: `ELECT-${input.contractInstanceId.slice(0, 8)}`
    },
    actorUserId: input.actorUserId,
    sessionTokenHash: 'a'.repeat(64)
  });
  const matrix = await persistMatrixArtifact(db, {
    organizationId: input.organizationId,
    contractInstanceId: input.contractInstanceId,
    rows: canonicalMatrixRows(input.providerLegalName),
    createdBy: input.actorUserId
  });
  return { election, matrix };
}
