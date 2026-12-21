import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');

const groups = {
  auditImmutability: [
    { file: 'db/migrations/0037_audit_update_delete_tripwire.sql', needles: ['audit_events_update_append_only_tripwire', 'audit_events_delete_append_only_tripwire'] },
    { file: 'db/migrations/0060_integration_infrastructure_security_hardening.sql', needles: ['apply_audit_chain_hash', 'previous_chain_hash', 'chain_hash'] },
    { file: 'db/migrations/0064_audit_chain_sequence.sql', needles: ['chain_sequence', 'audit_events_chain_order_seq'] },
    { file: 'db/migrations/0065_audit_chain_sequence_ordering.sql', needles: ['audit_chain_verification_state', 'force row level security', 'apply_audit_chain_hash'] },
    { file: 'db/migrations/0071_contractor_audit_chain_visibility.sql', needles: ['contractor-scoped audit inserts', 'apply_audit_chain_hash', 'chain_sequence'] },
    { file: 'db/migrations/0226_scoped_audit_native_fields.sql', needles: ['audit_insert_scoped', 'registered management or contractor request-runtime credential', 'audit organization scope does not match'] },
    { file: 'scripts/verify-audit-chain.ts', needles: ['strict genesis roots indicate a chain fork', 'chain hash payload mismatch', 'duplicate chain hash'] }
  ],
  tenantIsolationRls: [
    { file: 'db/migrations/0011_contractor_rls_hardening.sql', needles: ['tenant_contractor_isolation', 'app_current_organization_id', 'contractor_visible'] },
    { file: 'db/migrations/0042_freight_contractor_rls.sql', needles: ['freight', 'app_current_organization_id', 'contractor'] },
    { file: 'db/migrations/0105_performance_rls_write_hardening.sql', needles: ['performance_management_insert', 'performance_contractor_read', 'app_current_organization_id'] },
    { file: 'db/migrations/0221_runtime_privilege_governance.sql', needles: ['runtime_table_privilege_policy', 'append_only', 'revoke update, delete'] },
    { file: 'db/migrations/0225_auth_control_plane_foundation.sql', needles: ['runtime_table_privilege_policy', 'enable row level security', 'force row level security'] },
    { file: 'db/migrations/0230_auth_control_plane_forced_rls.sql', needles: ['enable row level security', 'force row level security'] }
  ],
  credentialBoundary: [
    { file: 'db/migrations/0060_integration_infrastructure_security_hardening.sql', needles: ['credentials_reference', 'secretref', 'env'] },
    { file: 'lib/request-server-environment.ts', needles: ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL', 'fail-closed'] },
    { file: 'deploy/scripts/validate-environment.sh', needles: ['request-serving', 'controlled-operations', 'DATABASE_URL_SYSTEM must not be present', 'MIGRATION_DATABASE_URL must not be present', 'no secret values were printed'] },
    { file: 'instrumentation.ts', needles: ['assertRequestServerEnvironmentIsolated', 'assertProductionAuthenticationIsolation'] },
    { file: 'scripts/check-request-server-env.ts', needles: ['probeControlledCredential', 'leakedSecret', 'became ready despite controlled credential presence'] }
  ],
  integrationWritebackBoundary: [
    { file: 'lib/integrations/contracts.ts', needles: ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false'] },
    { file: 'lib/integrations/mock-providers.ts', needles: ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false', 'no provider connectivity attempted'] },
    { file: 'db/migrations/0118_signature_webhook_intake_hardening.sql', needles: ['signature_webhook_rate_limits', 'webhook_secret_ref', 'server-side environment reference only'] },
    { file: 'db/migrations/0227_signature_webhook_control_plane.sql', needles: ['signature_webhook_consume_rate_limit', 'authorization|cookie|secret|token', 'fail closed'] }
  ],
  documentBoundary: [
    { file: 'lib/storage.ts', needles: ['scanDocumentBytesLocally', 'Executable binary signature detected', 'production malware scanning remains unconfigured'] },
    { file: 'app/api/documents/[documentId]/download/route.ts', needles: ['private,no-store', 'hashDocumentObject', 'createDocumentObjectReadStream'] },
    { file: 'app/api/legal-documents/template/[templateId]/redline/route.ts', needles: ['private,no-store', 'filePath.startsWith', '^[a-z0-9][a-z0-9-]{0,199}$'] }
  ],
  secretAndSyntheticPurity: [
    { file: 'scripts/secret-scan.ts', needles: ['AWS access key', 'private key block', 'GitHub token', 'Slack token', 'Stripe live secret', 'generic long bearer token'] },
    { file: 'scripts/scrub-inventory-scan.ts', needles: ['secrets.private-key-block', 'secrets.db-connection-string', 'pii.email', 'example\\.(?:com|org|net|invalid)', 'SCANNER_VERSION'] }
  ]
};

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static implementing-surface inventory only; presence is not runtime proof',
  groups: {}
};

let totalMissingFiles = 0;
let totalMissingNeedles = 0;
for (const [group, rows] of Object.entries(groups)) {
  result.groups[group] = rows.map(({ file, needles }) => {
    const exists = fs.existsSync(file);
    if (!exists) {
      totalMissingFiles += 1;
      return { file, exists, missingNeedles: needles };
    }
    const buffer = fs.readFileSync(file);
    const text = buffer.toString('utf8');
    const lower = text.toLowerCase();
    const lines = text.split(/\r?\n/);
    const hits = {};
    const missingNeedles = [];
    for (const needle of needles) {
      const index = lower.indexOf(needle.toLowerCase());
      if (index === -1) {
        missingNeedles.push(needle);
        continue;
      }
      hits[needle] = lines.flatMap((line, lineIndex) => line.toLowerCase().includes(needle.toLowerCase()) ? [lineIndex + 1] : []).slice(0, 12);
    }
    totalMissingNeedles += missingNeedles.length;
    return {
      file,
      exists,
      sha256: sha256(buffer),
      bytes: buffer.length,
      hits,
      missingNeedles
    };
  });
}
result.summary = {
  totalMissingFiles,
  totalMissingNeedles,
  pass: totalMissingFiles === 0 && totalMissingNeedles === 0
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-security-static-surfaces.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-security-static-surfaces.json', pass: result.summary.pass, totalMissingFiles, totalMissingNeedles }));
