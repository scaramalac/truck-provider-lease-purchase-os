import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const routePath = 'app/api/webhooks/signature/[provider]/[organizationId]/route.ts';
const contractPath = 'docs/signature-webhook-route-cutover-contract.md';
const inventorySourcePath = 'lib/cut-call-path-inventory.ts';
const inventoryDocPath = 'docs/CUT_CALL_PATH_INVENTORY.md';
const extractionIntegrationCommit = 'c4f1733bd457a965cbe6f41660baf29e9904db69';
const signatureWebhookCompletionIds = [
  'signature-webhook-rate-limit-system-lane',
  'signature-webhook-configuration-system-lane',
  'signature-webhook-ingest-system-lane'
];

describe('signature webhook route cutover contract', () => {
  it('ratchets the exact implemented governed-function route boundary', () => {
    const route = readFileSync(routePath, 'utf8');
    expect(route).not.toContain('systemDb');
    expect(route).not.toContain('consumeSignatureWebhookRateLimit');
    expect(route).not.toContain('getSignatureWebhookConfiguration');
    expect(route).not.toContain('ingestSignatureWebhook');
    expect(route.match(/public\.signature_webhook_consume_rate_limit\(\$1,\$2\)/g)).toHaveLength(1);
    expect(route.match(/public\.signature_webhook_resolve_configuration\(\$1,\$2,\$3\)/g)).toHaveLength(1);
    expect(route.match(/public\.signature_webhook_ingest\(\$1,\$2,\$3,\$4::jsonb,\$5,\$6::text\[\]\)/g)).toHaveLength(1);
    expect(route).toContain('sha256Hex(signatureWebhookRateLimitKey(request))');
    expect(route.match(/withDbContext\(\{ actorType: 'anonymous' \},/g)).toHaveLength(3);
    expect(route).not.toContain("withDbContext({ actorType: 'anonymous', organizationId }");
    expect(route.indexOf('public.signature_webhook_consume_rate_limit')).toBeLessThan(route.indexOf('const body = await readBoundedBody'));
    expect(route.indexOf('const body = await readBoundedBody')).toBeLessThan(route.indexOf('public.signature_webhook_ingest'));
    expect(route).toContain('SIGNATURE_WEBHOOK_MAX_BODY_BYTES');
  });

  it('binds the written contract to final extraction interfaces, activation evidence, and fail-closed trust rules', () => {
    const contract = readFileSync(contractPath, 'utf8');
    expect(contract).toContain('AUTH-A → CUT → webhook extraction → AUTH-B');
    expect(contract).toContain('`0226`');
    expect(contract).toContain('`0227`');
    expect(contract).toContain('`0230` or the next free migration number');
    expect(contract).toContain('signature_webhook_system_credential_extraction');
    expect(contract).toContain('signature_provider_activation');
    expect(contract).toContain('never trust caller-supplied verification state');
    expect(contract).toContain('no remaining request-path `systemDb` in the webhook route');
    expect(contract).toContain('60 accepted attempts and rejection of attempt 61');
    expect(contract).toContain('p_rate_key_sha256 text');
    expect(contract).toContain('p_validation_secrets text[]');
  });

  it('registers webhook extraction closure through existing machine evidence without provider activation', () => {
    const contract = readFileSync(contractPath, 'utf8');
    const inventorySource = readFileSync(inventorySourcePath, 'utf8');
    const inventoryDoc = readFileSync(inventoryDocPath, 'utf8');

    expect(contract).toContain('signature_webhook_system_credential_extraction` is closed for the webhook-extraction scope');
    expect(contract).toContain('registered by existing machine artifacts rather than by a new migration or registry mechanism');
    expect(contract).toContain(`Integration commit \`${extractionIntegrationCommit}\``);
    expect(contract).toContain('tests/unit/signature-webhook-route-cutover-contract.test.ts');
    expect(contract).toContain('tests/unit/signature-webhook-control-plane.test.ts');
    expect(contract).toContain('tests/unit/signature-webhook-hardening.test.ts');
    expect(contract).toContain('does not activate a real signature provider');
    expect(contract).toContain('`signature_provider_activation` remains an open production gate');

    for (const id of signatureWebhookCompletionIds) {
      expect(inventorySource).toContain(`id: '${id}'`);
      expect(inventorySource).toContain(`'${id}': 'CUT complete:`);
      expect(inventoryDoc).toContain(`| \`${id}\` | governed-cutover-complete |`);
    }
  });

  it.todo('production activation evidence: satisfy signature_provider_activation before any real signature-provider activation');
});
