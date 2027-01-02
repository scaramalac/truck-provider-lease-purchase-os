import '../load-env-helper';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { controlledSystemAuditFallbackException } from '@/lib/audit-fallback-exception';

const approvedSystemDbFiles = [
  controlledSystemAuditFallbackException.file,
];

const approvedAuditFallbacks = [
  ['app/api/documents/[documentId]/download/route.ts', 30, 'dynamic', 'document.downloaded'],
  ['app/api/legal-documents/package-zip/route.ts', 58, 'management', 'legal.package_zip_generated'],
  ['lib/actions/admin-users.ts', 90, 'management', 'user.invite_conflict_rejected'],
  ['lib/actions/admin-users.ts', 218, 'management', 'auth.password_reset_conflict_rejected'],
  ['lib/actions/auth.ts', 121, 'management', 'auth.mfa_enabled'],
  ['lib/actions/decisions.ts', 47, 'management', 'management_decision.updated'],
  ['lib/actions/financial-scenarios.ts', 18, 'management', 'finance.scenario_saved'],
  ['lib/actions/financial-scenarios.ts', 40, 'management', 'dynamic'],
  ['lib/actions/legal-documents.ts', 29, 'management', 'dynamic'],
  ['lib/actions/legal-workflow.ts', 53, 'management', 'legal.workflow_recalculated'],
  ['lib/actions/legal-workflow.ts', 88, 'contractor', 'legal.electronic_consent_granted'],
  ['lib/actions/legal-workflow.ts', 115, 'contractor', 'legal.electronic_consent_withdrawn'],
  ['lib/actions/legal-workflow.ts', 195, 'management', 'legal.documents_approved_for_presentation'],
  ['lib/actions/legal-workflow.ts', 305, 'management', 'legal.synthetic_signature_package_created'],
  ['lib/actions/legal-workflow.ts', 445, 'contractor', 'legal.synthetic_signing_declined'],
  ['lib/actions/legal-workflow.ts', 463, 'management', 'legal.synthetic_signature_package_cancelled'],
  ['lib/actions/legal-workflow.ts', 524, 'management', 'legal.manual_execution_submitted'],
  ['lib/actions/legal-workflow.ts', 552, 'management', 'legal.manual_execution_verified'],
  ['lib/actions/lifecycle.ts', 75, 'management', 'contractor.application_submitted'],
  ['lib/actions/lifecycle.ts', 155, 'management', 'contractor.compliance_record_created'],
  ['lib/actions/lifecycle.ts', 390, 'management', 'purchase.payment_conflict_rejected'],
  ['lib/actions/performance-operations.ts', 50, 'management', 'performance.violation_updated'],
  ['lib/actions/performance-operations.ts', 78, 'management', 'performance.equipment_incident_adjudicated'],
  ['lib/actions/performance-operations.ts', 104, 'management', 'performance.complaint_investigated'],
  ['lib/actions/performance-operations.ts', 131, 'management', 'performance.load_outcome_updated'],
  ['lib/actions/performance-operations.ts', 156, 'management', 'performance.compliance_record_reviewed'],
  ['lib/actions/performance-operations.ts', 191, 'management', 'performance.qualification_status_recorded'],
  ['lib/actions/performance.ts', 66, 'management', 'performance.coaching_plan_created'],
  ['lib/actions/performance.ts', 90, 'management', 'performance.coaching_plan_updated'],
  ['lib/actions/performance.ts', 125, 'contractor', 'performance.dispute_submitted'],
  ['lib/actions/performance.ts', 153, 'management', 'performance.dispute_reviewed'],
  ['lib/actions/performance.ts', 266, 'management', 'performance.policy_draft_created'],
  ['lib/actions/performance.ts', 310, 'management', 'dynamic'],
  ['lib/export-governance.ts', 145, 'dynamic', 'dynamic']
] as const;

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) ? [path.replace(/\\/g, '/')] : [];
  }).sort();
}

function lineNumber(source: string, offset: number) {
  return source.slice(0, offset).split('\n').length;
}

function scanBalancedCall(source: string, start: number) {
  let depth = 1;
  let quote: string | null = null;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index]!;
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') quote = char;
    else if (char === '(') depth += 1;
    else if (char === ')') {
      depth -= 1;
      if (depth === 0) return { body: source.slice(start, index), end: index };
    }
  }
  throw new Error('unbalanced auditLog call');
}

function hasTopLevelComma(callBody: string) {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  for (const char of callBody) {
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') quote = char;
    else if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) depth -= 1;
    else if (char === ',' && depth === 0) return true;
  }
  return false;
}

function fieldValue(callBody: string, field: 'actorType' | 'action') {
  return callBody.match(new RegExp(`${field}\\s*:\\s*['\"]([^'\"]+)`))?.[1] ?? 'dynamic';
}

function auditFallbackInventory() {
  const inventory: Array<[string, number, string, string]> = [];
  for (const root of ['app', 'lib']) {
    for (const file of sourceFiles(root)) {
      if (file === 'lib/audit.ts') continue;
      const source = readFileSync(file, 'utf8');
      let searchFrom = 0;
      while (true) {
        const callStart = source.indexOf('auditLog(', searchFrom);
        if (callStart === -1) break;
        const bodyStart = callStart + 'auditLog('.length;
        const call = scanBalancedCall(source, bodyStart);
        if (!hasTopLevelComma(call.body)) {
          inventory.push([file, lineNumber(source, callStart), fieldValue(call.body, 'actorType'), fieldValue(call.body, 'action')]);
        }
        searchFrom = call.end + 1;
      }
    }
  }
  return inventory.sort(([leftFile, leftLine], [rightFile, rightLine]) => leftFile === rightFile ? leftLine - rightLine : leftFile.localeCompare(rightFile));
}

describe('request system-credential extraction inventory', () => {
  it('ratchets the approved post-CUT-core request-path systemDb inventory exactly', () => {
    const actual = ['app', 'lib'].flatMap((root) => sourceFiles(root))
      .filter((file) => file !== 'lib/db.ts')
      .filter((file) => /\bsystemDb\s*\(/.test(readFileSync(file, 'utf8')))
      .sort();
    expect(actual).toEqual(approvedSystemDbFiles);
  }, 120_000);

  it('ratchets the exact no-client audit fallback inventory and zero request-runtime system/anonymous call sites', () => {
    const actual = auditFallbackInventory();
    expect(actual).toEqual([...approvedAuditFallbacks]);
    expect(actual.filter(([, , actorType]) => actorType === 'system' || actorType === 'anonymous')).toEqual([]);
  });

  it('keeps the signature webhook route on governed anonymous functions without request-path systemDb', () => {
    const route = readFileSync('app/api/webhooks/signature/[provider]/[organizationId]/route.ts', 'utf8');
    expect(route).not.toContain('systemDb');
    expect(route).toContain('public.signature_webhook_consume_rate_limit($1,$2)');
    expect(route).toContain('public.signature_webhook_resolve_configuration($1,$2,$3)');
    expect(route).toContain('public.signature_webhook_ingest($1,$2,$3,$4::jsonb,$5,$6::text[])');
    expect(route).toContain('sha256Hex(signatureWebhookRateLimitKey(request))');
  });

  it('ratchets post-AUTH transitional access invariants for webhook evidence and audit tables', async () => {
    await systemDb(async (db) => {
      const rows = await db.query<{ table_name: string; actor_class: string; privilege_mode: string }>(
        `with expected_keys(table_name,actor_class) as (values
          ('audit_events','anonymous'),('audit_events','contractor'),('audit_events','management'),('audit_events','system'),
          ('signature_envelopes','anonymous'),('signature_envelopes','contractor'),
          ('signature_events','anonymous'),('signature_events','contractor'),('signature_events','management'),('signature_events','system'),
          ('signature_provider_configurations','anonymous'),('signature_provider_configurations','contractor'),
          ('signature_reconciliation_runs','anonymous'),('signature_reconciliation_runs','contractor'),
          ('signature_webhook_intake','anonymous'),('signature_webhook_intake','contractor'),
          ('signature_webhook_processing_events','anonymous'),('signature_webhook_processing_events','contractor'),('signature_webhook_processing_events','management'),('signature_webhook_processing_events','system'),
          ('signature_webhook_rate_limits','anonymous'),('signature_webhook_rate_limits','contractor')
        )
        select policy.table_name,policy.actor_class,policy.privilege_mode
          from runtime_table_privilege_policy policy
          join expected_keys expected using(table_name,actor_class)
         order by policy.table_name,policy.actor_class`
      );
      expect(rows.rows).toEqual([
        { table_name: 'audit_events', actor_class: 'anonymous', privilege_mode: 'read_only' },
        { table_name: 'audit_events', actor_class: 'contractor', privilege_mode: 'append_only' },
        { table_name: 'audit_events', actor_class: 'management', privilege_mode: 'append_only' },
        { table_name: 'audit_events', actor_class: 'system', privilege_mode: 'append_only' },
        { table_name: 'signature_envelopes', actor_class: 'anonymous', privilege_mode: 'read_only' },
        { table_name: 'signature_envelopes', actor_class: 'contractor', privilege_mode: 'read_only' },
        { table_name: 'signature_events', actor_class: 'anonymous', privilege_mode: 'read_only' },
        { table_name: 'signature_events', actor_class: 'contractor', privilege_mode: 'read_only' },
        { table_name: 'signature_events', actor_class: 'management', privilege_mode: 'append_only' },
        { table_name: 'signature_events', actor_class: 'system', privilege_mode: 'append_only' },
        { table_name: 'signature_provider_configurations', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_provider_configurations', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_reconciliation_runs', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_reconciliation_runs', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_intake', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_intake', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'management', privilege_mode: 'read_only' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'system', privilege_mode: 'append_only' },
        { table_name: 'signature_webhook_rate_limits', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_rate_limits', actor_class: 'contractor', privilege_mode: 'no_access' },
      ]);
    });
  });
});

describe('AUTH-A/CUT target conformance specifications', () => {
  describe('audit_insert_scoped', () => {
    it.todo('is migration-owned SECURITY DEFINER, volatile, fully qualified, registered, and executable only by management and contractor');
    it.todo('derives actor class and actor user from caller-class database context rather than trusting actorType input');
    it.todo('requires exact organization context and rejects missing, malformed, or cross-tenant scope');
    it.todo('forces contractor audit rows to the authenticated contractor context and rejects cross-contractor writes');
    it.todo('validates optional management contractor references belong to the same organization');
    it.todo('denies anonymous and system execution while preserving internal audit writes in governed auth/claim functions');
    it.todo('inserts exactly one append-only audit row without weakening chain hash, sequence, hash-shape, update, or delete controls');
    it.todo('leaves zero rows after any scope-validation failure');
    it.todo('supports concurrent inserts without lost rows or chain-sequence duplication');
  });

  describe('request-runtime extraction attestation', () => {
    it('fails if DATABASE_URL_SYSTEM or MIGRATION_DATABASE_URL is present in request-serving environment validation', () => {
      const script = readFileSync('deploy/scripts/validate-environment.sh', 'utf8');
      const machineEvidence = readFileSync('tests/unit/phase13-environment-validation.test.ts', 'utf8');
      expect(script).toContain('environment_lane="${2:-request-serving}"');
      expect(script).toContain('if [[ "$environment_lane" == "request-serving" && -v DATABASE_URL_SYSTEM ]]; then');
      expect(script).toContain('DATABASE_URL_SYSTEM must not be present in a request-serving environment');
      expect(script).toContain('if [[ "$environment_lane" == "request-serving" && -v MIGRATION_DATABASE_URL ]]; then');
      expect(script).toContain('MIGRATION_DATABASE_URL must not be present in a request-serving environment');
      expect(machineEvidence).toContain('hard-fails when DATABASE_URL_SYSTEM is present in a default request-serving environment');
      expect(machineEvidence).toContain('hard-fails when DATABASE_URL_SYSTEM is present even with an empty value in an explicit request-serving environment');
      expect(machineEvidence).toContain('hard-fails when MIGRATION_DATABASE_URL is present in a default request-serving environment');
      expect(machineEvidence).toContain('hard-fails when MIGRATION_DATABASE_URL is present even with an empty value in an explicit request-serving environment');
      expect(machineEvidence).toContain("not.toContain('system-password')");
      expect(machineEvidence).toContain("not.toContain('migration-password')");
      expect(machineEvidence).toContain('allows a distinct DATABASE_URL_SYSTEM only in controlled-operations validation');
    });
    it('fail-closes request-server startup when controlled credentials are present in its own process environment', () => {
      const instrumentation = readFileSync('instrumentation.ts', 'utf8');
      const guard = readFileSync('lib/request-server-environment.ts', 'utf8');
      const probe = readFileSync('scripts/check-request-server-env.ts', 'utf8');
      const machineEvidence = readFileSync('tests/unit/request-server-environment.test.ts', 'utf8');
      expect(instrumentation.indexOf('assertRequestServerEnvironmentIsolated')).toBeLessThan(instrumentation.indexOf("process.env.NEXT_RUNTIME !== 'nodejs'"));
      expect(guard).toContain("['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']");
      expect(guard).toContain('Object.prototype.hasOwnProperty.call(env, key)');
      expect(guard).not.toContain('env[key]');
      expect(probe).toContain("probeControlledCredential('DATABASE_URL_SYSTEM', controlledValue)");
      expect(probe).toContain("probeControlledCredential('DATABASE_URL_SYSTEM', '')");
      expect(probe).toContain("probeControlledCredential('MIGRATION_DATABASE_URL', controlledValue)");
      expect(probe).toContain("probeControlledCredential('MIGRATION_DATABASE_URL', '')");
      expect(probe).toContain('sawReadiness');
      expect(probe).toContain('leakedSecret');
      expect(machineEvidence).toContain('hard-fails when %s is present with an empty value');
      expect(machineEvidence).toContain('without exposing its value');
    });
    it.todo('fails if any request path imports systemDb outside the approved controlled-job allowlist');
    it.todo('proves management and contractor request execution use separate runtime credentials after session resolution');
    it.todo('proves staging and production runtime environments do not contain DATABASE_URL_SYSTEM');
  });
});
