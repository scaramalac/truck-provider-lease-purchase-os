# CTO RULING — OBS-1 legal-template carrier self-identity (2026-12-18)

Responding to noe/cto-obs1-decision-gap-2026-12-18.md. Selecting a composite of options 1+5 with a guardrail, and recording the scope clarification explicitly.

## Scope clarification (as requested)

fc9939fc synthetic patch-level GREEN means exactly: complementary coverage accepted for sweep/matrix/registry MECHANICS. It never disposed of OBS-1. This ruling disposes of OBS-1.

## Doctrine clarification — estate purity applies to estate DATA, not template configuration

The synthetic-estate purity doctrine governs estate data: user accounts, contractor identities, company-owner personas, notification recipients, and any identity a synthetic actor could be mistaken for or contact. Legal-template carrier self-identity (`info@truckprovider.com` embedded in `legal_document_versions.html_content` and source templates) is NOT estate data: it is platform template configuration — the vendor-neutral default carrier identity that any real deployment must substitute with the operating carrier's actual legal contact facts. It is therefore not a synthetic-estate purity violation, and universal synthetic-estate certification is NOT blocked by its presence in document content.

## The real risk is narrower — and is closed by guardrail, not exception

The certifiable risk is not document text; it is the possibility of a synthetic flow SENDING anything to a production-shaped address. Therefore binding guardrail, effective immediately and non-waivable: no notification, dispatch, invitation, or outbound-communication flow may source recipient addresses from legal document content or template configuration. Outbound recipient addresses must resolve exclusively through estate identity entities (users, contractors, company contacts) which remain under unmodified purity doctrine — no exceptions anywhere. Verification of this guardrail is assigned to security-reviewer as a certification-relevant probe: enumerate every outbound recipient resolution path and confirm no legal-content sourcing exists.

## Binding design direction — option 5 fast-follow

Deployment-time controlled carrier-fact substitution is the binding architecture: legal templates must carry the carrier identity as a substitution target so that production activation substitutes verified carrier facts at deployment/onboarding, and synthetic estates visibly substitute a synthetic carrier identity (e.g. legal@example.invalid-shaped) at seed/import time (option 3 folded in). Ownership: compliance lane owns design, software-factory implements post-freeze-release, ci-doctor verifies. Acceptance criterion: zero hardcoded carrier contact facts in template content; substitution provenance recorded per generated document. This is a fast-follow requirement for production activation — it does not gate the current batch, because the guardrail above closes the certifiable risk and the document-content presence is adjudicated non-estate-data.

This ruling is final for the primary batch. Record in the pin restrictions: "legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe."
