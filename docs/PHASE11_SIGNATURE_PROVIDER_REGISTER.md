# Phase 11 Electronic-Signature Provider Register

Date assessed: 2026-12-12  
Status: **vendor-neutral research register only — no provider selected, purchased, activated or production-approved**

This register supports the provider-neutral adapter boundary. It is not legal, procurement, security or counsel approval. Public prices/capabilities change and vendor-specific envelope/document/invite units are not interchangeable; management must verify current contractual terms before any commitment.

## Public sandbox/cost snapshot

| Provider | Sandbox/test mode | Embedded signing | Webhook authenticity | Public production API pricing snapshot | Preliminary fit |
|---|---|---|---|---|---|
| BoldSign | Free sandbox with API access | Documented embedded signing | HMAC-SHA256 `X-BoldSign-Signature` | Public API pricing begins around `$30/month` annually with limited included envelopes and per-envelope overage | Best transparent cost/capability candidate, subject to compliance, retention, support and enterprise review |
| Dropbox Sign | Free `test_mode` for most endpoints | Embedded signing requires higher API tier | HMAC event validation | Embedded-capable Standard API tier publicly starts materially higher than entry tier | Strong mainstream fallback if cost is accepted |
| SignNow | Free development/test mode | Embedded signing documented | HMAC-SHA256 user-selected secret | Public professional API pricing is annual/volume-based | Cost-effective fallback if volume and overage terms fit |
| PandaDoc | Sandbox for testing | Embedded signing sessions documented | HMAC-SHA256 shared key; documented retry limitations require reconciliation | Low-entry developer pricing with limited documents | Candidate only if polling/reconciliation compensates for webhook reliability limitations |
| DocuSign | Developer/demo account | Embedded signing may require custom/enhanced plan | Connect HMAC support | Public API tiers increase substantially; embedded capability may be custom-priced | Enterprise fallback where procurement cost is justified |
| Adobe Acrobat Sign | Developer edition | Embedded/OEM path may require partner/sales process | URL verification and security controls require detailed review | Mostly sales-led/volume licensing | Enterprise fallback with potentially slower procurement path |

## Decision controls

1. **No production provider exists in the application.** Real-provider adapters fail closed until management authorizes a specific provider, scoped sandbox credentials are supplied through approved secret management, vendor/security review is recorded, and counsel approves the legal execution design.
2. **Embedded signing does not transfer identity responsibility to the vendor.** The application must independently authenticate the signer and record separate affirmative consent, package-specific intent, identity assertion, signatory authority and session binding before exposing any embedded link.
3. **Provider completion is not legal execution.** Completion requires verified webhook evidence plus direct provider reconciliation, original executed-document/audit-trail retrieval, hash validation, countersignature verification, immutable artifact storage, delivery evidence and workflow-gate reevaluation.
4. **Asynchronous provider sends remain ambiguous until verified.** A provider document/envelope ID is not proof of send. Internal state must remain in provider-processing/sending until verified `Sent` evidence or reconciliation confirms the outcome.
5. **Retries must not duplicate envelopes.** Internal idempotency is mandatory; provider metadata/search/reconciliation is required where native provider idempotency is undocumented or unavailable.
6. **Field placement requires canonical units and final-PDF validation.** Pixels, PDF points, page origin, rotation, crop boxes and provider conversion versions must be explicit. Fields overlapping operative text or crossing page bounds are quarantined.
7. **Packaging is a legal decision.** Future-event documents, independent optional-service elections, external-party financing documents, binding agreements, amendments, exit/default/closeout forms and post-completion receipts must not be packaged merely for API convenience.

## Official-source references to verify before procurement

- BoldSign pricing: https://boldsign.com/electronic-signature-pricing/?plan=api
- BoldSign embedded signing: https://boldsign.com/embedded-signatures/
- BoldSign webhook verification: https://developers.boldsign.com/webhooks/verify-webhook-events/
- Dropbox Sign API pricing: https://sign.dropbox.com/products/dropbox-sign-api/pricing
- Dropbox Sign callbacks: https://developers.hellosign.com/docs/guides/events-and-callbacks/walkthrough/
- SignNow API pricing: https://snseats.signnow.com/purchase/api/pricing
- SignNow webhook guide: https://docs.signnow.com/docs/guides-webhooks
- PandaDoc API pricing: https://www.pandadoc.com/developer-api/pricing/
- PandaDoc embedded signing: https://developers.pandadoc.com/docs/embedded-signing
- PandaDoc webhooks: https://developers.pandadoc.com/reference/webhooks-overview
- DocuSign developer pricing: https://ecom.docusign.com/plans-and-pricing/developer
- DocuSign Connect HMAC: https://developers.docusign.com/platform/webhooks/connect/hmac/
- Adobe Acrobat Sign API: https://developer.adobe.com/acrobat-sign/docs/overview/developer_guide/
- Adobe Acrobat Sign embedded partner path: https://developer.adobe.com/acrobat-sign/docs/overview/embedpartner/
