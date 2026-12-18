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
 'L0 observe','L1 notify','L2 recommend/draft','L3 approve-and-execute','L4 preauthorized bounded low-risk execution',
 'canonical versioned recipe registry','recipe registry','recipe_registry','per-action allowlist','approval bound to exact tenant/entity/action payload digest',
'durable state machine','detected → evaluated','approval pending','queued → executing',
 'verified/failed/unknown','reconciled → outcome measured','immutable execution attempt','separate business effect ID and stable idempotency key',
 'transactional outbox','worker leases','unknown external result','manual reconciliation, never blindly retry','dry run does not mutate',
 'provider receipt','read-back where supported','approved compensation plan','irreversible actions are not eligible','organization and recipe kill switch',
 'revoke credentials','stop queued work','mock/csv/sandbox/live capability states','crash-after-send','changed approvals','unsupported provider','invoice duplicate',
 'blocked financial writes','no generic AI tool access','executable user scripts','arbitrary network destinations','entitlement grants recipe availability',
 'never authorization','Autonomous Control/Risk','scoped analytical/internal actions','narrow approved adapters','no live write-back','execution-blocked unless separately approved'
];
const adjacentNeedles = [
 'sha256Canonical','integrationRequestFingerprint','executeIdempotentIntegrationOperation','InMemoryIntegrationIdempotencyStore','runExclusive',
 'integration idempotency key conflict','retryable_failure','permanent_failure','executeIntegrationOperationWithRetry','integrationRetryDelayMs','retryOwnership',
 'mockOnly: true','productionActivated: false','productionWritebackEnabled: false','production_activation_disabled','operation_unsupported',
 'externalRecordId','revisionIdentifier','payloadHash','controlTotals','never writes legal or signature state','never auto-applied',
 'approval_events','evidence_references','approval lifecycle requires a prepared or submitted event first','approval decision requires independent review first',
 'posting or verification requires approval first','requires an actor distinct from the preparer','high-impact approval requires typed evidence',
 'approval.event_duplicate_retry','approval.event_idempotency_conflict','prevent_update_delete','enable row level security','force row level security',
 'typed evidence hash does not match the referenced document','quarantined or suspicious documents cannot satisfy typed evidence','mock integration adapters are restricted to synthetic development fixtures'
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
const docsAdjacent=scan(docFiles,acceptanceNeedles.filter((needle)=>['scoped analytical/internal actions','narrow approved adapters','no live write-back','execution-blocked unless separately approved'].includes(needle)));
const coFiles=implementationFiles.filter((file)=>file!=='legal-package/documents-data.json');
const productCo=cooccur(coFiles,{
 canonicalRecipeRegistryImplementation:[/recipe/i,/registry/i,/autonomy|L4|permitted mode/i],
 canonicalEventEnvelopeImplementation:[/event envelope|event_envelope/i,/occurredAt|occurred_at/i,/dedup|deduplication/i,/lineage/i],
 durableExecutionStateMachineImplementation:[/detected/i,/evaluated/i,/approval pending|approval_pending/i,/executing/i,/reconciled/i,/outcome measured|outcome_measured/i],
 transactionalOutboxWorkerLeaseImplementation:[/transactional outbox|transactional_outbox/i,/worker lease|worker_lease|lease expires|lease_expiry/i],
 killSwitchRevocationImplementation:[/kill switch|kill_switch/i,/revoke credentials|credential revocation/i,/stop queued work|stop_queued_work/i],
 unknownResultRecoveryImplementation:[/unknown external result|unknown_external_result/i,/authoritative source|manual reconciliation/i,/never blindly retry/i],
 approvalDigestBindingImplementation:[/approval/i,/payload digest|payload_digest/i,/source snapshot|source_snapshot/i,/recipient/i,/expiry|expires_at/i,/policy version|policy_version/i],
 dryRunVerificationImplementation:[/dry run|dry_run/i,/does not mutate|no mutation/i,/read-back|provider receipt/i],
 boundedExternalActionAdapterImplementation:[/bounded/i,/external action adapter|action adapter/i,/allowlist/i,/revocation/i],
 genericApprovalSubstrateSurface:[/approval_events/i,/evidence_references/i,/prevent_update_delete/i],
 integrationMockOnlyBoundarySurface:[/mockOnly:\s*true/,/productionActivated:\s*false/,/productionWritebackEnabled:\s*false/],
 integrationIdempotencySurface:[/executeIdempotentIntegrationOperation/,/integration idempotency key conflict|idempotency key conflict/i,/runExclusive/],
 integrationRetryCompositionSurface:[/executeIdempotentIntegrationOperation/,/executeIntegrationOperationWithRetry/],
 integrationRetryOwnershipContractSurface:[/retryOwnership:\s*'application'/],
 integrationReadOnlyReconciliationSurface:[/never auto-applied/i,/controlTotals/,/reconcile/],
 canonicalDigestPrimitiveSurface:[/sha256Canonical/,/stable stringify|canonical/i]
});
const docsCo=cooccur(docFiles,{
 docsNoLiveWritebackBoundary:[/no live/i,/write-back|writeback/i],
 docsModularMonolithBoundary:[/modular monolith/i,/not a collection of independent microservices/i],
 docsExecutionGateBoundary:[/execution-blocked|production activation/i,/approval/i]
});
const expectedSurfaces={
 digestAndIdempotencySurfaces:[
  ['lib/canonical-json.ts',['sha256Canonical']],
  ['lib/integrations/idempotency.ts',['IntegrationIdempotencyStore','runExclusive','integration idempotency key conflict','retryable_failure','developmentOnly']],
  ['tests/unit/integration-provider-contracts.test.ts',['replays identical idempotent operations and rejects key reuse for changed requests','does not memoize retryable failures','serializes concurrent same-key execution']]
 ],
 retryAndProviderBoundarySurfaces:[
  ['lib/integrations/retry.ts',['syntheticIntegrationRetryPolicy','maxAttempts','baseDelayMs','maxDelayMs','backoffMultiplier','shouldRetryIntegrationResult']],
  ['lib/integrations/retry-executor.ts',['executeIntegrationOperationWithRetry','retryAfterMs','Math.min(policy.maxDelayMs']],
  ['lib/integrations/contracts.ts',['mockOnly: true','productionActivated: false','productionWritebackEnabled: false','idempotencyRequired: true','retryOwnership']],
  ['lib/integrations/contracts.ts',['mock integration adapters are restricted to synthetic development fixtures','operation_unsupported','production_activation_disabled']],
  ['lib/integrations/mock-providers.ts',['never auto-applied','never writes legal or signature state']],
  ['tests/unit/integration-provider-contracts.test.ts',['declares mock-only capabilities without production activation or writeback','fails closed outside synthetic development use','rejects operations outside declared capabilities','detects control-total tampering during reconciliation']]
 ],
 genericApprovalEvidenceSubstrateSurfaces:[
  ['db/migrations/0144_evidence_approval_primitives.sql',['create table if not exists evidence_references','create table if not exists approval_events','approval lifecycle requires a prepared or submitted event first','approval decision requires independent review first','posting or verification requires approval first','requires an actor distinct from the preparer','high-impact approval requires typed evidence','prevent_update_delete','enable row level security','force row level security']],
  ['lib/evidence/approval-primitives.ts',['sha256Canonical(payload)','on conflict do nothing','approval.event_duplicate_retry','approval.event_idempotency_conflict','event_payload_hash']],
  ['tests/unit/evidence-approval-primitives.test.ts',['enforces approval lifecycle ordering, actor independence, high-impact evidence, correction lineage, and idempotent retry','treats approval keys as operation-scoped across lifecycle stages']]
 ],
 integrationReconciliationSurfaces:[
  ['lib/integrations/contracts.ts',['IntegrationRecordEnvelope','externalRecordId','revisionIdentifier','payloadHash','IntegrationControlTotals']],
  ['lib/integrations/mock-providers.ts',['never writes legal or signature state','read-only projection','never auto-applied','control totals']],
  ['tests/unit/integration-reconciliation-edge-cases.test.ts',['detects reordered provider events through control-total reconciliation','reports duplicate provider envelopes','requires exact TMS revision','rejects malformed rows']]
 ],
 architectureBoundarySurfaces:[
  ['docs/ARCHITECTURE-CURRENT-STATE.md',['synthetic-data Next.js/PostgreSQL modular monolith','not a collection of independent microservices','no live Datatruck API connection, write-back, production accounting integration, bank feed']],
  ['scripts/validate-integration-contracts.ts',['synthetic','production']],
  ['scripts/fixtures/phase14-integration-providers.json',['syntheticOnly']]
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
 limitation:'static literal/regex scan on a Windows development host only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; adjacent approval/integration hits are generic substrate, not CO16 autonomous runtime; DB/live/browser/provider behavior not executed; non-certifying under the CTO Linux pivot',
 scanned:{implementationFileCount:implementationFiles.length,implementationCooccurrenceFileCount:coFiles.length,legalPackageAggregateExcludedFromCooccurrence:implementationFiles.includes('legal-package/documents-data.json'),codeFileCount:codeFiles.length,legalPackageTextAssetCount:legalFiles.length,docsFileCount:docFiles.length},
 co16AcceptanceNeedleHitCounts:{implementation:productScan.counts,docs:docsScan.counts},
 co16AcceptanceNeedleHitFiles:{implementation:productScan.hits,docs:docsScan.hits},
 adjacentControlNeedleHitCounts:{implementation:productAdjacent.counts,docs:docsAdjacent.counts},
 adjacentControlNeedleHitFiles:{implementation:productAdjacent.hits,docs:docsAdjacent.hits},
 cooccurrenceFiles:{implementation:productCo,docs:docsCo},
 expectedSurfaces:surfaceResults,
 summary:{
  implementationAcceptanceLiteralTotalHits:sum(productScan.counts),docsAcceptanceLiteralTotalHits:sum(docsScan.counts),implementationAdjacentLiteralTotalHits:sum(productAdjacent.counts),docsAdjacentLiteralTotalHits:sum(docsAdjacent.counts),missingExpectedSurfaceNeedleCount:missing.length,missingExpectedSurfaceNeedles:missing,
  implementationCanonicalRecipeRegistryImplementationCount:productCo.canonicalRecipeRegistryImplementation.length,
  implementationCanonicalEventEnvelopeImplementationCount:productCo.canonicalEventEnvelopeImplementation.length,
  implementationDurableExecutionStateMachineImplementationCount:productCo.durableExecutionStateMachineImplementation.length,
  implementationTransactionalOutboxWorkerLeaseImplementationCount:productCo.transactionalOutboxWorkerLeaseImplementation.length,
  implementationKillSwitchRevocationImplementationCount:productCo.killSwitchRevocationImplementation.length,
  implementationUnknownResultRecoveryImplementationCount:productCo.unknownResultRecoveryImplementation.length,
  implementationApprovalDigestBindingImplementationCount:productCo.approvalDigestBindingImplementation.length,
  implementationDryRunVerificationImplementationCount:productCo.dryRunVerificationImplementation.length,
  implementationBoundedExternalActionAdapterImplementationCount:productCo.boundedExternalActionAdapterImplementation.length,
  implementationGenericApprovalSubstrateSurfaceCount:productCo.genericApprovalSubstrateSurface.length,
  implementationIntegrationMockOnlyBoundarySurfaceCount:productCo.integrationMockOnlyBoundarySurface.length,
  implementationIntegrationIdempotencySurfaceCount:productCo.integrationIdempotencySurface.length,
  implementationIntegrationRetryCompositionSurfaceCount:productCo.integrationRetryCompositionSurface.length,
  implementationIntegrationRetryOwnershipContractSurfaceCount:productCo.integrationRetryOwnershipContractSurface.length,
  implementationIntegrationReadOnlyReconciliationSurfaceCount:productCo.integrationReadOnlyReconciliationSurface.length,
  implementationCanonicalDigestPrimitiveSurfaceCount:productCo.canonicalDigestPrimitiveSurface.length,
  docsNoLiveWritebackBoundaryCount:docsCo.docsNoLiveWritebackBoundary.length,
  docsModularMonolithBoundaryCount:docsCo.docsModularMonolithBoundary.length,
  docsExecutionGateBoundaryCount:docsCo.docsExecutionGateBoundary.length
 }
};
result.pass=missing.length===0;
fs.mkdirSync('lane-evidence/dana/probe-output',{recursive:true});
fs.writeFileSync('lane-evidence/dana/probe-output/co16-autonomous-runtime-static.json',`${JSON.stringify(result,null,2)}\n`);
console.log(JSON.stringify({status:'written',output:'lane-evidence/dana/probe-output/co16-autonomous-runtime-static.json',pass:result.pass,implementationAcceptanceLiteralTotalHits:result.summary.implementationAcceptanceLiteralTotalHits,implementationFiles:implementationFiles.length,docsFiles:docFiles.length,missingExpectedSurfaceNeedleCount:missing.length}));
process.exit(result.pass?0:1);
