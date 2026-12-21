import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { generateTotpCode, generateTotpSecret, verifyTotp, verifyTotpStep, base32Decode } from '../../lib/mfa';
import { encryptSecret, decryptSecret, hashToken } from '../../lib/crypto';
import { scanDocumentBytesLocally } from '../../lib/storage';
import { previewDemoMfaBypassEnabled, PREVIEW_DEMO_OWNER_EMAIL } from '../../lib/auth/production-isolation';
import { createMockIntegrationProviderAdapter } from '../../lib/integrations/mock-providers';
import type { IntegrationProviderKey } from '../../lib/integrations/contracts';
import { auditEvidenceReadRegistrations, scanRuntimeAuditEvidenceReads } from '../../lib/audit-evidence-read-inventory';

process.env.DATABASE_URL ||= 'postgres://localhost/synthetic_security_probe';
process.env.AUTH_SECRET ||= 'synthetic-security-probe-auth-secret-32-plus';

const secret = generateTotpSecret();
const fixedTime = new Date('2026-12-17T12:00:00Z');
const totpCode = generateTotpCode(secret, fixedTime);
const expectedStep = BigInt(Math.floor(fixedTime.getTime() / 1000 / 30));
const totp = {
  secretBytes: base32Decode(secret).length,
  validCodeAccepted: verifyTotp(secret, totpCode, fixedTime),
  exactStepReturned: verifyTotpStep(secret, totpCode, fixedTime, 0) === expectedStep,
  malformedRejected: verifyTotp(secret, 'not-a-code', fixedTime) === false,
  emptyRejected: verifyTotp(secret, '', fixedTime) === false
};
totp.pass = totp.secretBytes === 20 && totp.validCodeAccepted && totp.exactStepReturned && totp.malformedRejected && totp.emptyRejected;

const plaintext = 'SYNTHETIC-PROBE-SECRET-NOT-REAL';
const encrypted = encryptSecret(plaintext);
const tampered = `${encrypted.slice(0, -1)}${encrypted.endsWith('A') ? 'B' : 'A'}`;
let tamperRejected = false;
try { decryptSecret(tampered); } catch { tamperRejected = true; }
const encryption = {
  roundTrip: decryptSecret(encrypted) === plaintext,
  ciphertextOmitsPlaintext: !encrypted.includes(plaintext),
  tamperRejected,
  tokenHashShape: /^[0-9a-f]{64}$/.test(hashToken('synthetic-token')),
  tokenHashNotPlaintext: hashToken('synthetic-token') !== 'synthetic-token'
};
encryption.pass = encryption.roundTrip && encryption.ciphertextOmitsPlaintext && encryption.tamperRejected && encryption.tokenHashShape && encryption.tokenHashNotPlaintext;

const documentScanning = {
  cleanPdf: scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\nplain synthetic pdf\n%%EOF')).status,
  activePdf: scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\n/JavaScript /OpenAction\n%%EOF')).status,
  executable: scanDocumentBytesLocally('text/plain', Buffer.from('MZ executable prefix')).status
};
documentScanning.pass = documentScanning.cleanPdf === 'clean' && documentScanning.activePdf === 'suspicious' && documentScanning.executable === 'infected';

process.env.APP_ENV = 'development';
process.env.ALLOW_PREVIEW_DEMO_MFA_BYPASS = 'true';
const devExact = previewDemoMfaBypassEnabled(PREVIEW_DEMO_OWNER_EMAIL);
const devWrongEmail = previewDemoMfaBypassEnabled('wrong@example.invalid');
process.env.APP_ENV = 'production';
const prodExact = previewDemoMfaBypassEnabled(PREVIEW_DEMO_OWNER_EMAIL);
process.env.APP_ENV = 'development';
const previewBoundary = {
  devExact,
  devWrongEmail,
  prodExact,
  pass: devExact === true && devWrongEmail === false && prodExact === false
};

const providerKeys: IntegrationProviderKey[] = ['datatruck', 'eld_provider', 'gps_provider', 'accounting_system', 'electronic_signature', 'fuel_card', 'tms_provider'];
const providerRows = providerKeys.map((provider) => {
  const adapter = createMockIntegrationProviderAdapter(provider, { syntheticOnly: true, providers: {} });
  return {
    provider,
    mockOnly: adapter.capabilities.mockOnly,
    productionActivated: adapter.capabilities.productionActivated,
    productionWritebackEnabled: adapter.capabilities.productionWritebackEnabled,
    idempotencyRequired: adapter.capabilities.idempotencyRequired,
    retryOwnership: adapter.capabilities.retryOwnership
  };
});
const integrationBoundary = {
  providerRows,
  pass: providerRows.every((row) => row.mockOnly === true && row.productionActivated === false && row.productionWritebackEnabled === false && row.idempotencyRequired === true && row.retryOwnership === 'application')
};

const auditReads = scanRuntimeAuditEvidenceReads();
const organizationPredicate = /(?:\b[a-z][a-z0-9_]*\.)?organization_id\s*=\s*(?:\$\d+|[a-z][a-z0-9_]*\.organization_id)/i;
const auditInventory = {
  runtimeReadCount: auditReads.length,
  registrationCount: auditEvidenceReadRegistrations.length,
  allStaticallyAnalyzable: auditReads.every((row) => row.sql !== null),
  allOrganizationScoped: auditReads.every((row) => organizationPredicate.test(row.sql ?? '')),
  ids: auditEvidenceReadRegistrations.map((row) => row.id)
};
auditInventory.pass = auditInventory.runtimeReadCount === 8 && auditInventory.registrationCount === 8 && auditInventory.allStaticallyAnalyzable && auditInventory.allOrganizationScoped;

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  positiveControls: {
    totp,
    encryption,
    documentScanning,
    previewBoundary,
    integrationBoundary,
    auditInventory
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co-security-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-security-positive.json', pass: result.pass }));
