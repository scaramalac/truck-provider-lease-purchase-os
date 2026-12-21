import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const ls = (tree, exts) => execSync(`git ls-files ${tree}`, { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean).filter((file) => fs.existsSync(file) && exts.some((ext) => file.endsWith(ext)));
const codeFiles = [...ls('app',['.ts','.tsx','.js','.mts','.json']),...ls('lib',['.ts','.tsx','.js','.mts','.json']),...ls('db',['.sql','.json']),...ls('scripts',['.ts','.mts','.js','.mjs','.json']),...ls('tests',['.ts','.tsx','.js','.mts','.json'])];
const legalFiles = ls('legal-package',['.html','.md','.txt','.json','.diff']);
const implementationFiles = [...new Set([...codeFiles,...legalFiles])];
const docFiles = ls('docs',['.md','.csv','.txt']);

const acceptanceNeedles = [
 'baseline consolidation','hybrid authority','canonical authority model','inventory submissions/PRs/migrations','dependency graph','migration replay','independent CI','blocker register','integrated baseline','exact baseline SHA','independent 3-model','three-model/worker','independent LP/managed-OO/company-fleet','W-2/observed-1099/unknown','managed owner-operator fixture','company-fleet W-2','Connect/Data Fabric','Truth/Financial','Opportunity/Portfolio','Autonomous Control/Risk','Outcome/Value','Decision/AI','85-90 managed OO','company-truck 1099','no global 1099 default','clean baseline migration','prior tests','no duplicate systems','domain_parties','operating_arrangements','worker_engagements','classification_reviews','asset_arrangements','program_enrollments','dimension_snapshot_projections','DimensionSnapshotResolver','SourceAuthorityRegistry','OperatingArrangementRegistry','WorkerEngagementRegister','AssetArrangementRegistry','canonical domain service catalog','W-2 percentage pay is wages'
];
const adjacentNeedles = [
 '77% contractor-owned trailer','77% standard trailer at $350','77% newer trailer at $400','70% trailer and tires included','A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE','contractor_percent + gross_pool_percent = 100','synthetic-data Next.js/PostgreSQL modular monolith','not a collection of independent microservices','no live Datatruck API connection, write-back, production accounting integration, bank feed','mockOnly: true','productionActivated: false','productionWritebackEnabled: false','externalRecordId','revisionIdentifier','payloadHash','failing closed','820 ILCS 405/212.1','illinois-compliance-structural-addendum','COUNSEL REVIEW REQUIRED','NOT FOR SIGNATURE','indiana-relocation-not-used-illinois-permanent','INDIANA_RELOCATION_NOT_USED','244 SQL migration files','runtime-dynamic exact reconciliation','never canonize a replacement handwritten static array','duplicate numeric IDs','documented legacy z-pair exceptions','pack candidateSha differs from externally supplied expected candidate SHA','authority designation artifact hash mismatch','Inventory submissions/PRs/migrations','base+candidate SHA, dependency graph, migration replay, independent CI, blocker register'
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
 canonicalHybridAuthorityImplementation:[/SourceAuthorityRegistry|source_authority_registry/i,/worker_engagements|WorkerEngagement/i,/operating_arrangements|OperatingArrangement/i],
 canonicalDimensionSnapshotImplementation:[/dimension_snapshot_projections|DimensionSnapshotResolver/i,/materially_incomplete|conflicted|blocked/i],
 independentThreeModelWorkerFixtureImplementation:[/managed_owner_operator/i,/company_fleet/i,/observed_1099|w2/i],
 baselineConsolidationExecutionImplementation:[/baseline consolidation|integrated baseline/i,/prior submissions|dependency graph/i,/exact baseline|candidate sha/i],
 baselineReportingMachinerySurface:[/Inventory submissions\/PRs\/migrations/i,/dependency graph, migration replay, independent CI, blocker register/i],
 legacyLpProgramVocabularySurface:[/A_OWNER/,/B_STANDARD/,/C_NEWER/,/D_INCLUSIVE/],
 legacyFinanceProgramVocabularySurface:[/contractor_owned/,/standard_rental/,/newer_rental/,/all_inclusive/],
 exactLegacyFinancialRegressionSurface:[/66483\.85/,/74283\.85/,/76883\.85/,/89083\.85/],
 integrationSourceEnvelopeSurface:[/externalRecordId/,/revisionIdentifier/,/payloadHash/],
 integrationMockOnlyBoundarySurface:[/mockOnly:\s*true/,/productionActivated:\s*false/,/productionWritebackEnabled:\s*false/],
 migrationDynamicValidationSurface:[/runtime-dynamic exact reconciliation/i,/never canonize a replacement handwritten static array/i],
 exactCandidateValidationSurface:[/pack candidateSha differs from externally supplied expected candidate sha/i,/authority designation artifact hash mismatch/i],
 illinoisLegalControlSurface:[/820 ILCS 405\/212\.1/i,/COUNSEL REVIEW REQUIRED/i,/NOT FOR SIGNATURE/i],
 relocationNotUsedSurface:[/INDIANA_RELOCATION_NOT_USED|indiana-relocation-not-used-illinois-permanent/i]
});
productCo.baselineConsolidationExecutionImplementation=productCo.baselineConsolidationExecutionImplementation.filter((file)=>file!=='scripts/daily-report.mjs');
const docsCo=cooccur(docFiles,{
 docsHybridDomainDesign:[/lease_purchase/i,/managed_owner_operator/i,/company_fleet/i,/observed_1099/i],
 docsCanonicalServiceCatalogDesign:[/PartyDirectory/i,/DimensionSnapshotResolver/i,/SourceAuthorityRegistry/i],
 docsImplementationPlanGates:[/authorizes no implementation/i,/decision gate before code/i],
 docsVerificationMatrix:[/W-2 pay routed into contractor settlement/i,/Two-tenant identical-external-ID test/i,/Effective-dated split/i],
 docsEngineInterfaceDesign:[/Connect\/Data Fabric/i,/Truth\/Financial/i,/Outcome\/Value/i,/Decision\/AI/i],
 docsNoDuplicateSystemBoundary:[/not a collection of independent microservices/i,/write-back/i]
});
const expectedSurfaces={
 legacyLpRegressionSurfaces:[
  ['lib/finance/engine.ts',['77% contractor-owned trailer','77% standard trailer at $350','77% newer trailer at $400','70% trailer and tires included','INDIANA_RELOCATION_NOT_USED']],
  ['tests/unit/financial-engine.test.ts',['preserves canonical per-program profitability baselines','66483.85','74283.85','76883.85','89083.85','gates Indiana relocation economics as not used']],
  ['db/migrations/0001_foundation.sql',['create table program_options',"code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE')",'check (contractor_percent + gross_pool_percent = 100)','business configuration terms are immutable']],
  ['legal-package/documents/driver-facing-total-cost-disclosure.html',['A contractor-owned, no rent / B standard rental $350/week / C newer-model rental $400/week / D all-inclusive trailer program at 70% contractor share']],
  ['legal-package/documents/part-376-schedule-a-operating-cost-allocation.html',['77% under Option A/B/C / 70% under Option D','49 CFR 376.12(g)']],
  ['lib/contracts/rendering.ts',['compensation.selected_program_percent','program.selected_option','Governing law input']]
 ],
 illinoisLegalAndRelocationSurfaces:[
  ['legal-package/documents/illinois-compliance-structural-addendum.html',['820 ILCS 405/212.1','COUNSEL REVIEW REQUIRED','NOT FOR SIGNATURE']],
  ['legal-package/document-inventory.json',['illinois-compliance-structural-addendum','Illinois Compliance and Structural Addendum','COUNSEL REVIEW REQUIRED']],
  ['docs/PHASE11_LEGAL_RESEARCH_REGISTER.md',['Illinois Secretary of State ELT program','820 ILCS 405/212.1','Worker classification under Illinois and Indiana law']],
  ['lib/actions/supplemental.ts',['relocation-not-used-illinois-permanent']],
  ['lib/actions/launch-gates.ts',['indiana-relocation-not-used-illinois-permanent']]
 ],
 integrationAndMonolithBoundarySurfaces:[
  ['docs/ARCHITECTURE-CURRENT-STATE.md',['synthetic-data Next.js/PostgreSQL modular monolith','not a collection of independent microservices','no live Datatruck API connection, write-back, production accounting integration, bank feed','244 SQL migration files']],
  ['lib/integrations/contracts.ts',['IntegrationRecordEnvelope','externalRecordId','revisionIdentifier','payloadHash','mockOnly']],
  ['lib/integrations/csv.ts',['integrationIdentityKey','payloadHash','controlTotals','failing closed']],
  ['lib/integrations/mock-providers.ts',['mockOnly: true','productionActivated: false','productionWritebackEnabled: false']]
 ],
 baselineValidationMachinerySurfaces:[
  ['scripts/daily-report.mjs',['Inventory submissions/PRs/migrations','base+candidate SHA, dependency graph, migration replay, independent CI, blocker register']],
  ['scripts/sync-migration-list.mjs',['never canonize a replacement handwritten static array','runtime-dynamic exact reconciliation','duplicate numeric IDs','documented legacy z-pair exceptions']],
  ['tests/unit/database-foundation.test.ts',["readdirSync('db/migrations')",".filter((file) => file.endsWith('.sql')).sort()"]],
  ['lib/integrated-validation-gate.ts',['pack candidateSha differs from externally supplied expected candidate SHA','pack candidateTreeHash differs from externally supplied expected candidate tree hash','authority designation artifact hash mismatch','independent recomputation']],
  ['tests/unit/integrated-validation-gate.test.ts',['positive control: fully valid pack evaluates pass with zero findings','negative: probe executed at wrong candidate SHA fails closed','negative: externally expected candidate SHA mismatch fails closed']]
 ],
 hybridDesignOnlySurfaces:[
  ['docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md',['Binding posture:** design-only','lease_purchase','managed_owner_operator','company_fleet','observed_1099','No global 1099 default','W-2 percentage pay is wages','Connect/Data Fabric','Truth/Financial','Outcome/Value Ledger','Decision/AI']],
  ['docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md',['this plan authorizes no implementation by itself','Decision gate before code','W-2 pay routed into contractor settlement','Two-tenant identical-external-ID test','Effective-dated split','Legacy LP regression','G1 exit cannot be claimed']]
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
 limitation:'static literal/regex scan on a Windows development host only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; scripts/daily-report hits are reporting machinery, not CO15 baseline-consolidation execution; DB/live/browser/provider behavior not executed; non-certifying under the CTO Linux pivot',
 scanned:{implementationFileCount:implementationFiles.length,implementationCooccurrenceFileCount:coFiles.length,legalPackageAggregateExcludedFromCooccurrence:implementationFiles.includes('legal-package/documents-data.json'),codeFileCount:codeFiles.length,legalPackageTextAssetCount:legalFiles.length,docsFileCount:docFiles.length},
 co15AcceptanceNeedleHitCounts:{implementation:productScan.counts,docs:docsScan.counts},
 co15AcceptanceNeedleHitFiles:{implementation:productScan.hits,docs:docsScan.hits},
 adjacentControlNeedleHitCounts:{implementation:productAdjacent.counts,docs:docsAdjacent.counts},
 adjacentControlNeedleHitFiles:{implementation:productAdjacent.hits,docs:docsAdjacent.hits},
 cooccurrenceFiles:{implementation:productCo,docs:docsCo},
 expectedSurfaces:surfaceResults,
 summary:{
  implementationAcceptanceLiteralTotalHits:sum(productScan.counts),docsAcceptanceLiteralTotalHits:sum(docsScan.counts),implementationAdjacentLiteralTotalHits:sum(productAdjacent.counts),docsAdjacentLiteralTotalHits:sum(docsAdjacent.counts),missingExpectedSurfaceNeedleCount:missing.length,missingExpectedSurfaceNeedles:missing,
  implementationCanonicalHybridAuthorityImplementationCount:productCo.canonicalHybridAuthorityImplementation.length,
  implementationCanonicalDimensionSnapshotImplementationCount:productCo.canonicalDimensionSnapshotImplementation.length,
  implementationIndependentThreeModelWorkerFixtureImplementationCount:productCo.independentThreeModelWorkerFixtureImplementation.length,
  implementationBaselineConsolidationExecutionImplementationCount:productCo.baselineConsolidationExecutionImplementation.length,
  implementationBaselineReportingMachinerySurfaceCount:productCo.baselineReportingMachinerySurface.length,
  implementationLegacyLpProgramVocabularySurfaceCount:productCo.legacyLpProgramVocabularySurface.length,
  implementationLegacyFinanceProgramVocabularySurfaceCount:productCo.legacyFinanceProgramVocabularySurface.length,
  implementationExactLegacyFinancialRegressionSurfaceCount:productCo.exactLegacyFinancialRegressionSurface.length,
  implementationIntegrationSourceEnvelopeSurfaceCount:productCo.integrationSourceEnvelopeSurface.length,
  implementationIntegrationMockOnlyBoundarySurfaceCount:productCo.integrationMockOnlyBoundarySurface.length,
  implementationMigrationDynamicValidationSurfaceCount:productCo.migrationDynamicValidationSurface.length,
  implementationExactCandidateValidationSurfaceCount:productCo.exactCandidateValidationSurface.length,
  implementationIllinoisLegalControlSurfaceCount:productCo.illinoisLegalControlSurface.length,
  implementationRelocationNotUsedSurfaceCount:productCo.relocationNotUsedSurface.length,
  docsHybridDomainDesignCount:docsCo.docsHybridDomainDesign.length,
  docsCanonicalServiceCatalogDesignCount:docsCo.docsCanonicalServiceCatalogDesign.length,
  docsImplementationPlanGatesCount:docsCo.docsImplementationPlanGates.length,
  docsVerificationMatrixCount:docsCo.docsVerificationMatrix.length,
  docsEngineInterfaceDesignCount:docsCo.docsEngineInterfaceDesign.length,
  docsNoDuplicateSystemBoundaryCount:docsCo.docsNoDuplicateSystemBoundary.length
 }
};
result.pass=missing.length===0;
fs.mkdirSync('lane-evidence/dana/probe-output',{recursive:true});
fs.writeFileSync('lane-evidence/dana/probe-output/co15-baseline-authority-static.json',`${JSON.stringify(result,null,2)}\n`);
console.log(JSON.stringify({status:'written',output:'lane-evidence/dana/probe-output/co15-baseline-authority-static.json',pass:result.pass,implementationAcceptanceLiteralTotalHits:result.summary.implementationAcceptanceLiteralTotalHits,implementationFiles:implementationFiles.length,docsFiles:docFiles.length}));
