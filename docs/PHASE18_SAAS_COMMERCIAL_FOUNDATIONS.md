# Phase 18 SaaS Commercial Foundations

Phase 18 adds a synthetic, non-commercial SaaS control-plane foundation for multi-tenant operation. It does not commercially activate the product, enroll real tenants, process payments, deploy infrastructure, or integrate a payment processor.

## Implemented boundaries

- **Organization configuration boundary** (`0216`): provider-owned configuration definitions constrain type, allowed values, tenant editability, and organization-scoped overrides. Provider-controlled defaults include data residency, feature availability, plan limits, and the explicit `tenant.commercial_activation_allowed` gate.
- **Subscription architecture** (`0217`): provider-controlled plan catalog and entitlements plus organization-scoped subscription lifecycle records. Subscription activation requires controlled system authority and an explicit commercial activation reference. Payment processing is schema-disabled for this phase.
- **Commercial onboarding workflow** (`0218`): organization-scoped onboarding state machine covering tenant creation, configuration, commercial review, security review, activation readiness, activation, suspension, and abandonment. Lifecycle events are append-only.
- **Usage metering foundation** (`0219`): active metric catalog, idempotent append-only usage events, tenant/month volume boundaries, and daily rollup tables as the scalable read path.
- **Cross-object activation guardrails** (`0220`): subscription activation requires provider configuration approval, onboarding readiness, and an available plan; onboarding activation requires a matching active or trialing subscription.

## Application modules

- `lib/saas/configuration.ts` — effective configuration reads and tenant/provider override writes.
- `lib/saas/subscriptions.ts` — draft creation, tenant review submission, controlled lifecycle transition primitives, and current-subscription reads.
- `lib/saas/onboarding.ts` — commercial onboarding opening, transition, event lineage, and current-state reads.
- `lib/saas/metering.ts` — idempotent usage ingestion and rollup maintenance.
- `lib/actions/saas.ts` — tenant-safe server actions for self-service configuration, early commercial onboarding, and subscription draft/review submission.

## Hard boundaries and non-goals

- `billing_enabled` and payment-processor customer identifiers are rejected in this phase.
- Tenant actors can only edit configuration keys explicitly marked tenant-editable.
- Tenant actors can only progress early onboarding states, abandon non-terminal onboarding, and submit/cancel draft subscriptions.
- Commercial activation remains blocked unless a controlled system actor satisfies all schema guardrails with an explicit activation reference.
- The runtime database actor-boundary remains a separate security lane; these migrations follow the existing actor-context model and do not weaken it.

## Validation focus

`tests/unit/saas-phase18.test.ts` exercises configuration defaults and overrides, provider-only configuration denial, tenant isolation including fail-closed effective-configuration access, subscription/onboarding state transitions, activation blocking and controlled synthetic activation, append-only onboarding lineage, usage idempotency and conflicting-key rejection, rollup maintenance, contractor read denial, system-only usage ingestion, and concurrency-controlled monthly usage-event limits.
