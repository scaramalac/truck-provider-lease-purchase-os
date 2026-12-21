import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const ls = (tree, exts) => execSync(`git ls-files ${tree}`, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean).filter((file) => fs.existsSync(file) && exts.some((ext) => file.endsWith(ext)));
const codeFiles = [...ls('app',['.ts','.tsx','.js','.mts','.json']),...ls('lib',['.ts','.tsx','.js','.mts','.json']),...ls('db',['.sql','.json']),...ls('scripts',['.ts','.mts','.js','.mjs','.json']),...ls('tests',['.ts','.tsx','.js','.mts','.json'])];
const legalFiles = ls('legal-package',['.html','.md','.txt','.json','.diff']);
const implementationFiles = [...new Set([...codeFiles,...legalFiles])];
const docFiles = ls('docs',['.md','.csv','.txt']);

const acceptanceNeedles = [
 'single entitlements/usage policy','entitlement policy','entitlements usage','commercial entitlement','usage metering','metered usage','subscription plan','customer subscription',
 'curated marketplace','marketplace','15/35/60/80/90','cumulative tier','premium add-on','premium addon','four bundles','plan unit cap','professional partner economics','external plugin',
 'gross merchandise','gmv','net revenue vs gmv','customer budget','budget consent','upgrade/downgrade','duplicate-success','tier/count/cap/overlap',
 'accurate pricing/tier coverage','no mandatory control gated','10 premium add-ons','plan unit caps','separate professional partner economics','correct net revenue vs gmv'
];
const adjacentNeedles = [
 'fixed_selling_price','cost_plus_fixed_administration_fee','cost_plus_percentage_markup','target_gross_margin','authorized_percentage_commission','authorized_fixed_referral_compensation','pass_through_only','subscription','per_mile','usage_based','weekly_rental',
 'calculateAncillaryPortfolio','approvedAnnualNetContributionCents','unapprovedAnnualNetContributionCents','annualPassThroughCents','annualCommercialRevenueCents','contractor charge cannot be below government and premium pass-through amounts',
 'contractor_service_elections_one_active_service','contractor_service_elections_one_active_inclusion','active ancillary elections require affirmative election','active ancillary elections require typed consent evidence','ancillary election requires an active legally approved service','ancillary consent evidence cannot be reused across distinct election requests','invalid pending ancillary election transition','terminal ancillary elections cannot transition to another status',
 'ancillary service revenue classification is immutable','ancillary charge revenue classification snapshot is immutable','pass-through classified ancillary charges cannot carry commercial, commission, or referral revenue','ancillary charge revenue classification must snapshot the service catalog classification',
 'ancillaryTermsDisclosureHash','76a8c3787cb08798cc034c30eeaf4158da3bb252a29a60e0613f28fcc6621933','ancillaryCatalogRowsToScenarioInputs','unknown frequencies as twelve-event pass-throughs','exact legal-status whitelist',
 "requirePermission('ancillary.manage')","requirePermission('ancillary.consent.reconcile')",'activation-legal-evidence-required','auth_session_has_permission','control-plane tables must not receive legacy_mutable privilege rows','audit organization scope does not match transaction organization context',
 'mockOnly: true','productionActivated: false','productionWritebackEnabled: false','legal execution remains blocked pending counsel approval','activationBlocked: true',"true,'pending',false",'government amounts are pass-through and cannot be recognized as profit',
 'Commercial readiness','Entitlements, usage, onboarding, remaining standard recipes, curated marketplace','accurate pricing/tier coverage','payment processing is schema-disabled','duplicate usage retry fails at the monthly limit','commercial activation references are mutable after activation'
];
function scan(files, needles) {
 const counts={}, hits={};
 for (const n of needles) { counts[n]=0; hits[n]=[]; }
 for (const file of files) {
  const text=fs.readFileSync(file,'utf8').toLowerCase();
  for (const n of needles) if (text.includes(n.toLowerCase())) { counts[n]++; hits[n].push(file); }
 }
 return { counts, hits };
}
function cooccur(files, defs) {
 const out={};
 for (const [name,patterns] of Object.entries(defs)) out[name]=files.filter((file)=>{const text=fs.readFileSync(file,'utf8'); return patterns.every((re)=>re.test(text));});
 return out;
}
const productScan=scan(implementationFiles,acceptanceNeedles);
const docsScan=scan(docFiles,acceptanceNeedles);
const productAdjacent=scan(implementationFiles,adjacentNeedles);
const docsAdjacent=scan(docFiles,adjacentNeedles);
const coFiles=implementationFiles.filter((file)=>file!=='legal-package/documents-data.json');
const productCo=cooccur(coFiles,{
 canonicalEntitlementUsagePolicyImplementation:[/entitlement/i,/usage/i,/policy/i,/plan|tier|cap/i],
 commercialMarketplaceImplementation:[/marketplace/i,/curated|external plugin|add.?on|bundle/i,/entitlement|usage|plan/i],
 cumulativeCommercialTierImplementation:[/15/,/35/,/60/,/80/,/90/,/cumulative|tier/i,/entitlement|marketplace|customer subscription/i],
 premiumAddonsBundlesImplementation:[/premium/i,/add.?on/i,/bundle/i,/marketplace|entitlement|plan/i],
 planUnitCapImplementation:[/plan/i,/unit/i,/cap/i,/entitlement|marketplace|customer subscription/i],
 partnerEconomicsImplementation:[/professional/i,/partner/i,/economic|commission|revenue|fee/i,/marketplace|entitlement|commercial/i],
 commercialUpgradeDowngradeImplementation:[/upgrade/i,/downgrade/i,/entitlement|subscription|plan|tier/i],
 netRevenueGmvImplementation:[/net revenue/i,/gmv|gross merchandise/i,/marketplace|commercial/i],
 customerBudgetConsentImplementation:[/customer budget|budget consent|spend budget/i,/consent/i,/entitlement|usage|marketplace|subscription/i],
 subscriptionUsageMeteringImplementation:[/subscription/i,/usage/i,/meter|cap|limit/i,/entitlement|customer subscription|usage metering/i],
 noArbitraryExternalPluginImplementation:[/external plugin/i,/arbitrary/i,/marketplace|plugin/i],
 commercialAcceptanceTestImplementation:[/tier/i,/count/i,/cap/i,/overlap/i,/upgrade/i,/downgrade/i,/duplicate/i,/entitlement|marketplace|customer subscription/i],
 ancillaryPricingRevenueSurface:[/calculateAncillaryPortfolio/,/annualPassThroughCents/,/annualCommercialRevenueCents/],
 ancillaryConsentSchemaSurface:[/active ancillary elections require affirmative election/i,/typed consent evidence/i,/active legally approved service/i],
 ancillaryClassificationGovernanceSurface:[/revenue classification is immutable/i,/pass-through classified ancillary charges cannot carry commercial/i,/snapshot the service catalog classification/i],
 ancillaryBackendPermissionSurface:[/requirePermission\('ancillary\.manage'\)/,/activation-legal-evidence-required/,/withDbContext/],
 authControlPlaneSurface:[/auth_session_has_permission/,/organization_memberships/,/control-plane tables must not receive legacy_mutable privilege rows/i],
 legalActivationBoundarySurface:[/activationBlocked:\s*true/,/legal execution remains blocked pending counsel approval/i],
 mockOnlyProviderBoundarySurface:[/mockOnly:\s*true/,/productionActivated:\s*false/,/productionWritebackEnabled:\s*false/],
 commercialReadinessReportingSurface:[/Commercial readiness/,/Entitlements, usage, onboarding/,/accurate pricing\/tier coverage/]
});
// Reporting/gate vocabulary is evidence of planning/status reporting, not an implementation.
productCo.commercialMarketplaceImplementation=productCo.commercialMarketplaceImplementation.filter((file)=>file!=='scripts/daily-report.mjs');
productCo.canonicalEntitlementUsagePolicyImplementation=productCo.canonicalEntitlementUsagePolicyImplementation.filter((file)=>file!=='scripts/daily-report.mjs');
const docsCo=cooccur(docFiles,{
 docsSaasControlPlaneAssurance:[/saas control-plane/i,/subscription/i,/usage/i,/payment processing is schema-disabled/i],
 docsCommercialLaunchObjective:[/commercial launch/i,/primary objective/i],
 docsCommercialMarketplaceDesign:[/marketplace/i,/entitlement|curated|add.?on|bundle/i],
 docsHybridCommercialTermsDesign:[/commercial\/program terms/i,/configurable proposed terms/i]
});
const expectedSurfaces={
 ancillaryPricingRevenueSurfaces:[
  ['db/migrations/0053_ancillary_revenue_optional_services.sql',['create table ancillary_service_catalog','create table ancillary_service_price_versions','create table contractor_service_elections','contractor_service_elections_one_active_service','contractor_service_elections_one_active_inclusion','commercial_revenue_cents','check (contractor_charge_cents >= government_fee_cents + premium_reimbursement_cents + commercial_revenue_cents)']],
  ['db/migrations/0076_ancillary_pricing_modes.sql',['fixed_selling_price','cost_plus_fixed_administration_fee','cost_plus_percentage_markup','target_gross_margin','pass_through_only','subscription','usage_based','weekly_rental']],
  ['lib/finance/ancillary.ts',['resolveAncillaryPricingMode','deriveAncillaryUnitPriceCents','calculateAncillaryServiceEconomics','calculateAncillaryPortfolio','annualPassThroughCents','annualCommercialRevenueCents','contractor charge cannot be below government and premium pass-through amounts']],
  ['tests/unit/financial-reconciliation.test.ts',['excludes government and premium pass-through amounts from commercial profit','separates unapproved compensation opportunity']],
  ['tests/unit/rob-ancillary-scope-totals.test.ts',['excludes pending and rejected service economics','does not raise program profitability for pending-approval catalog services']]
 ],
 ancillaryConsentEvidenceSurfaces:[
  ['db/migrations/0159_ancillary_election_consent_evidence.sql',['active ancillary elections require affirmative election','active ancillary elections require typed consent evidence for exact disclosed terms','ancillary election consent evidence does not match exact disclosed terms hash','ancillary election requires an active legally approved service']],
  ['db/migrations/0170_ancillary_consent_lifecycle_hardening.sql',['ancillary consent evidence cannot be reused across distinct election requests','invalid pending ancillary election transition','invalid active ancillary election transition','terminal ancillary elections cannot transition to another status']],
  ['db/migrations/0222_pass_through_correction_governance.sql',['ancillary service revenue classification is immutable','ancillary charge revenue classification snapshot is immutable','pass-through classified ancillary charges cannot carry commercial, commission, or referral revenue','ancillary charge revenue classification must snapshot the service catalog classification']],
  ['lib/ancillary/terms.ts',['ancillaryTermsPayload','ancillaryTermsCanonicalJson','ancillaryTermsDisclosureHash']],
  ['tests/unit/ancillary-terms.test.ts',['builds the exact nested payload, canonical JSON, and disclosure hash golden values','detects exact single-field mutations through golden disclosure hashes']],
  ['tests/unit/ancillary-catalog-scenario.test.ts',['pins the exact legal-status whitelist','pins exact legacy-key membership and prefix boundaries']],
  ['tests/unit/rob-ancillary-default-exclude.test.ts',['derives pending for absent legalApprovalStatus','keeps absent-status services out of every portfolio headline total']]
 ],
 backendPermissionAndActivationSurfaces:[
  ['lib/actions/ancillary.ts',["requirePermission('ancillary.manage')","requirePermission('ancillary.consent.reconcile')",'activation-legal-evidence-required','withDbContext']],
  ['db/migrations/0225_auth_control_plane_foundation.sql',['create or replace function auth_session_has_permission','organization_memberships','control-plane tables must not receive legacy_mutable privilege rows','audit organization scope does not match transaction organization context']],
  ['lib/legal-workflow/rules-engine.ts',['activationBlocked: true','legal execution remains blocked pending counsel approval','production authorization']],
  ['lib/integrations/contracts.ts',['mockOnly: true','productionActivated: false','productionWritebackEnabled: false','idempotencyRequired: true']],
  ['tests/unit/integration-provider-contracts.test.ts',['declares mock-only capabilities without production activation or writeback','fails closed outside synthetic development use']],
  ['scripts/seed.ts',["true,'pending',false",'government amounts are pass-through and cannot be recognized as profit']]
 ],
 reportingAndAssuranceSurfaces:[
  ['scripts/daily-report.mjs',['Commercial readiness','Entitlements, usage, onboarding, remaining standard recipes, curated marketplace','accurate pricing/tier coverage','no mandatory control gated']],
  ['docs/INDEPENDENT_ASSURANCE_REGISTER.md',['SaaS control-plane foundation','commercial activation references are mutable after activation','duplicate usage retry fails at the monthly limit','payment processing is schema-disabled']],
  ['docs/future-strata-core-readiness-register.md',['commercial launch is the primary objective']]
 ]
};
const surfaceResults={}, missing=[];
for (const [group,rows] of Object.entries(expectedSurfaces)) {
 surfaceResults[group]=rows.map(([file,needles])=>{
  if (!fs.existsSync(file)) { missing.push(...needles.map((needle)=>({group,file,needle}))); return {file,exists:false,missingNeedles:needles}; }
  const buffer=fs.readFileSync(file), text=buffer.toString('utf8'), lower=text.toLowerCase(), lines=text.split(/\r?\n/);
  const missingNeedles=needles.filter((needle)=>!lower.includes(needle.toLowerCase()));
  const hits={};
  for (const needle of needles.filter((needle)=>!missingNeedles.includes(needle))) hits[needle]=lines.flatMap((line,index)=>line.toLowerCase().includes(needle.toLowerCase())?[index+1]:[]).slice(0,8);
  missing.push(...missingNeedles.map((needle)=>({group,file,needle})));
  return {file,exists:true,sha256:sha256(buffer),bytes:buffer.length,hits,missingNeedles};
 });
}
const sum=(obj)=>Object.values(obj).reduce((a,b)=>a+b,0);
const result={
 generatedUtc:new Date().toISOString(),
 gitHead:execSync('git rev-parse HEAD',{encoding:'utf8'}).trim(),
 limitation:'static literal/regex scan on a Windows development host only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; ancillary subscription pricing vocabulary is not customer SaaS subscription/entitlement metering; docs/reporting hits are design/plan/assurance evidence, not executed implementation evidence; DB/live/browser/payment/provider behavior not executed; non-certifying under the CTO Linux pivot',
 scanned:{implementationFileCount:implementationFiles.length,implementationCooccurrenceFileCount:coFiles.length,legalPackageAggregateExcludedFromCooccurrence:implementationFiles.includes('legal-package/documents-data.json'),codeFileCount:codeFiles.length,legalPackageTextAssetCount:legalFiles.length,docsFileCount:docFiles.length},
 co18AcceptanceNeedleHitCounts:{implementation:productScan.counts,docs:docsScan.counts},
 co18AcceptanceNeedleHitFiles:{implementation:productScan.hits,docs:docsScan.hits},
 adjacentControlNeedleHitCounts:{implementation:productAdjacent.counts,docs:docsAdjacent.counts},
 adjacentControlNeedleHitFiles:{implementation:productAdjacent.hits,docs:docsAdjacent.hits},
 cooccurrenceFiles:{implementation:productCo,docs:docsCo},
 expectedSurfaces:surfaceResults,
 summary:{
  implementationAcceptanceLiteralTotalHits:sum(productScan.counts),docsAcceptanceLiteralTotalHits:sum(docsScan.counts),implementationAdjacentLiteralTotalHits:sum(productAdjacent.counts),docsAdjacentLiteralTotalHits:sum(docsAdjacent.counts),missingExpectedSurfaceNeedleCount:missing.length,missingExpectedSurfaceNeedles:missing,
  implementationCanonicalEntitlementUsagePolicyImplementationCount:productCo.canonicalEntitlementUsagePolicyImplementation.length,
  implementationCommercialMarketplaceImplementationCount:productCo.commercialMarketplaceImplementation.length,
  implementationCumulativeCommercialTierImplementationCount:productCo.cumulativeCommercialTierImplementation.length,
  implementationPremiumAddonsBundlesImplementationCount:productCo.premiumAddonsBundlesImplementation.length,
  implementationPlanUnitCapImplementationCount:productCo.planUnitCapImplementation.length,
  implementationPartnerEconomicsImplementationCount:productCo.partnerEconomicsImplementation.length,
  implementationCommercialUpgradeDowngradeImplementationCount:productCo.commercialUpgradeDowngradeImplementation.length,
  implementationNetRevenueGmvImplementationCount:productCo.netRevenueGmvImplementation.length,
  implementationCustomerBudgetConsentImplementationCount:productCo.customerBudgetConsentImplementation.length,
  implementationSubscriptionUsageMeteringImplementationCount:productCo.subscriptionUsageMeteringImplementation.length,
  implementationNoArbitraryExternalPluginImplementationCount:productCo.noArbitraryExternalPluginImplementation.length,
  implementationCommercialAcceptanceTestImplementationCount:productCo.commercialAcceptanceTestImplementation.length,
  implementationAncillaryPricingRevenueSurfaceCount:productCo.ancillaryPricingRevenueSurface.length,
  implementationAncillaryConsentSchemaSurfaceCount:productCo.ancillaryConsentSchemaSurface.length,
  implementationAncillaryClassificationGovernanceSurfaceCount:productCo.ancillaryClassificationGovernanceSurface.length,
  implementationAncillaryBackendPermissionSurfaceCount:productCo.ancillaryBackendPermissionSurface.length,
  implementationAuthControlPlaneSurfaceCount:productCo.authControlPlaneSurface.length,
  implementationLegalActivationBoundarySurfaceCount:productCo.legalActivationBoundarySurface.length,
  implementationMockOnlyProviderBoundarySurfaceCount:productCo.mockOnlyProviderBoundarySurface.length,
  implementationCommercialReadinessReportingSurfaceCount:productCo.commercialReadinessReportingSurface.length,
  docsSaasControlPlaneAssuranceCount:docsCo.docsSaasControlPlaneAssurance.length,
  docsCommercialLaunchObjectiveCount:docsCo.docsCommercialLaunchObjective.length,
  docsCommercialMarketplaceDesignCount:docsCo.docsCommercialMarketplaceDesign.length,
  docsHybridCommercialTermsDesignCount:docsCo.docsHybridCommercialTermsDesign.length
 }
};
result.pass=missing.length===0;
fs.mkdirSync('lane-evidence/dana/probe-output',{recursive:true});
fs.writeFileSync('lane-evidence/dana/probe-output/co18-commercial-entitlements-static.json',`${JSON.stringify(result,null,2)}\n`);
console.log(JSON.stringify({status:'written',output:'lane-evidence/dana/probe-output/co18-commercial-entitlements-static.json',pass:result.pass,implementationAcceptanceLiteralTotalHits:result.summary.implementationAcceptanceLiteralTotalHits,implementationFiles:implementationFiles.length,docsFiles:docFiles.length,missingExpectedSurfaceNeedleCount:missing.length}));
process.exit(result.pass?0:1);
