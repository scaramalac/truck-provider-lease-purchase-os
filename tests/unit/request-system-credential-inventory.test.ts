import '../load-env-helper';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';

const approvedSystemDbFiles = [
  'app/api/webhooks/signature/[provider]/[organizationId]/route.ts',
  'app/select-organization/page.tsx',
  'lib/actions/admin-users.ts',
  'lib/actions/auth.ts',
  'lib/audit.ts',
  'lib/auth/session.ts'
];

const approvedAuditFallbacks = [
  ['app/api/documents/[documentId]/download/route.ts', 17, 'dynamic', 'document.downloaded'],
  ['app/api/legal-documents/package-zip/route.ts', 45, 'management', 'legal.package_zip_generated'],
  ['lib/actions/admin-users.ts', 95, 'management', 'user.invite_conflict_rejected'],
  ['lib/actions/admin-users.ts', 112, 'management', 'auth.sessions_revoked'],
  ['lib/actions/admin-users.ts', 225, 'management', 'auth.password_reset_conflict_rejected'],
  ['lib/actions/auth.ts', 90, 'dynamic', 'auth.login_success'],
  ['lib/actions/auth.ts', 107, 'management', 'auth.organization_selected'],
  ['lib/actions/auth.ts', 128, 'management', 'auth.mfa_enabled'],
  ['lib/actions/decisions.ts', 44, 'management', 'management_decision.updated'],
  ['lib/actions/financial-scenarios.ts', 17, 'management', 'finance.scenario_saved'],
  ['lib/actions/financial-scenarios.ts', 35, 'management', 'dynamic'],
  ['lib/actions/legal-documents.ts', 29, 'management', 'dynamic'],
  ['lib/actions/legal-workflow.ts', 47, 'management', 'legal.workflow_recalculated'],
  ['lib/actions/legal-workflow.ts', 77, 'contractor', 'legal.electronic_consent_granted'],
  ['lib/actions/legal-workflow.ts', 143, 'management', 'legal.synthetic_signature_package_created'],
  ['lib/actions/legal-workflow.ts', 256, 'contractor', 'legal.synthetic_signing_declined'],
  ['lib/actions/legal-workflow.ts', 270, 'management', 'legal.synthetic_signature_package_cancelled'],
  ['lib/actions/legal-workflow.ts', 311, 'management', 'legal.manual_execution_submitted'],
  ['lib/actions/legal-workflow.ts', 325, 'management', 'legal.manual_execution_verified'],
  ['lib/actions/lifecycle.ts', 44, 'management', 'contractor.application_submitted'],
  ['lib/actions/lifecycle.ts', 95, 'management', 'contractor.compliance_record_created'],
  ['lib/actions/lifecycle.ts', 276, 'management', 'purchase.payment_conflict_rejected'],
  ['lib/actions/performance-analytics.ts', 27, 'management', 'performance.alert_rule_updated'],
  ['lib/actions/performance-analytics.ts', 47, 'management', 'performance.alert_event_updated'],
  ['lib/actions/performance-operations.ts', 34, 'management', 'performance.violation_updated'],
  ['lib/actions/performance-operations.ts', 61, 'management', 'performance.equipment_incident_adjudicated'],
  ['lib/actions/performance-operations.ts', 86, 'management', 'performance.complaint_investigated'],
  ['lib/actions/performance-operations.ts', 112, 'management', 'performance.load_outcome_updated'],
  ['lib/actions/performance-operations.ts', 136, 'management', 'performance.compliance_record_reviewed'],
  ['lib/actions/performance-operations.ts', 171, 'management', 'performance.qualification_status_recorded'],
  ['lib/actions/performance.ts', 56, 'management', 'performance.coaching_plan_created'],
  ['lib/actions/performance.ts', 79, 'management', 'performance.coaching_plan_updated'],
  ['lib/actions/performance.ts', 105, 'contractor', 'performance.dispute_submitted'],
  ['lib/actions/performance.ts', 132, 'management', 'performance.dispute_reviewed'],
  ['lib/actions/performance.ts', 245, 'management', 'performance.policy_draft_created'],
  ['lib/actions/performance.ts', 285, 'management', 'dynamic']
] as const;

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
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
  it('ratchets the approved post-AUTH request-path systemDb inventory exactly', () => {
    const actual = ['app', 'lib'].flatMap((root) => sourceFiles(root))
      .filter((file) => file !== 'lib/db.ts')
      .filter((file) => /\bsystemDb\s*\(/.test(readFileSync(file, 'utf8')))
      .sort();
    expect(actual).toEqual(approvedSystemDbFiles);
  });

  it('ratchets the exact audit fallback call inventory before caller-class cutover', () => {
    expect(auditFallbackInventory()).toEqual([...approvedAuditFallbacks]);
  });

  it('keeps current signature webhook system use to rate limit, configuration lookup, and ingest', () => {
    const route = readFileSync('app/api/webhooks/signature/[provider]/[organizationId]/route.ts', 'utf8');
    expect(route.match(/systemDb\(async/g)).toHaveLength(3);
    expect(route).toContain('consumeSignatureWebhookRateLimit');
    expect(route).toContain('getSignatureWebhookConfiguration');
    expect(route).toContain('ingestSignatureWebhook');
  });

  it('ratchets the post-AUTH transitional privilege-registry posture for webhook evidence and audit tables', async () => {
    await systemDb(async (db) => {
      const rows = await db.query<{ table_name: string; actor_class: string; privilege_mode: string }>(
        `select table_name,actor_class,privilege_mode
           from runtime_table_privilege_policy
          where table_name = any($1::text[])
          order by table_name,actor_class`,
        [[
          'audit_events',
          'signature_envelopes',
          'signature_events',
          'signature_provider_configurations',
          'signature_reconciliation_runs',
          'signature_webhook_intake',
          'signature_webhook_processing_events',
          'signature_webhook_rate_limits'
        ]]
      );
      expect(rows.rows).toEqual([
        { table_name: 'audit_events', actor_class: 'anonymous', privilege_mode: 'read_only' },
        { table_name: 'audit_events', actor_class: 'contractor', privilege_mode: 'append_only' },
        { table_name: 'audit_events', actor_class: 'management', privilege_mode: 'append_only' },
        { table_name: 'audit_events', actor_class: 'system', privilege_mode: 'append_only' },
        { table_name: 'signature_envelopes', actor_class: 'anonymous', privilege_mode: 'read_only' },
        { table_name: 'signature_envelopes', actor_class: 'contractor', privilege_mode: 'read_only' },
        { table_name: 'signature_envelopes', actor_class: 'management', privilege_mode: 'mutable_no_delete' },
        { table_name: 'signature_envelopes', actor_class: 'system', privilege_mode: 'mutable_no_delete' },
        { table_name: 'signature_events', actor_class: 'anonymous', privilege_mode: 'read_only' },
        { table_name: 'signature_events', actor_class: 'contractor', privilege_mode: 'read_only' },
        { table_name: 'signature_events', actor_class: 'management', privilege_mode: 'append_only' },
        { table_name: 'signature_events', actor_class: 'system', privilege_mode: 'append_only' },
        { table_name: 'signature_provider_configurations', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_provider_configurations', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_provider_configurations', actor_class: 'management', privilege_mode: 'mutable_no_delete' },
        { table_name: 'signature_provider_configurations', actor_class: 'system', privilege_mode: 'mutable_no_delete' },
        { table_name: 'signature_reconciliation_runs', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_reconciliation_runs', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_reconciliation_runs', actor_class: 'management', privilege_mode: 'read_only' },
        { table_name: 'signature_reconciliation_runs', actor_class: 'system', privilege_mode: 'mutable_no_delete' },
        { table_name: 'signature_webhook_intake', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_intake', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_intake', actor_class: 'management', privilege_mode: 'read_only' },
        { table_name: 'signature_webhook_intake', actor_class: 'system', privilege_mode: 'mutable' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'anonymous', privilege_mode: 'read_only' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'contractor', privilege_mode: 'read_only' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'management', privilege_mode: 'append_only' },
        { table_name: 'signature_webhook_processing_events', actor_class: 'system', privilege_mode: 'append_only' },
        { table_name: 'signature_webhook_rate_limits', actor_class: 'anonymous', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_rate_limits', actor_class: 'contractor', privilege_mode: 'no_access' },
        { table_name: 'signature_webhook_rate_limits', actor_class: 'management', privilege_mode: 'read_only' },
        { table_name: 'signature_webhook_rate_limits', actor_class: 'system', privilege_mode: 'mutable' }
      ]);
    });
  });
});

describe('AUTH-A/CUT target conformance specifications', () => {
  describe('signature_webhook_consume_rate_limit', () => {
    it.todo('is migration-owned SECURITY DEFINER, volatile, fully qualified, registered, and executable only by the approved webhook actor class');
    it.todo('rejects non-SHA-256 rate-key input without writing raw IP/header material');
    it.todo('allows exactly 60 requests in a fixed 60-second window and rejects the 61st');
    it.todo('resets an expired fixed window and keeps independent keys isolated');
    it.todo('cleans only rows older than 10 minutes');
    it.todo('is atomic under concurrent same-key execution with no lost updates');
    it.todo('does not grant direct runtime SELECT/INSERT/UPDATE/DELETE on signature_webhook_rate_limits');
  });

  describe('signature_webhook_ingest', () => {
    it.todo('has an explicit coordinator-approved trust boundary: controlled worker verification or independently reproducible database proof');
    it.todo('never trusts a caller-supplied verified flag or arbitrary caller-selected secret');
    it.todo('validates provider, organization, environment, configuration state, and exact endpoint identity before verified processing');
    it.todo('enforces the 64 KiB payload bound and synthetic required-field/timestamp freshness rules');
    it.todo('accepts active and previous rotation secrets without exposing secret or verifier material');
    it.todo('quarantines malformed, stale, invalid-signature, unknown-envelope, and nonprogressing evidence with redacted/hashed identifiers');
    it.todo('retains full raw payload only for verified events matched to an envelope in the same organization and provider');
    it.todo('deduplicates by organization/provider/event identifier without duplicated side effects');
    it.todo('atomically writes intake, signature event, reconciliation run, processing event, and processing-state update or none of them');
    it.todo('preserves terminal and watermark status progression and never creates executed legal documents');
    it.todo('enforces the 200 quarantined-events-per-hour cap atomically');
    it.todo('leaves retention deletion to a controlled job rather than request ingest');
    it.todo('prevents cross-tenant endpoint/configuration/envelope use');
    it.todo('does not grant direct runtime mutation privileges on webhook-control/evidence tables');
  });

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
    it.todo('fails if DATABASE_URL_SYSTEM remains in request-runtime environment validation after CUT');
    it.todo('fails if any request path imports systemDb outside the approved controlled-job allowlist');
    it.todo('proves management and contractor request execution use separate runtime credentials after session resolution');
    it.todo('proves staging and production runtime environments do not contain DATABASE_URL_SYSTEM');
  });
});
