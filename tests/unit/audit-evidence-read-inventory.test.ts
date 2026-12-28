import { describe, expect, it } from 'vitest';
import {
  auditEvidenceReadRegistrations,
  normalizeSql,
  scanAuditEvidenceReadsInFile,
  scanRuntimeAuditEvidenceReads,
  type AuditEvidenceReadFinding,
  type AuditEvidenceReadRegistration
} from '@/lib/audit-evidence-read-inventory';

function matchesRegistration(entry: AuditEvidenceReadRegistration, finding: AuditEvidenceReadFinding) {
  return finding.file === entry.file
    && finding.functionName === entry.functionName
    && finding.normalizedSql !== null
    && entry.sqlShapeEvidence.every((fragment) => finding.normalizedSql!.includes(normalizeSql(fragment)));
}


function hasExplicitOrganizationPredicate(sql: string) {
  return /(?:\b[a-z][a-z0-9_]*\.)?organization_id\s*=\s*(?:\$\d+|[a-z][a-z0-9_]*\.organization_id)/i.test(sql);
}

describe('audit evidence read inventory', () => {
  it('machine-enumerates exactly the individually registered runtime audit_events reads', () => {
    const findings = scanRuntimeAuditEvidenceReads();

    expect(findings).toHaveLength(9);
    // lib/audit.ts carries no runtime audit_events read at all: the
    // controlled-export enforcement count executes through the governed
    // SECURITY DEFINER function controlled_export_rate_count_scoped (migration
    // 0237) on the actor's own request-runtime credential, so no audit_events
    // SQL exists in runtime source for that path. Every audit_events read
    // remains outside lib/audit.ts.
    expect(findings.filter((finding) => finding.file === 'lib/audit.ts')).toHaveLength(0);
    expect(auditEvidenceReadRegistrations.map((entry) => entry.id)).toEqual([
      'reports-audit-event-search',
      'uat-audit-evidence-count',
      'audit-evidence-export',
      'audit-evidence-export-universe-count',
      'datatruck-process-uploader-lineage',
      'datatruck-process-audit-idempotency',
      'datatruck-batch-context-uploader-lineage',
      'datatruck-batch-audit-idempotency',
      'datatruck-approval-reviewer-lineage'
    ]);

    for (const finding of findings) {
      expect(finding.sql, `${finding.file}:${finding.line} must use statically analyzable SQL`).not.toBeNull();
      expect(
        auditEvidenceReadRegistrations.filter((entry) => matchesRegistration(entry, finding)),
        `${finding.file}:${finding.line} must have exactly one individual registration`
      ).toHaveLength(1);
    }

    for (const entry of auditEvidenceReadRegistrations) {
      expect(
        findings.filter((finding) => matchesRegistration(entry, finding)),
        `${entry.id} must match exactly one scanned runtime read`
      ).toHaveLength(1);
    }
  }, 120_000);

  it('registers every read as sensitive non-credential management evidence metadata with exact shape and lane evidence', () => {
    for (const entry of auditEvidenceReadRegistrations) {
      expect(entry.classification).toBe('sensitive evidence-metadata, non-credential');
      expect(entry.file).toMatch(/^(app|lib)\//);
      expect(entry.functionName).not.toBe('<module>');
      expect(entry.requestPaths.length).toBeGreaterThan(0);
      expect(entry.selectedColumnsOrAggregateShape.length).toBeGreaterThan(0);
      expect(entry.sqlShapeEvidence.length).toBeGreaterThan(0);
      expect(entry.organizationScopingPredicateEvidence.length).toBeGreaterThan(0);
      expect(entry.organizationParameterEvidence).toContain('organizationId');
      if (entry.lane === 'management') {
        expect(entry.laneEvidence).toContain('management');
      } else {
        expect(entry.lane).toBe('controlled-system-enforcement');
        expect(entry.laneEvidence).toContain('controlled-system-enforcement');
        expect(entry.laneEvidence).toContain('lib/audit.ts');
      }
    }
  });

  it('ratchets explicit organization scoping in every runtime audit_events read rather than relying on RLS', () => {
    const findings = scanRuntimeAuditEvidenceReads();
    for (const finding of findings) {
      expect(finding.sql, `${finding.file}:${finding.line} must be statically analyzable`).not.toBeNull();
      expect(hasExplicitOrganizationPredicate(finding.sql ?? ''), `${finding.file}:${finding.line} lacks an explicit organization_id predicate`).toBe(true);

      const entry = auditEvidenceReadRegistrations.find((candidate) => matchesRegistration(candidate, finding));
      expect(entry, `${finding.file}:${finding.line} must be individually registered`).toBeDefined();
      for (const predicate of entry!.organizationScopingPredicateEvidence) {
        expect(finding.normalizedSql, `${entry!.id} must contain registered predicate ${predicate}`).toContain(normalizeSql(predicate));
      }
    }
  }, 120_000);

  it('detects read SQL that would fail the explicit organization-scoping ratchet', () => {
    const unscoped = scanAuditEvidenceReadsInFile('lib/example.ts', 'async function example(db: { query(sql: string): Promise<unknown> }) { await db.query(`select id from audit_events`); }');
    const scoped = scanAuditEvidenceReadsInFile('lib/example.ts', 'async function example(db: { query(sql: string): Promise<unknown> }) { await db.query(`select id from audit_events where organization_id=$1`); }');
    const dynamic = scanAuditEvidenceReadsInFile('lib/example.ts', 'async function example(db: { query(sql: string): Promise<unknown> }, suffix: string) { await db.query(`select id from audit_events where organization_id=$1 ${suffix}`); }');

    expect(unscoped).toHaveLength(1);
    expect(hasExplicitOrganizationPredicate(unscoped[0]!.sql ?? '')).toBe(false);
    expect(scoped).toHaveLength(1);
    expect(hasExplicitOrganizationPredicate(scoped[0]!.sql ?? '')).toBe(true);
    expect(dynamic).toHaveLength(1);
    expect(dynamic[0]!.sql).toBeNull();
  });

  it('keeps the UAT audit count organization-scoped with the page management organization', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync('app/(authenticated)/uat/page.tsx', 'utf8');

    expect(source).toContain('requireManagementContext(\'dashboard.executive.read\')');
    expect(source).toContain('(select count(*) from audit_events where organization_id=$1)::text audit_events');
    expect(source).toContain('[context.organizationId]');
    expect(source).not.toContain('(select count(*) from audit_events)::text audit_events');
  });
});
