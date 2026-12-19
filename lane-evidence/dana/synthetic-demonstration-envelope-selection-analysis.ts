import { execSync } from 'node:child_process';
import { selectApplicableContractDocuments } from '../../lib/contracts/document-selection';
import { resolveLegalChecklist, type LegalTransactionFacts, type LegalManifest } from '../../lib/legal-workflow/rules-engine';
import { signatureFixturePayload } from '../../tests/unit/legal-signature-fixture';
import manifest from '../../legal-package/phase11-legal-document-manifest.json';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const payload = signatureFixturePayload({
  contractorLegalName: 'Synthetic Fixture Contractor LLC',
  contractorEmail: 'contractor@example.invalid',
  programCode: 'B_STANDARD',
  contractorPercent: 72,
  carrierPercent: 28,
  weeklyTrailerRentCents: 15000,
  configVersionId: uuid(3),
  configVersion: 'synthetic-config-v1',
  configHash: 'a'.repeat(64),
  tractor: { id: uuid(6), unit_number: 'TR-FIXTURE-001', vin: 'SYNTRACTORFIXTURE01', model_year: 2022, make: 'Synthetic', model: 'Tractor' },
  trailer: { id: uuid(7), unit_number: 'TL-FIXTURE-001', vin: 'SYNTRAILERFIXTURE01', model_year: 2022, make: 'Synthetic', model: 'Trailer' }
});
const selected = selectApplicableContractDocuments(payload, 'B_STANDARD');
const facts: LegalTransactionFacts = {
  contractorType: 'independent_contractor',
  driverStructure: 'single_driver',
  programCode: 'B_STANDARD',
  jurisdiction: 'Illinois',
  equipmentTransactionPresent: true,
  equipmentOwnershipStructure: 'third_party_financed_tractor',
  equipmentFinancingProviderType: 'independent_financing_provider',
  equipmentTransactionType: 'lease_purchase',
  ownershipPath: 'accelerated_lease_purchase',
  walkawaySelected: false,
  maintenanceReserveRequired: true,
  tireReserveRequired: false,
  securityEscrowRequired: true,
  optionalServiceSlugs: [],
  triggerEvents: []
};
const checklist = resolveLegalChecklist(manifest as unknown as LegalManifest, facts);
const selectedSlugs = new Set(selected.map((document) => document.slug));
const prepareCandidates = checklist.documents.filter((item) => selectedSlugs.has(item.slug)
  && ['required','conditionally_required','optional'].includes(item.requiredStatus)
  && ['required','conditional'].includes(item.signatureRequirement)
  && item.electronicSignatureEligibility.startsWith('provisional_eligible'));
const output = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  purpose: 'Static lower-bound analysis of which generated B_STANDARD accelerated-fixture documents satisfy prepareSyntheticSigningPackageAction selection filters.',
  selectedGeneratedDocumentCount: selected.length,
  prepareCandidateCount: prepareCandidates.length,
  prepareCandidates: prepareCandidates.map((item) => ({ documentId: item.documentId, slug: item.slug, requiredStatus: item.requiredStatus, signatureRequirement: item.signatureRequirement, electronicSignatureEligibility: item.electronicSignatureEligibility })),
  conclusion: prepareCandidates.length > 1 ? 'The browser preparation action is not accurately described as a single-document envelope path for this fixture.' : 'Only one candidate under these facts.'
};
console.log(JSON.stringify(output,null,2));
