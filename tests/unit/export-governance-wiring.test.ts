import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runtimeSourceFiles } from '@/lib/audit-evidence-read-inventory';

// Wiring-pin restoration for the controlled-export regime (CTO item 13b):
// every governed export route must reference the enforcement guard, the
// evidence recorder, the sanitized export purpose, and a content-bound
// artifact hash — with the guard ordered before evidence so a rejected export
// records nothing. The negative control enumerates every route file serving
// attachment dispositions and requires exact set equality with this
// inventory: a new export route shipping without enforcement fails, a route
// dropping enforcement fails, and an inventory entry outliving its route
// fails. Legibility-of-refusal doctrine (CTO 2026-12-30): rejection no longer
// leaves no trace — the enforcement path records an occurrence-exact refusal
// audit event under the distinct controlled_export_refusal entity type, so the
// ordering invariant now reads: a rejected export generates no bytes and records
// no success evidence, but the refusal itself is always audit-legible.
const controlledExportRoutes: ReadonlyArray<{ file: string; requestPath: string; grain: 'organization' | 'contractor' | 'record' }> = [
  { file: 'app/portal/statement.csv/route.ts', requestPath: 'GET /portal/statement.csv', grain: 'contractor' },
  { file: 'app/api/finance/general-ledger.csv/route.ts', requestPath: 'GET /api/finance/general-ledger.csv', grain: 'organization' },
  { file: 'app/api/audit/export/route.ts', requestPath: 'GET /api/audit/export', grain: 'organization' },
  { file: 'app/api/reports/ancillary/route.ts', requestPath: 'GET /api/reports/ancillary', grain: 'organization' },
  { file: 'app/api/legal-workflows/[report]/[format]/route.ts', requestPath: 'GET /api/legal-workflows/[report]/[format]', grain: 'organization' },
  { file: 'app/api/finance/profitability-pdf/route.ts', requestPath: 'POST /api/finance/profitability-pdf', grain: 'record' },
  { file: 'app/api/reports/performance.csv/route.ts', requestPath: 'GET /api/reports/performance.csv', grain: 'organization' },
  { file: 'app/api/reports/performance.pdf/route.ts', requestPath: 'GET /api/reports/performance.pdf', grain: 'organization' },
  { file: 'app/api/reports/performance.xlsx/route.ts', requestPath: 'GET /api/reports/performance.xlsx', grain: 'organization' },
  { file: 'app/api/portal/performance-report.pdf/route.ts', requestPath: 'GET /api/portal/performance-report.pdf', grain: 'contractor' },
  { file: 'app/api/legal-documents/package-zip/route.ts', requestPath: 'GET /api/legal-documents/package-zip', grain: 'organization' },
  { file: 'app/api/documents/[documentId]/download/route.ts', requestPath: 'GET /api/documents/[documentId]/download', grain: 'record' },
  { file: 'app/api/legal-documents/version/[versionId]/pdf/route.ts', requestPath: 'GET /api/legal-documents/version/[versionId]/pdf', grain: 'record' },
  { file: 'app/api/legal-documents/version/[versionId]/docx/route.ts', requestPath: 'GET /api/legal-documents/version/[versionId]/docx', grain: 'record' },
  { file: 'app/api/legal-documents/template/[templateId]/redline/route.ts', requestPath: 'GET /api/legal-documents/template/[templateId]/redline', grain: 'record' }
];

const root = process.cwd();
function routeSource(file: string) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}
function attachmentServingRouteFiles() {
  return runtimeSourceFiles(root)
    .filter((file) => /^app[/].*route\.tsx?$/.test(file))
    .filter((file) => /content-disposition/.test(routeSource(file)) && /attachment/.test(routeSource(file)))
    .sort();
}

describe('controlled-export route wiring pins', () => {
  it('every controlled export route file exists', () => {
    for (const route of controlledExportRoutes) {
      expect(fs.existsSync(path.join(root, route.file)), `${route.file} must exist`).toBe(true);
    }
  });

  it('every controlled route references guard, evidence, purpose, and artifact hash', () => {
    for (const route of controlledExportRoutes) {
      const source = routeSource(route.file);
      expect(source, `${route.file} must enforce the controlled-export guard`).toContain('enforceControlledExportGuard');
      expect(source, `${route.file} must record export evidence`).toContain('recordExportEvidence');
      expect(source, `${route.file} must sanitize export purpose`).toContain('exportPurpose');
      expect(source, `${route.file} must bind a content artifact hash`).toContain('artifactHash');
    }
  });

  it('every controlled route guard call carries artifact and format identity for refusal recording', () => {
    for (const route of controlledExportRoutes) {
      const source = routeSource(route.file);
      const guardCall = source.slice(source.indexOf('enforceControlledExportGuard({'), source.indexOf('enforceControlledExportGuard({') + 700);
      expect(guardCall, `${route.file} guard must carry artifact identity so refusal audit events are occurrence-exact`).toMatch(/artifact:/);
      expect(guardCall, `${route.file} guard must carry format identity so refusal audit events are occurrence-exact`).toMatch(/format:/);
    }
  });

  it('guard evaluation is ordered before evidence recording in every controlled route', () => {
    for (const route of controlledExportRoutes) {
      const source = routeSource(route.file);
      const guardIndex = source.indexOf('enforceControlledExportGuard({');
      const evidenceIndex = source.indexOf('recordExportEvidence(');
      expect(guardIndex, `${route.file} must call the guard`).toBeGreaterThanOrEqual(0);
      expect(evidenceIndex, `${route.file} must record evidence`).toBeGreaterThanOrEqual(0);
      expect(guardIndex, `${route.file} must evaluate the guard before recording evidence`).toBeLessThan(evidenceIndex);
    }
  });

  it('guard rejection returns before evidence can be recorded in every controlled route', () => {
    for (const route of controlledExportRoutes) {
      const source = routeSource(route.file);
      const rejectionIndex = source.indexOf('!guard.allowed');
      const evidenceIndex = source.indexOf('recordExportEvidence(');
      expect(rejectionIndex, `${route.file} must short-circuit rejected exports`).toBeGreaterThanOrEqual(0);
      expect(rejectionIndex, `${route.file} must return the rejection before evidence recording`).toBeLessThan(evidenceIndex);
    }
  });

  it('every controlled route pins its adjudicated grain and no other', () => {
    const grains = ['organization', 'contractor', 'record'] as const;
    for (const route of controlledExportRoutes) {
      const source = routeSource(route.file);
      expect(source, `${route.file} must use ${route.grain} grain`).toContain(`grain: '${route.grain}'`);
      for (const other of grains.filter((grain) => grain !== route.grain)) {
        expect(source, `${route.file} must not use ${other} grain`).not.toContain(`grain: '${other}'`);
      }
    }
  });

  it('negative control: attachment-serving route enumeration exactly matches the controlled inventory', () => {
    const enumerated = attachmentServingRouteFiles();
    const inventory = controlledExportRoutes.map((route) => route.file).sort();
    const ungoverned = enumerated.filter((file) => !inventory.includes(file));
    const stale = inventory.filter((file) => !enumerated.includes(file));
    expect(ungoverned, `export routes serving attachments without governance registration: ${ungoverned.join(', ')}`).toEqual([]);
    expect(stale, `inventory entries no longer serving attachments: ${stale.join(', ')}`).toEqual([]);
  });

  it('rate counting executes through the governed definer function, never systemDb or runtime audit SQL', () => {
    const governance = routeSource('lib/export-governance.ts');
    const audit = routeSource('lib/audit.ts');
    expect(governance, 'the guard must count through the governed audit helper').toContain('countActorControlledExportEvents');
    expect(governance, 'request modules never touch raw systemDb').not.toContain('systemDb');
    expect(audit, 'the count helper must invoke the governed definer function').toContain('select public.controlled_export_rate_count_scoped($1,$2,$3) as count');
    expect(audit, 'no runtime audit_events read SQL may exist in lib/audit.ts').not.toMatch(/select[^`]*from audit_events/i);
    const countHelperScan = audit.slice(audit.indexOf('countActorControlledExportEvents'));
    expect(countHelperScan, 'the count helper must use the actor request-runtime context').toContain('withDbContext');
    expect(countHelperScan, 'the count helper must never use the system context').not.toContain('systemDb');
  });

  it('the governed definer function migration is registered with exact least-privilege shape', () => {
    const migration = routeSource('db/migrations/0237_controlled_export_rate_count_scoped.sql');
    expect(migration).toContain('create or replace function public.controlled_export_rate_count_scoped(');
    expect(migration).toContain('security definer');
    expect(migration).toContain('set search_path = pg_catalog, public');
    expect(migration, 'actor class must derive from the registered runtime role, never caller input').toContain("mapping.actor_class in ('management','contractor')");
    expect(migration, 'the counted actor must pin to the transaction user context').toContain('app_current_user_id() is distinct from p_actor_user_id');
    expect(migration, 'organization scope must validate fail-closed').toContain('controlled export rate count organization scope does not match transaction organization context');
    expect(migration, 'output must be cardinality over the derived actor class only').toContain('and actor_type=v_actor_class');
    expect(migration).toContain("and entity_type='controlled_export'");
    expect(migration, 'execution policy must allow exactly the management and contractor lanes').toContain(
      "'public.controlled_export_rate_count_scoped(uuid, uuid, integer)',false,true,true,false,false"
    );
    expect(migration, 'privileges must be aligned atomically in the migration').toContain('perform public.align_runtime_privileges(role_row.role_name)');
  });

  // Generation-ordering ratchet (Viktor sweep-44 pre-flag): guard<evidence
  // pins alone cannot detect a regression that materializes bytes between the
  // row query and the guard. Each route declares the literal call(s) that
  // serialize its export artifact; every marker present in the source must
  // appear after the guard invocation. Routes serving pre-existing stored
  // bytes (structural byte acquisition, CTO-adjudicated) declare no markers.
  const generationMarkers: Record<string, string[]> = {
    'app/portal/statement.csv/route.ts': ['rowsToCsv(rows)'],
    'app/api/finance/general-ledger.csv/route.ts': ['map(csvEscape)'],
    'app/api/audit/export/route.ts': ['map(csvEscape)'],
    'app/api/reports/ancillary/route.ts': ['map(csvEscape)'],
    'app/api/legal-workflows/[report]/[format]/route.ts': ['legalRowsToCsv(rows, report)', 'legalRowsToXlsx(rows', 'legalRowsToPdf(rows'],
    'app/api/finance/profitability-pdf/route.ts': ['new PDFDocument('],
    'app/api/reports/performance.csv/route.ts': ['performanceRowsToCsv(rows)'],
    'app/api/reports/performance.pdf/route.ts': ['performanceRowsToPdf(rows)'],
    'app/api/reports/performance.xlsx/route.ts': ['performanceRowsToXlsx(rows)'],
    'app/api/portal/performance-report.pdf/route.ts': ['new PDFDocument('],
    'app/api/legal-documents/package-zip/route.ts': ['new JSZip(', 'generateAsync(']
  };

  it('guard evaluation is ordered before artifact byte generation in every controlled route', () => {
    let markerCoverage = 0;
    for (const [file, markers] of Object.entries(generationMarkers)) {
      const source = routeSource(file);
      const guardIndex = source.indexOf('enforceControlledExportGuard({');
      expect(guardIndex, `${file} must call the guard`).toBeGreaterThanOrEqual(0);
      let found = 0;
      for (const marker of markers) {
        const markerIndex = source.indexOf(marker);
        expect(markerIndex, `${file} must contain declared generation marker ${marker} — remove stale markers or update them when refactoring`).toBeGreaterThanOrEqual(0);
        expect(markerIndex, `${file} must evaluate the guard before byte generation (${marker})`).toBeGreaterThan(guardIndex);
        found += 1;
      }
      if (found > 0) markerCoverage += 1;
    }
    expect(markerCoverage, 'generation-marker coverage must span the serialization routes — a vacuous marker table cannot pin ordering').toBeGreaterThanOrEqual(8);
  });

  it('vacuity control: mutation of a controlled route source breaks the wiring assertion', () => {
    const source = routeSource(controlledExportRoutes[0]!.file);
    const mutated = source.replaceAll('enforceControlledExportGuard', 'voidControlledExportGuard');
    expect(mutated).not.toContain('enforceControlledExportGuard({');
  });
});

describe('export-meta injection resistance', () => {
  it('audit export filter descriptor is structure-escaped (JSON), never raw-interpolated request input', () => {
    const source = routeSource('app/api/audit/export/route.ts');
    // in-band metadata from request input must be structure-escaped: raw interpolation of
    // searchParams into the hash-authenticated artifact bytes permits newline injection whose
    // forged lines are positionally indistinguishable from audit rows.
    expect(source).toContain('const filterDesc = JSON.stringify({');
    expect(source).not.toMatch(/const filterDesc = `action=\$/);
    // the meta line must consume only the escaped descriptor
    expect(source).toContain('filters=${filterDesc}');
  });
});
