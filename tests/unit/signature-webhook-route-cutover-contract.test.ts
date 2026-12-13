import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const routePath = 'app/api/webhooks/signature/[provider]/[organizationId]/route.ts';
const contractPath = 'docs/signature-webhook-route-cutover-contract.md';

describe('signature webhook route cutover contract', () => {
  it('ratchets the exact pre-extraction controlled-system boundary', () => {
    const route = readFileSync(routePath, 'utf8');
    expect(route.match(/systemDb\(async/g)).toHaveLength(3);
    expect(route).toContain('consumeSignatureWebhookRateLimit');
    expect(route).toContain('getSignatureWebhookConfiguration');
    expect(route).toContain('ingestSignatureWebhook');
    expect(route).toContain('SIGNATURE_WEBHOOK_MAX_BODY_BYTES');
    expect(route).not.toContain('signature_webhook_consume_rate_limit(');
    expect(route).not.toContain('signature_webhook_ingest(');
  });

  it('binds the written contract to extraction sequencing, activation evidence, and fail-closed trust rules', () => {
    const contract = readFileSync(contractPath, 'utf8');
    expect(contract).toContain('AUTH-A → CUT → webhook extraction → AUTH-B');
    expect(contract).toContain('`0226`');
    expect(contract).toContain('`0227`');
    expect(contract).toContain('`0228` or the next free migration number');
    expect(contract).toContain('signature_webhook_system_credential_extraction');
    expect(contract).toContain('signature_provider_activation');
    expect(contract).toContain('never trust caller-supplied verification state');
    expect(contract).toContain('no remaining request-path `systemDb` in the webhook route');
    expect(contract).toContain('60 accepted attempts and rejection of attempt 61');
  });

  it.todo('post-extraction cutover: route consumes rate limit through the approved request actor lane before payload bytes are read');
  it.todo('post-extraction cutover: route never sends raw IP/header material as a rate key and preserves exact 60/61 fixed-window behavior');
  it.todo('post-extraction cutover: route performs bounded body reading before governed ingest and preserves oversized-payload rejection');
  it.todo('post-extraction cutover: route never trusts caller-supplied verification state, caller-selected secrets, endpoint identity, organization id, provider id, or envelope id');
  it.todo('post-extraction cutover: governed ingest preserves atomic intake/event/reconciliation/processing behavior, duplicate replay, quarantine redaction, and terminal watermark progression');
  it.todo('post-extraction cutover: webhook route contains no request-path systemDb while direct anonymous/contractor webhook evidence-table access remains denied');
  it.todo('post-extraction cutover: real signature-provider activation remains closed until signature_webhook_system_credential_extraction closure evidence satisfies signature_provider_activation');
});
