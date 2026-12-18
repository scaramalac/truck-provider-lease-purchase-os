import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, type AncillaryTermsSource } from '../../lib/ancillary/terms';
import {
  calculateAncillaryPortfolio,
  calculateAncillaryServiceEconomics,
  deriveAncillaryUnitPriceCents,
  permitRegressionInput,
  resolveAncillaryPricingMode,
  type AncillaryServiceModelInput
} from '../../lib/finance/ancillary';
import { ancillaryCatalogRowsToScenarioInputs } from '../../lib/finance/catalog-scenario';
import { resolveLegalChecklist } from '../../lib/legal-workflow/rules-engine';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '../../lib/integrations/mock-providers';
import { phase14IntegrationProviders } from '../../lib/integrations/contract-runner';

const sha256 = (buffer: Buffer | string) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });
const rejects = (fn: () => unknown) => { try { fn(); return false; } catch { return true; } };
const serviceInput = (overrides: Partial<AncillaryServiceModelInput> = {}): AncillaryServiceModelInput => ({ ...permitRegressionInput(1, 1), key: overrides.key ?? 'svc', ...overrides });

// 1. Adjacent commercial-revenue truth boundary. This separates internal ancillary
// commercial revenue from pass-through amounts; it is not CO18 net-revenue-vs-GMV machinery.
const passThroughService = calculateAncillaryServiceEconomics({
  key: 'tax_pass_through', name: 'Tax registration pass-through', category: 'tax_registration', fleetSize: 1,
  participationRatePercent: 100, eventsPerTruckPerYear: 1, contractorPriceCents: 4000, actualCostCents: 1000,
  governmentFeeCents: 1200, premiumReimbursementCents: 300, billingFrequency: 'annual', pricingMode: 'fixed_selling_price', legalApprovalStatus: 'approved'
});
const portfolio = calculateAncillaryPortfolio([
  { ...permitRegressionInput(1, 1), key: 'pending_service', legalApprovalStatus: 'pending' },
  { ...permitRegressionInput(1, 1), key: 'approved_service', legalApprovalStatus: 'approved' },
  { ...permitRegressionInput(1, 1), key: 'disabled_service', legalApprovalStatus: 'approved', enabled: false },
  { ...permitRegressionInput(1, 1), key: 'legacy_duplicate', legalApprovalStatus: 'approved', alreadyIncludedInLegacyModel: true }
]);
const migration0222 = lower('db/migrations/0222_pass_through_correction_governance.sql');
const commercialRevenueTruthBoundary = finish({
  passThroughExcludedFromCommercialRevenue: passThroughService.annualPassThroughCents === 1500 && passThroughService.annualCommercialRevenueCents === 2500 && passThroughService.annualCommercialRevenueCents < passThroughService.annualBillableRevenueCents,
  billableReconcilesToCommercialPlusPassThrough: passThroughService.annualBillableRevenueCents - passThroughService.annualPassThroughCents === passThroughService.annualCommercialRevenueCents,
  unapprovedSeparatedFromApproved: portfolio.approvedAnnualNetContributionCents === 24000 && portfolio.unapprovedAnnualNetContributionCents === 24000,
  disabledAndLegacyExcludedFromHeadline: portfolio.totalAnnualNetContributionCents === 24000 && portfolio.services.length === 4,
  passThroughClassificationCannotCarryCommercialRevenue: migration0222.includes('pass-through classified ancillary charges cannot carry commercial, commission, or referral revenue'),
  revenueClassificationImmutable: migration0222.includes('ancillary service revenue classification is immutable') && migration0222.includes('ancillary charge revenue classification snapshot is immutable'),
  chargeClassificationMustSnapshotCatalog: migration0222.includes('ancillary charge revenue classification must snapshot the service catalog classification'),
  adjacentNotGmvNetRevenueSplit: true
});

// 2. Adjacent pricing/package arithmetic. These are ancillary service pricing modes, not
// CO18 tiers, plans, bundles, caps, marketplace SKUs, or customer subscriptions.
const monthly = serviceInput({ billingFrequency: 'monthly', contractorPriceCents: 3000 });
delete monthly.pricingMode;
const usage = serviceInput({ billingFrequency: 'usage', contractorPriceCents: 3000 });
delete usage.pricingMode;
const weekly = serviceInput({ billingFrequency: 'weekly', contractorPriceCents: 3000 });
delete weekly.pricingMode;
const perTransaction = serviceInput({ billingFrequency: 'per_transaction', contractorPriceCents: 3000 });
delete perTransaction.pricingMode;
const fixedPrice = deriveAncillaryUnitPriceCents(serviceInput({ pricingMode: 'fixed_selling_price', contractorPriceCents: 3000 }));
const costPlusFixed = deriveAncillaryUnitPriceCents(serviceInput({ pricingMode: 'cost_plus_fixed_administration_fee', contractorPriceCents: 0, actualCostCents: 1000, fixedAdministrationFeeCents: 700 }));
const costPlusMarkup = deriveAncillaryUnitPriceCents(serviceInput({ pricingMode: 'cost_plus_percentage_markup', contractorPriceCents: 0, actualCostCents: 1000, percentageMarkupPercent: 200 }));
const targetMargin = deriveAncillaryUnitPriceCents(serviceInput({ pricingMode: 'target_gross_margin', contractorPriceCents: 0, actualCostCents: 1000, targetGrossMarginPercent: 50 }));
const passThroughOnly = deriveAncillaryUnitPriceCents(serviceInput({ pricingMode: 'pass_through_only', contractorPriceCents: 0, governmentFeeCents: 250, premiumReimbursementCents: 150 }));
const catalogRows = [{
  service_key: 'approved_monthly', name: 'Approved monthly', category: 'compliance_permit', responsible_entity: 'Truck Provider LLC', legal_approval_status: 'approved', billing_frequency: 'monthly', contractor_price_cents: 3000, actual_cost_cents: 1000
}, {
  service_key: 'mystery_status', name: 'Mystery status', category: 'maintenance', responsible_entity: 'GFS Truck & Trailer Repair LLC', legal_approval_status: 'unexpected', billing_frequency: 'usage', contractor_price_cents: 0, actual_cost_cents: 1000
}, {
  service_key: 'irp_registration_service', name: 'Legacy IRP', category: 'tax_registration', responsible_entity: 'Truck Provider LLC', legal_approval_status: 'approved', billing_frequency: 'annual', contractor_price_cents: 3000, actual_cost_cents: 1000
}];
const catalogBefore = JSON.stringify(catalogRows);
const catalogInputs = ancillaryCatalogRowsToScenarioInputs(catalogRows, 2);
const pricingAndPackagingBoundary = finish({
  monthlyResolvesSubscriptionPricingMode: resolveAncillaryPricingMode(monthly) === 'subscription',
  usageResolvesUsageBasedPricingMode: resolveAncillaryPricingMode(usage) === 'usage_based',
  weeklyResolvesWeeklyRentalPricingMode: resolveAncillaryPricingMode(weekly) === 'weekly_rental',
  perTransactionResolvesPerTransactionPricingMode: resolveAncillaryPricingMode(perTransaction) === 'per_transaction',
  exactDerivedPrices: fixedPrice === 3000 && costPlusFixed === 1700 && costPlusMarkup === 3000 && targetMargin === 2000 && passThroughOnly === 400,
  invalidParticipationRejected: rejects(() => calculateAncillaryServiceEconomics(serviceInput({ participationRatePercent: 101 }))),
  invalidTargetMarginRejected: rejects(() => calculateAncillaryServiceEconomics(serviceInput({ pricingMode: 'target_gross_margin', contractorPriceCents: 0, targetGrossMarginPercent: 100 }))),
  excessiveDiscountRejected: rejects(() => calculateAncillaryServiceEconomics(serviceInput({ discountCreditCents: 3001 }))),
  belowPassThroughRejected: rejects(() => calculateAncillaryServiceEconomics(serviceInput({ contractorPriceCents: 1000, governmentFeeCents: 900, premiumReimbursementCents: 200 }))),
  catalogTransformExact: catalogInputs.length === 3 && catalogInputs[0]?.eventsPerTruckPerYear === 12 && catalogInputs[0]?.legalApprovalStatus === 'approved' && catalogInputs[0]?.fleetSize === 2,
  unknownLegalStatusFailsClosedToPending: catalogInputs[1]?.legalApprovalStatus === 'pending',
  legacyKeyDetected: catalogInputs[2]?.alreadyIncludedInLegacyModel === true,
  responsibleEntityNormalized: catalogInputs[1]?.responsibleEntityKey === 'gfs_maintenance',
  catalogRowsNotMutated: JSON.stringify(catalogRows) === catalogBefore
});

// 3. Adjacent consent/disclosure primitive. Contractor consent is bound to exact disclosed
// ancillary terms; it is not CO18 customer budget consent for commercial entitlements.
const baseTerms: AncillaryTermsSource = {
  serviceId: '00000000-0000-4000-8000-000000000101', serviceKey: 'synthetic_consent_service', name: 'Synthetic Consent Service ü', category: 'compliance_permit', revenueClassification: 'commercial_revenue',
  description: 'Synthetic disclosure “quoted”\nsecond line', thirdPartyProvider: null, inclusionKey: 'legacy_inclusion', contractorDisplayPriceCents: '012300.50', contractorDisplayBillingFrequency: 'monthly', contractorCancellationSummary: 'Synthetic cancellation summary — café',
  priceVersionId: '00000000-0000-4000-8000-000000000102', version: '02', contractorPriceCents: '012300.50', billingFrequency: 'monthly', cancellationProrationMethod: 'pro_rata_daily', termsSummary: 'Synthetic exact terms — café', effectiveFrom: '2026-01-01', effectiveTo: null,
  versionHash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
};
const reversedTerms = Object.fromEntries(Object.entries(baseTerms).reverse()) as AncillaryTermsSource;
const migration0053 = lower('db/migrations/0053_ancillary_revenue_optional_services.sql');
const migration0159 = lower('db/migrations/0159_ancillary_election_consent_evidence.sql');
const migration0170 = lower('db/migrations/0170_ancillary_consent_lifecycle_hardening.sql');
const actionsAncillary = lower('lib/actions/ancillary.ts');
const consentAndElectionEvidenceBoundary = finish({
  exactGoldenDisclosureHash: ancillaryTermsDisclosureHash(baseTerms) === '76a8c3787cb08798cc034c30eeaf4158da3bb252a29a60e0613f28fcc6621933',
  canonicalJsonStableAcrossPropertyOrder: ancillaryTermsCanonicalJson(baseTerms) === ancillaryTermsCanonicalJson(reversedTerms),
  singleFieldMutationChangesHash: ancillaryTermsDisclosureHash(baseTerms) !== ancillaryTermsDisclosureHash({ ...baseTerms, termsSummary: `${baseTerms.termsSummary}x` }),
  payloadNumericCoercionExact: ancillaryTermsPayload(baseTerms).priceVersion.contractorPriceCents === 12300.5 && ancillaryTermsPayload(baseTerms).priceVersion.version === 2,
  oneActiveServiceAndInclusionIndexesExist: migration0053.includes('contractor_service_elections_one_active_service') && migration0053.includes('contractor_service_elections_one_active_inclusion'),
  electionIdentityPricingConsentImmutable: migration0159.includes('ancillary election identity, pricing and consent evidence are immutable') || migration0170.includes('ancillary election identity, pricing and consent evidence are immutable'),
  activeElectionRequiresAffirmativeConsent: migration0159.includes('active ancillary elections require affirmative election') && migration0170.includes('active ancillary elections require affirmative election'),
  exactTermsEvidenceHashRequired: migration0159.includes('active ancillary elections require typed consent evidence for exact disclosed terms') && migration0159.includes('ancillary election consent evidence does not match exact disclosed terms hash'),
  activeServiceMustBeLegallyApproved: migration0159.includes('ancillary election requires an active legally approved service') && migration0170.includes('ancillary election requires an active legally approved service'),
  consentCannotBeReusedAcrossDistinctRequests: migration0170.includes('ancillary consent evidence cannot be reused across distinct election requests'),
  lifecycleTransitionsBounded: migration0170.includes('invalid pending ancillary election transition') && migration0170.includes('invalid active ancillary election transition') && migration0170.includes('terminal ancillary elections cannot transition to another status'),
  serverActionsUseBackendPermissions: (actionsAncillary.match(/requirepermission\(/g) ?? []).length >= 10 && actionsAncillary.includes("requirepermission('ancillary.manage')") && actionsAncillary.includes("requirepermission('ancillary.consent.reconcile')"),
  serviceActivationRequiresLegalEvidence: actionsAncillary.includes('activation-legal-evidence-required') && actionsAncillary.includes("legalstatus !== 'approved'")
});

// 4. Activation/provider/marketplace-adjacent boundary.
const manifest = JSON.parse(text('legal-package/phase11-legal-document-manifest.json'));
const legalFacts = {
  contractorType: 'independent_contractor', contractorEntityType: 'business_entity', driverStructure: 'single_driver', programCode: 'B_STANDARD', jurisdiction: 'Illinois',
  equipmentTransactionPresent: true, equipmentOwnershipStructure: 'equipment_group_financed_tractor', equipmentTransactionType: 'financed_purchase', ownershipPath: 'accelerated_lease_purchase',
  walkawaySelected: false, maintenanceReserveRequired: true, tireReserveRequired: false, securityEscrowRequired: true, optionalServiceSlugs: [], triggerEvents: []
} as const;
const legalResolution = resolveLegalChecklist(manifest, legalFacts);
const fixture = JSON.parse(text('scripts/fixtures/phase14-integration-providers.json')) as MockProviderFixture;
const adapters = phase14IntegrationProviders.map((provider) => createMockIntegrationProviderAdapter(provider, fixture));
const seed = lower('scripts/seed.ts');
const migration0076 = lower('db/migrations/0076_ancillary_pricing_modes.sql');
const activationAndMarketplaceBoundary = finish({
  legalExecutionActivationBlocked: legalResolution.activationBlocked === true && legalResolution.activationBlockReason.includes('production authorization'),
  legalResolutionDeterministic: legalResolution.resolutionHash === resolveLegalChecklist(manifest, legalFacts).resolutionHash,
  seededAncillaryServicesPendingInactiveSynthetic: seed.includes("true,'pending',false") && seed.includes('legal_approval_status,active') && seed.includes('synthetic'),
  seedContainsTransparentPassThroughManagementDecision: seed.includes('government amounts are pass-through and cannot be recognized as profit'),
  ancillaryPricingModesExplicitInSchema: migration0076.includes('fixed_selling_price') && migration0076.includes('pass_through_only') && migration0076.includes('subscription') && migration0076.includes('usage_based') && migration0076.includes('weekly_rental'),
  allProvidersMockOnly: adapters.every((adapter) => adapter.capabilities.mockOnly === true),
  noProviderProductionActivated: adapters.every((adapter) => adapter.capabilities.productionActivated === false),
  noProviderProductionWritebackEnabled: adapters.every((adapter) => adapter.capabilities.productionWritebackEnabled === false),
  adjacentBoundaryNotMarketplaceProof: true
});

// 5. Backend authorization/control-plane adjacency. This is organization/RBAC machinery,
// not commercial entitlement metering.
const migration0225 = lower('db/migrations/0225_auth_control_plane_foundation.sql');
const backendAuthorizationAdjacency = finish({
  sessionPermissionResolverExists: migration0225.includes('create or replace function auth_session_has_permission'),
  permissionOrganizationScoped: migration0225.includes('p_organization_id') && migration0225.includes('organization_memberships') && migration0225.includes('role_permissions'),
  organizationSelectionRequiresMembership: migration0225.includes('create or replace function auth_select_session_organization') && migration0225.includes('auth.organization_selected'),
  controlPlaneTablesCannotUseLegacyMutable: migration0225.includes('control-plane tables must not receive legacy_mutable privilege rows'),
  auditOrganizationScopeMustMatchTransaction: migration0225.includes('audit organization scope does not match transaction organization context'),
  adjacentBackendPermissionNotEntitlement: true
});

// 6. Canonical commercial-entitlement absence control. Passing means the scan is
// non-vacuous and confirms absence; it is not a product pass.
const implementationFiles = execSync('git ls-files app lib db scripts tests', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter((file) => /\.(ts|tsx|mts|js|sql)$/.test(file));
const implementationCorpus = implementationFiles.filter((file) => file !== 'scripts/daily-report.mjs').map((file) => lower(file)).join('\n');
const canonicalNeedles = [
  'single entitlements/usage policy','entitlement policy','entitlements usage','commercial entitlement','usage metering','metered usage','subscription plan','customer subscription',
  'curated marketplace','marketplace','15/35/60/80/90','cumulative tier','premium add-on','premium addon','four bundles','plan unit cap','professional partner economics','external plugin',
  'gross merchandise','gmv','net revenue vs gmv','customer budget','budget consent','upgrade/downgrade','duplicate-success','tier/count/cap/overlap'
];
const canonicalHits = Object.fromEntries(canonicalNeedles.map((needle) => [needle, implementationCorpus.includes(needle)]));
const commercialPathHits = implementationFiles.filter((file) => /entitlement|marketplace|subscription|billing|addon|add-on|bundle|plan-cap|usage-policy/i.test(file));
const commercialTableHits = execSync('git ls-files db/migrations', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean).filter((file) => /create table[\s\S]*(subscription|entitlement|marketplace|usage_meter|usage_event|bundle|addon|add_on)/i.test(text(file)));
const canonicalCommercialAbsence = finish({
  zeroCanonicalCommercialNeedleHitsOutsideReporting: Object.values(canonicalHits).every((hit) => hit === false),
  zeroCommercialImplementationPathHits: commercialPathHits.length === 0,
  zeroCommercialTableMigrationHits: commercialTableHits.length === 0,
  canonicalHits,
  commercialPathHits,
  commercialTableHits,
  scannerCorpusNonVacuous: implementationFiles.length > 500 && implementationCorpus.includes('calculateancillaryportfolio') && implementationCorpus.includes("requirepermission('ancillary.manage')"),
  adjacentAncillaryPricingPresentForContrast: implementationCorpus.includes('pass_through_only') && implementationCorpus.includes('contractor_service_elections_one_active_service')
});

const groups = {
  commercialRevenueTruthBoundary,
  pricingAndPackagingBoundary,
  consentAndElectionEvidenceBoundary,
  activationAndMarketplaceBoundary,
  backendAuthorizationAdjacency,
  canonicalCommercialAbsence
};
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'positive narrow synthetic/pure/static development evidence on a Windows host; proves adjacent ancillary pricing/consent/revenue/backend-permission/non-activation primitives and non-vacuous absence scanning only, not canonical CO18 entitlements/marketplace implementation; DB-backed behavior, live UI/browser behavior, payment/provider behavior, and production activation were not executed; non-certifying under the CTO Linux pivot',
  groups,
  summary: {
    pass: Object.values(groups).every((group) => group.pass),
    groupsPassed: Object.values(groups).filter((group) => group.pass).length,
    groupCount: Object.keys(groups).length,
    controlsPassed: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).filter(([, value]) => value === true).length,
    controlCount: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).length,
    canonicalCo18Overall: 'FAIL — canonical commercial entitlements/usage/marketplace implementation and acceptance evidence absent; adjacent ancillary pricing, consent, revenue-classification, backend-permission, legal-activation, and mock-only boundaries pass only narrow synthetic/pure/static scope'
  }
};
const outputPath = 'lane-evidence/dana/probe-co18-commercial-entitlements-positive-output.json';
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ pass: result.summary.pass, outputPath, outputSha256: sha256(fs.readFileSync(outputPath)), summary: result.summary }, null, 2));
if (!result.summary.pass) process.exit(1);
