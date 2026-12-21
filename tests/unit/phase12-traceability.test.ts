import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { analyzeMigrationFilenames } from '@/lib/migration-hazards';
import { buildMigrationManifest, canonicalizeMigrationSql, compareMigrationManifestEntries } from '@/lib/migration-manifest';
import { parseCsv, validatePhase12Traceability } from '@/lib/phase12-traceability';
import { assessApplicationRouteCoverage, inventoryApplicationRoutes, routePathFromAppFile } from '@/lib/route-inventory';
import { scanPublicArtifactText } from '@/lib/public-artifact-scan';
import { evaluateRequiredCiOutcomeSteps, requiredCiOutcomeSteps } from '@/lib/release-workflow-outcomes';
import { migrationDatabaseUrl } from '../../scripts/migration-env';

describe('Phase 12 consolidated requirements traceability', () => {
  it('validates the committed consolidated matrix', () => {
    const result = validatePhase12Traceability(readFileSync('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', 'utf8'));
    expect(result.issues).toEqual([]);
    expect(result.rows.length).toBeGreaterThanOrEqual(175);
    expect(result.counts['Implemented but not independently verified']).toBeGreaterThan(0);
    expect(result.counts['Partially implemented']).toBeGreaterThan(0);
  });

  it('parses quoted CSV values with commas and escaped quotes', () => {
    expect(parseCsv('id,summary\nREQ-1,"uses ""quoted"" terms, exactly"\n')).toEqual([
      ['id', 'summary'],
      ['REQ-1', 'uses "quoted" terms, exactly']
    ]);
  });

  it('audits negative deduction rows and guards a missing settlement-lines table', () => {
    const source = readFileSync('scripts/release-candidate-audit.ts', 'utf8');
    expect(source).toContain("tableCounts.get('settlement_lines') === -1");
    expect(source).toContain('amount_cents < 0');
    expect(source).toContain("nullif(btrim(coalesce(contractual_basis,'')), '') is null");
  });

  it('pins the FIN-005 protected-floor column cross-check structure (OBS-SW-1)', () => {
    const source = readFileSync('scripts/release-candidate-audit.ts', 'utf8');
    expect(source).toContain("'FIN-005'");
    expect(source).toContain('(ss.gross_linehaul_cents * 1000 + 5000) / 10000');
    expect(source).toContain("sl.line_type <> 'protected_floor_recoupment'");
    expect(source).toContain('ss.protected_floor_recoupment_cap_cents <> greatest(0, ss.cash_before_recoupment_cents - ss.protected_floor_cents) / 4');
    expect(source).toContain('and not ss.synthetic');
    expect(source).toContain("ss.status not in ('void','corrected')");
  });

  it('captures workflow outcomes, always audits them, and always uploads failure evidence', () => {
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
    const source = readFileSync('scripts/release-candidate-audit.ts', 'utf8');
    const integrationContractSource = readFileSync('scripts/validate-integration-contracts.ts', 'utf8');
    expect(ci.indexOf('npm run test:performance')).toBeGreaterThan(-1);
    expect(ci.indexOf('id: workflow_step_outcomes_capture')).toBeGreaterThan(ci.indexOf('npm run test:performance'));
    expect(ci.indexOf('id: release_candidate_audit')).toBeGreaterThan(ci.indexOf('id: workflow_step_outcomes_capture'));
    expect(ci).toContain('if: always()');
    expect(ci).toContain('WORKFLOW_STEP_OUTCOMES: ${{ toJSON(steps) }}');
    expect(ci).toContain('printf \'%s\\n\' "$WORKFLOW_STEP_OUTCOMES" > .release-evidence/workflow-step-outcomes.json');
    for (const stepId of requiredCiOutcomeSteps) {
      expect(ci).toContain(`- id: ${stepId}`);
    }
    expect(ci).not.toContain('id: switch_runtime_database_role');
    expect(ci).toContain('python3 deploy/scripts/provision-runtime-roles.py');
    expect(ci).toContain('bash deploy/scripts/grant-runtime-access.sh');
    expect(ci).toContain('for variable in DATABASE_URL DATABASE_URL_MANAGEMENT DATABASE_URL_CONTRACTOR DATABASE_URL_SYSTEM; do');
    expect(ci).toContain('bash deploy/scripts/check-runtime-privileges.sh');
    expect(requiredCiOutcomeSteps).toEqual(expect.arrayContaining([
      'host_absolute_path_scan',
      'runtime_conformance_scratch',
      'gate_c_scan',
      'cut_auth_suite',
      'frontend_performance',
      'integration_contracts',
      'request_server_environment_probe',
      'request_server_environment_attestation',
      'request_server_environment_attestation_upload'
    ]));
    expect(ci).toContain('RUNTIME_CONFORMANCE_0230_MIGRATION_PATH: db/migrations/0230_auth_control_plane_forced_rls.sql');
    expect(ci).toContain('RUNTIME_CONFORMANCE_0230_SHA256: a5d55a48e67d2bb30af5d80975d0c1c6a7362725465a6c38a57e52269e01e6f2');
    expect(readFileSync('.gitattributes', 'utf8')).toContain('db/migrations/*.sql text eol=lf');
    expect(ci).toContain('RUNTIME_CONFORMANCE_ARTIFACT_DIR: .runtime-conformance/current');
    expect(ci).toContain('npm run test:runtime-conformance-scratch');
    expect(ci).toContain('npm run scan:gate-c -- --implementation-commit "$GATE_C_IMPLEMENTATION_COMMIT" --out .gate-c-evidence/gate-c-report.json');
    expect(ci).toContain('npm run validate:gate-c-scan');
    expect(ci).toContain('npm run validate:migration-list');
    expect(ci.indexOf('node scripts/sync-migration-list.mjs --manifest .release-evidence/migration-list-sync-manifest.json')).toBeGreaterThan(ci.indexOf('npm run validate:migration-list'));
    expect(ci).toContain('node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3100');
    expect(ci).toContain('npm run test:frontend-performance');
    const plan = readFileSync('docs/phase12-rc-validation-plan.md', 'utf8');
    const planStepListLine = plan.split(/\r?\n/).find((line) => line.startsWith('`checkout`'));
    const planStepIds = [...(planStepListLine ?? '').matchAll(/`([^`]+)`/g)].map((match) => match[1]);
    expect([...requiredCiOutcomeSteps]).toEqual(planStepIds);
    expect(ci).toContain('group: ci-${{ github.event.pull_request.head.ref || github.sha }}');
    expect(integrationContractSource).toContain(".release-evidence");
    expect(integrationContractSource).toContain("integration-contracts.json");
    expect(source).toContain("'integration-contracts.json'");
    for (const artifactName of [
      'runtime-conformance-scratch-run-summary.json',
      'runtime-conformance-positive.json',
      'runtime-conformance-negative-control.json',
      'gate-c-report.json',
      'gate-c-summary.json',
      'migration-list-sync-manifest.json',
      'frontend-performance.json'
    ]) {
      expect(source).toContain(`'${artifactName}'`);
    }
    expect(source).toContain('.runtime-conformance/current/scratch-run-summary.json');
    expect(source).toContain('.gate-c-evidence/gate-c-report.json');
    expect(source).toContain('.frontend-performance/frontend-performance.json');
    expect(ci).toContain('phase12-release-candidate-audit-${{ github.run_id }}-${{ github.run_attempt }}-${{ github.sha }}');
    expect(ci).toContain('path: .release-evidence');
    expect(ci).toContain('include-hidden-files: true');
    expect(source).toContain("'workflow-step-outcomes.json'");
    expect(source).toContain('evaluateRequiredCiOutcomeSteps');
    expect(source).toContain("'PUB-001'");
    expect(source).toContain('publicArtifactInputPaths');
    expect(source).toContain("'DB-000'");
    expect(source).toContain('phase12-release-candidate-audit-error.json');
  });

  it('fails closed when required separated-role workflow steps are missing or unsuccessful', () => {
    const successfulOutcomes = Object.fromEntries(requiredCiOutcomeSteps.map((step) => [step, 'success']));
    expect(evaluateRequiredCiOutcomeSteps(successfulOutcomes, true).status).toBe('pass');

    const missingProvision = { ...successfulOutcomes };
    delete missingProvision.provision_runtime_actor_roles;
    const missingProvisionResult = evaluateRequiredCiOutcomeSteps(missingProvision, true);
    expect(missingProvisionResult.status).toBe('fail');
    expect(missingProvisionResult.unsuccessfulOutcomes).toContain('provision_runtime_actor_roles=not_reported');

    const failedPrivilegeVerification = evaluateRequiredCiOutcomeSteps({ ...successfulOutcomes, verify_actor_runtime_privileges: 'failure' }, true);
    expect(failedPrivilegeVerification.status).toBe('fail');
    expect(failedPrivilegeVerification.unsuccessfulOutcomes).toContain('verify_actor_runtime_privileges=failure');

    const failedAlignment = evaluateRequiredCiOutcomeSteps({ ...successfulOutcomes, align_runtime_database_access: 'failure' }, true);
    expect(failedAlignment.status).toBe('fail');
    expect(failedAlignment.unsuccessfulOutcomes).toContain('align_runtime_database_access=failure');

    const missingAttestation = { ...successfulOutcomes };
    delete missingAttestation.request_server_environment_attestation;
    const missingAttestationResult = evaluateRequiredCiOutcomeSteps(missingAttestation, true);
    expect(missingAttestationResult.status).toBe('fail');
    expect(missingAttestationResult.unsuccessfulOutcomes).toContain('request_server_environment_attestation=not_reported');
  });

  it('detects credential-shaped material in public artifact inputs without repeating it', () => {
    const findings = scanPublicArtifactText('fixture', 'postgresql://runtime:supersecretpassword@db.acme-logistics.example prod_api_key=abcdef1234567890');
    expect(findings.some((finding) => finding.kind === 'credential-shaped-material')).toBe(true);
    expect(findings.every((finding) => !finding.detail.includes('supersecretpassword') && !finding.detail.includes('abcdef1234567890'))).toBe(true);
    expect(scanPublicArtifactText('fixture', 'api_key=abcdef1234567890').some((finding) => finding.detail === 'credential-key-value')).toBe(true);
    expect(scanPublicArtifactText('fixture', '"password_reset_tokens":{"count":"6","id_hash":"c4928007c44c25c02bcbb03945a69e01"}')).toEqual([]);
  });

  it('allows synthetic and local artifact hosts while flagging real-looking external hosts', () => {
    expect(scanPublicArtifactText('fixture', 'http://127.0.0.1:3100/ownership-progress https://synthetic.example.invalid https://github.com/org/repo/actions/runs/1')).toEqual([]);
    const findings = scanPublicArtifactText('fixture', 'https://api.acme-logistics.com/v1/settlements');
    expect(findings).toEqual([{ source: 'fixture', kind: 'external-host-reference', detail: 'https://api.acme-logistics.com' }]);
  });

  it('detects duplicate, nonstandard and missing migration numbering', () => {
    const result = analyzeMigrationFilenames([
      '0001_foundation.sql',
      '0002_second.sql',
      '0002z_correction.sql',
      '0004_fourth.sql'
    ]);
    expect(result.duplicateNumericPrefixes['0002']).toEqual(['0002_second.sql', '0002z_correction.sql']);
    expect(result.nonstandardFilenames).toEqual(['0002z_correction.sql']);
    expect(result.missingSequenceNumbers).toEqual([3]);
  });

  it('builds a deterministic SHA-bound migration manifest', () => {
    const files = [
      { filename: '0002_second.sql', contents: 'select 2;' },
      { filename: '0001_foundation.sql', contents: 'select 1;' }
    ];
    const first = buildMigrationManifest(files, 'abc123');
    const second = buildMigrationManifest([...files].reverse(), 'abc123');
    expect(first.entries.map((entry) => entry.filename)).toEqual(['0001_foundation.sql', '0002_second.sql']);
    expect(first).toEqual(second);
    expect(first.canonicalSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(buildMigrationManifest(files, 'def456').canonicalSha256).not.toBe(first.canonicalSha256);
  });

  it('canonicalizes CRLF migration SQL before manifest hashing', () => {
    const lines = ['select 1;', 'select 2;'];
    const lfFiles = [
      { filename: '0002_second.sql', contents: 'select 2;' },
      { filename: '0001_foundation.sql', contents: lines.join('\n') }
    ];
    const crlfFiles = [
      { filename: '0002_second.sql', contents: 'select 2;' },
      { filename: '0001_foundation.sql', contents: lines.join('\r\n') }
    ];
    expect(buildMigrationManifest(crlfFiles, 'abc123')).toEqual(buildMigrationManifest(lfFiles, 'abc123'));
  });

  it('refuses lone-CR and mixed-ending migration SQL in manifest hashing', () => {
    const refused = [
      'select 1;\rselect 2;',
      'select 1;\nselect 2;\r\nselect 3;'
    ];
    for (const sql of refused) {
      expect(() => canonicalizeMigrationSql(sql)).toThrow(/lone-CR or mixed LF\/CRLF content is refused/);
      expect(() => buildMigrationManifest([{ filename: '0001_foundation.sql', contents: sql }], 'abc123')).toThrow(/lone-CR or mixed LF\/CRLF content is refused/);
    }
  });

  it('detects missing, unexpected and hash-mismatched applied migrations', () => {
    const comparison = compareMigrationManifestEntries(
      [
        { filename: '0001_foundation.sql', sha256: 'expected-1' },
        { filename: '0002_second.sql', sha256: 'expected-2' }
      ],
      [
        { filename: '0001_foundation.sql', sha256: 'wrong-1' },
        { filename: '0000_unexpected.sql', sha256: 'unexpected' }
      ]
    );
    expect(comparison.missingAppliedMigrations).toEqual(['0002_second.sql']);
    expect(comparison.unexpectedAppliedMigrations).toEqual(['0000_unexpected.sql']);
    expect(comparison.mismatchedMigrationHashes).toEqual(['0001_foundation.sql']);
  });

  it('writes release evidence only to ignored CI artifacts rather than committed evidence files', () => {
    const source = readFileSync('scripts/release-candidate-audit.ts', 'utf8');
    expect(source).toContain("const evidenceDir = '.release-evidence'");
    expect(source).not.toContain("mkdir('docs/evidence'");
    expect(source).not.toContain("writeFile('docs/evidence/");
  });

  it('rejects production migration runtime-credential fallback', () => {
    const previous = {
      DATABASE_URL: process.env.DATABASE_URL,
      MIGRATION_DATABASE_URL: process.env.MIGRATION_DATABASE_URL,
      APP_ENV: process.env.APP_ENV,
      AUTH_SECRET: process.env.AUTH_SECRET
    };
    try {
      process.env.DATABASE_URL = 'postgresql://runtime@localhost/db';
      process.env.APP_ENV = 'production';
      process.env.AUTH_SECRET = 'x'.repeat(32);
      delete process.env.MIGRATION_DATABASE_URL;
      expect(() => migrationDatabaseUrl()).toThrow('runtime credential fallback is not permitted');
      process.env.MIGRATION_DATABASE_URL = process.env.DATABASE_URL;
      expect(() => migrationDatabaseUrl()).toThrow('must use a distinct database role');
      process.env.MIGRATION_DATABASE_URL = 'postgresql://runtime@localhost/db?sslmode=require';
      expect(() => migrationDatabaseUrl()).toThrow('must use a distinct database role');
      process.env.MIGRATION_DATABASE_URL = 'postgresql://migrator@localhost/db';
      expect(migrationDatabaseUrl()).toBe('postgresql://migrator@localhost/db');
    } finally {
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it('inventories page and API routes with audience and dynamic metadata', () => {
    expect(routePathFromAppFile('app/(authenticated)/legal-workflows/[workflowId]/page.tsx')).toBe('/legal-workflows/[workflowId]');
    const inventory = inventoryApplicationRoutes([
      'app/(authenticated)/dashboard/page.tsx',
      'app/portal/page.tsx',
      'app/api/reports/performance.csv/route.ts',
      'app/login/page.tsx'
    ]);
    expect(inventory.map((route) => route.path)).toEqual(['/dashboard', '/api/reports/performance.csv', '/login', '/portal']);
    expect(inventory.find((route) => route.path === '/portal')?.audience).toBe('contractor-portal');
    expect(inventory.find((route) => route.path === '/api/reports/performance.csv')?.kind).toBe('api');
  });

  it('classifies functional, responsive, accessibility and error-path coverage gaps', () => {
    const inventory = inventoryApplicationRoutes([
      'app/(authenticated)/dashboard/page.tsx',
      'app/(authenticated)/reports/page.tsx'
    ]);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'responsive-matrix.spec.ts': [
        "await page.goto('\/dashboard');",
        'const accessibility = await new AxeBuilder({ page }).analyze();'
      ].join('\n'),
      'auth-shell.spec.ts': "await page.goto('\/reports?dateFrom=not-a-date'); expect(error).toBeTruthy();"
    });
    const dashboard = coverage.find((route) => route.path === '/dashboard');
    const reports = coverage.find((route) => route.path === '/reports');
    expect(dashboard?.responsiveSpecs).toEqual(['responsive-matrix.spec.ts']);
    expect(dashboard?.accessibilitySpecs).toEqual(['responsive-matrix.spec.ts']);
    expect(dashboard?.coverageGaps).toContain('mobile-viewport');
    expect(reports?.errorPathSpecs).toEqual(['auth-shell.spec.ts']);
    expect(reports?.coverageGaps).toContain('responsive-viewport-matrix');
  });

  it('does not credit unrelated routes merely because a spec scans one route for accessibility', () => {
    const inventory = inventoryApplicationRoutes([
      'app/(authenticated)/dashboard/page.tsx',
      'app/(authenticated)/reports/page.tsx'
    ]);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'mixed-evidence.spec.ts': [
        "await page.goto('\/reports');",
        "await page.goto('\/dashboard');",
        'await expectNoSeriousAxe(page);',
        "await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();"
      ].join('\n')
    });
    expect(coverage.find((route) => route.path === '/dashboard')?.accessibilitySpecs).toEqual(['mixed-evidence.spec.ts']);
    expect(coverage.find((route) => route.path === '/reports')?.accessibilitySpecs).toEqual([]);
    expect(coverage.find((route) => route.path === '/reports')?.coverageGaps).toContain('accessibility-scan');
  });

  it('does not confuse nested portal dynamic routes with management dynamic routes', () => {
    const inventory = inventoryApplicationRoutes([
      'app/(authenticated)/settlements/[id]/page.tsx',
      'app/portal/settlements/[id]/page.tsx'
    ]);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'settlement-escrow.spec.ts': [
        "test('portal statement renders', async ({ page }) => {",
        "await expect(page).toHaveURL(new RegExp('/portal/settlements/00000000-0000-0000-0000-000000000000$'));",
        'await expectNoSeriousAxe(page);',
        '});'
      ].join('\n')
    });
    expect(coverage.find((route) => route.path === '/settlements/[id]')?.directE2eSpecs).toEqual([]);
    expect(coverage.find((route) => route.path === '/portal/settlements/[id]')?.directE2eSpecs).toEqual(['settlement-escrow.spec.ts']);
    expect(coverage.find((route) => route.path === '/portal/settlements/[id]')?.accessibilitySpecs).toEqual(['settlement-escrow.spec.ts']);
  });

  it('matches dynamic API route words without confusing endpoint suffixes', () => {
    const inventory = inventoryApplicationRoutes([
      'app/api/legal-workflows/[report]/[format]/route.ts',
      'app/api/legal-documents/version/[versionId]/html/route.ts',
      'app/api/legal-documents/version/[versionId]/pdf/route.ts'
    ]);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'legal-workflows.spec.ts': "await request.get('/api/legal-workflows/inventory/csv');",
      'legal-documents.spec.ts': "fetch('/api/legal-documents/version/00000000-0000-0000-0000-000000000000/html');"
    });
    expect(coverage.find((route) => route.path === '/api/legal-workflows/[report]/[format]')?.directE2eSpecs).toEqual(['legal-workflows.spec.ts']);
    expect(coverage.find((route) => route.path === '/api/legal-documents/version/[versionId]/html')?.directE2eSpecs).toEqual(['legal-documents.spec.ts']);
    expect(coverage.find((route) => route.path === '/api/legal-documents/version/[versionId]/pdf')?.directE2eSpecs).toEqual([]);
  });

  it('infers dynamic-route coverage from parent-list click navigation', () => {
    const inventory = inventoryApplicationRoutes(['app/(authenticated)/contractors/[id]/page.tsx']);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'contractor-ui.spec.ts': "await page.goto('/contractors'); await page.getByRole('link').click();"
    });
    expect(coverage[0]?.directE2eSpecs).toEqual(['contractor-ui.spec.ts']);
    expect(coverage[0]?.coverageGaps).not.toContain('direct-e2e');
    const buttonOnlyCoverage = assessApplicationRouteCoverage(inventory, {
      'responsive-matrix.spec.ts': "await page.goto('/contractors'); await page.getByRole('button', { name: 'Sign in' }).click(); await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();"
    });
    expect(buttonOnlyCoverage[0]?.directE2eSpecs).toEqual([]);
  });

  it('does not treat successful endpoint coverage as error-path coverage', () => {
    const inventory = inventoryApplicationRoutes(['app/portal/statement.csv/route.ts']);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'lifecycle.spec.ts': [
        "const statement = await page.request.get('/portal/statement.csv');",
        'expect(statement.status()).toBe(200);',
        'expect(await statement.text()).toContain("statement");',
        'const first filler = 1;',
        'const second filler = 2;',
        'const third filler = 3;',
        'await expect(page.getByText(/Application error/)).toHaveCount(0);'
      ].join('\n')
    });
    expect(coverage[0]?.directE2eSpecs).toEqual(['lifecycle.spec.ts']);
    expect(coverage[0]?.errorPathSpecs).toEqual([]);
    expect(coverage[0]?.coverageGaps).toContain('error-path');
  });

  it('does not treat viewport widths as HTTP error assertions', () => {
    const inventory = inventoryApplicationRoutes(['app/(authenticated)/dashboard/page.tsx']);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'responsive-matrix.spec.ts': [
        "test.use({ viewport: { width: 430, height: 932 } });",
        "await page.goto('/dashboard');",
        "await expect(page.getByRole('heading')).toBeVisible();"
      ].join('\n')
    });
    expect(coverage[0]?.errorPathSpecs).toEqual([]);
  });

  it('detects controlled not-found helper assertions as route error-path evidence', () => {
    const inventory = inventoryApplicationRoutes(['app/portal/agreements/sign/[sessionId]/page.tsx']);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'phase12-functional-assurance.spec.ts': [
        "await expectNotFoundPage(page, '/portal/agreements/sign/not-a-valid-session-id');",
        "await expectNotFoundPage(page, `/portal/agreements/sign/${randomUUID()}`);"
      ].join('\n')
    });
    expect(coverage[0]?.errorPathSpecs).toEqual(['phase12-functional-assurance.spec.ts']);
  });

  it('detects nearby 4xx assertions as route error-path evidence', () => {
    const inventory = inventoryApplicationRoutes(['app/api/documents/[documentId]/download/route.ts']);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'auth-shell.spec.ts': [
        'const quarantinedIssue = await page.request.get(`/api/documents/${quarantinedDocument.rows[0]!.id}/download`, { maxRedirects: 0 });',
        'expect(quarantinedIssue.status()).toBe(403);'
      ].join('\n')
    });
    expect(coverage[0]?.errorPathSpecs).toEqual(['auth-shell.spec.ts']);
  });

  it('detects property-style HTTP status assertions as route error evidence', () => {
    const inventory = inventoryApplicationRoutes(['app/api/legal-documents/version/[versionId]/html/route.ts']);
    const coverage = assessApplicationRouteCoverage(inventory, {
      'legal-documents.spec.ts': [
        "await fetch('/api/legal-documents/version/00000000-0000-0000-0000-000000000000/html');",
        'expect(missingArtifactResponse.status).toBe(404);'
      ].join('\n')
    });
    expect(coverage[0]?.errorPathSpecs).toEqual(['legal-documents.spec.ts']);
  });

  it('rejects duplicate identifiers and invalid classifications', () => {
    const csv = [
      'requirement_id,original_source,requirement_summary,implementation_location,database_dependencies,application_interface,associated_tests,verification_evidence,current_status,phase12_classification,next_validation_action,release_candidate_blocker,remaining_defects,external_dependencies,required_management_approval,required_professional_approval,audit_notes',
      'REQ-1,source,summary,location,db,ui,tests,evidence,status,Implemented but not independently verified,validate,no,,,,,',
      'REQ-1,source,summary,location,db,ui,tests,evidence,status,complete,validate,no,,,,,'
    ].join('\n');
    const result = validatePhase12Traceability(csv);
    expect(result.issues.join('\n')).toContain('duplicate requirement_id REQ-1');
    expect(result.issues.join('\n')).toContain('invalid phase12_classification complete');
  });
});
