import './load-env';
import { existsSync, readFileSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { databaseUrlsUseDistinctRoles } from '@/lib/migration-identity';
import { buildMigrationManifest, compareMigrationManifestEntries, sha256Text } from '@/lib/migration-manifest';
import { validatePhase12Traceability } from '@/lib/phase12-traceability';
import { assessApplicationRouteCoverage, inventoryApplicationRoutes, summarizeApplicationRouteCoverage } from '@/lib/route-inventory';
import { scanPublicArtifactText, type PublicArtifactScanFinding } from '@/lib/public-artifact-scan';
import { evaluateRequiredCiOutcomeSteps } from '@/lib/release-workflow-outcomes';

type CheckStatus = 'pass' | 'warn' | 'fail';

type AuditCheck = {
  id: string;
  area: string;
  status: CheckStatus;
  summary: string;
  evidence: string;
  remediation?: string | undefined;
};

type ModuleExpectation = {
  module: string;
  route: string;
  tables: string[];
};

const moduleExpectations: ModuleExpectation[] = [
  { module: 'Executive dashboard', route: 'app/(authenticated)/dashboard/page.tsx', tables: ['contractors', 'equipment_units', 'settlement_statements'] },
  { module: 'Contractor management', route: 'app/(authenticated)/contractors/page.tsx', tables: ['contractors', 'contractor_applications'] },
  { module: 'Equipment management', route: 'app/(authenticated)/equipment/page.tsx', tables: ['equipment_units', 'equipment_assignments'] },
  { module: 'Equipment financing', route: 'app/(authenticated)/equipment-financing/page.tsx', tables: ['purchase_schedules', 'purchase_schedule_installments'] },
  { module: 'Profitability simulator', route: 'app/(authenticated)/profitability/page.tsx', tables: ['equipment_financing_portfolio_snapshots'] },
  { module: 'Ancillary services', route: 'app/(authenticated)/ancillary-revenue/page.tsx', tables: ['ancillary_service_catalog', 'contractor_service_elections'] },
  { module: 'Settlements', route: 'app/(authenticated)/settlements/page.tsx', tables: ['settlement_statements', 'settlement_lines'] },
  { module: 'Escrow and reserves', route: 'app/(authenticated)/escrow-reserves/page.tsx', tables: ['escrow_accounts', 'escrow_transactions'] },
  { module: 'Legal document management', route: 'app/(authenticated)/legal-documents/page.tsx', tables: ['legal_document_templates', 'legal_document_versions'] },
  { module: 'Electronic signatures and legal workflows', route: 'app/(authenticated)/legal-workflows/page.tsx', tables: ['legal_document_manifest_entries', 'legal_workflow_instances', 'signature_envelopes'] },
  { module: 'Driver and contractor scorecards', route: 'app/(authenticated)/performance/page.tsx', tables: ['performance_drivers', 'performance_score_snapshots', 'performance_metric_results'] },
  { module: 'Contractor portal', route: 'app/portal/page.tsx', tables: ['contractor_users'] },
  { module: 'Integrations', route: 'app/(authenticated)/integrations/page.tsx', tables: ['integration_connections', 'integration_import_batches'] },
  { module: 'Governance and administration', route: 'app/(authenticated)/administration/page.tsx', tables: ['management_decisions', 'launch_gates'] },
  { module: 'Reporting', route: 'app/(authenticated)/reports/page.tsx', tables: ['kpi_snapshots'] },
  { module: 'User acceptance testing', route: 'app/(authenticated)/uat/page.tsx', tables: ['contractors'] }
];

const rlsRequiredTables = [
  'contractors',
  'contract_instances',
  'settlement_statements',
  'settlement_lines',
  'settlement_floor_deferrals',
  'settlement_floor_deferral_events',
  'escrow_accounts',
  'escrow_transactions',
  'legal_workflow_instances',
  'signature_envelopes',
  'performance_score_snapshots',
  'contractor_service_elections',
  'integration_connections'
];

function check(id: string, area: string, status: CheckStatus, summary: string, evidence: string, remediation?: string): AuditCheck {
  return { id, area, status, summary, evidence, remediation };
}

async function scalar(db: PoolClient, sql: string, params: unknown[] = []): Promise<number> {
  const result = await db.query<{ count: string }>(sql, params);
  return Number(result.rows[0]?.count ?? 0);
}

function commandEvidence(command: string, args: string[]) {
  const startedAt = Date.now();
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 120_000,
    maxBuffer: 512 * 1024 * 1024
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
  return {
    exitCode: result.status ?? (result.error ? 1 : 0),
    durationMs: Date.now() - startedAt,
    output: output.slice(-1200) || '(no output)'
  };
}

async function listFilesRecursive(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listFilesRecursive(fullPath);
    return entry.isFile() ? [fullPath] : [];
  }));
  return nested.flat().sort();
}

type EvidenceDocument = {
  generatedAt?: string;
  failures?: unknown;
  results?: unknown;
};

type EvidenceRead = {
  path: string;
  data: EvidenceDocument | null;
  error: string | null;
  missing: boolean;
};

async function readJsonEvidence(filePaths: string[]): Promise<EvidenceRead> {
  for (const filePath of filePaths) {
    if (!existsSync(filePath)) continue;
    try {
      const parsed = JSON.parse(await readFile(filePath, 'utf8')) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('evidence root is not an object');
      return { path: filePath, data: parsed as EvidenceDocument, error: null, missing: false };
    } catch (error) {
      return { path: filePath, data: null, error: error instanceof Error ? error.message : 'unparseable evidence', missing: false };
    }
  }
  return { path: filePaths[0]!, data: null, error: null, missing: true };
}

function gitValue(args: string[]) {
  try {
    return execFileSync('git', args, { encoding: 'utf8' }).trim();
  } catch {
    return 'unavailable';
  }
}

type CiEvidenceContext = {
  repository?: string | undefined;
  checkoutSha?: string | undefined;
  ref?: string | undefined;
  workflow?: string | undefined;
  job?: string | undefined;
  runId?: string | undefined;
  runNumber?: string | undefined;
  runAttempt?: string | undefined;
  eventName?: string | undefined;
  actor?: string | undefined;
  runUrl?: string | undefined;
  stepOutcomes: Record<string, string>;
};

function parseStepOutcomes() {
  const capturedPath = '.release-evidence/workflow-step-outcomes.json';
  const raw = process.env.WORKFLOW_STEP_OUTCOMES || (process.env.GITHUB_RUN_ID && existsSync(capturedPath) ? readFileSync(capturedPath, 'utf8') : undefined);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, { outcome?: string; conclusion?: string }>;
    return Object.fromEntries(Object.entries(parsed).map(([key, value]) => [key, value.outcome ?? value.conclusion ?? 'unknown']));
  } catch {
    return { unparseable: 'unparseable' };
  }
}

function ciEvidenceContext(): CiEvidenceContext {
  const repository = process.env.GITHUB_REPOSITORY;
  const runId = process.env.GITHUB_RUN_ID;
  const runAttempt = process.env.GITHUB_RUN_ATTEMPT;
  const serverUrl = process.env.GITHUB_SERVER_URL ?? 'https://github.com';
  return {
    repository,
    checkoutSha: process.env.CHECKOUT_SHA ?? process.env.GITHUB_SHA,
    ref: process.env.GITHUB_REF,
    workflow: process.env.GITHUB_WORKFLOW,
    job: process.env.GITHUB_JOB,
    runId,
    runNumber: process.env.GITHUB_RUN_NUMBER,
    runAttempt,
    eventName: process.env.GITHUB_EVENT_NAME,
    actor: process.env.GITHUB_ACTOR,
    runUrl: repository && runId ? `${serverUrl}/${repository}/actions/runs/${runId}${runAttempt ? `/attempts/${runAttempt}` : ''}` : undefined,
    stepOutcomes: parseStepOutcomes()
  };
}

function databaseIdentity(envName: string) {
  const raw = process.env[envName];
  if (!raw) return 'unset';
  try {
    const url = new URL(raw);
    return `${url.username}@${url.host}${url.pathname}`;
  } catch {
    return 'unparseable';
  }
}

async function publicArtifactInputPaths() {
  const paths = [
    '.simulation-evidence/synthetic-lifecycle-evidence.json',
    '.performance-evidence/performance-smoke.json',
    '.release-evidence/workflow-step-outcomes.json',
    '.release-evidence/migration-list-sync-manifest.json',
    '.release-evidence/auth-cut-results.json',
    '.release-evidence/integration-contracts.json',
    '.runtime-conformance/current/scratch-run-summary.json',
    '.runtime-conformance/current/positive-runtime-conformance.json',
    '.runtime-conformance/current/negative-control-no-forced-rls.json',
    '.gate-c-evidence/gate-c-report.json',
    '.gate-c-evidence/gate-c-summary.json',
    '.frontend-performance/frontend-performance.json',
    '.deployment-attestation/request-server-environment.json'
  ].filter((filePath) => existsSync(filePath));
  try {
    for (const file of (await readdir('.backup-evidence')).sort()) {
      if (file.endsWith('-evidence.json')) paths.push(path.join('.backup-evidence', file));
    }
  } catch {
    // Backup evidence is optional in local validation; CI uploads it separately when present.
  }
  return paths;
}

function renderMarkdown(report: {
  generatedAt: string;
  gitCommit: string;
  gitBranch: string;
  statusCounts: Record<CheckStatus, number>;
  checks: AuditCheck[];
  traceabilityCounts: Record<string, number>;
  ci: CiEvidenceContext;
  migrationManifestSha256: string;
}) {
  const lines = [
    '# Phase 12 integrated release-candidate audit',
    '',
    `Generated: ${report.generatedAt}`,
    `Branch: \`${report.gitBranch}\``,
    `Source commit when generated: \`${report.gitCommit}\``,
    `CI checkout SHA: \`${report.ci.checkoutSha ?? 'not-ci'}\``,
    `Workflow run: ${report.ci.runUrl ?? 'not-ci'}`,
    `Migration manifest canonical SHA-256: \`${report.migrationManifestSha256}\``,
    '',
    'This is synthetic-development evidence only. It is not production authorization, legal approval, accounting approval, live-provider evidence or management acceptance.',
    '',
    '## Status summary',
    '',
    `- Pass: ${report.statusCounts.pass}`,
    `- Warning: ${report.statusCounts.warn}`,
    `- Fail: ${report.statusCounts.fail}`,
    '',
    '## Requirements traceability classification',
    ''
  ];
  for (const [classification, count] of Object.entries(report.traceabilityCounts).sort(([left], [right]) => left.localeCompare(right))) {
    lines.push(`- ${classification}: ${count}`);
  }
  lines.push('', '## Checks', '', '| Status | Area | Check | Summary | Evidence | Remediation |', '|---|---|---|---|---|---|');
  for (const item of report.checks) {
    const escapeCell = (value: string) => value.replace(/\|/g, '\\|').replace(/\n/g, '<br>');
    lines.push(`| ${item.status} | ${escapeCell(item.area)} | ${escapeCell(item.id)} | ${escapeCell(item.summary)} | ${escapeCell(item.evidence)} | ${escapeCell(item.remediation ?? '')} |`);
  }
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const checks: AuditCheck[] = [];
  const gitCommit = gitValue(['rev-parse', 'HEAD']);
  const gitBranch = gitValue(['branch', '--show-current']);
  const ci = ciEvidenceContext();
  if (process.env.WORKFLOW_STEP_OUTCOMES) {
    await mkdir('.release-evidence', { recursive: true });
    await writeFile('.release-evidence/workflow-step-outcomes.json', `${process.env.WORKFLOW_STEP_OUTCOMES}\n`, 'utf8');
  }
  const migrationFilenames = (await readdir('db/migrations')).filter((file) => file.endsWith('.sql')).sort();
  const migrationFiles = await Promise.all(migrationFilenames.map(async (filename) => ({
    filename,
    contents: await readFile(path.join('db/migrations', filename), 'utf8')
  })));
  const migrationManifest = buildMigrationManifest(migrationFiles, gitCommit);
  const migrationHazards = migrationManifest.hazards;

  const checkoutBindingStatus: CheckStatus = !ci.checkoutSha ? 'warn' : ci.checkoutSha === gitCommit ? 'pass' : 'fail';
  checks.push(check(
    'EVID-001',
    'Evidence integrity',
    checkoutBindingStatus,
    checkoutBindingStatus === 'pass'
      ? 'Evidence is bound to the exact CI checkout SHA'
      : checkoutBindingStatus === 'fail'
        ? 'CI checkout SHA does not match the audited git HEAD'
        : 'CI-unavailable local evidence lacks an exact checkout-SHA binding',
    `gitHead=${gitCommit}; githubSha=${ci.checkoutSha ?? 'unset'}; run=${ci.runUrl ?? 'not-ci'}`,
    checkoutBindingStatus === 'fail' ? 'Re-run the workflow on the exact intended checkout; do not use this artifact as release evidence.' : undefined
  ));

  const { outcomeEntries, status: outcomeStatus } = evaluateRequiredCiOutcomeSteps(ci.stepOutcomes, Boolean(ci.runId));
  checks.push(check(
    'EVID-002',
    'Evidence integrity',
    outcomeStatus,
    outcomeStatus === 'pass'
      ? 'Required workflow validation steps all report success in the same job'
      : outcomeStatus === 'fail'
        ? 'One or more required workflow validation steps did not report success'
        : 'CI-unavailable local evidence lacks workflow step outcomes',
    outcomeEntries.join('; '),
    outcomeStatus === 'fail' ? 'Treat the artifact as failure evidence only; re-run after the failed or unreported workflow steps succeed on the same checkout.' : undefined
  ));

  const traceability = validatePhase12Traceability(await readFile('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', 'utf8'));
  checks.push(check(
    'RTM-001',
    'Requirements reconciliation',
    traceability.issues.length ? 'fail' : 'pass',
    traceability.issues.length ? 'Consolidated requirements matrix has structural defects' : 'Consolidated requirements matrix is structurally valid',
    traceability.issues.length ? traceability.issues.slice(0, 8).join('; ') : `${traceability.rows.length} requirements classified across core, Phase 10, Phase 11 and Phase 12 sources`,
    traceability.issues.length ? 'Correct docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv before using it as release evidence.' : undefined
  ));
  const blockedCount = (traceability.counts.Missing ?? 0) + (traceability.counts['Partially implemented'] ?? 0) + (traceability.counts['Blocked by an external dependency'] ?? 0);
  checks.push(check(
    'RTM-002',
    'Requirements reconciliation',
    blockedCount ? 'warn' : 'pass',
    blockedCount ? `${blockedCount} requirements are missing, partial or externally blocked` : 'No missing, partial or externally blocked requirements remain',
    Object.entries(traceability.counts).map(([key, value]) => `${key}: ${value}`).join('; '),
    blockedCount ? 'Complete or explicitly disposition these rows before calling the release candidate complete.' : undefined
  ));

  const duplicatePrefixes = Object.entries(migrationHazards.duplicateNumericPrefixes);
  const migrationHazardCount = duplicatePrefixes.length + migrationHazards.nonstandardFilenames.length + migrationHazards.missingSequenceNumbers.length;
  checks.push(check(
    'MIG-001',
    'Migration governance',
    migrationHazardCount ? 'warn' : 'pass',
    migrationHazardCount ? 'Migration numbering has governance hazards requiring normalization before authoritative release evidence' : 'Migration filenames have unique continuous numeric ordering',
    `canonical=${migrationManifest.canonicalSha256}; duplicates=${duplicatePrefixes.map(([prefix, files]) => `${prefix}(${files.join('|')})`).join(';') || 'none'}; nonstandard=${migrationHazards.nonstandardFilenames.join(';') || 'none'}; missing=${migrationHazards.missingSequenceNumbers.join(',') || 'none'}`,
    migrationHazardCount ? 'Normalize migration numbering before treating release-candidate migration evidence as authoritative; coordinate lower-stack ownership before renaming applied migrations.' : undefined
  ));

  const migrationDatabaseUrl = process.env.MIGRATION_DATABASE_URL;
  const runtimeDatabaseUrl = process.env.DATABASE_URL;
  const separateMigrationIdentity = databaseUrlsUseDistinctRoles(migrationDatabaseUrl, runtimeDatabaseUrl);
  const identityStatus: CheckStatus = separateMigrationIdentity ? 'pass' : process.env.APP_ENV === 'production' ? 'fail' : 'warn';
  checks.push(check(
    'MIG-002',
    'Migration governance',
    identityStatus,
    identityStatus === 'pass'
      ? 'Migration execution uses a database identity separate from the runtime identity'
      : identityStatus === 'fail'
        ? 'Production migration execution would fall back to runtime database credentials'
        : 'Migration database identity separation is not currently demonstrable',
    `migrationIdentity=${databaseIdentity('MIGRATION_DATABASE_URL')}; runtimeIdentity=${databaseIdentity('DATABASE_URL')}`,
    identityStatus === 'pass' ? undefined : 'Require a separate MIGRATION_DATABASE_URL in every release or production-like environment; never rely on runtime credential fallback.'
  ));

  checks.push(check(
    'MIG-003',
    'Migration governance',
    'warn',
    'Migration approval, lock-risk classification and externally anchored append-only history are not yet implemented',
    `tamperEvidentManifest=generated; migrationCount=${migrationManifest.entries.length}; canonical=${migrationManifest.canonicalSha256}`,
    'Before production migration authorization, bind the manifest to reviewer approval events, classify destructive/long-lock/data-backfill migrations, and preserve append-only git/application evidence in external immutable storage.'
  ));

  const routeInventory = inventoryApplicationRoutes(await listFilesRecursive('app'));
  const e2eSpecFiles = (await readdir('tests/e2e')).filter((file) => file.endsWith('.spec.ts')).sort();
  const e2eSpecSources = Object.fromEntries(await Promise.all(e2eSpecFiles.map(async (file) => [
    file,
    await readFile(path.join('tests/e2e', file), 'utf8')
  ])));
  const routeCoverage = assessApplicationRouteCoverage(routeInventory, e2eSpecSources);
  const routeCoverageSummary = summarizeApplicationRouteCoverage(routeCoverage);
  const directE2eGaps = routeCoverage.filter((route) => !route.directE2eSpecs.length);
  const responsiveGaps = routeCoverage.filter((route) => route.kind === 'page' && ['management', 'contractor-portal'].includes(route.audience) && !route.responsiveSpecs.length);
  const mobileGaps = routeCoverage.filter((route) => route.kind === 'page' && ['management', 'contractor-portal'].includes(route.audience) && !route.mobileSpecs.length);
  const accessibilityGaps = routeCoverage.filter((route) => route.kind === 'page' && !route.accessibilitySpecs.length);
  const errorPathGaps = routeCoverage.filter((route) => !route.errorPathSpecs.length);
  checks.push(check(
    'FUNC-001',
    'Functional assurance',
    routeInventory.length ? 'pass' : 'fail',
    routeInventory.length ? `Application route inventory covers ${routeInventory.length} discovered routes` : 'Application route inventory is empty',
    `pages=${routeCoverageSummary.pageRoutes}; api=${routeCoverageSummary.apiRoutes}; dynamic=${routeInventory.filter((route) => route.dynamic).length}`,
    routeInventory.length ? undefined : 'Repair the route inventory scanner before relying on functional coverage evidence.'
  ));
  checks.push(check(
    'FUNC-002',
    'Functional assurance',
    directE2eGaps.length ? 'warn' : 'pass',
    directE2eGaps.length ? `${directE2eGaps.length} routes have no static E2E reference` : 'Every discovered route has a static E2E reference',
    `covered=${routeCoverageSummary.directE2eCovered}/${routeCoverageSummary.totalRoutes}; gaps=${directE2eGaps.slice(0, 12).map((route) => route.path).join(', ') || 'none'}`,
    directE2eGaps.length ? 'Prioritize uncovered user-impacting routes for regression or API-contract coverage; static references are inventory evidence, not proof of behavior.' : undefined
  ));
  checks.push(check(
    'FUNC-003',
    'Functional assurance',
    responsiveGaps.length || mobileGaps.length ? 'warn' : 'pass',
    responsiveGaps.length || mobileGaps.length ? 'Responsive or mobile coverage is incomplete across the route inventory' : 'Responsive and mobile coverage references exist for management and portal pages',
    `responsive=${routeCoverageSummary.responsiveCoveredPages}/${routeCoverageSummary.pageRoutes}; mobile=${routeCoverageSummary.mobileCoveredPages}/${routeCoverageSummary.pageRoutes}; responsiveGaps=${responsiveGaps.slice(0, 10).map((route) => route.path).join(', ') || 'none'}; mobileGaps=${mobileGaps.slice(0, 10).map((route) => route.path).join(', ') || 'none'}`,
    responsiveGaps.length || mobileGaps.length ? 'Extend the viewport matrix to uncovered user-facing pages, prioritizing financial, legal and contractor portal workflows.' : undefined
  ));
  checks.push(check(
    'FUNC-004',
    'Functional assurance',
    accessibilityGaps.length ? 'warn' : 'pass',
    accessibilityGaps.length ? `${accessibilityGaps.length} pages lack an accessibility-scan reference` : 'Every page has an accessibility-scan reference',
    `covered=${routeCoverageSummary.accessibilityCoveredPages}/${routeCoverageSummary.pageRoutes}; gaps=${accessibilityGaps.slice(0, 12).map((route) => route.path).join(', ') || 'none'}`,
    accessibilityGaps.length ? 'Add Axe coverage for uncovered pages and include serious/critical violation assertions in route-specific regression tests.' : undefined
  ));
  checks.push(check(
    'FUNC-005',
    'Functional assurance',
    errorPathGaps.length ? 'warn' : 'pass',
    errorPathGaps.length ? `${errorPathGaps.length} routes lack an error-path test reference` : 'Every route has an error-path test reference',
    `covered=${routeCoverageSummary.errorPathCovered}/${routeCoverageSummary.totalRoutes}; gaps=${errorPathGaps.slice(0, 12).map((route) => route.path).join(', ') || 'none'}`,
    errorPathGaps.length ? 'Add negative-path regression coverage for authorization, validation, not-found and malformed-input behavior on high-risk routes.' : undefined
  ));

  for (const validation of [
    { id: 'CMD-001', area: 'Legal package', label: 'legal package validation', args: ['run', 'validate:legal', '--silent'] },
    { id: 'CMD-002', area: 'Security', label: 'secret scan', args: ['run', 'scan:secrets', '--silent'] },
    { id: 'CMD-003', area: 'Requirements reconciliation', label: 'Phase 12 traceability validation', args: ['run', 'validate:phase12', '--silent'] }
  ]) {
    const generatedValidationPath = validation.id === 'CMD-001' ? 'build/legal-validation.json' : null;
    const priorGeneratedValidation = generatedValidationPath && existsSync(generatedValidationPath)
      ? await readFile(generatedValidationPath, 'utf8')
      : null;
    const result = commandEvidence('npm', validation.args);
    if (generatedValidationPath && priorGeneratedValidation !== null) {
      await writeFile(generatedValidationPath, priorGeneratedValidation, 'utf8');
    }
    checks.push(check(
      validation.id,
      validation.area,
      result.exitCode === 0 ? 'pass' : 'fail',
      result.exitCode === 0 ? `${validation.label} passed` : `${validation.label} failed`,
      `${result.durationMs}ms; ${result.output}`,
      result.exitCode === 0 ? undefined : `Fix npm ${validation.args.join(' ')} before release-candidate validation.`
    ));
  }

  let databaseEvidence: unknown = null;
  try {
    databaseEvidence = await systemDb(async (db) => {
    const tableCounts = new Map<string, number>();
    for (const expectation of moduleExpectations) {
      for (const table of expectation.tables) {
        if (tableCounts.has(table)) continue;
        const exists = await db.query<{ exists: boolean }>(
          `select exists(select 1 from information_schema.tables where table_schema='public' and table_name=$1) exists`,
          [table]
        );
        tableCounts.set(table, exists.rows[0]?.exists ? await scalar(db, `select count(*)::text as count from ${table}`) : -1);
      }
    }

    const migrationTableExists = await db.query<{ exists: boolean }>(
      `select exists(select 1 from information_schema.tables where table_schema='public' and table_name='schema_migrations') exists`
    );
    const appliedMigrationRows = migrationTableExists.rows[0]?.exists
      ? (await db.query<{ filename: string; sha256: string; applied_at: string }>('select filename,sha256,applied_at::text from schema_migrations order by filename')).rows
      : [];
    const { missingAppliedMigrations, unexpectedAppliedMigrations, mismatchedMigrationHashes } = compareMigrationManifestEntries(migrationManifest.entries, appliedMigrationRows);
    const migrationExecutionDefects = missingAppliedMigrations.length + unexpectedAppliedMigrations.length + mismatchedMigrationHashes.length + (migrationTableExists.rows[0]?.exists ? 0 : 1);
    checks.push(check(
      'MIG-004',
      'Migration governance',
      migrationExecutionDefects ? 'fail' : 'pass',
      migrationExecutionDefects ? 'Applied migration database state does not exactly match the tamper-evident checkout manifest' : 'Applied migration database state exactly matches the tamper-evident checkout manifest',
      `manifestCount=${migrationManifest.entries.length}; appliedCount=${appliedMigrationRows.length}; missing=${missingAppliedMigrations.join(',') || 'none'}; unexpected=${unexpectedAppliedMigrations.join(',') || 'none'}; hashMismatches=${mismatchedMigrationHashes.join(',') || 'none'}`,
      migrationExecutionDefects ? 'Rebuild the synthetic database or investigate unauthorized/incomplete migration execution before relying on this evidence.' : undefined
    ));

    for (const expectation of moduleExpectations) {
      const routeExists = existsSync(expectation.route);
      const missingTables = expectation.tables.filter((table) => tableCounts.get(table) === -1);
      const populatedTables = expectation.tables.filter((table) => (tableCounts.get(table) ?? 0) > 0);
      const emptyTables = expectation.tables.filter((table) => tableCounts.get(table) === 0);
      const status: CheckStatus = !routeExists || missingTables.length ? 'fail' : emptyTables.length ? 'warn' : 'pass';
      checks.push(check(
        `INT-${expectation.module.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        'Application integration',
        status,
        !routeExists
          ? `${expectation.module} route is missing`
          : missingTables.length
            ? `${expectation.module} has missing database tables`
            : emptyTables.length
              ? `${expectation.module} is present but has empty synthetic coverage`
              : `${expectation.module} route and synthetic database coverage are present`,
        `route ${expectation.route}; tables ${expectation.tables.map((table) => `${table}=${tableCounts.get(table)}`).join(', ')}`,
        status === 'fail'
          ? 'Restore the route/table dependency or correct the module expectation before release validation.'
          : status === 'warn'
            ? `Add lifecycle coverage for empty table(s): ${emptyTables.join(', ')}; do not claim this module is fully lifecycle-tested.`
            : undefined
      ));
    }

    const rlsRows = await db.query<{ tablename: string; rowsecurity: boolean }>(
      `select tablename,rowsecurity from pg_tables where schemaname='public' and tablename = any($1)`,
      [rlsRequiredTables]
    );
    const rlsByTable = new Map(rlsRows.rows.map((row) => [row.tablename, row.rowsecurity]));
    const missingRlsTables = rlsRequiredTables.filter((table) => !rlsByTable.has(table));
    const disabledRlsTables = rlsRequiredTables.filter((table) => rlsByTable.get(table) === false);
    checks.push(check(
      'SEC-001',
      'Security',
      missingRlsTables.length || disabledRlsTables.length ? 'fail' : 'pass',
      missingRlsTables.length || disabledRlsTables.length ? 'Required tenant-isolated tables are missing or lack row-level security' : 'Critical tenant-scoped tables have row-level security enabled',
      `required=${rlsRequiredTables.length}; missing=${missingRlsTables.join(',') || 'none'}; rls_disabled=${disabledRlsTables.join(',') || 'none'}`,
      missingRlsTables.length || disabledRlsTables.length ? 'Restore forced RLS before any further release-candidate claim.' : undefined
    ));

    const unbalancedPostedEntries = await scalar(db, `with balances as (
      select je.id,coalesce(sum(jl.debit_cents),0) debits,coalesce(sum(jl.credit_cents),0) credits
      from journal_entries je
      left join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=je.organization_id
      where je.status='posted'
      group by je.id
    ) select count(*)::text as count from balances where debits<>credits`);
    checks.push(check(
      'FIN-001',
      'Financial integrity',
      unbalancedPostedEntries ? 'fail' : 'pass',
      unbalancedPostedEntries ? `${unbalancedPostedEntries} posted journal entries are unbalanced` : 'All posted journal entries are balanced',
      `unbalanced_posted_entries=${unbalancedPostedEntries}`,
      unbalancedPostedEntries ? 'Investigate posting controls and reverse/repair affected synthetic entries before release.' : undefined
    ));

    const settlementLinesMissing = tableCounts.get('settlement_lines') === -1;
    const unsupportedDeductionLines = settlementLinesMissing ? null : await scalar(db, `select count(*)::text as count from settlement_lines
      where line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','legacy_security_escrow_contribution','protected_floor_recoupment')
        and amount_cents < 0
        and nullif(btrim(coalesce(contractual_basis,'')), '') is null`);
    checks.push(check(
      'FIN-002',
      'Financial integrity',
      settlementLinesMissing || unsupportedDeductionLines ? 'fail' : 'pass',
      settlementLinesMissing
        ? 'settlement_lines is missing, so deduction evidence cannot be audited'
        : unsupportedDeductionLines
          ? `${unsupportedDeductionLines} negative deduction lines lack contractual basis`
          : 'Negative deduction lines carry contractual-basis evidence',
      settlementLinesMissing ? 'settlement_lines=missing' : `unsupported_negative_deduction_lines=${unsupportedDeductionLines}`,
      settlementLinesMissing || unsupportedDeductionLines ? 'Restore the settlement-lines schema and quarantine or correct unsupported deduction rows before financial signoff.' : undefined
    ));

    const fixtureStatementsWithoutJournal = await scalar(db, `select count(*)::text as count from settlement_statements where status='posted' and journal_entry_id is null and source_type='synthetic_performance_fixture'`);
    checks.push(check(
      'FIN-003',
      'Financial integrity',
      fixtureStatementsWithoutJournal ? 'warn' : 'pass',
      fixtureStatementsWithoutJournal ? `${fixtureStatementsWithoutJournal} synthetic performance fixture statements are marked posted without journal linkage` : 'Posted synthetic statements have journal linkage',
      `synthetic_performance_fixture_posted_without_journal=${fixtureStatementsWithoutJournal}`,
      fixtureStatementsWithoutJournal ? 'Either generate fixture accounting entries or relabel fixtures so posted operational settlements are not confused with unposted performance data.' : undefined
    ));

    const prohibitedSecurityEscrowRows = await scalar(db, `select count(*)::text as count from (
      select 1 from settlement_lines where line_type='escrow_contribution'
      union all
      select 1 from escrow_accounts where account_type='security_escrow'
    ) prohibited_security_escrow_rows`);
    checks.push(check(
      'FIN-004',
      'Financial integrity',
      prohibitedSecurityEscrowRows ? 'fail' : 'pass',
      prohibitedSecurityEscrowRows ? `${prohibitedSecurityEscrowRows} prohibited security-escrow account/deduction rows remain` : 'No active security-escrow account or deduction typing remains',
      `prohibited_security_escrow_rows=${prohibitedSecurityEscrowRows}`,
      prohibitedSecurityEscrowRows ? 'Apply the protected-floor waterfall migration and investigate any security-escrow rows before financial signoff; do not delete historical evidence.' : undefined
    ));

    // OBS-SW-1 disposition: application-computed statement floor columns are
    // cross-checked against settlement-line sums and gross linehaul so a single
    // application arithmetic defect cannot write internally consistent but
    // canon-wrong floor/cash values without an RC-audit failure. Scope is the
    // production-canonical population (synthetic=false): direct-insert fixture
    // rows are controlled probes, not engine output, and carry no identity obligation.
    const floorColumnDefects = await scalar(db, `with line_sums as (
      select sl.organization_id,sl.settlement_statement_id,sum(sl.amount_cents) waterfall_deduction_cents
        from settlement_lines sl
       where sl.waterfall_tier is not null
         and sl.line_type <> 'protected_floor_recoupment'
       group by sl.organization_id,sl.settlement_statement_id
    ), expectations as (
      select ss.id,ss.organization_id,
             case when ss.protected_floor_applied
                  then (ss.gross_linehaul_cents * 1000 + 5000) / 10000
                  else 0 end expected_floor_cents,
             ss.contractor_compensation_cents + coalesce(line_sums.waterfall_deduction_cents, 0) expected_cash_before_recoupment_cents
        from settlement_statements ss
        left join line_sums
          on line_sums.organization_id=ss.organization_id
         and line_sums.settlement_statement_id=ss.id
       where ss.status not in ('void','corrected')
         and not ss.synthetic
    )
    select count(*)::text as count
      from (
        select expectations.id
          from expectations
          join settlement_statements ss on ss.id=expectations.id and ss.organization_id=expectations.organization_id
         where ss.protected_floor_cents <> expectations.expected_floor_cents
            or (ss.protected_floor_applied and ss.cash_before_recoupment_cents is distinct from expectations.expected_cash_before_recoupment_cents)
            or (ss.protected_floor_applied and ss.protected_floor_recoupment_cap_cents <> greatest(0, ss.cash_before_recoupment_cents - ss.protected_floor_cents) / 4)
            or (not ss.protected_floor_applied and ss.protected_floor_recoupment_cap_cents <> 0)
      ) floor_column_defects`);
    checks.push(check(
      'FIN-005',
      'Financial integrity',
      floorColumnDefects ? 'fail' : 'pass',
      floorColumnDefects
        ? `${floorColumnDefects} settlement statements carry floor columns inconsistent with settlement-line sums or gross linehaul`
        : 'Statement protected-floor columns exactly reconcile to settlement-line sums and gross linehaul',
      `floor_column_defects=${floorColumnDefects}`,
      floorColumnDefects ? 'Investigate application arithmetic or direct data tampering before release; the database trigger capacity enforcement is only as strong as these columns.' : undefined
    ));

    const expectedManifestEntries = (JSON.parse(readFileSync(path.join(process.cwd(), 'legal-package/phase11-legal-document-manifest.json'), 'utf8')) as { documents: unknown[] }).documents.length;
    const manifestCount = await scalar(db, 'select count(*)::text as count from legal_document_manifest_entries');
    const legalWorkflowCount = await scalar(db, 'select count(*)::text as count from legal_workflow_instances');
    const signatureEnvelopeCount = await scalar(db, 'select count(*)::text as count from signature_envelopes');
    checks.push(check(
      'LEG-001',
      'Legal workflow',
      manifestCount === expectedManifestEntries && legalWorkflowCount > 0 ? (signatureEnvelopeCount ? 'pass' : 'warn') : 'fail',
      manifestCount === expectedManifestEntries && legalWorkflowCount > 0
        ? signatureEnvelopeCount
          ? 'Legal manifest, workflows and signature envelope evidence are present'
          : 'Legal manifest and workflows are present, but no seeded signature envelopes exist'
        : 'Legal manifest or workflow foundation is incomplete',
      `manifest_entries=${manifestCount}; workflow_instances=${legalWorkflowCount}; signature_envelopes=${signatureEnvelopeCount}`,
      signatureEnvelopeCount ? undefined : 'Create authorized sandbox/synthetic envelope lifecycle evidence; do not treat checklist generation as signature execution proof.'
    ));

    const auditEventCount = await scalar(db, 'select count(*)::text as count from audit_events');
    checks.push(check(
      'SEC-002',
      'Security',
      auditEventCount ? 'pass' : 'warn',
      auditEventCount ? 'Audit events are present in the synthetic database' : 'No audit events are present in the seeded synthetic database',
      `audit_events=${auditEventCount}`,
      auditEventCount ? undefined : 'Audit-chain verification is vacuous on this dataset; seed or generate real application events before relying on chain evidence.'
    ));

    const snapshotCount = await scalar(db, 'select count(*)::text as count from performance_score_snapshots');
    const driverCount = await scalar(db, 'select count(*)::text as count from performance_drivers');
    checks.push(check(
      'SCR-001',
      'Scorecard validation',
      snapshotCount > 0 && driverCount >= 30 ? 'pass' : 'warn',
      snapshotCount > 0 && driverCount >= 30 ? 'Synthetic scorecard fleet and immutable snapshots are populated' : 'Scorecard synthetic evidence is incomplete',
      `performance_drivers=${driverCount}; score_snapshots=${snapshotCount}`,
      snapshotCount > 0 && driverCount >= 30 ? undefined : 'Regenerate the deterministic performance fleet before independent scorecard validation.'
    ));

    const integrationRows = await db.query<{ provider: string; environment: string; status: string; adapter_type: string; production_writeback_enabled: boolean }>(
      'select provider,environment,status,adapter_type,production_writeback_enabled from integration_connections order by provider,environment'
    );
    const productionWritebacks = integrationRows.rows.filter((row) => row.production_writeback_enabled).length;
    checks.push(check(
      'INTG-001',
      'Integration reliability',
      integrationRows.rows.length && !productionWritebacks ? 'pass' : 'fail',
      integrationRows.rows.length
        ? productionWritebacks
          ? 'Production integration writeback is enabled'
          : 'Integration inventory is present and production writeback remains disabled'
        : 'No integration inventory rows exist',
      integrationRows.rows.length
        ? integrationRows.rows.map((row) => `${row.provider}/${row.environment}/${row.status}/${row.adapter_type}`).join('; ')
        : 'integration_connections=0',
      productionWritebacks ? 'Disable production writeback until Phase 13/14 authorization exists.' : undefined
    ));

    return { tableCounts: Object.fromEntries(tableCounts), integrationCount: integrationRows.rows.length };
    });
  } catch (error) {
    checks.push(check(
      'DB-000',
      'Application integration',
      'fail',
      'Audit database evidence could not be collected',
      `error=${error instanceof Error ? error.message : String(error)}`,
      'Restore the synthetic validation database and rerun the workflow; this artifact is failure evidence only.'
    ));
  }

  const lifecycleEvidence = await readJsonEvidence([
    '.simulation-evidence/synthetic-lifecycle-evidence.json'
  ]);
  const lifecycleFailures = Array.isArray(lifecycleEvidence.data?.failures) ? lifecycleEvidence.data.failures : null;
  const lifecycleStatus: CheckStatus = lifecycleEvidence.data && lifecycleFailures
    ? lifecycleFailures.length ? 'fail' : 'pass'
    : lifecycleEvidence.data
      ? 'fail'
      : 'warn';
  checks.push(check(
    'E2E-001',
    'Lifecycle testing',
    lifecycleStatus,
    lifecycleStatus === 'pass'
      ? 'Synthetic lifecycle evidence is valid and has no reconciliation failures'
      : lifecycleStatus === 'fail'
        ? 'Synthetic lifecycle evidence is malformed or contains reconciliation failures'
        : 'Synthetic lifecycle evidence file is missing or unreadable',
    `path=${lifecycleEvidence.path}; generatedAt=${lifecycleEvidence.data?.generatedAt ?? 'unavailable'}; failures=${lifecycleFailures ? lifecycleFailures.length : 'unavailable'}${lifecycleEvidence.error ? `; parse_error=${lifecycleEvidence.error}` : ''}`,
    lifecycleStatus === 'pass'
      ? 'Re-run against the final integrated commit before release-candidate approval.'
      : 'Run npm run simulate:lifecycle successfully and preserve failure-free evidence before relying on lifecycle validation.'
  ));

  const performanceEvidence = await readJsonEvidence([
    '.performance-evidence/performance-smoke.json'
  ]);
  const performanceResults = Array.isArray(performanceEvidence.data?.results) ? performanceEvidence.data.results : null;
  checks.push(check(
    'PERF-001',
    'Performance and scalability',
    'warn',
    performanceEvidence.data && performanceResults?.length
      ? 'Only smoke-performance evidence is present; required fleet-scale matrix remains incomplete'
      : 'Performance evidence is missing or malformed',
    `path=${performanceEvidence.path}; generatedAt=${performanceEvidence.data?.generatedAt ?? 'unavailable'}; result_groups=${performanceResults?.length ?? 'unavailable'}${performanceEvidence.error ? `; parse_error=${performanceEvidence.error}` : ''}`,
    'Run the Phase 12 15/50/100/250/500/1,000-truck performance matrix before claiming scalability.'
  ));

  const publicArtifactInputs = await publicArtifactInputPaths();
  const publicArtifactFindings: PublicArtifactScanFinding[] = [];
  for (const inputPath of publicArtifactInputs) {
    try {
      publicArtifactFindings.push(...scanPublicArtifactText(inputPath, await readFile(inputPath, 'utf8')));
    } catch (error) {
      publicArtifactFindings.push({
        source: inputPath,
        kind: 'credential-shaped-material',
        detail: `unreadable-artifact-input=${error instanceof Error ? error.message : String(error)}`
      });
    }
  }
  publicArtifactFindings.push(...scanPublicArtifactText('generated-release-audit-content', JSON.stringify({
    ci,
    migrationManifest,
    migrationHazards,
    routeCoverage,
    databaseEvidence,
    checks
  })));
  const uniquePublicArtifactFindings = [...new Map(publicArtifactFindings.map((finding) => [`${finding.source}:${finding.kind}:${finding.detail}`, finding])).values()];
  const credentialArtifactFindings = uniquePublicArtifactFindings.filter((finding) => finding.kind === 'credential-shaped-material');
  const externalHostArtifactFindings = uniquePublicArtifactFindings.filter((finding) => finding.kind === 'external-host-reference');
  checks.push(check(
    'PUB-001',
    'Evidence integrity',
    uniquePublicArtifactFindings.length ? 'fail' : 'pass',
    uniquePublicArtifactFindings.length
      ? 'Public evidence artifacts contain credential-shaped material or real-looking external host references'
      : 'Public evidence artifact inputs are limited to synthetic/local references and contain no detected credential-shaped material',
    `scannedInputs=${publicArtifactInputs.length + 1}; credentialFindings=${credentialArtifactFindings.length}; externalHostFindings=${externalHostArtifactFindings.length}${uniquePublicArtifactFindings.length ? `; findings=${uniquePublicArtifactFindings.slice(0, 8).map((finding) => `${finding.source}:${finding.kind}:${finding.detail}`).join('; ')}` : ''}`,
    uniquePublicArtifactFindings.length ? 'Remove or regenerate the offending evidence with synthetic-only local values before uploading or integrating this artifact; treat any exposed credential as compromised.' : undefined
  ));

  const statusCounts: Record<CheckStatus, number> = { pass: 0, warn: 0, fail: 0 };
  for (const item of checks) statusCounts[item.status] += 1;
  const report = {
    generatedAt: new Date().toISOString(),
    syntheticOnly: true,
    productionAuthorization: false,
    gitCommit,
    gitBranch,
    ci,
    migrationManifestSha256: migrationManifest.canonicalSha256,
    migrationHazards,
    routeCoverageSummary,
    statusCounts,
    traceabilityCounts: traceability.counts,
    checks,
    databaseEvidence
  };
  const evidenceDir = '.release-evidence';
  await mkdir(evidenceDir, { recursive: true });
  await writeFile(path.join(evidenceDir, 'migration-manifest.json'), `${JSON.stringify(migrationManifest, null, 2)}\n`, 'utf8');
  await writeFile(path.join(evidenceDir, 'functional-route-coverage.json'), `${JSON.stringify({ generatedAt: report.generatedAt, gitCommit, summary: routeCoverageSummary, routes: routeCoverage }, null, 2)}\n`, 'utf8');
  await writeFile(path.join(evidenceDir, 'phase12-release-candidate-audit.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  await writeFile(path.join(evidenceDir, 'phase12-release-candidate-audit.md'), renderMarkdown(report), 'utf8');
  if (existsSync('.simulation-evidence/synthetic-lifecycle-evidence.json')) {
    await copyFile('.simulation-evidence/synthetic-lifecycle-evidence.json', path.join(evidenceDir, 'synthetic-lifecycle-evidence.json'));
  }
  if (existsSync('.performance-evidence/performance-smoke.json')) {
    await copyFile('.performance-evidence/performance-smoke.json', path.join(evidenceDir, 'performance-smoke.json'));
  }
  if (existsSync('.deployment-attestation/request-server-environment.json')) {
    await copyFile('.deployment-attestation/request-server-environment.json', path.join(evidenceDir, 'request-server-environment.json'));
  }
  if (existsSync('.runtime-conformance/current/scratch-run-summary.json')) {
    await copyFile('.runtime-conformance/current/scratch-run-summary.json', path.join(evidenceDir, 'runtime-conformance-scratch-run-summary.json'));
  }
  if (existsSync('.runtime-conformance/current/positive-runtime-conformance.json')) {
    await copyFile('.runtime-conformance/current/positive-runtime-conformance.json', path.join(evidenceDir, 'runtime-conformance-positive.json'));
  }
  if (existsSync('.runtime-conformance/current/negative-control-no-forced-rls.json')) {
    await copyFile('.runtime-conformance/current/negative-control-no-forced-rls.json', path.join(evidenceDir, 'runtime-conformance-negative-control.json'));
  }
  if (existsSync('.gate-c-evidence/gate-c-report.json')) {
    await copyFile('.gate-c-evidence/gate-c-report.json', path.join(evidenceDir, 'gate-c-report.json'));
  }
  if (existsSync('.gate-c-evidence/gate-c-summary.json')) {
    await copyFile('.gate-c-evidence/gate-c-summary.json', path.join(evidenceDir, 'gate-c-summary.json'));
  }
  if (existsSync('.frontend-performance/frontend-performance.json')) {
    await copyFile('.frontend-performance/frontend-performance.json', path.join(evidenceDir, 'frontend-performance.json'));
  }

  const artifactNames = [
    'phase12-release-candidate-audit.json',
    'phase12-release-candidate-audit.md',
    'migration-manifest.json',
    'migration-list-sync-manifest.json',
    'functional-route-coverage.json',
    'workflow-step-outcomes.json',
    'auth-cut-results.json',
    'integration-contracts.json',
    'request-server-environment.json',
    'synthetic-lifecycle-evidence.json',
    'performance-smoke.json',
    'runtime-conformance-scratch-run-summary.json',
    'runtime-conformance-positive.json',
    'runtime-conformance-negative-control.json',
    'gate-c-report.json',
    'gate-c-summary.json',
    'frontend-performance.json'
  ];
  const artifacts = [];
  for (const artifactName of artifactNames) {
    const artifactPath = path.join(evidenceDir, artifactName);
    if (!existsSync(artifactPath)) continue;
    const contents = await readFile(artifactPath);
    artifacts.push({
      path: artifactName,
      sizeBytes: contents.byteLength,
      sha256: sha256Text(contents.toString('utf8'))
    });
  }
  const artifactSetSha256 = sha256Text(artifacts.map((artifact) => `${artifact.path}:${artifact.sha256}`).sort().join('\n'));
  await writeFile(path.join(evidenceDir, 'artifact-manifest.json'), `${JSON.stringify({
    generatedAt: report.generatedAt,
    gitCommit,
    ci,
    artifactSetSha256,
    artifacts
  }, null, 2)}\n`, 'utf8');
  console.log(`release-candidate audit complete: ${statusCounts.pass} pass, ${statusCounts.warn} warnings, ${statusCounts.fail} failures; evidence=${evidenceDir}; artifactSetSha256=${artifactSetSha256}`);
  if (statusCounts.fail) process.exit(1);
}

main().catch(async (error) => {
  console.error(error);
  try {
    const evidenceDir = '.release-evidence';
    await mkdir(evidenceDir, { recursive: true });
    await writeFile(path.join(evidenceDir, 'phase12-release-candidate-audit-error.json'), `${JSON.stringify({
      generatedAt: new Date().toISOString(),
      syntheticOnly: true,
      productionAuthorization: false,
      failure: 'release-candidate audit terminated before completing its report',
      error: (error instanceof Error ? `${error.name}: ${error.message}` : String(error)).slice(0, 500),
      gitCommit: gitValue(['rev-parse', 'HEAD']),
      ci: ciEvidenceContext()
    }, null, 2)}\n`, 'utf8');
  } catch (writeError) {
    console.error('failed to write release-candidate audit error evidence', writeError);
  }
  process.exit(1);
});
