import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path) => fs.readFileSync(path, 'utf8');
const normalize = (value) => value.toLowerCase().replace(/\s+/g, ' ');
const hasAll = (source, needles) => {
  const haystack = normalize(source);
  return needles.every((needle) => haystack.includes(normalize(needle)));
};
const controlsPass = (controls) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = (controls) => ({ ...controls, pass: controlsPass(controls) });
const sourceFiles = () => execSync('git ls-files app lib db scripts tests package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

function parseCsvRow(row) {
  const out = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < row.length; index += 1) {
    const char = row[index];
    if (quoted) {
      if (char === '"' && row[index + 1] === '"') {
        current += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      out.push(current);
      current = '';
    } else current += char;
  }
  out.push(current);
  return out;
}

const mdRow = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md').split(/\r?\n/).find((line) => line.startsWith('| Reports/exports |')) ?? '';
const csvRow = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').split(/\r?\n/).find((line) => line.startsWith('P11-036,')) ?? '';
const mdFields = mdRow ? mdRow.split('|').slice(1, -1).map((part) => part.trim()) : [];
const csvFields = parseCsvRow(csvRow);
const traceabilityConsistency = finish({
  phase11AndPhase12RowsPresentExactCurrentLength: Buffer.byteLength(mdRow, 'utf8') === 2325 && Buffer.byteLength(csvRow, 'utf8') === 3465,
  rowHashesMatchClaimedCurrentRows: sha256(Buffer.from(mdRow, 'utf8')) === 'b484dcada615503cb59d5eace7aa1d8a31c3e39d220cfc8331488762fa02c3a8' && sha256(Buffer.from(csvRow, 'utf8')) === '6cebc79aae30233d4dbb2fbbbb319a4e30dc3c19332e941165cb5359f4718ddf',
  matrixCsvImplementationEvidenceStatusEqual: mdFields.length === 4 && csvFields.length === 17 && mdFields[1] === csvFields[3] && mdFields[2] === csvFields[7] && mdFields[3] === csvFields[8],
  csvClassificationPartialAndReleaseCandidateBlockerYes: csvFields[9] === 'Partially implemented' && csvFields[11] === 'yes',
  csvSurfacesAndTestsMatchClaimedInventory: csvFields[5] === '/api/legal-workflows/[report]/[format]; lib/legal-workflow/reports.ts; lib/export-governance.ts; lib/export-evidence.ts' && csvFields[6] === 'tests/unit/legal-reports.test.ts; tests/unit/export-governance.test.ts; tests/unit/export-governance-wiring.test.ts; tests/unit/controlled-export-rate-count.test.ts; tests/unit/secdef-controlled-export-rate-count.test.ts; tests/e2e/legal-workflows.spec.ts',
  csvMigrationsReferenceLegalSchemaRateCountAndAuditParity: csvFields[4] === '0106-0110 legal workflow/reporting schema; 0237 controlled-export rate-count definer; 0036 contractor audit-insert parity',
  csvHonestlyRecordsBoundedAuditPdfAndSimultaneousRateDefects: hasAll(csvFields[12], ['deadline and completeness evidence exports remain missing', 'audit export is bounded', 'pdf exports are row/field-truncated summaries', 'simultaneous requests can both pass pre-generation rate counting'])
});

const route = text('app/api/legal-workflows/[report]/[format]/route.ts');
const guardIndex = route.indexOf('enforceControlledExportGuard({');
const csvGenerationIndex = route.indexOf('legalRowsToCsv(rows)');
const xlsxGenerationIndex = route.indexOf('legalRowsToXlsx(rows');
const pdfGenerationIndex = route.indexOf('legalRowsToPdf(rows');
const rejectionIndex = route.indexOf('!guard.allowed');
const evidenceIndex = route.indexOf('recordExportEvidence(');
const fingerprintIndex = route.indexOf('fingerprintExportContent(bytes)');
const routeAuthGovernanceAndResponse = finish({
  routeUsesExactFourReportEnum: route.includes("z.enum(['inventory','dependency_matrix','readiness','audit'])"),
  routeUsesExactThreeFormatEnum: route.includes("z.enum(['csv','xlsx','pdf'])"),
  unknownReportOrFormatReturns404BeforeAuth: route.indexOf("if (!parsed.success) return NextResponse.json({ error: 'unknown legal export' }, { status: 404 })") >= 0 && route.indexOf('if (!parsed.success)') < route.indexOf("requireManagementContext('legal.evidence.read')"),
  dualManagementPermissionChecksExactAndOrdered: route.indexOf("requireManagementContext('legal.evidence.read')") >= 0 && route.indexOf("requireManagementContext('legal.evidence.read')") < route.indexOf("requireManagementContext('reports.export_scoped')"),
  reportRowsAreOrganizationScopedThroughManagementContext: hasAll(route, ["withDbContext({ actorType: 'management'", 'organizationId: context.organizationId', 'getLegalReportRows(db, context.organizationId, report)']),
  guardUsesActorOrganizationManagementAndOrganizationGrain: hasAll(route, ['organizationId: context.organizationId', 'actorUserId: context.session.userId', "actorType: 'management'", "grain: 'organization'", 'rowCount: rows.length']),
  guardRunsBeforeAllArtifactByteGeneration: guardIndex >= 0 && csvGenerationIndex > guardIndex && xlsxGenerationIndex > guardIndex && pdfGenerationIndex > guardIndex,
  guardRejectionReturnsBeforeGenerationAndEvidence: rejectionIndex > guardIndex && rejectionIndex < csvGenerationIndex && rejectionIndex < xlsxGenerationIndex && rejectionIndex < pdfGenerationIndex && rejectionIndex < evidenceIndex,
  exactBytesComputedBeforeFingerprintAndEvidence: route.indexOf('const bytes =') > pdfGenerationIndex && fingerprintIndex > route.indexOf('const bytes =') && evidenceIndex > route.indexOf('const bytes ='),
  evidenceBindsArtifactFormatPurposeGrainRowsBytesAndHash: hasAll(route, ['artifact: `legal_${report}`', 'format,', 'purpose: exportPurpose', "grain: 'organization'", 'rowCount: rows.length', 'byteLength: bytes.byteLength', 'artifactHash: fingerprintExportContent(bytes)']),
  attachmentFilenameSyntheticAndFormatSpecific: route.includes('const filename = `synthetic-legal-${report}.${format}`') && route.includes('content-disposition') && route.includes('attachment; filename="${filename}"'),
  responseHeadersIncludePrivateNoStoreAndNosniff: route.includes("'cache-control': 'private,no-store'") && route.includes("'x-content-type-options': 'nosniff'"),
  contentTypesExactForCsvXlsxPdf: hasAll(route, ["contentType = 'text/csv'", "contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'", "contentType = 'application/pdf'"])
});

const reports = text('lib/legal-workflow/reports.ts');
const exporters = text('lib/finance/exporters.ts');
const xlsxBody = reports.slice(reports.indexOf('export async function legalRowsToXlsx'), reports.indexOf('export async function legalRowsToPdf'));
const pdfTail = reports.slice(reports.indexOf('if (rows.length > 32)'), reports.indexOf('doc.end();'));
const reportDataAndSerializationSemantics = finish({
  inventoryQueryOrganizationScopedOrderedAndBoundary: hasAll(reports, ['from legal_document_manifest_entries where organization_id=$1 order by document_identifier', "'synthetic nonproduction export; no legal approval represented' boundary"]),
  dependencyQueryOrganizationScopedJoinsAndBoundary: hasAll(reports, ['from legal_document_dependency_rules dr', 'join legal_document_manifest_entries me on me.id=dr.manifest_entry_id and me.organization_id=dr.organization_id', 'left join legal_document_manifest_entries dep on dep.id=dr.depends_on_manifest_entry_id and dep.organization_id=dr.organization_id', 'where dr.organization_id=$1 order by me.document_identifier', "'synthetic nonproduction export; dependency presence does not prove execution readiness' boundary"]),
  readinessQueryIncludesBlockedAndNotApplicableFieldsWithBoundary: hasAll(reports, ['rdi.requirement_status,rdi.state,rdi.execution_blocked', "coalesce(rdi.not_applicable_reason,'') not_applicable_reason", 'where rdi.organization_id=$1 order by c.legal_name', "'synthetic nonproduction export; execution remains blocked unless separately approved by counsel/management/provider controls' boundary"]),
  auditQueryOnlyLegalWorkflowEventsNewest5000AndPayloadExcerpt1000: hasAll(reports, ['from legal_workflow_events e', 'left(e.event_payload::text,1000) event_payload_excerpt', 'where e.organization_id=$1 order by e.created_at desc,e.id desc limit 5000', "'synthetic nonproduction audit export; event presence does not prove legal approval' boundary"]),
  auditQueryDoesNotReadGenericAuditEventsTable: !reports.includes('from audit_events'),
  csvUsesSharedSpreadsheetSafeEscape: reports.includes("const keys = Object.keys(rows[0] ?? { empty_export: '' })") && reports.includes('keys.map(csvEscape)') && exporters.includes("return /^\\s*[=+\\-@]/.test(withoutUnsafeControls) ? `'${withoutUnsafeControls}` : withoutUnsafeControls"),
  csvControlCharactersRemovedBeforeFormulaNeutralization: exporters.includes('raw.replace(/[\\u0000-\\u0008\\u000b\\u000c\\u000e-\\u001f\\u007f]/g, \'\')'),
  xlsxCarriesEveryQueryRowWithoutTruncationAndUsesInlineStrings: reports.includes('const matrix = [keys, ...rows.map((row) => keys.map((key) => row[key]))]') && reports.includes('t="inlineStr"') && !xlsxBody.includes('rows.slice(') && !xlsxBody.includes('keys.slice('),
  xlsxXmlEscapesAndFormulaNeutralizesText: reports.includes('xmlSpreadsheetText(value)') && exporters.includes('export function xmlSpreadsheetText(value: unknown)') && exporters.includes('spreadsheetSafeText(value).replace'),
  pdfSummaryLimitsRowsTo32AndFieldsTo7: reports.includes('for (const row of rows.slice(0, 32))') && reports.includes('keys.slice(0, 7).map'),
  pdfHasExplicitAdditionalRowsOmittedNoticeWhenRowsTruncated: reports.includes("if (rows.length > 32) doc.text('Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.')"),
  pdfHasNoExplicitFieldTruncationNoticeDespiteSevenFieldCap: !/field|column/i.test(pdfTail),
  pdfHasTwoMegabyteOutputSafetyLimit: reports.includes("if (outputBytes > 2 * 1024 * 1024) reject(new Error('legal export PDF exceeded output safety limit'))"),
  pdfCarriesSyntheticNonproductionDisclaimer: hasAll(reports, ['synthetic compliance operations export only', 'not attorney approval', 'legal compliance certification', 'production signature evidence'])
});

const governance = text('lib/export-governance.ts');
const evidence = text('lib/export-evidence.ts');
const audit = text('lib/audit.ts');
const helperStart = audit.indexOf('export async function countActorControlledExportEvents');
const countHelper = audit.slice(helperStart, helperStart + 1800);
const controlledExportGovernanceSurface = finish({
  exactRateLimitsManagement60Per60AndContractor12Per60: governance.includes('management: { windowMinutes: 60, maxExports: 60 }') && governance.includes('contractor: { windowMinutes: 60, maxExports: 12 }'),
  exactScopeCapsAndNoContractorOrganizationGrain: governance.includes('management: { organization: 250000, contractor: 100000, record: 10000 }') && governance.includes('contractor: { contractor: 25000, record: 5000 }'),
  grainForbiddenCheckedBeforeScopeAndRate: governance.indexOf('if (cap === undefined)') < governance.indexOf('if (!Number.isInteger(input.rowCount)') && governance.indexOf('if (!Number.isInteger(input.rowCount)') < governance.indexOf('if (input.rowCount > cap)') && governance.indexOf('if (input.rowCount > cap)') < governance.indexOf('if (input.recentExportCount >= limit.maxExports)'),
  exactDecisionCodesAndStatusesPresent: hasAll(governance, ["code: 'grain_forbidden'", 'status: 403', "code: 'scope_exceeded'", "code: 'rate_limited'", 'status: 429']),
  nonIntegerNegativeRowsFailClosed: governance.includes('if (!Number.isInteger(input.rowCount) || input.rowCount < 0)'),
  countPathUsesGovernedAuditHelperAndNeverSystemDbInGovernanceModule: governance.includes('countActorControlledExportEvents') && !governance.includes('systemDb'),
  countHelperUsesActorRequestRuntimeContextAndPublicQualifiedFunction: countHelper.includes('withDbContext') && countHelper.includes('select public.controlled_export_rate_count_scoped($1,$2,$3) as count') && !countHelper.includes('systemDb'),
  countHelperValidatesWindowPositiveIntegerWithinOneDay: countHelper.includes('!Number.isInteger(input.windowMinutes) || input.windowMinutes <= 0 || input.windowMinutes > 1440'),
  noDirectAuditEventsSelectInCountHelper: !/select[^`]*from audit_events/i.test(countHelper),
  evidenceReferenceRecordsPurposeRowsBytesAndContentFingerprintFlag: hasAll(evidence, ['purpose: input.purpose', 'rowCount: input.rowCount ?? null', 'byteLength: input.byteLength ?? null', "contentFingerprinted: typeof input.artifactHash === 'string'"]),
  evidenceAfterHashUsesExactArtifactHashWhenSupplied: evidence.includes('afterHash: input.artifactHash ?? objectHash(reference)'),
  exportPurposeSanitizesControlWhitespaceAndCaps120: hasAll(evidence, ["replace(/[\\u0000-\\u001f\\u007f]/g, ' ')", "replace(/\\s+/g, ' ')", '.slice(0, 120)', "fallback = 'management_review'"]),
  simultaneousRequestLimitationHonestlyDocumentedInGovernanceModule: hasAll(governance, ['simultaneous requests can both pass the guard', 'documented synthetic-control limitation'])
});

const m0036 = text('db/migrations/0036_contractor_audit_insert.sql');
const m0106 = text('db/migrations/0106_legal_workflow_foundation.sql');
const m0107 = text('db/migrations/0107_legal_workflow_instance_uniqueness.sql');
const m0108 = text('db/migrations/0108_legal_manifest_contractor_read.sql');
const m0109 = text('db/migrations/0109_legal_not_yet_applicable.sql');
const m0110 = text('db/migrations/0110_legal_fact_provenance.sql');
const m0237 = text('db/migrations/0237_controlled_export_rate_count_scoped.sql');
const migrationAndSchemaSurface = finish({
  legalWorkflowFoundationContainsReportTables: hasAll(m0106, ['create table legal_document_manifest_entries', 'create table legal_document_dependency_rules', 'create table legal_workflow_instances', 'create table legal_required_document_instances', 'create table legal_workflow_events']),
  legalSchemaMigrations0107Through0110PresentAndRelevant: m0107.includes('legal_workflow_instances') && m0108.includes('legal_document_manifest_entries') && m0109.includes('not_yet_applicable') && m0110.includes('fact_provenance'),
  contractorAuditSelectDeniedByActorTypePolicy: m0036.includes("app_actor_type() <> 'contractor'") && m0036.includes('create policy audit_events_select_internal on audit_events'),
  contractorAuditInsertScopedToOwnContractor: m0036.includes('create policy audit_events_insert_scoped on audit_events') && m0036.includes('contractor_id = app_current_contractor_id()'),
  migration0237CreatesExactSecurityDefinerFunction: m0237.includes('create or replace function public.controlled_export_rate_count_scoped(') && m0237.includes('security definer') && m0237.includes('set search_path = pg_catalog, public'),
  actorClassDerivedOnlyFromRegisteredRuntimeRole: hasAll(m0237, ['from runtime_actor_role_policy mapping', 'mapping.role_name=session_user', "mapping.lane='request_runtime'", "mapping.actor_class in ('management','contractor')"]),
  unregisteredCredentialRejectedFailClosed: m0237.includes('controlled export rate counting requires a registered management or contractor request-runtime credential'),
  organizationScopeValidatedAgainstTransactionContext: m0237.includes("current_setting('app.organization_id', true)") && m0237.includes('controlled export rate count organization scope does not match transaction organization context'),
  countedActorPinnedToTransactionUserContext: m0237.includes('app_current_user_id() is distinct from p_actor_user_id') && m0237.includes('controlled export rate count actor scope does not match transaction user context'),
  windowPositiveIntegerWithinOneDay: m0237.includes('p_window_minutes <= 0 or p_window_minutes > 1440'),
  countQueryCardinalityOnlyAndDerivedActorClass: hasAll(m0237, ['select count(*)::integer into v_count', 'from audit_events', 'and actor_type=v_actor_class', "and entity_type='controlled_export'", 'return v_count']),
  executeRevokedFromPublicAndPolicyExactlyManagementContractor: m0237.includes('revoke execute on function public.controlled_export_rate_count_scoped(uuid, uuid, integer) from public') && m0237.includes("'public.controlled_export_rate_count_scoped(uuid, uuid, integer)',false,true,true,false,false"),
  privilegesAlignedAtomicallyAndOwnershipValidated: m0237.includes('perform public.align_runtime_privileges(role_row.role_name)') && m0237.includes('controlled export rate count resolver must be a security-definer function owned by migration owner')
});

const legalReportsTest = text('tests/unit/legal-reports.test.ts');
const exportGovernanceTest = text('tests/unit/export-governance.test.ts');
const wiringTest = text('tests/unit/export-governance-wiring.test.ts');
const rateCountTest = text('tests/unit/controlled-export-rate-count.test.ts');
const secdefTest = text('tests/unit/secdef-controlled-export-rate-count.test.ts');
const e2e = text('tests/e2e/legal-workflows.spec.ts');
const testInventoryTruthfulness = finish({
  legalReportsTestCoversExactInventoryDependencyReadinessAuditBoundaries: hasAll(legalReportsTest, ['expect(inventory).toHaveLength(inventoryDocumentCount)', 'expect(dependencies.length).toBeGreaterThan(40)', 'expect(readiness.some((row) => row.execution_blocked === true)).toBe(true)', "expect(readiness.some((row) => row.requirement_status === 'not_yet_applicable')).toBe(true)", 'expect(audit.length).toBeGreaterThan(0)', "expect(audit[0]!.boundary).toContain('does not prove legal approval')"]),
  legalReportsTestCoversFormulaNeutralizationAndArtifactSignatures: hasAll(legalReportsTest, ["expect(csv).toContain('\\'=HYPERLINK'", "expect(xlsx.subarray(0, 2).toString()).toBe('PK')", "expect(pdf.subarray(0, 4).toString()).toBe('%PDF')"]),
  exportGovernanceTestCoversExactFingerprintRateScopeGrainBoundaries: hasAll(exportGovernanceTest, ['content fingerprints are sha256 of the exact exported bytes', "expect(decision.code).toBe('grain_forbidden')", 'row scope caps bind per role and grain with exact boundaries', 'rate limits bind at the role threshold with exact boundaries', "expect(atLimit.code).toBe('rate_limited')", 'non-integer or negative row counts fail closed']),
  wiringTestCoversGuardEvidencePurposeHashOrderingAndExactRouteInventory: hasAll(wiringTest, ['every controlled route references guard, evidence, purpose, and artifact hash', 'guard evaluation is ordered before evidence recording', 'negative control: attachment-serving route enumeration exactly matches the controlled inventory', 'guard evaluation is ordered before artifact byte generation']),
  rateCountTestCoversActorOrganizationWindowLaneAndPgTempProbes: hasAll(rateCountTest, ['management lane counts exactly own in-window controlled_export cardinality', 'actor forging is rejected fail-closed', 'organization scope mismatch is rejected fail-closed', 'anonymous lane is denied execution outright', 'system lane is denied execution', 'contractor lane counts exactly own controlled_export cardinality', 'pg_temp shadow with identical signature cannot affect the public-qualified production call']),
  secdefTestCoversDirectReadParameterTamperPrivilegeAndShadowClasses: hasAll(secdefTest, ['contractor runtime role direct audit_events read is denied or RLS-invisible while rows exist', 'parameter tampering on actor and organization scope axes raises fail-closed', 'window bounds are enforced fail-closed', 'pg_temp shadow with hostile search_path cannot redirect the public-qualified production invocation', 'unregistered or cross-class credentials are rejected']),
  e2eCoversAuthenticatedInventoryCsvEvidenceAndReadinessXlsx: hasAll(e2e, ["await signIn(page, 'synthetic.owner@example.invalid', /dashboard/)", "page.context().request.get('/api/legal-workflows/inventory/csv?purpose=browser%20validation')", 'expect(inventoryCsv.status()).toBe(200)', "action='legal_inventory.csv_exported'", "page.context().request.get('/api/legal-workflows/readiness/xlsx')", 'expect(readinessXlsx.status()).toBe(200)'])
});

const executableTestFiles = sourceFiles().filter((file) => file.startsWith('tests/') && /\.(ts|tsx)$/.test(file) && file !== 'tests/unit/phase12-traceability.test.ts');
const legalApiCallFiles = executableTestFiles.filter((file) => {
  const source = text(file);
  return /(?:request|page\.context\(\)\.request)\.get\(\s*[`'"]\/api\/legal-workflows\//.test(source) || /fetch\(\s*[`'"]\/api\/legal-workflows\//.test(source);
});
const legalApiDenialTestFiles = legalApiCallFiles.filter((file) => {
  const source = text(file);
  return /401|403|unauth|forbidden|permission denied|signout|logged out/.test(source) && /legal-workflows/.test(source);
});
const legalExportSurfaceFiles = sourceFiles().filter((file) => (/^app\/api\//.test(file) || file.startsWith('lib/legal-workflow/') || file.startsWith('lib/export')) && /\.(ts|tsx)$/.test(file));
const completenessExportHits = legalExportSurfaceFiles.filter((file) => {
  const source = text(file).toLowerCase();
  return source.includes('legal_deadlines') || source.includes('deadline') || source.includes('completeness');
});
const simultaneousRateTestFiles = executableTestFiles.filter((file) => {
  const source = text(file);
  return /promise\.all|allsettled|concurrent|simultaneous/.test(source) && /controlled_export_rate_count|enforceControlledExportGuard|countActorControlledExportEvents/.test(source);
});
const pdfCompletenessTestFiles = executableTestFiles.filter((file) => {
  const source = text(file).toLowerCase();
  if (!source.includes('legalrowstopdf') && !source.includes('legal-workflows')) return false;
  return /pdf[^\n]*(complete|all rows|32 rows|7 fields|omitted|truncat)|(complete|all rows|32 rows|7 fields|omitted|truncat)[^\n]*pdf/.test(source);
});
const auditCompletenessBeyondSliceTestFiles = executableTestFiles.filter((file) => {
  const source = text(file).toLowerCase();
  return source.includes('legal-workflow') && source.includes('audit') && /beyond|more than 5000|5001|1001|complete audit|all audit/.test(source);
});
const absenceAndKnownBoundaryClaims = finish({
  boundedScanFindsOnlyOneExecutableLegalApiCallFile: legalApiCallFiles.length === 1 && legalApiCallFiles[0] === 'tests/e2e/legal-workflows.spec.ts',
  noRouteLevelUnauthenticatedOrPermissionDenialTestFoundByBoundedScan: legalApiDenialTestFiles.length === 0,
  deadlineAndCompletenessEvidenceExportsAbsentByBoundedImplementationScan: completenessExportHits.length === 0,
  noPdfCompletenessTestBeyondSummaryBoundaryFoundByBoundedScan: pdfCompletenessTestFiles.length === 0,
  noAuditCompletenessBeyondBoundedSliceTestFoundByBoundedScan: auditCompletenessBeyondSliceTestFiles.length === 0,
  noSimultaneousRequestRateCountTestFoundByBoundedScan: simultaneousRateTestFiles.length === 0,
  matrixHonestlyClassifiesPartialAndRcBlockingDefects: csvFields[9] === 'Partially implemented' && csvFields[11] === 'yes' && csvFields[12].includes('Deadline and completeness evidence exports remain missing')
});

const groups = {
  traceabilityConsistency,
  routeAuthGovernanceAndResponse,
  reportDataAndSerializationSemantics,
  controlledExportGovernanceSurface,
  migrationAndSchemaSurface,
  testInventoryTruthfulness,
  absenceAndKnownBoundaryClaims
};
const allControls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([, value]) => value));
const output = {
  generatedAt: new Date().toISOString(),
  probe: 'probe-co20-reports-exports-delta-positive.mjs',
  rowHashes: {
    mdSha256: sha256(Buffer.from(mdRow, 'utf8')),
    csvSha256: sha256(Buffer.from(csvRow, 'utf8')),
    mdBytes: Buffer.byteLength(mdRow, 'utf8'),
    csvBytes: Buffer.byteLength(csvRow, 'utf8')
  },
  groups,
  diagnostics: {
    legalApiCallFiles,
    legalApiDenialTestFiles,
    completenessExportHits,
    simultaneousRateTestFiles,
    pdfCompletenessTestFiles,
    auditCompletenessBeyondSliceTestFiles,
    scannedFiles: sourceFiles().length
  },
  totals: {
    groupCount: Object.keys(groups).length,
    passingGroups: Object.values(groups).filter((group) => group.pass).length,
    controlCount: allControls.length,
    passingControls: allControls.filter((value) => value === true).length,
    failingControls: Object.entries(groups).flatMap(([groupName, group]) => Object.entries(group).filter(([key, value]) => key !== 'pass' && value === false).map(([key]) => `${groupName}.${key}`))
  },
  pass: Object.values(groups).every((group) => group.pass)
};
fs.writeFileSync('lane-evidence/dana/probe-co20-reports-exports-delta-positive-output.json', `${JSON.stringify(output, null, 2)}\n`);
console.log(JSON.stringify({ pass: output.pass, totals: output.totals, rowHashes: output.rowHashes }, null, 2));
process.exitCode = output.pass ? 0 : 1;
