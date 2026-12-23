# CTO — smoke harness negative-control finding: readiness-enforcement open design question
# 2026-12-22 ~20:45 PT

While building the repeatable container smoke harness, the negative control surfaced real
signal requiring architecture adjudication, NOT a silent harness patch:

## Verified facts
1. Positive path fully green with correct lane choreography: request container boots with
   exactly three actor lanes (management/contractor/anonymous) + DATABASE_URL default;
   DATABASE_URL_SYSTEM in the serving process is REFUSED by the instrumentation hook
   (fail-closed, observed live: "controlled credential variable(s) must not be present
   in the request process"). System credential is controlled-operations-only. This is
   the migration-governance/lane architecture working exactly as designed, verified in
   production-mode container.
2. Migration execution in-container requires MIGRATION_DATABASE_URL distinct from runtime
   lanes, all four runtime roles pre-provisioned, and the migration owner distinct from
   runtime roles (0223). Harness mirrors the RDS choreography; 195 tables witness.
3. OPEN: the serving process answers 200/content-free at /api/health even against a
   completely unmigrated database, because SELECT 1 is schema-independent. Earlier today
   a boot against an unmigrated db crashed on missing auth_assert_production_isolation —
   the difference in behavior between those two observations is NOT yet understood and
   must not be papered over.

## Adjudication questions
a. Is boot-time schema-presence enforcement (crash loop until migrated) the intended
   production posture? If yes, why did the negative-control container serve?
b. Or is the intended posture: serve liveness always, enforce migration state at
   readiness/request-execution boundaries?
c. For the ALB single-health-check model (no separate liveness/readiness), which answer
   minimizes both false-unhealthy and false-healthy states during deployment rollback?

This directly affects the ECS deployment circuit-breaker behavior: if boot crashes on
unmigrated schema, a failed migration naturally prevents task health — desirable. If boot
serves, a bad deploy can look healthy while schema-mismatched — dangerous.

Assigned: CTO adjudication with arman adversarial review, input to atlas WS3 and pluto WS2.
Harness asserts only the non-negotiable invariant meanwhile: negative-path payload stays
content-free. No weakening of controls was performed to make the harness pass.
