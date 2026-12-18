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
 'canonical versioned recipe registry','recipe registry','recipe_registry','first 20 recipes','registry-driven first 20 recipes',
 'template activation','Control workspace','control workspace','recipe library','recipe builder','positive/negative/replay tests',
 'authorized action and outcome evidence','no UI-only permission','no ui-only permission','link to opportunity/financial APIs',
 'opportunity/financial APIs','permitted mode','rate/cost budget','outcome method','stable benefit/opportunity IDs','benefit/opportunity IDs',
 'L0 observe','L1 notify','L2 recommend/draft','L3 approve-and-execute','L4 preauthorized bounded low-risk execution',
 'customers can lower autonomy','entitlement grants recipe availability','internal safety alerts/mandatory controls',
 'dry run does not mutate','organization and recipe kill switch','transactional outbox','worker leases','unknown external result',
 'mock/csv/sandbox/live capability states','approved compensation plan','irreversible actions are not eligible'
];
const adjacentNeedles = [
 'modeling opportunity','not approved or actual earnings','unapprovedAnnualNetContributionCents','approvedAnnualNetContributionCents',
 'annualPassThroughCents','annualCommercialRevenueCents','alreadyIncludedInLegacyModel','Synthetic drill control only',
 'not operational approval','pilotControlDefinitions','transitionPilotControl','evidence_required','stop_work_blocked',
 'evaluateWavePromotionEligibility','wavePromotionActivationBoundary','wavePromotionEvidenceRequirements','buildSyntheticRolloutExercise',
 'evaluateSyntheticRolloutExercise','evaluateSyntheticRollbackDrill','syntheticRolloutActivationBoundary','rollbackEvidenceRequirements',
 'not pilot authorization','written-pilot-authorization','rollback-management-decision-record','Mandatory stop-work trigger is active',
 'Wave 1 requires four consecutive clean weekly reconciliations','mockOnly: true','productionActivated: false','productionWritebackEnabled: false',
 'legal execution remains blocked pending counsel approval','activationBlocked: true','production activation','activationBoundary'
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
 canonicalRecipeRegistryImplementation:[/recipe/i,/registry/i,/version/i,/permitted mode|autonomy/i],
 firstTwentyRecipeImplementation:[/first 20|twenty/i,/recipe/i,/registry-driven|registry/i],
 recipeTemplateActivationImplementation:[/recipe/i,/template/i,/activation/i,/dry run|dry_run/i],
 controlWorkspaceImplementation:[/control workspace|control-workspace/i,/recipe/i],
 recipePositiveNegativeReplayTestImplementation:[/recipe/i,/positive/i,/negative/i,/replay/i],
 recipeOutcomeEvidenceImplementation:[/recipe/i,/authorized action|authorization/i,/outcome evidence|outcome/i],
 recipeOpportunityFinancialApiImplementation:[/recipe/i,/opportunity/i,/financial/i],
 opportunityPortfolioEngineImplementation:[/opportunity/i,/portfolio/i,/stable benefit|benefit.opportunity id|deduplicate/i],
 outcomeValueLedgerImplementation:[/outcome/i,/value ledger|value_ledger/i,/realized|attribution/i],
 pilotControlEvidenceStateMachineSurface:[/transitionPilotControl/,/evidence_required/,/stop_work_blocked/],
 rolloutRollbackEvidenceSurface:[/buildSyntheticRolloutExercise/,/evaluateSyntheticRollbackDrill/,/rollbackEvidenceRequirements/],
 wavePromotionGatingSurface:[/evaluateWavePromotionEligibility/,/wavePromotionEvidenceRequirements/,/wavePromotionActivationBoundary/],
 financialOpportunityBoundarySurface:[/unapprovedAnnualNetContributionCents/,/approvedAnnualNetContributionCents/,/modeling opportunity/i],
 legalActivationBoundarySurface:[/activationBlocked:\s*true/,/legal execution remains blocked pending counsel approval/i],
 mockOnlyProviderBoundarySurface:[/mockOnly:\s*true/,/productionActivated:\s*false/,/productionWritebackEnabled:\s*false/]
});
productCo.recipeOutcomeEvidenceImplementation=productCo.recipeOutcomeEvidenceImplementation.filter((file)=>file!=='scripts/daily-report.mjs');
productCo.recipeOpportunityFinancialApiImplementation=productCo.recipeOpportunityFinancialApiImplementation.filter((file)=>file!=='scripts/daily-report.mjs');
productCo.recipeReportingMachinerySurface=['scripts/daily-report.mjs'].filter((file)=>fs.existsSync(file)&&/First 20 recipes/.test(fs.readFileSync(file,'utf8')));

const docsCo=cooccur(docFiles,{
 docsHybridOpportunityDesign:[/Opportunity\/Portfolio/i,/stable benefit|opportunity IDs|benefit\/opportunity IDs/i,/dimension snapshot/i],
 docsHybridControlRiskDesign:[/Control\/Risk/i,/L4 automation never overrides/i,/activation blocking/i],
 docsHybridOutcomeDesign:[/Outcome\/Value Ledger/i,/Modeled, observed, attributable, and realized/i],
 docsFirstTwentyReportingOnly:[/First 20 recipes/i,/synthetic authorized actions/i]
});
const expectedSurfaces={
 financialOpportunityBoundarySurfaces:[
  ['lib/finance/ancillary.ts',['calculateAncillaryPortfolio','approvedAnnualNetContributionCents','unapprovedAnnualNetContributionCents','annualPassThroughCents','alreadyIncludedInLegacyModel']],
  ['lib/finance/engine.ts',['unapprovedNetAnnual','approvedNetAnnual','modeling opportunity','not approved or actual earnings']],
  ['tests/unit/financial-reconciliation.test.ts',['separates unapproved compensation opportunity','unapprovedAnnualNetContributionCents','excludes government and premium pass-through amounts']]
 ],
 pilotControlStateMachineSurfaces:[
  ['lib/operations/pilot-operations.ts',['pilotControlDefinitions','transitionPilotControl','evidence_required','stop_work_blocked','Synthetic drill control only','not operational approval']],
  ['tests/unit/operations-pilot-operations.test.ts',['requires every evidence item before completion','fails closed on unknown evidence and premature completion','blocks execution during stop-work','does not let one occurrence completion satisfy another occurrence']]
 ],
 rolloutRollbackSurfaces:[
  ['lib/operations/pilot-rollout.ts',['buildSyntheticRolloutExercise','evaluateSyntheticRolloutExercise','evaluateSyntheticRollbackDrill','rollbackEvidenceRequirements','syntheticRolloutActivationBoundary','not pilot authorization']],
  ['tests/unit/operations-pilot-rollout.test.ts',['builds a deterministic wave 1 rollout and rollback drill plan','requires evidence in dependency order','requires every rollback action before completion','requires a pause or stop decision when mandatory stop-work is active']]
 ],
 wavePromotionSurfaces:[
  ['lib/operations/pilot-operations.ts',['evaluateWavePromotionEligibility','wavePromotionEvidenceRequirements','wavePromotionActivationBoundary','Wave 1 requires four consecutive clean weekly reconciliations','Mandatory stop-work trigger is active']],
  ['tests/unit/operations-pilot-operations.test.ts',['allows wave 1 to wave 2 promotion only with clean reconciliation evidence','returns evidence_required when procedural metrics pass but evidence is absent','blocks population expansion beyond the target wave cap','requires readiness approvals before entering wave 1']]
 ],
 activationBoundarySurfaces:[
  ['lib/legal-workflow/rules-engine.ts',['activationBlocked: true','legal execution remains blocked pending counsel approval','production authorization']],
  ['lib/integrations/contracts.ts',['mockOnly: true','productionActivated: false','productionWritebackEnabled: false','idempotencyRequired: true']],
  ['tests/unit/integration-provider-contracts.test.ts',['declares mock-only capabilities without production activation or writeback','fails closed outside synthetic development use']]
 ],
 designAndReportingOnlySurfaces:[
  ['docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md',['Opportunity/Portfolio','Opportunities segment and deduplicate by dimension snapshot','Overlap keys must include stable benefit/opportunity IDs','Control/Risk','Outcome/Value Ledger']],
  ['docs/future-strata-core-readiness-register.md',['automation recipes live outside generic framework logic','NOT YET PRESENT AS UNIVERSAL ENGINES']],
  ['scripts/daily-report.mjs',['First 20 recipes + reusable execution engine','read-only first and synthetic authorized actions','replay/kill-switch tests']]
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
 limitation:'static literal/regex scan on a Windows development host only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; scripts/daily-report hits are reporting machinery, not recipe implementation; DB/live/browser/provider behavior not executed; non-certifying under the CTO Linux pivot',
 scanned:{implementationFileCount:implementationFiles.length,implementationCooccurrenceFileCount:coFiles.length,legalPackageAggregateExcludedFromCooccurrence:implementationFiles.includes('legal-package/documents-data.json'),codeFileCount:codeFiles.length,legalPackageTextAssetCount:legalFiles.length,docsFileCount:docFiles.length},
 co17AcceptanceNeedleHitCounts:{implementation:productScan.counts,docs:docsScan.counts},
 co17AcceptanceNeedleHitFiles:{implementation:productScan.hits,docs:docsScan.hits},
 adjacentControlNeedleHitCounts:{implementation:productAdjacent.counts,docs:docsAdjacent.counts},
 adjacentControlNeedleHitFiles:{implementation:productAdjacent.hits,docs:docsAdjacent.hits},
 cooccurrenceFiles:{implementation:productCo,docs:docsCo},
 expectedSurfaces:surfaceResults,
 summary:{
  implementationAcceptanceLiteralTotalHits:sum(productScan.counts),docsAcceptanceLiteralTotalHits:sum(docsScan.counts),implementationAdjacentLiteralTotalHits:sum(productAdjacent.counts),docsAdjacentLiteralTotalHits:sum(docsAdjacent.counts),missingExpectedSurfaceNeedleCount:missing.length,missingExpectedSurfaceNeedles:missing,
  implementationCanonicalRecipeRegistryImplementationCount:productCo.canonicalRecipeRegistryImplementation.length,
  implementationFirstTwentyRecipeImplementationCount:productCo.firstTwentyRecipeImplementation.length,
  implementationRecipeTemplateActivationImplementationCount:productCo.recipeTemplateActivationImplementation.length,
  implementationControlWorkspaceImplementationCount:productCo.controlWorkspaceImplementation.length,
  implementationRecipePositiveNegativeReplayTestImplementationCount:productCo.recipePositiveNegativeReplayTestImplementation.length,
  implementationRecipeOutcomeEvidenceImplementationCount:productCo.recipeOutcomeEvidenceImplementation.length,
  implementationRecipeOpportunityFinancialApiImplementationCount:productCo.recipeOpportunityFinancialApiImplementation.length,
  implementationOpportunityPortfolioEngineImplementationCount:productCo.opportunityPortfolioEngineImplementation.length,
  implementationOutcomeValueLedgerImplementationCount:productCo.outcomeValueLedgerImplementation.length,
  implementationRecipeReportingMachinerySurfaceCount:productCo.recipeReportingMachinerySurface.length,
  implementationPilotControlEvidenceStateMachineSurfaceCount:productCo.pilotControlEvidenceStateMachineSurface.length,
  implementationRolloutRollbackEvidenceSurfaceCount:productCo.rolloutRollbackEvidenceSurface.length,
  implementationWavePromotionGatingSurfaceCount:productCo.wavePromotionGatingSurface.length,
  implementationFinancialOpportunityBoundarySurfaceCount:productCo.financialOpportunityBoundarySurface.length,
  implementationLegalActivationBoundarySurfaceCount:productCo.legalActivationBoundarySurface.length,
  implementationMockOnlyProviderBoundarySurfaceCount:productCo.mockOnlyProviderBoundarySurface.length,
  docsHybridOpportunityDesignCount:docsCo.docsHybridOpportunityDesign.length,
  docsHybridControlRiskDesignCount:docsCo.docsHybridControlRiskDesign.length,
  docsHybridOutcomeDesignCount:docsCo.docsHybridOutcomeDesign.length,
  docsFirstTwentyReportingOnlyCount:docsCo.docsFirstTwentyReportingOnly.length
 }
};
result.pass=missing.length===0;
fs.mkdirSync('lane-evidence/dana/probe-output',{recursive:true});
fs.writeFileSync('lane-evidence/dana/probe-output/co17-recipe-library-static.json',`${JSON.stringify(result,null,2)}\n`);
console.log(JSON.stringify({status:'written',output:'lane-evidence/dana/probe-output/co17-recipe-library-static.json',pass:result.pass,implementationAcceptanceLiteralTotalHits:result.summary.implementationAcceptanceLiteralTotalHits,implementationFiles:implementationFiles.length,docsFiles:docFiles.length,missingExpectedSurfaceNeedleCount:missing.length}));
process.exit(result.pass?0:1);
